/* ============================================================================
   VISTA Fleet Management — Backend API (Express + MySQL)
   ============================================================================ */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'change-this-in-production';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '8h';

/* ------------------------------------------------------------------ */
/*  MySQL Connection Pool                                             */
/* ------------------------------------------------------------------ */

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'vista_app',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'vista_fleet_prod',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/* ------------------------------------------------------------------ */
/*  Middleware                                                        */
/* ------------------------------------------------------------------ */

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));
app.use(express.json());

/* Request logging */
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

/* Auth middleware */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'Administrator') {
    return res.status(403).json({ error: 'Administrator access required' });
  }
  next();
}

/* ------------------------------------------------------------------ */
/*  Helper: run query                                                 */
/* ------------------------------------------------------------------ */

async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

/* ------------------------------------------------------------------ */
/*  AUTH                                                              */
/* ------------------------------------------------------------------ */

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const users = await query('SELECT * FROM users WHERE username = ?', [username]);
    const user = users[0];
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    await query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        full_name: user.full_name,
        employee_id: user.employee_id,
        email: user.email,
        department: user.department,
        is_active: user.is_active,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/auth/logout', authenticateToken, async (req, res) => {
  res.json({ message: 'Logged out' });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

/* ------------------------------------------------------------------ */
/*  USERS                                                             */
/* ------------------------------------------------------------------ */

app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await query(
      'SELECT id, username, role, full_name, employee_id, email, department, is_active, last_login_at, created_at, updated_at FROM users ORDER BY created_at DESC'
    );
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.post('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, password, role, full_name, employee_id, email, department } = req.body;
    if (!username || !password || !role || !full_name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const existing = await query('SELECT id FROM users WHERE username = ?', [username]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Username already exists' });
    }

    const password_hash = await bcrypt.hash(password, 12);
    const id = require('crypto').randomUUID();

    await query(
      'INSERT INTO users (id, username, password_hash, role, full_name, employee_id, email, department) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, username, password_hash, role, full_name, employee_id || null, email || null, department || null]
    );

    const [newUser] = await query('SELECT id, username, role, full_name, employee_id, email, department, is_active FROM users WHERE id = ?', [id]);
    res.status(201).json(newUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

/* ------------------------------------------------------------------ */
/*  VEHICLES                                                          */
/* ------------------------------------------------------------------ */

app.get('/api/vehicles', authenticateToken, async (req, res) => {
  try {
    const { status, department, includeDeleted } = req.query;
    let sql = 'SELECT * FROM vehicles WHERE 1=1';
    const params = [];

    if (includeDeleted !== 'true') sql += ' AND is_deleted = FALSE';
    if (status) { sql += ' AND status = ?'; params.push(status); }
    if (department) { sql += ' AND department = ?'; params.push(department); }

    sql += ' ORDER BY created_at DESC';
    const vehicles = await query(sql, params);
    res.json(vehicles);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch vehicles' });
  }
});

app.post('/api/vehicles', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      name, make, model, plate_number, vehicle_type, department,
      status, distance_km, image_code, year_model, color, fuel_type,
      seating_capacity, vin, assigned_custodian, registration_expiration,
      insurance_expiration, condition, remarks, created_by
    } = req.body;

    if (!name || !plate_number || !vehicle_type || !department) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const id = require('crypto').randomUUID();

    await query(
      `INSERT INTO vehicles (id, name, make, model, plate_number, vehicle_type, department, status,
        distance_km, image_code, year_model, color, fuel_type, seating_capacity, vin,
        assigned_custodian, registration_expiration, insurance_expiration, condition, remarks, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, make || null, model || null, plate_number, vehicle_type, department,
        status || 'Available', distance_km || 0, image_code || null, year_model || null,
        color || null, fuel_type || null, seating_capacity || null, vin || null,
        assigned_custodian || null, registration_expiration || null,
        insurance_expiration || null, condition || null, remarks || null, created_by || req.user.id]
    );

    const [vehicle] = await query('SELECT * FROM vehicles WHERE id = ?', [id]);
    res.status(201).json(vehicle);
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Plate number already exists' });
    }
    res.status(500).json({ error: 'Failed to create vehicle' });
  }
});

app.put('/api/vehicles/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { updated_by, ...fields } = req.body;

    if (Object.keys(fields).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const setClause = Object.keys(fields)
      .map((key) => `\`${key}\` = ?`)
      .join(', ');
    const values = Object.values(fields);

    const [result] = await pool.query(
      `UPDATE vehicles SET ${setClause}, updated_by = ?, updated_at = NOW() WHERE id = ?`,
      [...values, updated_by || req.user.id, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const [vehicle] = await query('SELECT * FROM vehicles WHERE id = ?', [id]);
    res.json(vehicle);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update vehicle' });
  }
});

app.delete('/api/vehicles/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { updated_by } = req.body;

    await pool.query(
      'UPDATE vehicles SET is_deleted = TRUE, updated_by = ?, updated_at = NOW() WHERE id = ?',
      [updated_by || req.user.id, id]
    );
    res.json({ message: 'Vehicle soft-deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete vehicle' });
  }
});

