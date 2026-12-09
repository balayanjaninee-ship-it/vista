/* ============================================================================
   VISTA — Frontend API Client
   Calls the Express + MySQL backend instead of IndexedDB.
   Mirrors the VistaDatabase interface from src/lib/database.ts.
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
  type VehicleLocation,
  type NewVehicleLocation,
  type VehicleLocationHistory,
  type TripRoute,
  type ServiceResult,
} from "@/types/database";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000/api";

let token: string | null = null;
export function setToken(t: string | null) {
  token = t;
}
export function getToken(): string | null {
  return token;
}

async function request(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(String(input), { ...init, headers });
  return res;
}

async function handleJson<T>(res: Response): Promise<ServiceResult<T>> {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      message = body.error || message;
    } catch {
      // ignore parse errors
    }
    return { ok: false, error: message, code: String(res.status) };
  }

  if (res.status === 204) {
    return { ok: true, data: undefined as unknown as T };
  }

  const data = await res.json();
  return { ok: true, data };
}

/* ============================================================================
   VistaAPI — same method names as VistaDatabase for drop-in replacement
   ============================================================================ */

export class VistaAPI {
  /* ---------- Auth ---------- */

  async login(username: string, password: string): Promise<ServiceResult<User>> {
    const res = await request(`${API_BASE}/auth/login`, {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    const result = await handleJson<{ token: string; user: User }>(res);
    if (result.ok && result.data) {
      setToken(result.data.token);
      localStorage.setItem("vista_token", result.data.token);
    }
    return result.ok
      ? { ok: true, data: result.data!.user }
      : { ok: false, error: result.error, code: result.code };
  }

  logout(): void {
    setToken(null);
    localStorage.removeItem("vista_token");
  }

  async createUser(input: NewUser, actorId: string): Promise<ServiceResult<User>> {
    const res = await request(`${API_BASE}/users`, {
      method: "POST",
      body: JSON.stringify({ ...input, created_by: actorId }),
    });
    return handleJson<User>(res);
  }

  async getUserById(id: string): Promise<User | null> {
    const res = await request(`${API_BASE}/users/${id}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data;
  }

  async listUsers(actorId: string): Promise<ServiceResult<User[]>> {
    const res = await request(`${API_BASE}/users`);
    return handleJson<User[]>(res);
  }

  /* ---------- Vehicles ---------- */

  async listVehicles(
    actorId: string,
    filters?: { status?: string; department?: string; includeDeleted?: boolean }
  ): Promise<ServiceResult<Vehicle[]>> {
    const params = new URLSearchParams();
    if (filters?.status) params.set("status", filters.status);
    if (filters?.department) params.set("department", filters.department);
    if (filters?.includeDeleted) params.set("includeDeleted", "true");

    const res = await request(`${API_BASE}/vehicles?${params.toString()}`);
    return handleJson<Vehicle[]>(res);
  }

  async createVehicle(input: NewVehicle, actorId: string): Promise<ServiceResult<Vehicle>> {
    const res = await request(`${API_BASE}/vehicles`, {
      method: "POST",
      body: JSON.stringify({ ...input, created_by: actorId }),
    });
    return handleJson<Vehicle>(res);
  }

  async updateVehicle(id: string, patch: Partial<Vehicle>, actorId: string): Promise<ServiceResult<Vehicle>> {
    const res = await request(`${API_BASE}/vehicles/${id}`, {
      method: "PUT",
      body: JSON.stringify({ ...patch, updated_by: actorId }),
    });
    return handleJson<Vehicle>(res);
  }

  async deleteVehicle(id: string, actorId: string): Promise<ServiceResult<void>> {
    const res = await request(`${API_BASE}/vehicles/${id}`, {
      method: "DELETE",
      body: JSON.stringify({ updated_by: actorId }),
    });
    return handleJson<void>(res);
  }

  /* ---------- Trip Reservations ---------- */

  async listReservations(actorId: string): Promise<ServiceResult<TripReservation[]>> {
    const res = await request(`${API_BASE}/reservations`);
    return handleJson<TripReservation[]>(res);
  }

  async createReservation(input: NewTripReservation, actorId: string): Promise<ServiceResult<TripReservation>> {
    const res = await request(`${API_BASE}/reservations`, {
      method: "POST",
      body: JSON.stringify({ ...input, created_by: actorId }),
    });
    return handleJson<TripReservation>(res);
  }

  /* ---------- Active Trips ---------- */

  async listActiveTrips(actorId: string): Promise<ServiceResult<ActiveTrip[]>> {
    const res = await request(`${API_BASE}/active-trips`);
    return handleJson<ActiveTrip[]>(res);
  }

  /* ---------- Vehicle Locations ---------- */

  async listVehicleLocations(actorId: string): Promise<ServiceResult<VehicleLocation[]>> {
    const res = await request(`${API_BASE}/vehicle-locations`);
    return handleJson<VehicleLocation[]>(res);
  }

  async getVehicleLocation(vehicleId: string): Promise<ServiceResult<VehicleLocation>> {
    const res = await request(`${API_BASE}/vehicle-locations/${vehicleId}`);
    return handleJson<VehicleLocation>(res);
  }

  async updateVehicleLocation(input: NewVehicleLocation, actorId: string): Promise<ServiceResult<VehicleLocation>> {
    const res = await request(`${API_BASE}/vehicle-locations`, {
      method: "POST",
      body: JSON.stringify(input),
    });
    return handleJson<VehicleLocation>(res);
  }

  async listVehicleLocationHistory(vehicleId: string, limit = 100): Promise<ServiceResult<VehicleLocationHistory[]>> {
    const res = await request(`${API_BASE}/vehicle-location-history/${vehicleId}?limit=${limit}`);
    return handleJson<VehicleLocationHistory[]>(res);
  }

  async listTripRoutes(tripId: string): Promise<ServiceResult<TripRoute[]>> {
    const res = await request(`${API_BASE}/trip-routes/${tripId}`);
    return handleJson<TripRoute[]>(res);
  }

  /* ---------- Maintenance ---------- */

  async listMaintenance(actorId: string): Promise<ServiceResult<MaintenanceRecord[]>> {
    const res = await request(`${API_BASE}/maintenance`);
    return handleJson<MaintenanceRecord[]>(res);
  }

  async createMaintenance(input: NewMaintenanceRecord, actorId: string): Promise<ServiceResult<MaintenanceRecord>> {
    const res = await request(`${API_BASE}/maintenance`, {
      method: "POST",
      body: JSON.stringify({ ...input, created_by: actorId }),
    });
    return handleJson<MaintenanceRecord>(res);
  }

  /* ---------- Documents ---------- */

  async listDocuments(actorId: string): Promise<ServiceResult<TripDocument[]>> {
    const res = await request(`${API_BASE}/documents`);
    return handleJson<TripDocument[]>(res);
  }

  async createDocument(input: NewTripDocument, actorId: string): Promise<ServiceResult<TripDocument>> {
    const res = await request(`${API_BASE}/documents`, {
      method: "POST",
      body: JSON.stringify(input),
    });
    return handleJson<TripDocument>(res);
  }

  /* ---------- Checklist ---------- */

  async listChecklistItems(): Promise<ServiceResult<ChecklistItem[]>> {
    const res = await request(`${API_BASE}/checklist/items`);
    return handleJson<ChecklistItem[]>(res);
  }

  async saveChecklistResponses(
    documentId: string,
    responses: NewChecklistResponse[],
    actorId: string
  ): Promise<ServiceResult<void>> {
    const res = await request(`${API_BASE}/checklist/responses`, {
      method: "POST",
      body: JSON.stringify({ document_id: documentId, responses }),
    });
    return handleJson<void>(res);
  }

  /* ---------- Audit ---------- */

  async listAuditLogs(actorId: string, limit = 500): Promise<ServiceResult<AuditLog[]>> {
    const res = await request(`${API_BASE}/audit/logs?limit=${limit}`);
    return handleJson<AuditLog[]>(res);
  }
}

/* ------------------------------------------------------------------ */
/*  Singleton                                                         */
/* ------------------------------------------------------------------ */

export const api = new VistaAPI();

/* Restore token from localStorage on module load */
if (typeof localStorage !== "undefined") {
  const saved = localStorage.getItem("vista_token");
  if (saved) setToken(saved);
}
