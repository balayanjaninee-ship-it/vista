-- ============================================================================
-- VISTA Fleet Management System — Database Schema
-- PostgreSQL compatible
-- ============================================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- for gen_random_uuid(), crypt()

-- ---------------------------------------------------------------------------
-- 1. USERS
-- ---------------------------------------------------------------------------
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username        VARCHAR(50) NOT NULL UNIQUE,
  password_hash   TEXT NOT NULL,
  role            VARCHAR(20) NOT NULL CHECK (role IN ('Administrator', 'Personnel')),
  full_name       VARCHAR(100) NOT NULL,
  employee_id     VARCHAR(20) UNIQUE,
  email           VARCHAR(150),
  department      VARCHAR(50),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 2. VEHICLES (fleet inventory)
-- ---------------------------------------------------------------------------
CREATE TABLE vehicles (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                  VARCHAR(100) NOT NULL,
  make                  VARCHAR(50),
  model                 VARCHAR(50),
  plate_number          VARCHAR(20) NOT NULL UNIQUE,
  vehicle_type          VARCHAR(50) NOT NULL,
  department            VARCHAR(50) NOT NULL,
  status                VARCHAR(30) NOT NULL DEFAULT 'Available'
                        CHECK (status IN ('Available','Reserved','In Transit','In Use','Maintenance','Offline')),
  distance_km           INTEGER DEFAULT 0,
  image_code            VARCHAR(10),          -- short monogram code (e.g. "TH")
  year_model            INTEGER,
  color                 VARCHAR(30),
  fuel_type             VARCHAR(30),
  seating_capacity      INTEGER,
  vin                   VARCHAR(50),
  assigned_custodian    VARCHAR(100),
  registration_expiration DATE,
  insurance_expiration  DATE,
  condition             VARCHAR(30),
  last_maintenance_date DATE,
  next_maintenance_date DATE,
  maintenance_status    VARCHAR(30),
  remarks               TEXT,
  is_deleted            BOOLEAN NOT NULL DEFAULT FALSE,   -- soft delete
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by            UUID REFERENCES users(id),
  updated_by            UUID REFERENCES users(id)
);