/* ------------------------------------------------------------------ */
/*  TRIP RESERVATIONS                                                 */
/* ------------------------------------------------------------------ */

app.get('/api/reservations', authenticateToken, async (req, res) => {
  try {
    let sql = 'SELECT * FROM trip_reservations WHERE 1=1';
    const params = [];

    if (req.user.role !== 'Administrator') {
      sql += ' AND created_by = ?';
      params.push(req.user.id);
    }

    sql += ' ORDER BY created_at DESC';
    const reservations = await query(sql, params);
    res.json(reservations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch reservations' });
  }
});

app.post('/api/reservations', authenticateToken, async (req, res) => {
  try {
    const {
      vehicle_id, driver_name, driver_id, destination, purpose,
      departure_date, return_date, departure_time, return_time
    } = req.body;

    if (!vehicle_id || !driver_name || !destination || !departure_date || !departure_time) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check vehicle exists and is available
    const [vehicle] = await query('SELECT status FROM vehicles WHERE id = ? AND is_deleted = FALSE', [vehicle_id]);
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    if (vehicle.status !== 'Available') {
      return res.status(409).json({ error: 'Vehicle is not available' });
    }

    const id = require('crypto').randomUUID();

    await query(
      `INSERT INTO trip_reservations (id, vehicle_id, driver_name, driver_id, destination, purpose,
        departure_date, return_date, departure_time, return_time, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, vehicle_id, driver_name, driver_id || null, destination, purpose || null,
        departure_date, return_date || null, departure_time, return_time || null, req.user.id]
    );

    // Mark vehicle as reserved
    await pool.query('UPDATE vehicles SET status = "Reserved", updated_at = NOW() WHERE id = ?', [vehicle_id]);

    const [reservation] = await query('SELECT * FROM trip_reservations WHERE id = ?', [id]);
    res.status(201).json(reservation);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create reservation' });
  }
});

/* ------------------------------------------------------------------ */
/*  ACTIVE TRIPS                                                      */
/* ------------------------------------------------------------------ */

app.get('/api/active-trips', authenticateToken, async (req, res) => {
  try {
    const trips = await query('SELECT * FROM active_trips ORDER BY created_at DESC');
    res.json(trips);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch active trips' });
  }
});

/* ------------------------------------------------------------------ */
/*  VEHICLE LOCATIONS                                                 */
/* ------------------------------------------------------------------ */

app.get('/api/vehicle-locations', authenticateToken, async (req, res) => {
  try {
    const locations = await query(`
      SELECT vl.*, v.name, v.plate_number, v.vehicle_type, v.department, v.status,
             v.assigned_custodian, v.image_code, v.color
      FROM vehicle_locations vl
      JOIN vehicles v ON vl.vehicle_id = v.id
      WHERE v.is_deleted = FALSE
      ORDER BY v.name ASC
    `);
    res.json(locations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch vehicle locations' });
  }
});

app.get('/api/vehicle-locations/:vehicleId', authenticateToken, async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const locations = await query(`
      SELECT vl.*, v.name, v.plate_number, v.vehicle_type, v.department, v.status,
             v.assigned_custodian, v.image_code, v.color
      FROM vehicle_locations vl
      JOIN vehicles v ON vl.vehicle_id = v.id
      WHERE vl.vehicle_id = ?
    `, [vehicleId]);
    if (locations.length === 0) {
      return res.status(404).json({ error: 'Vehicle location not found' });
    }
    res.json(locations[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch vehicle location' });
  }
});

app.post('/api/vehicle-locations', authenticateToken, async (req, res) => {
  try {
    const { vehicle_id, latitude, longitude, accuracy, source = 'manual' } = req.body;

    if (!vehicle_id || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'vehicle_id, latitude, and longitude are required' });
    }

    // Verify vehicle exists
    const [vehicle] = await query('SELECT id FROM vehicles WHERE id = ? AND is_deleted = FALSE', [vehicle_id]);
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    // Upsert location
    const existing = await query('SELECT id FROM vehicle_locations WHERE vehicle_id = ?', [vehicle_id]);

    if (existing.length > 0) {
      await pool.query(
        `UPDATE vehicle_locations SET latitude = ?, longitude = ?, accuracy = ?, source = ?,
          updated_at = NOW(), updated_by = ? WHERE vehicle_id = ?`,
        [latitude, longitude, accuracy || null, source, req.user.id, vehicle_id]
      );
      // Insert history record
      await pool.query(
        `INSERT INTO vehicle_location_history (vehicle_id, latitude, longitude, accuracy, source, recorded_at)
         VALUES (?, ?, ?, ?, ?, NOW())`,
        [vehicle_id, latitude, longitude, accuracy || null, source]
      );
    } else {
      const id = require('crypto').randomUUID();
      await pool.query(
        `INSERT INTO vehicle_locations (id, vehicle_id, latitude, longitude, accuracy, source, updated_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, vehicle_id, latitude, longitude, accuracy || null, source, req.user.id]
      );
      await pool.query(
        `INSERT INTO vehicle_location_history (vehicle_id, latitude, longitude, accuracy, source, recorded_at)
         VALUES (?, ?, ?, ?, ?, NOW())`,
        [vehicle_id, latitude, longitude, accuracy || null, source]
      );
    }

    res.json({ message: 'Location updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update vehicle location' });
  }
});

