CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS coaches(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(120) NOT NULL UNIQUE, title VARCHAR(120) NOT NULL,
 bio TEXT NOT NULL DEFAULT '', specialties TEXT[] NOT NULL DEFAULT '{}', experience_years INT NOT NULL DEFAULT 0,
 rating NUMERIC(2,1) NOT NULL DEFAULT 5 CHECK(rating BETWEEN 0 AND 5), hourly_rate INT NOT NULL CHECK(hourly_rate>=0),
 image_url TEXT NOT NULL, is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS workout_plans(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(160) NOT NULL UNIQUE, goal VARCHAR(30) NOT NULL,
 level VARCHAR(30) NOT NULL, days_per_week INT NOT NULL CHECK(days_per_week BETWEEN 1 AND 7),
 description TEXT NOT NULL, equipment VARCHAR(30) NOT NULL DEFAULT 'full gym', schedule JSONB NOT NULL DEFAULT '[]'
);
CREATE TABLE IF NOT EXISTS coaching_bookings(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), coach_id UUID NOT NULL REFERENCES coaches(id),
 member_name VARCHAR(120) NOT NULL, email VARCHAR(255) NOT NULL, session_date DATE NOT NULL,
 session_time TIME NOT NULL, session_type VARCHAR(60) NOT NULL, notes TEXT NOT NULL DEFAULT '',
 status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK(status IN('pending','confirmed','cancelled','completed')),
 created_at TIMESTAMPTZ DEFAULT NOW(), UNIQUE(coach_id,session_date,session_time)
);
CREATE INDEX IF NOT EXISTS idx_bookings_email ON coaching_bookings(email);
