-- M01: no identity, IP, story, device, referrer or raw token.
CREATE TABLE IF NOT EXISTS campaign_touches (
  id TEXT PRIMARY KEY,
  placement TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  claimed_at INTEGER
);
CREATE INDEX IF NOT EXISTS campaign_touches_expiry ON campaign_touches(expires_at);
CREATE TABLE IF NOT EXISTS campaign_handoffs (
  hash TEXT PRIMARY KEY,
  touch_id TEXT NOT NULL REFERENCES campaign_touches(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS campaign_handoffs_expiry ON campaign_handoffs(expires_at);