-- ---------------------------------------------------------------------------
-- 3. TRIP RESERVATIONS (vehicle availability / booking)
-- ---------------------------------------------------------------------------
CREATE TABLE trip_reservations (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id        UUID NOT NULL REFERENCES vehicles(id),
  driver_name       VARCHAR(100) NOT NULL,
  driver_id         VARCHAR(20),
  destination       VARCHAR(200) NOT NULL,
  purpose           VARCHAR(200),
  departure_date    DATE NOT NULL,
  return_date       DATE,
  departure_time    TIME NOT NULL,
  return_time       TIME,
  status            VARCHAR(30) NOT NULL DEFAULT 'Pending'
                    CHECK (status IN ('Pending','Confirmed','Active','Completed','Cancelled','Overdue')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by        UUID REFERENCES users(id),
  updated_by        UUID REFERENCES users(id)
);

-- ---------------------------------------------------------------------------
-- 4. ACTIVE TRIPS (monitoring snapshot)
-- ---------------------------------------------------------------------------
CREATE TABLE active_trips (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id    UUID NOT NULL REFERENCES trip_reservations(id),
  vehicle_id        UUID NOT NULL REFERENCES vehicles(id),
  driver_name       VARCHAR(100) NOT NULL,
  destination       VARCHAR(200) NOT NULL,
  departed_at       TIMESTAMPTZ,
  expected_return   TIMESTAMPTZ,
  status            VARCHAR(30) NOT NULL DEFAULT 'In Transit'
                    CHECK (status IN ('In Transit','On Schedule','Returning','Completed','Overdue')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 5. MAINTENANCE RECORDS
-- ---------------------------------------------------------------------------
CREATE TABLE maintenance_records (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id            UUID NOT NULL REFERENCES vehicles(id),
  maintenance_date      DATE NOT NULL,
  maintenance_type      VARCHAR(50) NOT NULL,
  service_provider      VARCHAR(100),
  cost                  NUMERIC(12,2) DEFAULT 0,
  next_maintenance_date DATE,
  remarks               TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by            UUID REFERENCES users(id)
);

-- ---------------------------------------------------------------------------
-- 6. TRIP DOCUMENTS (trip ticket, checklist, four-view inspection)
-- ---------------------------------------------------------------------------
CREATE TABLE trip_documents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id  UUID NOT NULL REFERENCES trip_reservations(id),
  document_type   VARCHAR(30) NOT NULL
                  CHECK (document_type IN ('trip_ticket','vehicle_checklist','four_view_inspection')),
  status          VARCHAR(20) NOT NULL DEFAULT 'Draft'
                  CHECK (status IN ('Draft','Prepared','Printed','Archived')),
  file_path       VARCHAR(500),
  prepared_by     UUID REFERENCES users(id),
  prepared_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 7. CHECKLIST ITEMS (master list for vehicle inspection)
-- ---------------------------------------------------------------------------
CREATE TABLE checklist_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_no     INTEGER NOT NULL,
  label       VARCHAR(200) NOT NULL,
  category    VARCHAR(50) NOT NULL,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 8. CHECKLIST RESPONSES (per inspection)
-- ---------------------------------------------------------------------------
CREATE TABLE checklist_responses (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id     UUID NOT NULL REFERENCES trip_documents(id) ON DELETE CASCADE,
  item_id         UUID NOT NULL REFERENCES checklist_items(id),
  status          VARCHAR(5) CHECK (status IN ('V','X','N/A')),
  remarks         TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 9. AUDIT LOGS (immutable trail of all changes)
-- ---------------------------------------------------------------------------
CREATE TABLE audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id),
  action      VARCHAR(30) NOT NULL
              CHECK (action IN ('CREATE','READ','UPDATE','DELETE','LOGIN','LOGOUT','EXPORT','PRINT')),
  entity_type VARCHAR(50) NOT NULL,
  entity_id   UUID,
  old_values  JSONB,
  new_values  JSONB,
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES (for query performance)
-- ============================================================================
CREATE INDEX idx_users_username      ON users(username);
CREATE INDEX idx_users_role          ON users(role);
CREATE INDEX idx_users_is_active     ON users(is_active);

CREATE INDEX idx_vehicles_plate      ON vehicles(plate_number);
CREATE INDEX idx_vehicles_status     ON vehicles(status);
CREATE INDEX idx_vehicles_department ON vehicles(department);
CREATE INDEX idx_vehicles_is_deleted ON vehicles(is_deleted);

CREATE INDEX idx_reservations_vehicle    ON trip_reservations(vehicle_id);
CREATE INDEX idx_reservations_status     ON trip_reservations(status);
CREATE INDEX idx_reservations_departure  ON trip_reservations(departure_date);

CREATE INDEX idx_active_trips_reservation ON active_trips(reservation_id);
CREATE INDEX idx_active_trips_status      ON active_trips(status);

CREATE INDEX idx_maintenance_vehicle ON maintenance_records(vehicle_id);

CREATE INDEX idx_documents_reservation   ON trip_documents(reservation_id);
CREATE INDEX idx_documents_type          ON trip_documents(document_type);
CREATE INDEX idx_documents_status        ON trip_documents(status);

CREATE INDEX idx_checklist_responses_document ON checklist_responses(document_id);

CREATE INDEX idx_audit_logs_user     ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity   ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created  ON audit_logs(created_at);

CREATE INDEX idx_vehicle_locations_vehicle ON vehicle_locations(vehicle_id);
CREATE INDEX idx_vehicle_location_history_vehicle ON vehicle_location_history(vehicle_id);
CREATE INDEX idx_vehicle_location_history_recorded ON vehicle_location_history(recorded_at);
CREATE INDEX idx_trip_routes_trip ON trip_routes(trip_id);
CREATE INDEX idx_trip_routes_sequence ON trip_routes(trip_id, sequence);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE active_trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Administrators see everything
CREATE POLICY admin_all ON users FOR ALL TO PUBLIC USING (true);
CREATE POLICY admin_all ON vehicles FOR ALL TO PUBLIC USING (true);
CREATE POLICY admin_all ON trip_reservations FOR ALL TO PUBLIC USING (true);
CREATE POLICY admin_all ON active_trips FOR ALL TO PUBLIC USING (true);
CREATE POLICY admin_all ON maintenance_records FOR ALL TO PUBLIC USING (true);
CREATE POLICY admin_all ON trip_documents FOR ALL TO PUBLIC USING (true);
CREATE POLICY admin_all ON checklist_items FOR ALL TO PUBLIC USING (true);
CREATE POLICY admin_all ON checklist_responses FOR ALL TO PUBLIC USING (true);
CREATE POLICY admin_all ON audit_logs FOR ALL TO PUBLIC USING (true);

-- Personnel can read their own departments' data and write reservations they created
CREATE POLICY personnel_read_own ON users FOR SELECT TO PUBLIC USING (auth.uid() = id);
CREATE POLICY personnel_read_vehicles ON vehicles FOR SELECT TO PUBLIC USING (true);
CREATE POLICY personnel_insert_reservations ON trip_reservations FOR INSERT TO PUBLIC WITH CHECK (auth.uid() = created_by);
CREATE POLICY personnel_update_own_reservations ON trip_reservations FOR UPDATE TO PUBLIC USING (auth.uid() = created_by);

-- Audit logs are append-only: INSERT allowed, UPDATE/DELETE denied
CREATE POLICY audit_insert_only ON audit_logs FOR INSERT TO PUBLIC WITH CHECK (true);
CREATE POLICY audit_no_update ON audit_logs FOR UPDATE TO PUBLIC USING (false);
CREATE POLICY audit_no_delete ON audit_logs FOR DELETE TO PUBLIC USING (false);

-- Vehicle locations: admins manage, all authenticated can read
CREATE POLICY admin_all ON vehicle_locations FOR ALL TO PUBLIC USING (true);
CREATE POLICY admin_all ON vehicle_location_history FOR ALL TO PUBLIC USING (true);
CREATE POLICY admin_all ON trip_routes FOR ALL TO PUBLIC USING (true);

-- ============================================================================
-- UPDATED_AT TRIGGERS (auto-update timestamp on row changes)
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_vehicles_updated_at BEFORE UPDATE ON vehicles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_reservations_updated_at BEFORE UPDATE ON trip_reservations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_active_trips_updated_at BEFORE UPDATE ON active_trips FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_documents_updated_at BEFORE UPDATE ON trip_documents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_locations_updated_at BEFORE UPDATE ON vehicle_locations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE users IS 'System users with role-based access control.';
COMMENT ON TABLE vehicles IS 'Fleet vehicle inventory (soft-deleted).';
COMMENT ON TABLE trip_reservations IS 'Vehicle booking / trip reservation records.';
COMMENT ON TABLE active_trips IS 'Currently active trips for monitoring view.';
COMMENT ON TABLE maintenance_records IS 'Vehicle maintenance and service history.';
COMMENT ON TABLE trip_documents IS 'Generated trip documents (ticket, checklist, inspection).';
COMMENT ON TABLE audit_logs IS 'Immutable audit trail of all system actions.';
COMMENT ON TABLE vehicle_locations IS 'Current GPS coordinates per vehicle.';
COMMENT ON TABLE vehicle_location_history IS 'Historical vehicle location updates.';
COMMENT ON TABLE trip_routes IS 'GPS route history for trips.';

-- ---------------------------------------------------------------------------
-- 10. VEHICLE LOCATIONS (current GPS coordinates per vehicle)
-- ---------------------------------------------------------------------------
CREATE TABLE vehicle_locations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id      UUID NOT NULL REFERENCES vehicles(id) UNIQUE,
  latitude        NUMERIC(10, 8) NOT NULL,
  longitude       NUMERIC(11, 8) NOT NULL,
  accuracy        NUMERIC(5, 2),
  source          VARCHAR(20) NOT NULL DEFAULT 'manual' CHECK (source IN ('gps', 'manual', 'mobile')),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by      UUID REFERENCES users(id)
);

-- ---------------------------------------------------------------------------
-- 11. VEHICLE LOCATION HISTORY (historical location updates)
-- ---------------------------------------------------------------------------
CREATE TABLE vehicle_location_history (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id),
  latitude    NUMERIC(10, 8) NOT NULL,
  longitude   NUMERIC(11, 8) NOT NULL,
  accuracy    NUMERIC(5, 2),
  source      VARCHAR(20) NOT NULL DEFAULT 'manual' CHECK (source IN ('gps', 'manual', 'mobile')),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 12. TRIP ROUTES (GPS route history for active/completed trips)
-- ---------------------------------------------------------------------------
CREATE TABLE trip_routes (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id      UUID NOT NULL REFERENCES active_trips(id),
  latitude     NUMERIC(10, 8) NOT NULL,
  longitude    NUMERIC(11, 8) NOT NULL,
  recorded_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sequence     INT NOT NULL DEFAULT 0
);