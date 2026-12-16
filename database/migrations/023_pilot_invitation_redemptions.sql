CREATE TABLE IF NOT EXISTS pilot_invitation_redemptions (
  nonce_hash TEXT PRIMARY KEY,
  expires_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS pilot_invitation_expiry ON pilot_invitation_redemptions(expires_at);
