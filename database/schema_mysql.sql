-- ============================================================================
-- VISTA Fleet Management System — MySQL Schema
-- MySQL 8.0+ compatible
-- ============================================================================

CREATE DATABASE IF NOT EXISTS vista_fleet_prod
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vista_fleet_prod;

-- ---------------------------------------------------------------------------
-- 1. USERS
-- ---------------------------------------------------------------------------
CREATE TABLE users (
  id            CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  username      VARCHAR(50) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          ENUM('Administrator', 'Personnel') NOT NULL,
  full_name     VARCHAR(100) NOT NULL,
  employee_id   VARCHAR(20) UNIQUE,
  email         VARCHAR(150),
  department    VARCHAR(50),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMP NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- 2. VEHICLES
-- ---------------------------------------------------------------------------
CREATE TABLE vehicles (
  id                    CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name                  VARCHAR(100) NOT NULL,
  make                  VARCHAR(50),
  model                 VARCHAR(50),
  plate_number          VARCHAR(20) NOT NULL UNIQUE,
  vehicle_type          VARCHAR(50) NOT NULL,
  department            VARCHAR(50) NOT NULL,
  status                ENUM('Available','Reserved','In Transit','In Use','Maintenance','Offline') NOT NULL DEFAULT 'Available',
  distance_km           INT UNSIGNED DEFAULT 0,
  image_code            VARCHAR(10),
  year_model            YEAR,
  color                 VARCHAR(30),
  fuel_type             VARCHAR(30),
  seating_capacity      INT UNSIGNED,
  vin                   VARCHAR(50),
  assigned_custodian    VARCHAR(100),
  registration_expiration DATE,
  insurance_expiration  DATE,
  condition             VARCHAR(30),
  last_maintenance_date DATE,
  next_maintenance_date DATE,
  maintenance_status    VARCHAR(30),
  remarks               TEXT,
  is_deleted            BOOLEAN NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by            CHAR(36),
  updated_by            CHAR(36),
  CONSTRAINT fk_vehicles_created_by FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT fk_vehicles_updated_by FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- 3. TRIP RESERVATIONS
-- ---------------------------------------------------------------------------
CREATE TABLE trip_reservations (
  id               CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  vehicle_id       CHAR(36) NOT NULL,
  driver_name      VARCHAR(100) NOT NULL,
  driver_id        VARCHAR(20),
  destination      VARCHAR(200) NOT NULL,
  purpose          VARCHAR(200),
  departure_date   DATE NOT NULL,
  return_date      DATE NULL,
  departure_time   TIME NOT NULL,
  return_time      TIME NULL,
  status           ENUM('Pending','Confirmed','Active','Completed','Cancelled','Overdue') NOT NULL DEFAULT 'Pending',
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by       CHAR(36),
  updated_by       CHAR(36),
  CONSTRAINT fk_reservations_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  CONSTRAINT fk_reservations_created_by FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT fk_reservations_updated_by FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- 4. ACTIVE TRIPS
-- ---------------------------------------------------------------------------
CREATE TABLE active_trips (
  id               CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  reservation_id   CHAR(36) NOT NULL,
  vehicle_id       CHAR(36) NOT NULL,
  driver_name      VARCHAR(100) NOT NULL,
  destination      VARCHAR(200) NOT NULL,
  departed_at      TIMESTAMP NULL,
  expected_return  TIMESTAMP NULL,
  status           ENUM('In Transit','On Schedule','Returning','Completed','Overdue') NOT NULL DEFAULT 'In Transit',
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_active_trips_reservation FOREIGN KEY (reservation_id) REFERENCES trip_reservations(id),
  CONSTRAINT fk_active_trips_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- 5. MAINTENANCE RECORDS
-- ---------------------------------------------------------------------------
CREATE TABLE maintenance_records (
  id                   CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  vehicle_id           CHAR(36) NOT NULL,
  maintenance_date     DATE NOT NULL,
  maintenance_type     VARCHAR(50) NOT NULL,
  service_provider     VARCHAR(100),
  cost                 DECIMAL(12,2) DEFAULT 0,
  next_maintenance_date DATE NULL,
  remarks              TEXT,
  created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by           CHAR(36),
  CONSTRAINT fk_maintenance_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  CONSTRAINT fk_maintenance_created_by FOREIGN KEY (created_by) REFERENCES users(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- 6. TRIP DOCUMENTS
-- ---------------------------------------------------------------------------
CREATE TABLE trip_documents (
  id             CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  reservation_id CHAR(36) NOT NULL,
  document_type  ENUM('trip_ticket','vehicle_checklist','four_view_inspection') NOT NULL,
  status         ENUM('Draft','Prepared','Printed','Archived') NOT NULL DEFAULT 'Draft',
  file_path      VARCHAR(500),
  prepared_by    CHAR(36),
  prepared_at    TIMESTAMP NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_documents_reservation FOREIGN KEY (reservation_id) REFERENCES trip_reservations(id),
  CONSTRAINT fk_documents_prepared_by FOREIGN KEY (prepared_by) REFERENCES users(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- 7. CHECKLIST ITEMS
-- ---------------------------------------------------------------------------
CREATE TABLE checklist_items (
  id        CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  item_no   INT NOT NULL,
  label     VARCHAR(200) NOT NULL,
  category  VARCHAR(50) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- 8. CHECKLIST RESPONSES
-- ---------------------------------------------------------------------------
CREATE TABLE checklist_responses (
  id         CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  document_id CHAR(36) NOT NULL,
  item_id    CHAR(36) NOT NULL,
  status     ENUM('V','X','N/A') NULL,
  remarks    TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_checklist_responses_document FOREIGN KEY (document_id) REFERENCES trip_documents(id) ON DELETE CASCADE,
  CONSTRAINT fk_checklist_responses_item FOREIGN KEY (item_id) REFERENCES checklist_items(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- 9. AUDIT LOGS
-- ---------------------------------------------------------------------------
CREATE TABLE audit_logs (
  id          CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id     CHAR(36),
  action      ENUM('CREATE','READ','UPDATE','DELETE','LOGIN','LOGOUT','EXPORT','PRINT') NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id   CHAR(36),
  old_values  JSON,
  new_values  JSON,
  ip_address  VARCHAR(45),
  user_agent  TEXT,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_logs_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- 10. VEHICLE LOCATIONS (current GPS coordinates per vehicle)
-- ---------------------------------------------------------------------------
CREATE TABLE vehicle_locations (
  id              CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  vehicle_id      CHAR(36) NOT NULL UNIQUE,
  latitude        DECIMAL(10, 8) NOT NULL,
  longitude       DECIMAL(11, 8) NOT NULL,
  accuracy        DECIMAL(5, 2),           -- meters
  source          ENUM('gps', 'manual', 'mobile') NOT NULL DEFAULT 'manual',
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by      CHAR(36),
  CONSTRAINT fk_locations_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  CONSTRAINT fk_locations_updated_by FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- 11. VEHICLE LOCATION HISTORY (historical location updates)
-- ---------------------------------------------------------------------------
CREATE TABLE vehicle_location_history (
  id          CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  vehicle_id  CHAR(36) NOT NULL,
  latitude    DECIMAL(10, 8) NOT NULL,
  longitude   DECIMAL(11, 8) NOT NULL,
  accuracy    DECIMAL(5, 2),
  source      ENUM('gps', 'manual', 'mobile') NOT NULL DEFAULT 'manual',
  recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_location_history_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- 12. TRIP ROUTES (GPS route history for active/completed trips)
-- ---------------------------------------------------------------------------
CREATE TABLE trip_routes (
  id           CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  trip_id      CHAR(36) NOT NULL,
  latitude     DECIMAL(10, 8) NOT NULL,
  longitude    DECIMAL(11, 8) NOT NULL,
  recorded_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sequence     INT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT fk_trip_routes_trip FOREIGN KEY (trip_id) REFERENCES active_trips(id)
) ENGINE=InnoDB;

-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX idx_users_username      ON users(username);
CREATE INDEX idx_users_role          ON users(role);
CREATE INDEX idx_users_is_active     ON users(is_active);

CREATE INDEX idx_vehicles_plate      ON vehicles(plate_number);
CREATE INDEX idx_vehicles_status     ON vehicles(status);
CREATE INDEX idx_vehicles_department ON vehicles(department);
CREATE INDEX idx_vehicles_is_deleted ON vehicles(is_deleted);

CREATE INDEX idx_reservations_vehicle ON trip_reservations(vehicle_id);
CREATE INDEX idx_reservations_status  ON trip_reservations(status);
CREATE INDEX idx_reservations_depart  ON trip_reservations(departure_date);

CREATE INDEX idx_active_trips_status  ON active_trips(status);

CREATE INDEX idx_maintenance_vehicle ON maintenance_records(vehicle_id);

CREATE INDEX idx_documents_reservation ON trip_documents(reservation_id);
CREATE INDEX idx_documents_type        ON trip_documents(document_type);
CREATE INDEX idx_documents_status      ON trip_documents(status);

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
-- COMMENTS
-- ============================================================================
ALTER TABLE users COMMENT 'System users with role-based access control.';
ALTER TABLE vehicles COMMENT 'Fleet vehicle inventory (soft-deleted).';
ALTER TABLE trip_reservations COMMENT 'Vehicle booking / trip reservation records.';
ALTER TABLE active_trips COMMENT 'Currently active trips for monitoring view.';
ALTER TABLE maintenance_records COMMENT 'Vehicle maintenance and service history.';
ALTER TABLE trip_documents COMMENT 'Generated trip documents (ticket, checklist, inspection).';
ALTER TABLE audit_logs COMMENT 'Immutable audit trail of all system actions.';