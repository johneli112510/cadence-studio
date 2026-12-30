-- Optional D1 foundation. No automatic registration or login.
CREATE TABLE users (
 id TEXT PRIMARY KEY NOT NULL, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 auth_subject TEXT UNIQUE, role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student','admin')),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','disabled')),
 created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
-- One active row per browser profile, shared by tabs. Replace expired or revoked
-- rows before admitting another browser. Never store the raw session token.
CREATE TABLE browser_sessions (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 slot INTEGER NOT NULL CHECK(slot IN (1,2)), browser_id TEXT NOT NULL,
 token_hash TEXT NOT NULL UNIQUE, last_seen INTEGER NOT NULL, expires_at INTEGER NOT NULL,
 revoked_at INTEGER, PRIMARY KEY(user_id,slot), UNIQUE(user_id,browser_id)
);
CREATE TABLE score_access (
 score_id TEXT PRIMARY KEY NOT NULL, access TEXT NOT NULL DEFAULT 'admin'
 CHECK(access IN ('admin','selected','registered','public'))
);
CREATE TABLE score_grants (
 score_id TEXT NOT NULL REFERENCES score_access(score_id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, PRIMARY KEY(score_id,user_id)
);
CREATE TABLE student_progress (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 item_id TEXT NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 updated_at INTEGER NOT NULL DEFAULT (unixepoch()), PRIMARY KEY(user_id,item_id)
);
