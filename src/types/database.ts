/* ============================================================================
   VISTA — Database TypeScript Types
   Mirrors the PostgreSQL schema in database/schema.sql
   ============================================================================ */

export type Role = "Administrator" | "Personnel";

export type User = {
  id: string;
  username: string;
  password_hash: string;
  role: Role;
  full_name: string;
  employee_id: string | null;
  email: string | null;
  department: string | null;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
};

export type NewUser = Omit<
  User,
  "id" | "password_hash" | "is_active" | "last_login_at" | "created_at" | "updated_at"
> & { password: string }; // plain-text password, hashed before insert

export type VehicleStatus =
  | "Available"
  | "Reserved"
  | "In Transit"
  | "In Use"
  | "Maintenance"
  | "Offline";

export type Vehicle = {
  id: string;
  name: string;
  make: string | null;
  model: string | null;
  plate_number: string;
  vehicle_type: string;
  department: string;
  status: VehicleStatus;
  distance_km: number;
  image_code: string | null;
  year_model: number | null;
  color: string | null;
  fuel_type: string | null;
  seating_capacity: number | null;
  vin: string | null;
  assigned_custodian: string | null;
  registration_expiration: string | null;
  insurance_expiration: string | null;
  condition: string | null;
  last_maintenance_date: string | null;
  next_maintenance_date: string | null;
  maintenance_status: string | null;
  remarks: string | null;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
};

export type NewVehicle = Omit<
  Vehicle,
  "id" | "is_deleted" | "created_at" | "updated_at" | "created_by" | "updated_by"
>;

export type TripStatus =
  | "Pending"
  | "Confirmed"
  | "Active"
  | "Completed"
  | "Cancelled"
  | "Overdue";

export type TripReservation = {
  id: string;
  vehicle_id: string;
  driver_name: string;
  driver_id: string | null;
  destination: string;
  purpose: string | null;
  departure_date: string;
  return_date: string | null;
  departure_time: string;
  return_time: string | null;
  status: TripStatus;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
};

export type NewTripReservation = Omit<
  TripReservation,
  "id" | "status" | "created_at" | "updated_at" | "created_by" | "updated_by"
>;

export type ActiveTripStatus =
  | "In Transit"
  | "On Schedule"
  | "Returning"
  | "Completed"
  | "Overdue";

export type ActiveTrip = {
  id: string;
  reservation_id: string;
  vehicle_id: string;
  driver_name: string;
  destination: string;
  departed_at: string | null;
  expected_return: string | null;
  status: ActiveTripStatus;
  created_at: string;
  updated_at: string;
};

export type MaintenanceRecord = {
  id: string;
  vehicle_id: string;
  maintenance_date: string;
  maintenance_type: string;
  service_provider: string | null;
  cost: number;
  next_maintenance_date: string | null;
  remarks: string | null;
  created_at: string;
  created_by: string | null;
};

export type NewMaintenanceRecord = Omit<
  MaintenanceRecord,
  "id" | "created_at" | "created_by"
>;

export type DocumentStatus = "Draft" | "Prepared" | "Printed" | "Archived";
export type DocumentType =
  | "trip_ticket"
  | "vehicle_checklist"
  | "four_view_inspection";

export type TripDocument = {
  id: string;
  reservation_id: string;
  document_type: DocumentType;
  status: DocumentStatus;
  file_path: string | null;
  prepared_by: string | null;
  prepared_at: string | null;
  created_at: string;
  updated_at: string;
};

export type NewTripDocument = Omit<
  TripDocument,
  "id" | "created_at" | "updated_at"
>;

export type ChecklistItem = {
  id: string;
  item_no: number;
  label: string;
  category: string;
  is_active: boolean;
  created_at: string;
};

export type ChecklistResponseStatus = "V" | "X" | "N/A" | null;

export type ChecklistResponse = {
  id: string;
  document_id: string;
  item_id: string;
  status: ChecklistResponseStatus;
  remarks: string | null;
  created_at: string;
};

export type NewChecklistResponse = Omit<ChecklistResponse, "id" | "created_at">;

export type AuditAction =
  | "CREATE"
  | "READ"
  | "UPDATE"
  | "DELETE"
  | "LOGIN"
  | "LOGOUT"
  | "EXPORT"
  | "PRINT";

export type AuditLog = {
  id: string;
  user_id: string | null;
  action: AuditAction;
  entity_type: string;
  entity_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
};

export type NewAuditLog = Omit<AuditLog, "id">;

/* ============================================================================
   Vehicle Location types (map / GPS tracking)
   ============================================================================ */

export type LocationSource = "gps" | "manual" | "mobile";

export type VehicleLocation = {
  id: string;
  vehicle_id: string;
  latitude: number;
  longitude: number;
  accuracy: number | null;
  source: LocationSource;
  updated_at: string;
  updated_by: string | null;
  /* Joined vehicle fields */
  name?: string;
  plate_number?: string;
  vehicle_type?: string;
  department?: string;
  status?: VehicleStatus;
  assigned_custodian?: string | null;
  image_code?: string | null;
  color?: string | null;
};

export type VehicleLocationHistory = {
  id: string;
  vehicle_id: string;
  latitude: number;
  longitude: number;
  accuracy: number | null;
  source: LocationSource;
  recorded_at: string;
};

export type TripRoute = {
  id: string;
  trip_id: string;
  latitude: number;
  longitude: number;
  recorded_at: string;
  sequence: number;
};

export type NewVehicleLocation = {
  vehicle_id: string;
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  source?: LocationSource;
};

/* ============================================================================
   Result types for service layer
   ============================================================================ */

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code: string };

export type PaginatedResult<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};
