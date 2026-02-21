-- =========================================================
-- Smart Emergency Routing Engine
-- Database Schema for Supabase (PostgreSQL)
-- =========================================================

-- Drop existing tables (safe re-run)
DROP TABLE IF EXISTS resources;
DROP TABLE IF EXISTS hospitals;

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------
-- Table: hospitals
-- Core hospital identity and location data
-- ---------------------------------------------------------
CREATE TABLE hospitals (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    lat             DOUBLE PRECISION NOT NULL,
    lng             DOUBLE PRECISION NOT NULL,
    trauma_capable  BOOLEAN NOT NULL DEFAULT FALSE,
    hospital_type   TEXT NOT NULL DEFAULT 'general'
        CHECK (hospital_type IN ('general', 'specialty', 'multispecialty', 'government', 'clinic'))
);

-- ---------------------------------------------------------
-- Table: resources
-- Real-time resource availability per hospital
-- ---------------------------------------------------------
CREATE TABLE resources (
    hospital_id         UUID PRIMARY KEY REFERENCES hospitals(id) ON DELETE CASCADE,
    icu_available       INT NOT NULL DEFAULT 0,
    icu_total           INT NOT NULL DEFAULT 0,
    blood_o_pos         INT NOT NULL DEFAULT 0,
    blood_a_pos         INT NOT NULL DEFAULT 0,
    blood_b_pos         INT NOT NULL DEFAULT 0,
    blood_ab_pos        INT NOT NULL DEFAULT 0,
    specialist_neuro    BOOLEAN NOT NULL DEFAULT FALSE,
    specialist_cardiac  BOOLEAN NOT NULL DEFAULT FALSE,
    emergency_load      TEXT NOT NULL DEFAULT 'low'
        CHECK (emergency_load IN ('low', 'medium', 'high')),
    last_updated        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------
-- Indexes for query performance
-- ---------------------------------------------------------
CREATE INDEX idx_hospitals_location ON hospitals (lat, lng);
CREATE INDEX idx_resources_load ON resources (emergency_load);