app.get('/api/vehicle-location-history/:vehicleId', authenticateToken, async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const limit = parseInt(req.query.limit) || 100;
    const history = await query(
      `SELECT * FROM vehicle_location_history WHERE vehicle_id = ?
       ORDER BY recorded_at DESC LIMIT ?`,
      [vehicleId, limit]
    );
    res.json(history);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch location history' });
  }
});

app.get('/api/trip-routes/:tripId', authenticateToken, async (req, res) => {
  try {
    const { tripId } = req.params;
    const routes = await query(
      `SELECT * FROM trip_routes WHERE trip_id = ? ORDER BY sequence ASC, recorded_at ASC`,
      [tripId]
    );
    res.json(routes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch trip route' });
  }
});

/* ------------------------------------------------------------------ */
/*  MAINTENANCE                                                       */
/* ------------------------------------------------------------------ */

app.get('/api/maintenance', authenticateToken, async (req, res) => {
  try {
    const records = await query('SELECT * FROM maintenance_records ORDER BY created_at DESC');
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch maintenance records' });
  }
});

app.post('/api/maintenance', authenticateToken, async (req, res) => {
  try {
    const {
      vehicle_id, maintenance_date, maintenance_type, service_provider,
      cost, next_maintenance_date, remarks
    } = req.body;

    if (!vehicle_id || !maintenance_date || !maintenance_type) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const id = require('crypto').randomUUID();

    await query(
      `INSERT INTO maintenance_records (id, vehicle_id, maintenance_date, maintenance_type,
        service_provider, cost, next_maintenance_date, remarks, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, vehicle_id, maintenance_date, maintenance_type, service_provider || null,
        cost || 0, next_maintenance_date || null, remarks || null, req.user.id]
    );

    const [record] = await query('SELECT * FROM maintenance_records WHERE id = ?', [id]);
    res.status(201).json(record);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create maintenance record' });
  }
});

/* ------------------------------------------------------------------ */
/*  TRIP DOCUMENTS                                                    */
/* ------------------------------------------------------------------ */

app.get('/api/documents', authenticateToken, async (req, res) => {
  try {
    const documents = await query('SELECT * FROM trip_documents ORDER BY created_at DESC');
    res.json(documents);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

app.post('/api/documents', authenticateToken, async (req, res) => {
  try {
    const { reservation_id, document_type } = req.body;
    if (!reservation_id || !document_type) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const id = require('crypto').randomUUID();

    await query(
      'INSERT INTO trip_documents (id, reservation_id, document_type) VALUES (?, ?, ?)',
      [id, reservation_id, document_type]
    );

    const [doc] = await query('SELECT * FROM trip_documents WHERE id = ?', [id]);
    res.status(201).json(doc);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create document' });
  }
});

/* ------------------------------------------------------------------ */
/*  CHECKLIST                                                         */
/* ------------------------------------------------------------------ */

app.get('/api/checklist/items', authenticateToken, async (req, res) => {
  try {
    const items = await query('SELECT * FROM checklist_items WHERE is_active = TRUE ORDER BY item_no');
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch checklist items' });
  }
});

app.post('/api/checklist/responses', authenticateToken, async (req, res) => {
  try {
    const { document_id, responses } = req.body;
    if (!document_id || !Array.isArray(responses)) {
      return res.status(400).json({ error: 'Missing document_id or responses array' });
    }

    for (const r of responses) {
      await query(
        'INSERT INTO checklist_responses (id, document_id, item_id, status, remarks) VALUES (?, ?, ?, ?, ?)',
        [require('crypto').randomUUID(), document_id, r.item_id, r.status || null, r.remarks || null]
      );
    }

    res.json({ message: 'Checklist responses saved', count: responses.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save checklist responses' });
  }
});

/* ------------------------------------------------------------------ */
/*  AUDIT LOGS                                                        */
/* ------------------------------------------------------------------ */

app.get('/api/audit/logs', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 500;
    const logs = await query(
      'SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?',
      [limit]
    );
    res.json(logs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

/* ------------------------------------------------------------------ */
/*  HEALTH CHECK                                                      */
/* ------------------------------------------------------------------ */

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'disconnected', message: err.message });
  }
});

/* ------------------------------------------------------------------ */
/*  Start Server                                                      */
/* ------------------------------------------------------------------ */

app.listen(PORT, () => {
  console.log(`VISTA Backend running on http://localhost:${PORT}`);
});

module.exports = app;
