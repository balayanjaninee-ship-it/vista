# VISTA — Database Security Standards & Procedures

This document defines the security controls, standards, and operating procedures for the VISTA Fleet Management System database.

---

## 1. Data Classification

| Classification | Description | Examples | Handling |
|---|---|---|---|
| **Public** | No sensitivity | Vehicle model names, public status labels | Read-only, no auth required |
| **Internal** | Fleet operations data | Vehicle plates, trip destinations, maintenance costs | Authenticated users only |
| **Confidential** | Personnel data | Usernames, employee IDs, roles, audit trails | Administrators only, encrypted at rest |
| **Restricted** | Authentication secrets | Password hashes, session tokens | Never logged, never exported |

---

## 2. Authentication & Password Security

### 2.1 Password Storage
- Passwords are **never stored in plain text**.
- Passwords are hashed using **PBKDF2-HMAC-SHA-256** via the Web Crypto API (`crypto.subtle`).
- Parameters: **210,000 iterations**, 128-bit random salt per password.
- Format stored in `users.password_hash`: `pbkdf2:<iterations>:<salt_base64>:<hash_base64>`

### 2.2 Password Policy
- Minimum length: **8 characters**
- Maximum length: **128 characters**
- Default demo passwords must be changed on first production deployment.
- Passwords are transmitted only over TLS (HTTPS) in production.

### 2.3 Session Management
- `setCurrentUser()` / `logout()` manage the active session in memory.
- Sessions are **not persisted** across page reloads by design — re-authentication is required.
- In production, replace with HTTPS-only, `SameSite=Strict`, `HttpOnly` session cookies with short expiration.

---

## 3. Authorization & Role-Based Access Control (RBAC)

| Role | Can Read | Can Write | Can Delete | Can View Audit Logs |
|---|---|---|---|---|
| **Administrator** | All tables | All tables | Soft-delete vehicles only | Yes |
| **Personnel** | Vehicles, trips, documents | Create own trip reservations | No | No |

### Enforcement
- All write operations in `VistaDatabase` verify the actor's role before mutating data.
- Personnel can only create reservations; they cannot modify or delete vehicles.
- Personnel see only their own reservations (`created_by === actorId`).
- Audit logs are **append-only** — no UPDATE or DELETE is permitted at the storage layer.

---

## 4. Data Integrity

### 4.1 Constraints
- **Unique constraints**: `users.username`, `users.employee_id`, `vehicles.plate_number`
- **Check constraints** (schema SQL): valid `role`, `status`, `document_type`, `audit.action` values
- **Foreign keys**: reservations → vehicles, documents → reservations, responses → documents, audit → users

### 4.2 Soft Deletes
- Vehicles use `is_deleted` instead of hard deletion. Historical trip records retain their vehicle reference.
- Soft-deleted vehicles are excluded from default list queries.

### 4.3 Timestamps
- Every mutable table has `created_at` and `updated_at`.
- Database triggers (PostgreSQL) auto-update `updated_at` on every row change.

---

## 5. Audit Trail

An immutable `audit_logs` table records every security-relevant action:

| Field | Purpose |
|---|---|
| `user_id` | Who performed the action |
| `action` | CREATE / READ / UPDATE / DELETE / LOGIN / LOGOUT / EXPORT / PRINT |
| `entity_type` | Table name (e.g. `vehicles`, `trip_reservations`) |
| `entity_id` | Row identifier affected |
| `old_values` / `new_values` | Before/after snapshot (JSONB) |
| `ip_address` / `user_agent` | Client context |
| `created_at` | Timestamp |

### Retention
- Audit logs are **never deleted** in normal operations.
- Only Administrators may read audit logs.
- Export/Print actions are audited to detect data exfiltration.

---

## 6. Input Validation & Injection Prevention

### 6.1 Validation (service layer)
- All required fields are checked (`requireNonEmpty`).
- Plate numbers are checked for duplicates before insert.
- Vehicle existence and availability are checked before creating a reservation.
- Role checks gate every privileged operation.

### 6.2 Injection Prevention
- The IndexedDB layer uses **IDBKeyRange** and object-store `get`/`put` — no string concatenation of queries.
- When swapped to a PostgreSQL backend, **all queries must use parameterized statements** (never template literals with user input).
- Stored text is sanitized for HTML entities (`sanitizeString`) before persistence to reduce reflected/stored XSS risk when rendered.

---

## 7. Encryption

### 7.1 At Rest
- The browser IndexedDB store is origin-bound and same-origin policy isolated.
- In production, deploy the database on a server with **TDE (Transparent Data Encryption)** or filesystem-level encryption.
- Backups must be encrypted.

### 7.2 In Transit
- All database connections must use **TLS 1.2+**.
- The frontend must access the API over **HTTPS only**.
- `index.html` already includes `<meta name="viewport">`; ensure the server forces HTTPS (HSTS).

---

## 8. Operating Procedures

### 8.1 Deployment Checklist
1. Run `database/schema.sql` against a fresh PostgreSQL instance.
2. Run `database/seeds.sql` only for development/demo — **never in production**.
3. Change all default passwords (`admin`, `personnel`).
4. Disable localStorage/IndexedDB fallback; point `VistaDatabase` at the production API.
5. Enable RLS (Row-Level Security) policies in `schema.sql` on the PostgreSQL side.
6. Configure database backups (daily, encrypted, 30-day retention).

### 8.2 Incident Response
- Suspected breach: rotate all passwords, revoke sessions, review `audit_logs` for `EXPORT`/`PRINT`/`DELETE` actions.
- Data leak: notify affected personnel, rotate credentials, restore from last known-good encrypted backup.

### 8.3 Backup & Recovery
- Full backup daily; incremental hourly.
- Test restore quarterly.
- Backups stored offline or in a separate account/region.

---

## 9. File Inventory

| File | Purpose |
|---|---|
| `database/schema.sql` | PostgreSQL schema with tables, indexes, RLS policies, triggers |
| `database/seeds.sql` | Development/demo seed data (hashed passwords) |
| `src/types/database.ts` | TypeScript types mirroring the schema |
| `src/lib/database.ts` | Secure data-access service (auth, RBAC, audit, validation) |
| `src/lib/mockDb.ts` | Legacy localStorage layer (retained for fallback) |

---

## 10. Compliance Notes

- Designed to support privacy principles: data minimization (only collect what is needed), purpose limitation (fleet operations only), and storage limitation (soft-deletes, defined retention).
- Audit trail supports accountability for all fleet record changes.
- Role separation prevents a single user from both creating and approving sensitive changes (Administrator-only vehicle/user management).
