CREATE TABLE IF NOT EXISTS educator_applications (
 user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','verified','declined','revoked')),
 revision INTEGER NOT NULL DEFAULT 1,
 created_at BIGINT NOT NULL,
 reviewed_at BIGINT,
 reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
 decision_method TEXT CHECK(decision_method IN ('professional_reference','professional_register','insufficient_evidence','access_revoked'))
);
CREATE INDEX IF NOT EXISTS educator_application_queue ON educator_applications(status,created_at);
CREATE TABLE IF NOT EXISTS educator_documents (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('plan','scheme','resource','template','profile')),
 title TEXT NOT NULL,
 body TEXT NOT NULL,
 revision INTEGER NOT NULL DEFAULT 1,
 updated_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS educator_documents_owner ON educator_documents(user_id,kind,updated_at);
CREATE UNIQUE INDEX IF NOT EXISTS educator_profile_owner ON educator_documents(user_id) WHERE kind='profile';
