# VISTA Backend Setup Guide

## What was created

| File | Purpose |
|------|---------|
| `backend/server.js` | Express API server with all routes |
| `backend/package.json` | Backend dependencies |
| `backend/.env.example` | Backend environment template |
| `src/lib/api.ts` | Frontend API client (calls backend instead of IndexedDB) |
| `.env.example` | Frontend environment template |

## Prerequisites

1. **MySQL installed and running** (from previous step)
2. **Database created**: `vista_fleet_prod`
3. **Schema applied**: `mysql -U vista_app -p vista_fleet_prod < database/schema_mysql.sql`
4. **Node.js** (already installed)

## Step 1: Configure Backend Environment

Copy the example file and edit it:

```cmd
copy backend\.env.example backend\.env
```

Open `backend\.env` in Notepad and set your MySQL password:

```
DB_PASSWORD=YourActualPasswordHere
JWT_SECRET=replace-with-a-strong-random-secret-at-least-32-chars
```

## Step 2: Configure Frontend Environment

Copy the example file:

```cmd
copy .env.example .env
```

The default `VITE_API_BASE=http://localhost:4000/api` should work if running both locally.

## Step 3: Start the Backend

```cmd
cd backend
npm start
```

You should see: `VISTA Backend running on http://localhost:4000`

## Step 4: Start the Frontend

In a separate terminal (from the project root):

```cmd
npm run dev
```

The frontend will now call `http://localhost:4000/api` for all data operations instead of using browser IndexedDB.

## Step 5: Test the API

Open a browser or use curl:

```cmd
curl http://localhost:4000/api/health
```

Expected response: `{"status":"ok","database":"connected"}`

## API Endpoints Summary

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/login` | Public | Login, returns JWT token |
| POST | `/api/auth/logout` | Authenticated | Logout |
| GET | `/api/auth/me` | Authenticated | Get current user |
| GET | `/api/users` | Admin only | List all users |
| POST | `/api/users` | Admin only | Create user |
| GET | `/api/vehicles` | Authenticated | List vehicles |
| POST | `/api/vehicles` | Admin only | Create vehicle |
| PUT | `/api/vehicles/:id` | Admin only | Update vehicle |
| DELETE | `/api/vehicles/:id` | Admin only | Soft-delete vehicle |
| GET | `/api/reservations` | Authenticated | List trip reservations |
| POST | `/api/reservations` | Authenticated | Create reservation |
| GET | `/api/active-trips` | Authenticated | List active trips |
| GET | `/api/vehicle-locations` | Authenticated | List all vehicle GPS locations with vehicle info |
| GET | `/api/vehicle-locations/:vehicleId` | Authenticated | Get location for a specific vehicle |
| POST | `/api/vehicle-locations` | Authenticated | Create/update vehicle location (GPS, manual, or mobile source) |
| GET | `/api/vehicle-location-history/:vehicleId` | Authenticated | Get location history for a vehicle |
| GET | `/api/trip-routes/:tripId` | Authenticated | Get GPS route points for a trip |
| GET | `/api/maintenance` | Authenticated | List maintenance records |
| POST | `/api/maintenance` | Authenticated | Create maintenance record |
| GET | `/api/documents` | Authenticated | List trip documents |
| POST | `/api/documents` | Authenticated | Create document |
| GET | `/api/checklist/items` | Authenticated | List checklist items |
| POST | `/api/checklist/responses` | Authenticated | Save checklist responses |
| GET | `/api/audit/logs` | Admin only | View audit trail |
| GET | `/api/health` | Public | Health check |

## Security Notes

- JWT tokens are stored in `localStorage` (frontend) and validated on every request
- Passwords are hashed with bcrypt (12 salt rounds) on the backend
- Admin-only routes check the `role` claim in the JWT
- CORS is enabled for the frontend origin
- All SQL uses parameterized queries (no injection risk)
- Audit logs record every authenticated action

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `ECONNREFUSED` on backend | Make sure `npm start` is running in `backend/` folder |
| `ER_ACCESS_DENIED_ERROR` | Check `DB_USER` and `DB_PASSWORD` in `backend/.env` |
| `ER_NO_SUCH_TABLE` | Run `database/schema_mysql.sql` against your MySQL instance |
| CORS errors | Set `CORS_ORIGIN` in `backend/.env` to your frontend URL |
| 401 on all API calls | Login first via `/api/auth/login`, token is stored automatically |
