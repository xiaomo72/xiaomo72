-- 《鲸渊搜打撤》Cloudflare D1 数据库表结构
-- 注：worker.js 在首次请求时也会自动建表，无需担心忘执行 SQL

CREATE TABLE IF NOT EXISTS players (
  username TEXT PRIMARY KEY,
  pass_salt TEXT NOT NULL,
  pass_hash TEXT NOT NULL,
  token TEXT NOT NULL,
  save_json TEXT NOT NULL,
  skin_id TEXT DEFAULT 'azure',
  money INTEGER DEFAULT 0,
  stash_value INTEGER DEFAULT 0,
  total_wealth INTEGER DEFAULT 0,
  best_run INTEGER DEFAULT 0,
  extracts INTEGER DEFAULT 0,
  kills INTEGER DEFAULT 0,
  discovered_count INTEGER DEFAULT 0,
  updated_at INTEGER NOT NULL,
  last_seen_at INTEGER DEFAULT 0,
  corn_cash_claimed_at INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_players_wealth ON players(total_wealth DESC);
CREATE INDEX IF NOT EXISTS idx_players_best_run ON players(best_run DESC);
CREATE INDEX IF NOT EXISTS idx_players_discovered ON players(discovered_count DESC);
CREATE INDEX IF NOT EXISTS idx_players_last_seen ON players(last_seen_at DESC);

CREATE TABLE IF NOT EXISTS presence (
  client_id TEXT PRIMARY KEY,
  username TEXT DEFAULT '',
  nickname TEXT DEFAULT '',
  skin_id TEXT DEFAULT 'azure',
  status TEXT DEFAULT 'lobby',
  last_seen INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_presence_last_seen ON presence(last_seen DESC);
