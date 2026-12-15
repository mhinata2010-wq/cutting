CREATE TABLE users (id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE);
CREATE TABLE pairings (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, claimed_device TEXT);
CREATE TABLE devices (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), token_hash TEXT NOT NULL UNIQUE, source TEXT NOT NULL CHECK(source IN ('simulator','device')), last_seen TEXT, last_sync TEXT, revoked INTEGER NOT NULL DEFAULT 0);
CREATE TABLE activity_sessions (device_id TEXT NOT NULL REFERENCES devices(id), session_id TEXT NOT NULL, date TEXT NOT NULL, minutes INTEGER NOT NULL CHECK(minutes BETWEEN 1 AND 120), PRIMARY KEY(device_id,session_id));
CREATE INDEX devices_owner ON devices(user_id, source);
CREATE INDEX session_date ON activity_sessions(date);
