-- EventPass Sprint 1 schema (demo). Applied by db/seed.js after dropping tables.
CREATE TABLE IF NOT EXISTS events (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  event_date  TEXT NOT NULL,            -- YYYY-MM-DD
  start_time  TEXT,                     -- HH:MM
  venue       TEXT NOT NULL,
  description TEXT,
  is_sample   INTEGER NOT NULL DEFAULT 1 CHECK (is_sample IN (0, 1))
);

CREATE TABLE IF NOT EXISTS agenda_sessions (
  id          INTEGER PRIMARY KEY,
  event_id    INTEGER NOT NULL REFERENCES events(id),
  start_time  TEXT NOT NULL,            -- HH:MM
  title       TEXT NOT NULL,
  sort_order  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS registrations (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  registration_id TEXT NOT NULL UNIQUE, -- EP-0001
  event_id        INTEGER NOT NULL REFERENCES events(id),
  name            TEXT NOT NULL,
  email           TEXT NOT NULL UNIQUE, -- trimmed, lowercase
  phone           TEXT NOT NULL,
  company         TEXT NOT NULL,
  created_at      TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
