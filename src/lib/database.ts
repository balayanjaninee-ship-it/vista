/* ============================================================================
   VISTA — Database Service Layer
   Secure, typed data access with audit logging and RBAC.
   Works with IndexedDB in the browser (demo) and is ready to swap to a
   PostgreSQL backend via API.
   ============================================================================ */

import {
  type User,
  type NewUser,
  type Vehicle,
  type NewVehicle,
  type TripReservation,
  type NewTripReservation,
  type ActiveTrip,
  type MaintenanceRecord,
  type NewMaintenanceRecord,
  type TripDocument,
  type NewTripDocument,
  type ChecklistItem,
  type ChecklistResponse,
  type NewChecklistResponse,
  type AuditLog,
  type NewAuditLog,
  type ServiceResult,
  type PaginatedResult,
  Role,
} from "@/types/database";

/* ------------------------------------------------------------------ */
/*  Security configuration                                            */
/* ------------------------------------------------------------------ */

const DB_NAME = "vista_fleet_db";
const DB_VERSION = 1;

/* Password hashing using Web Crypto API (PBKDF2) — no external deps. */
const SALT_LEN = 16;
const ITERATIONS = 210_000;

async function sha256(buffer: ArrayBuffer): Promise<ArrayBuffer> {
  return crypto.subtle.digest("SHA-256", buffer);
}

function ab2str(buf: Uint8Array | ArrayBuffer): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return btoa(String.fromCharCode(...bytes));
}

function str2ab(str: string): Uint8Array<ArrayBuffer> {
  const bin = atob(str);
  const ab = new ArrayBuffer(bin.length);
  const buf = new Uint8Array(ab);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return buf;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(SALT_LEN);
  crypto.getRandomValues(salt);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt"]
  );
  const rawKey = await crypto.subtle.exportKey("raw", key);
  return `pbkdf2:${ITERATIONS}:${ab2str(salt)}:${ab2str(rawKey)}`;
}

export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const [algo, iterations, saltB64, hashB64] = stored.split(":");
  if (algo !== "pbkdf2") return false;
  const salt = str2ab(saltB64);
  const expectedHash = str2ab(hashB64);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: Number(iterations),
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt"]
  );
  const rawKey = await crypto.subtle.exportKey("raw", key);
  // Constant-time comparison
  const a = new Uint8Array(rawKey);
  const b = new Uint8Array(expectedHash);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/* ------------------------------------------------------------------ */
