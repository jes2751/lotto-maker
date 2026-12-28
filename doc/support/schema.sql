-- Dedicated NEW D1 database only; do not apply to existing draw storage.
CREATE TABLE IF NOT EXISTS support_general (
 id TEXT PRIMARY KEY, category TEXT NOT NULL CHECK(category IN ('display','data','suggestion')),
 screen TEXT NOT NULL, message TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS support_rights (
 id TEXT PRIMARY KEY, category TEXT NOT NULL CHECK(category IN ('access','correct-delete','stop','withdraw-consent','other')),
 message TEXT NOT NULL, receipt_digest TEXT NOT NULL, created_at INTEGER NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('received','verification','verified','completed','denied')), updated_at INTEGER NOT NULL

) STRICT;
CREATE INDEX IF NOT EXISTS rights_order ON support_rights(created_at,id);
CREATE INDEX IF NOT EXISTS general_order ON support_general(created_at,id);
CREATE INDEX IF NOT EXISTS general_expiry ON support_general(expires_at);
CREATE TABLE IF NOT EXISTS support_rate (
 bucket INTEGER NOT NULL, action TEXT NOT NULL, count INTEGER NOT NULL CHECK(count >= 1),
 PRIMARY KEY(bucket, action)
) STRICT;

CREATE TABLE IF NOT EXISTS support_token_claim (
 digest TEXT PRIMARY KEY, expires_at INTEGER NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS token_expiry ON support_token_claim(expires_at);
-- No message, identities or receipt credentials are copied to this audit table.
CREATE TABLE IF NOT EXISTS support_rights_audit (
 id INTEGER PRIMARY KEY, request_id TEXT NOT NULL,
 from_status TEXT NOT NULL, to_status TEXT NOT NULL, changed_at INTEGER NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS audit_request_order ON support_rights_audit(request_id,id);
CREATE TRIGGER IF NOT EXISTS rights_audit_transition AFTER UPDATE OF status ON support_rights
WHEN OLD.status <> NEW.status
BEGIN
 INSERT INTO support_rights_audit(request_id,from_status,to_status,changed_at)
 VALUES(NEW.id, OLD.status, NEW.status, NEW.updated_at);
END;
