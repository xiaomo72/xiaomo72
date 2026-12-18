CREATE TABLE IF NOT EXISTS discord_identity_link (
  discord_id TEXT PRIMARY KEY NOT NULL,
  username TEXT NOT NULL UNIQUE REFERENCES players(username) ON DELETE CASCADE,
  linked_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS discord_oauth_intent (
  state_hash TEXT PRIMARY KEY NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('bind','login')),
  username TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  challenge TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_discord_oauth_exp ON discord_oauth_intent(expires_at);