/*  IndexedDB wrapper                                                 */
/* ------------------------------------------------------------------ */

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      const tx = req.transaction;

      if (!db.objectStoreNames.contains("users")) {
        const us = db.createObjectStore("users", { keyPath: "id" });
        us.createIndex("username", "username", { unique: true });
        us.createIndex("role", "role", { unique: false });
      }
      if (!db.objectStoreNames.contains("vehicles")) {
        const vs = db.createObjectStore("vehicles", { keyPath: "id" });
        vs.createIndex("plate_number", "plate_number", { unique: true });
        vs.createIndex("status", "status", { unique: false });
        vs.createIndex("department", "department", { unique: false });
        vs.createIndex("is_deleted", "is_deleted", { unique: false });
      }
      if (!db.objectStoreNames.contains("trip_reservations")) {
        const rs = db.createObjectStore("trip_reservations", { keyPath: "id" });
        rs.createIndex("vehicle_id", "vehicle_id", { unique: false });
        rs.createIndex("status", "status", { unique: false });
        rs.createIndex("departure_date", "departure_date", { unique: false });
      }
      if (!db.objectStoreNames.contains("active_trips")) {
        db.createObjectStore("active_trips", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("maintenance_records")) {
        const ms = db.createObjectStore("maintenance_records", { keyPath: "id" });
        ms.createIndex("vehicle_id", "vehicle_id", { unique: false });
      }
      if (!db.objectStoreNames.contains("trip_documents")) {
        const ds = db.createObjectStore("trip_documents", { keyPath: "id" });
        ds.createIndex("reservation_id", "reservation_id", { unique: false });
        ds.createIndex("document_type", "document_type", { unique: false });
      }
      if (!db.objectStoreNames.contains("checklist_items")) {
        db.createObjectStore("checklist_items", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("checklist_responses")) {
        const cs = db.createObjectStore("checklist_responses", { keyPath: "id" });
        cs.createIndex("document_id", "document_id", { unique: false });
      }
      if (!db.objectStoreNames.contains("audit_logs")) {
        const as = db.createObjectStore("audit_logs", { keyPath: "id" });
        as.createIndex("created_at", "created_at", { unique: false });
        as.createIndex("entity_type", "entity_type", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(storeName: string, mode: IDBTransactionMode, fn: (store: IDBObjectStore) => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    openDB()
      .then((db) => {
        const trans = db.transaction(storeName, mode);
        const store = trans.objectStore(storeName);
        resolve(fn(store));
        trans.oncomplete = () => db.close();
        trans.onerror = () => reject(trans.error);
      })
      .catch(reject);
  });
}

/* ------------------------------------------------------------------ */
/*  Audit logging                                                     */
/* ------------------------------------------------------------------ */

let currentUserId: string | null = null;
export function setCurrentUser(userId: string | null) {
  currentUserId = userId;
}
export function getCurrentUser(): string | null {
  return currentUserId;
}

async function audit(
  action: AuditLog["action"],
  entityType: string,
  entityId: string | null,
  oldValues: Record<string, unknown> | null,
  newValues: Record<string, unknown> | null,
  meta: { ipAddress?: string; userAgent?: string; actorId?: string } = {}
): Promise<void> {
  const log: NewAuditLog = {
    user_id: currentUserId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    old_values: oldValues,
    new_values: newValues,
    ip_address: meta.ipAddress ?? null,
    user_agent: meta.userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : null),
    created_at: new Date().toISOString(),
  };
  await tx("audit_logs", "readwrite", async (store) => {
    store.add({ ...log, id: crypto.randomUUID() });
  });
}

/* ------------------------------------------------------------------ */
/*  Validation helpers                                                */
/* ------------------------------------------------------------------ */

function requireNonEmpty(value: unknown, field: string): string {
  if (value === null || value === undefined || value === "") {
    throw new Error(`${field} is required`);
  }
  return String(value);
}

function sanitizeString(value: string): string {
  // Basic XSS-neutralization for stored text fields
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* ------------------------------------------------------------------ */
/*  Database service                                                  */
/* ------------------------------------------------------------------ */

export class VistaDatabase {
  /* ---------- Auth ---------- */

  async login(username: string, password: string): Promise<ServiceResult<User>> {
    try {
      requireNonEmpty(username, "username");
      requireNonEmpty(password, "password");

      const user = await tx("users", "readonly", async (store) => {
        const idx = store.index("username");
        return new Promise<User | null>((resolve, reject) => {
          const req = idx.get(IDBKeyRange.only(username));
          req.onsuccess = () => resolve(req.result ?? null);
          req.onerror = () => reject(req.error);
        });
      });

      if (!user || !user.is_active) {
        await audit("LOGIN", "users", null, null, { username, reason: "invalid_or_inactive" });
        return { ok: false, error: "Invalid credentials.", code: "INVALID_CREDENTIALS" };
      }

      const valid = await verifyPassword(password, user.password_hash);
      if (!valid) {
        await audit("LOGIN", "users", user.id, null, { username, reason: "wrong_password" });
        return { ok: false, error: "Invalid credentials.", code: "INVALID_CREDENTIALS" };
      }

      setCurrentUser(user.id);
      await audit("LOGIN", "users", user.id, null, { username, reason: "success" });
      return { ok: true, data: user };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Login failed", code: "LOGIN_ERROR" };
    }
  }

  logout(): void {
    setCurrentUser(null);
  }

  async createUser(input: NewUser, actorId: string): Promise<ServiceResult<User>> {
    if (actorId) {
      const actor = await this.getUserById(actorId);
      if (!actor || actor.role !== "Administrator") {
        return { ok: false, error: "Only Administrators can create users.", code: "FORBIDDEN" };
      }
    }

    const existing = await tx("users", "readonly", async (store) => {
      const idx = store.index("username");
      return new Promise<boolean>((resolve, reject) => {
        const req = idx.get(IDBKeyRange.only(input.username));
        req.onsuccess = () => resolve(!!req.result);
        req.onerror = () => reject(req.error);
      });
    });
    if (existing) {
      return { ok: false, error: "Username already exists.", code: "DUPLICATE_USERNAME" };
    }

    const passwordHash = await hashPassword(input.password);
    const user: User = {
      id: crypto.randomUUID(),
      username: sanitizeString(input.username),
      password_hash: passwordHash,
      role: input.role,
      full_name: sanitizeString(input.full_name),
      employee_id: input.employee_id ?? null,
      email: input.email ?? null,
      department: input.department ?? null,
      is_active: true,
      last_login_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await tx("users", "readwrite", async (store) => {
      store.add(user);
    });
    await audit("CREATE", "users", user.id, null, { username: user.username, role: user.role }, { actorId });
    return { ok: true, data: user };
  }

  async getUserById(id: string): Promise<User | null> {
    return tx("users", "readonly", async (store) => {
      return new Promise<User | null>((resolve, reject) => {
        const req = store.get(id);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
    });
  }

  async listUsers(actorId: string): Promise<ServiceResult<User[]>> {
    const actor = await this.getUserById(actorId);
    if (!actor || actor.role !== "Administrator") {
      return { ok: false, error: "Forbidden.", code: "FORBIDDEN" };
    }
    const users = await tx("users", "readonly", async (store) => {
      return new Promise<User[]>((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result as User[]);
        req.onerror = () => reject(req.error);
      });
    });
    return { ok: true, data: users };
  }

  /* ---------- Vehicles ---------- */

  async listVehicles(
    actorId: string,
    filters?: { status?: string; department?: string; includeDeleted?: boolean }
  ): Promise<ServiceResult<Vehicle[]>> {
    const actor = await this.getUserById(actorId);
    if (!actor) {
      return { ok: false, error: "Not authenticated.", code: "UNAUTHENTICATED" };
    }

    const all = await tx("vehicles", "readonly", async (store) => {
      return new Promise<Vehicle[]>((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result as Vehicle[]);
        req.onerror = () => reject(req.error);
      });
    });

    let filtered = all;
    if (!filters?.includeDeleted) filtered = filtered.filter((v) => !v.is_deleted);
    if (filters?.status) filtered = filtered.filter((v) => v.status === filters.status);
    if (filters?.department) filtered = filtered.filter((v) => v.department === filters.department);

    await audit("READ", "vehicles", null, null, { count: filtered.length }, { actorId });
    return { ok: true, data: filtered };
  }

  async createVehicle(input: NewVehicle, actorId: string): Promise<ServiceResult<Vehicle>> {
    const actor = await this.getUserById(actorId);
    if (!actor || actor.role !== "Administrator") {
      return { ok: false, error: "Only Administrators can manage vehicles.", code: "FORBIDDEN" };
    }

    const existing = await tx("vehicles", "readonly", async (store) => {
      const idx = store.index("plate_number");
      return new Promise<boolean>((resolve, reject) => {
        const req = idx.get(IDBKeyRange.only(input.plate_number));
        req.onsuccess = () => resolve(!!req.result);
        req.onerror = () => reject(req.error);
      });
    });
    if (existing) {
      return { ok: false, error: "Plate number already exists.", code: "DUPLICATE_PLATE" };
    }

    const vehicle: Vehicle = {
      ...input,
      id: crypto.randomUUID(),
      is_deleted: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: actorId,
      updated_by: actorId,
    };

    await tx("vehicles", "readwrite", async (store) => {
      store.add(vehicle);
    });
    await audit("CREATE", "vehicles", vehicle.id, null, vehicle, { actorId });
    return { ok: true, data: vehicle };
  }

  async updateVehicle(id: string, patch: Partial<Vehicle>, actorId: string): Promise<ServiceResult<Vehicle>> {
    const actor = await this.getUserById(actorId);
    if (!actor || actor.role !== "Administrator") {
      return { ok: false, error: "Forbidden.", code: "FORBIDDEN" };
    }

    const existing = await tx("vehicles", "readonly", async (store) => {
      return new Promise<Vehicle | null>((resolve, reject) => {
        const req = store.get(id);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
    });
    if (!existing) {
      return { ok: false, error: "Vehicle not found.", code: "NOT_FOUND" };
    }

    const updated: Vehicle = { ...existing, ...patch, updated_at: new Date().toISOString(), updated_by: actorId };
    await tx("vehicles", "readwrite", async (store) => {
      store.put(updated);
    });
    await audit("UPDATE", "vehicles", id, existing, updated, { actorId });
    return { ok: true, data: updated };
  }

  async deleteVehicle(id: string, actorId: string): Promise<ServiceResult<void>> {
    const actor = await this.getUserById(actorId);
    if (!actor || actor.role !== "Administrator") {
      return { ok: false, error: "Forbidden.", code: "FORBIDDEN" };
    }

    const existing = await tx("vehicles", "readonly", async (store) => {
      return new Promise<Vehicle | null>((resolve, reject) => {
        const req = store.get(id);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
    });
    if (!existing) {
      return { ok: false, error: "Vehicle not found.", code: "NOT_FOUND" };
    }

    await tx("vehicles", "readwrite", async (store) => {
      store.put({ ...existing, is_deleted: true, updated_at: new Date().toISOString(), updated_by: actorId });
    });
    await audit("DELETE", "vehicles", id, existing, { is_deleted: true }, { actorId });
    return { ok: true, data: undefined };
  }

  /* ---------- Trip Reservations ---------- */

  async listReservations(actorId: string): Promise<ServiceResult<TripReservation[]>> {
    const actor = await this.getUserById(actorId);
    if (!actor) {
      return { ok: false, error: "Not authenticated.", code: "UNAUTHENTICATED" };
    }
    const list = await tx("trip_reservations", "readonly", async (store) => {
      return new Promise<TripReservation[]>((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result as TripReservation[]);
        req.onerror = () => reject(req.error);
      });
    });
    // Personnel only see their own reservations; Administrators see all
    const filtered = actor.role === "Administrator" ? list : list.filter((r) => r.created_by === actorId);
    await audit("READ", "trip_reservations", null, null, { count: filtered.length }, { actorId });
    return { ok: true, data: filtered };
  }

  async createReservation(input: NewTripReservation, actorId: string): Promise<ServiceResult<TripReservation>> {
    const actor = await this.getUserById(actorId);
    if (!actor) {
      return { ok: false, error: "Not authenticated.", code: "UNAUTHENTICATED" };
    }

    // Validate vehicle exists and is available
    const vehicle = await tx("vehicles", "readonly", async (store) => {
      return new Promise<Vehicle | null>((resolve, reject) => {
        const req = store.get(input.vehicle_id);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
    });
    if (!vehicle || vehicle.is_deleted) {
      return { ok: false, error: "Vehicle not found.", code: "NOT_FOUND" };
    }
    if (vehicle.status !== "Available") {
      return { ok: false, error: "Vehicle is not available.", code: "VEHICLE_NOT_AVAILABLE" };
    }

    const reservation: TripReservation = {
      ...input,
      id: crypto.randomUUID(),
      status: "Pending",
      driver_id: input.driver_id ?? null,
      purpose: input.purpose ?? null,
      return_date: input.return_date ?? null,
      return_time: input.return_time ?? null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: actorId,
      updated_by: actorId,
    };

    await tx("trip_reservations", "readwrite", async (store) => {
      store.add(reservation);
    });
    // Mark vehicle as reserved
    await tx("vehicles", "readwrite", async (store) => {
      store.put({ ...vehicle, status: "Reserved", updated_at: new Date().toISOString(), updated_by: actorId });
    });
    await audit("CREATE", "trip_reservations", reservation.id, null, reservation, { actorId });
    return { ok: true, data: reservation };
  }

  /* ---------- Active Trips ---------- */

  async listActiveTrips(actorId: string): Promise<ServiceResult<ActiveTrip[]>> {
    const list = await tx("active_trips", "readonly", async (store) => {
      return new Promise<ActiveTrip[]>((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result as ActiveTrip[]);
        req.onerror = () => reject(req.error);
      });
    });
    await audit("READ", "active_trips", null, null, { count: list.length }, { actorId });
    return { ok: true, data: list };
  }

  /* ---------- Maintenance ---------- */

  async listMaintenance(actorId: string): Promise<ServiceResult<MaintenanceRecord[]>> {
    const list = await tx("maintenance_records", "readonly", async (store) => {
      return new Promise<MaintenanceRecord[]>((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result as MaintenanceRecord[]);
        req.onerror = () => reject(req.error);
      });
    });
    await audit("READ", "maintenance_records", null, null, { count: list.length }, { actorId });
    return { ok: true, data: list };
  }

  async createMaintenance(input: NewMaintenanceRecord, actorId: string): Promise<ServiceResult<MaintenanceRecord>> {
    const record: MaintenanceRecord = {
      ...input,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      created_by: actorId,
    };
    await tx("maintenance_records", "readwrite", async (store) => {
      store.add(record);
    });
    await audit("CREATE", "maintenance_records", record.id, null, record, { actorId });
    return { ok: true, data: record };
  }

  /* ---------- Documents ---------- */

  async listDocuments(actorId: string): Promise<ServiceResult<TripDocument[]>> {
    const list = await tx("trip_documents", "readonly", async (store) => {
      return new Promise<TripDocument[]>((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result as TripDocument[]);
        req.onerror = () => reject(req.error);
      });
    });
    await audit("READ", "trip_documents", null, null, { count: list.length }, { actorId });
    return { ok: true, data: list };
  }

  async createDocument(input: NewTripDocument, actorId: string): Promise<ServiceResult<TripDocument>> {
    const doc: TripDocument = {
      ...input,
      id: crypto.randomUUID(),
      status: "Draft",
      file_path: null,
      prepared_by: null,
      prepared_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    await tx("trip_documents", "readwrite", async (store) => {
      store.add(doc);
    });
    await audit("CREATE", "trip_documents", doc.id, null, doc, { actorId });
    return { ok: true, data: doc };
  }

  /* ---------- Checklist ---------- */

  async listChecklistItems(): Promise<ServiceResult<ChecklistItem[]>> {
    const list = await tx("checklist_items", "readonly", async (store) => {
      return new Promise<ChecklistItem[]>((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result as ChecklistItem[]);
        req.onerror = () => reject(req.error);
      });
    });
    return { ok: true, data: list };
  }

  async saveChecklistResponses(documentId: string, responses: NewChecklistResponse[], actorId: string): Promise<ServiceResult<void>> {
    await tx("checklist_responses", "readwrite", async (store) => {
      for (const r of responses) {
        store.add({ ...r, id: crypto.randomUUID(), document_id: documentId, created_at: new Date().toISOString() });
      }
    });
    await audit("UPDATE", "trip_documents", documentId, null, { responses_saved: responses.length }, { actorId });
    return { ok: true, data: undefined };
  }

  /* ---------- Audit ---------- */

  async listAuditLogs(actorId: string, limit = 500): Promise<ServiceResult<AuditLog[]>> {
    const actor = await this.getUserById(actorId);
    if (!actor || actor.role !== "Administrator") {
      return { ok: false, error: "Only Administrators can view audit logs.", code: "FORBIDDEN" };
    }
    const logs = await tx("audit_logs", "readonly", async (store) => {
      return new Promise<AuditLog[]>((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => {
          const sorted = (req.result as AuditLog[]).sort((a, b) => b.created_at.localeCompare(a.created_at));
          resolve(sorted.slice(0, limit));
        };
        req.onerror = () => reject(req.error);
      });
    });
    return { ok: true, data: logs };
  }
}

/* ------------------------------------------------------------------ */
/*  Singleton export                                                  */
/* ------------------------------------------------------------------ */

export const db = new VistaDatabase();
