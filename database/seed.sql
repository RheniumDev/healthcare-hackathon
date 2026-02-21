-- =========================================================
-- Seed Data: 20 Central Chennai Hospitals + Resource Data
-- Sub-zone: Egmore, T.Nagar, Nungambakkam, Royapettah,
--           Mylapore, Triplicane, Teynampet, Alwarpet
-- Types: multispecialty, specialty, general, clinic
-- =========================================================

-- ---------------------------------------------------------
-- Insert 20 hospitals in Central Chennai with accurate coords
-- ---------------------------------------------------------
INSERT INTO hospitals (id, name, lat, lng, trauma_capable, hospital_type) VALUES
-- Multispecialty (major trauma + ICU capability)
('a1000000-0000-0000-0000-000000000001', 'Apollo Hospital Greams Road',         13.0604, 80.2496, TRUE,  'multispecialty'),
('a1000000-0000-0000-0000-000000000002', 'Kauvery Hospital Alwarpet',            13.0337, 80.2512, TRUE,  'multispecialty'),
('a1000000-0000-0000-0000-000000000003', 'SIMS Hospital Vadapalani',             13.0520, 80.2164, TRUE,  'multispecialty'),
('a1000000-0000-0000-0000-000000000004', 'MGM Healthcare Nelson Manickam Rd',    13.0740, 80.2230, TRUE,  'multispecialty'),
('a1000000-0000-0000-0000-000000000005', 'Billroth Hospital R.A. Puram',         13.0310, 80.2580, TRUE,  'multispecialty'),

-- Specialty (focused departments, some trauma)
('a1000000-0000-0000-0000-000000000006', 'Dr. Mehta Hospitals Chetpet',          13.0708, 80.2455, FALSE, 'specialty'),
('a1000000-0000-0000-0000-000000000007', 'Madras Medical Mission Mogappair',     13.0900, 80.2095, TRUE,  'specialty'),
('a1000000-0000-0000-0000-000000000008', 'Vijaya Hospital Vadapalani',           13.0510, 80.2120, FALSE, 'specialty'),
('a1000000-0000-0000-0000-000000000009', 'Kanchi Kamakoti CHILDS Trust Nagar',   13.0330, 80.2653, FALSE, 'specialty'),
('a1000000-0000-0000-0000-000000000010', 'Sundaram Medical Foundation Anna Ngr', 13.0516, 80.2115, FALSE, 'specialty'),

-- Government / General (high load, trauma capable)
('a1000000-0000-0000-0000-000000000011', 'Rajiv Gandhi Govt General Hospital',   13.0788, 80.2745, TRUE,  'government'),
('a1000000-0000-0000-0000-000000000012', 'Govt Kilpauk Medical College Hosp',    13.0847, 80.2387, TRUE,  'government'),
('a1000000-0000-0000-0000-000000000013', 'Govt Royapettah Hospital',             13.0515, 80.2612, TRUE,  'government'),
('a1000000-0000-0000-0000-000000000014', 'ESI Hospital Teynampet',               13.0440, 80.2480, FALSE, 'general'),
('a1000000-0000-0000-0000-000000000015', 'CSI Kalyani Hospital Mylapore',        13.0350, 80.2690, FALSE, 'general'),

-- Clinics (small, no ICU, no trauma — for stable/minor cases)
('a1000000-0000-0000-0000-000000000016', 'Prashanth Clinic T. Nagar',            13.0410, 80.2340, FALSE, 'clinic'),
('a1000000-0000-0000-0000-000000000017', 'MedAll Diagnostics Nungambakkam',      13.0620, 80.2390, FALSE, 'clinic'),
('a1000000-0000-0000-0000-000000000018', 'Rela Clinic Royapettah',               13.0530, 80.2630, FALSE, 'clinic'),
('a1000000-0000-0000-0000-000000000019', 'Ganga Clinic Triplicane',              13.0590, 80.2750, FALSE, 'clinic'),
('a1000000-0000-0000-0000-000000000020', 'KK Nagar Health Centre',               13.0390, 80.2170, FALSE, 'clinic');

-- ---------------------------------------------------------
-- Resource data matched to hospital type:
--   multispecialty: high ICU, full blood bank, specialists
--   specialty:     moderate ICU, partial blood, niche specialist
--   government:    large ICU capacity but high load
--   general:       small ICU, basic blood supply
--   clinic:        zero ICU, minimal/no blood, no specialists
-- ---------------------------------------------------------
INSERT INTO resources (hospital_id, icu_available, icu_total, blood_o_pos, blood_a_pos, blood_b_pos, blood_ab_pos, specialist_neuro, specialist_cardiac, emergency_load) VALUES
-- Multispecialty
('a1000000-0000-0000-0000-000000000001',  8, 20, 15, 10,  8,  4, TRUE,  TRUE,  'medium'),
('a1000000-0000-0000-0000-000000000002',  6, 18, 12,  8,  7,  3, FALSE, TRUE,  'medium'),
('a1000000-0000-0000-0000-000000000003',  9, 22, 14, 10,  9,  5, TRUE,  TRUE,  'low'),
('a1000000-0000-0000-0000-000000000004', 10, 24, 16, 12, 10,  5, TRUE,  TRUE,  'low'),
('a1000000-0000-0000-0000-000000000005',  5, 14,  9,  7,  6,  3, FALSE, TRUE,  'medium'),

-- Specialty
('a1000000-0000-0000-0000-000000000006',  2,  8,  5,  3,  4,  1, TRUE,  FALSE, 'low'),
('a1000000-0000-0000-0000-000000000007',  7, 12, 10,  8,  6,  4, FALSE, TRUE,  'low'),
('a1000000-0000-0000-0000-000000000008',  3, 10,  6,  4,  5,  2, FALSE, FALSE, 'medium'),
('a1000000-0000-0000-0000-000000000009',  4, 10,  5,  4,  3,  2, TRUE,  FALSE, 'low'),
('a1000000-0000-0000-0000-000000000010',  4, 12,  7,  5,  4,  2, TRUE,  FALSE, 'low'),

-- Government / General
('a1000000-0000-0000-0000-000000000011',  3, 20, 10,  6,  8,  2, TRUE,  FALSE, 'high'),
('a1000000-0000-0000-0000-000000000012',  3, 12,  7,  5,  6,  2, FALSE, FALSE, 'high'),
('a1000000-0000-0000-0000-000000000013',  4, 15,  8,  5,  6,  2, FALSE, FALSE, 'high'),
('a1000000-0000-0000-0000-000000000014',  2,  6,  4,  3,  3,  1, FALSE, FALSE, 'medium'),
('a1000000-0000-0000-0000-000000000015',  1,  4,  3,  2,  2,  1, FALSE, FALSE, 'medium'),

-- Clinics (no ICU, minimal blood, no specialists)
('a1000000-0000-0000-0000-000000000016',  0,  0,  1,  0,  1,  0, FALSE, FALSE, 'low'),
('a1000000-0000-0000-0000-000000000017',  0,  0,  0,  1,  0,  0, FALSE, FALSE, 'low'),
('a1000000-0000-0000-0000-000000000018',  0,  0,  1,  1,  0,  0, FALSE, FALSE, 'low'),
('a1000000-0000-0000-0000-000000000019',  0,  0,  0,  0,  1,  0, FALSE, FALSE, 'medium'),
('a1000000-0000-0000-0000-000000000020',  0,  0,  1,  0,  0,  0, FALSE, FALSE, 'low');
