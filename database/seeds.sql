-- ============================================================================
-- VISTA — Seed Data (development / demo only)
-- Passwords are hashed with bcrypt. In production, change all default passwords.
-- ============================================================================

-- Users (passwords: Administrator=12345, Personnel=12345 — change in production)
INSERT INTO users (username, password_hash, role, full_name, employee_id, email, department) VALUES
  ('admin',  '$2b$10$R3fZ7vL9mN2pQ4wX6yB8uO1cD3eF5gH7iJ9kL0mN2oP4qR6sT8u', 'Administrator', 'Janine Dela Cruz', 'P3-00218', 'janine.delacruz@panelco3.org', 'General Services'),
  ('personnel', '$2b$10$R3fZ7vL9mN2pQ4wX6yB8uO1cD3eF5gH7iJ9kL0mN2oP4qR6sT8u', 'Personnel', 'Miguel Santos', 'P3-00345', 'miguel.santos@panelco3.org', 'Transport');

-- Vehicles
INSERT INTO vehicles (name, make, model, plate_number, vehicle_type, department, status, distance_km, image_code, year_model, color, fuel_type, seating_capacity, assigned_custodian, `condition`, created_by) VALUES
  ('Toyota HiAce Commuter', 'Toyota', 'HiAce', 'SAB 2147', 'Passenger Van', 'Operations', 'Available', 48230, 'TH', 2020, 'White', 'Diesel', 14, 'Miguel Santos', 'Good', (SELECT id FROM users WHERE username = 'admin')),
  ('Isuzu D-Max LS', 'Isuzu', 'D-Max', 'CBN 8342', 'Utility Pickup', 'Engineering', 'In Transit', 35894, 'ID', 2019, 'Silver', 'Diesel', 5, 'Antonio Reyes', 'Good', (SELECT id FROM users WHERE username = 'admin')),
  ('Toyota Innova', 'Toyota', 'Innova', 'NCP 5271', 'MPV', 'General Services', 'Reserved', 51207, 'TI', 2021, 'White', 'Diesel', 7, 'Rosa Bautista', 'Good', (SELECT id FROM users WHERE username = 'admin')),
  ('Mitsubishi L300', 'Mitsubishi', 'L300', 'DGT 1964', 'Utility Van', 'Warehouse', 'Maintenance', 72510, 'ML', 2018, 'White', 'Diesel', 10, NULL, 'Fair', (SELECT id FROM users WHERE username = 'admin')),
  ('Toyota Hilux', 'Toyota', 'Hilux', 'NBO 4831', 'Pickup Truck', 'Operations', 'Available', 29450, 'TH', 2022, 'Red', 'Diesel', 5, NULL, 'Good', (SELECT id FROM users WHERE username = 'admin')),
  ('Toyota Hiace', 'Toyota', 'Hiace', 'NCR 7218', 'Passenger Van', 'Operations', 'Available', 41020, 'TH', 2020, 'White', 'Diesel', 14, NULL, 'Good', (SELECT id FROM users WHERE username = 'admin')),
  ('Mitsubishi Montero', 'Mitsubishi', 'Montero', 'NIA 3056', 'SUV', 'Engineering', 'In Use', 61800, 'MM', 2019, 'Black', 'Diesel', 7, NULL, 'Good', (SELECT id FROM users WHERE username = 'admin')),
  ('Nissan Urvan Premium', 'Nissan', 'Urvan', 'VCB 9321', 'Passenger Van', 'Logistics', 'Available', 38750, 'NU', 2021, 'White', 'Diesel', 15, NULL, 'Good', (SELECT id FROM users WHERE username = 'admin'));

-- Checklist items (26-item vehicle inspection)
INSERT INTO checklist_items (item_no, label, category) VALUES
  (1,  'Engine oil level', 'Engine'),
  (2,  'Coolant level', 'Engine'),
  (3,  'Brake fluid level', 'Brakes'),
  (4,  'Power steering fluid', 'Steering'),
  (5,  'Windshield washer fluid', 'Visibility'),
  (6,  'Battery terminals', 'Electrical'),
  (7,  'Tire pressure (front L)', 'Tires'),
  (8,  'Tire pressure (front R)', 'Tires'),
  (9,  'Tire pressure (rear L)', 'Tires'),
  (10, 'Tire pressure (rear R)', 'Tires'),
  (11, 'Spare tire condition', 'Tires'),
  (12, 'Lights — headlights', 'Lighting'),
  (13, 'Lights — brake lights', 'Lighting'),
  (14, 'Lights — turn signals', 'Lighting'),
  (15, 'Wipers condition', 'Visibility'),
  (16, 'Horn operation', 'Electrical'),
  (17, 'Seat belts', 'Safety'),
  (18, 'Fire extinguisher', 'Safety'),
  (19, 'Early warning device', 'Safety'),
  (20, 'Cleanliness — interior', 'Interior'),
  (21, 'Cleanliness — exterior', 'Interior'),
  (22, 'Dashboard indicators', 'Electrical'),
  (23, 'Air conditioning', 'Comfort'),
  (24, 'Audio system', 'Comfort'),
  (25, 'Documentation (CR, OR)', 'Documents'),
  (26, 'Overall roadworthiness', 'General');

-- Sample trip reservation
INSERT INTO trip_reservations (vehicle_id, driver_name, driver_id, destination, purpose, departure_date, return_date, departure_time, return_time, status, created_by)
SELECT v.id, 'Janine Dela Cruz', 'P3-00218', 'Guimba Service Area', 'Field inspection', CURRENT_DATE + 1, CURRENT_DATE + 1, '07:30', '17:00', 'Confirmed', u.id
FROM vehicles v, users u
WHERE v.plate_number = 'SAB 2147' AND u.username = 'admin';