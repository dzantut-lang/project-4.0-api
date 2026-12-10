CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(60) NOT NULL DEFAULT 'ATLETA 4.0',
  goal VARCHAR(100) NOT NULL DEFAULT 'Recomposição corporal',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL DEFAULT gen_random_uuid()::text,
  title VARCHAR(100) NOT NULL,
  minutes INTEGER NOT NULL CHECK(minutes BETWEEN 1 AND 600),
  notes TEXT NOT NULL DEFAULT '',
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  xp INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE workouts ADD COLUMN IF NOT EXISTS client_id TEXT NOT NULL DEFAULT gen_random_uuid()::text;
ALTER TABLE workouts ALTER COLUMN notes TYPE TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS workouts_user_client_idx ON workouts(user_id,client_id);
CREATE INDEX IF NOT EXISTS workouts_user_date_idx ON workouts(user_id,date DESC);
CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL DEFAULT gen_random_uuid()::text,
  weight NUMERIC(6,2), waist NUMERIC(6,2), fat NUMERIC(5,2), muscle NUMERIC(6,2),
  notes VARCHAR(2000) NOT NULL DEFAULT '',
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS client_id TEXT NOT NULL DEFAULT gen_random_uuid()::text;
CREATE UNIQUE INDEX IF NOT EXISTS assessments_user_client_idx ON assessments(user_id,client_id);
CREATE INDEX IF NOT EXISTS assessments_user_date_idx ON assessments(user_id,date DESC);
CREATE TABLE IF NOT EXISTS xp_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quest_key VARCHAR(100) NOT NULL,
  reason VARCHAR(160) NOT NULL,
  points INTEGER NOT NULL CHECK(points BETWEEN 1 AND 1000),
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id,quest_key)
);
