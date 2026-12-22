CREATE TABLE IF NOT EXISTS discord_identity_link (
  discord_id TEXT PRIMARY KEY NOT NULL,
  username TEXT NOT NULL UNIQUE REFERENCES players(username) ON DELETE CASCADE,
  linked_at INTEGER NOT NULL
);
-- Recovery keeps the original Discord login and both players' saves intact.
CREATE TABLE IF NOT EXISTS discord_legacy_profile (
  discord_id TEXT PRIMARY KEY NOT NULL REFERENCES discord_identity_link(discord_id) ON DELETE CASCADE,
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
CREATE TABLE IF NOT EXISTS hub_avatar (
  username TEXT PRIMARY KEY NOT NULL REFERENCES players(username) ON DELETE CASCADE,
  avatar TEXT NOT NULL CHECK (avatar IN ('whale','coral','star','moon')),
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS hub_discord_avatar (
  username TEXT PRIMARY KEY NOT NULL REFERENCES discord_identity_link(username) ON DELETE CASCADE,
  avatar_hash TEXT,
  follow_discord INTEGER NOT NULL DEFAULT 1 CHECK (follow_discord IN (0,1)),
  discord_username TEXT NOT NULL DEFAULT '',
  discord_global_name TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL DEFAULT 0
);
