-- 《潮塔回响》独立跨设备云存档表（完全隔离，不修改主游戏 players.save_json）
-- 注：worker.js 在首次请求时也会通过 ensureSchema 自动建表

CREATE TABLE IF NOT EXISTS chaota_saves (
  username TEXT PRIMARY KEY,
  save_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_chaota_saves_updated ON chaota_saves(updated_at DESC);
