-- Dedicated NEW D1 database only; do not apply to existing draw storage.
CREATE TABLE IF NOT EXISTS support_general (
 id TEXT PRIMARY KEY, category TEXT NOT NULL CHECK(category IN ('display','data','suggestion')),
 screen TEXT NOT NULL, message TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS support_rights (
 id TEXT PRIMARY KEY, category TEXT NOT NULL CHECK(category IN ('access','correct-delete','stop','other')),
 message TEXT NOT NULL, receipt_digest TEXT NOT NULL, created_at INTEGER NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('received','verification','verified','completed','closed'))
) STRICT;
CREATE INDEX IF NOT EXISTS general_expiry ON support_general(expires_at);
CREATE TABLE IF NOT EXISTS support_rate (
 bucket INTEGER NOT NULL, action TEXT NOT NULL, count INTEGER NOT NULL CHECK(count >= 1),
 PRIMARY KEY(bucket, action)
) STRICT;
