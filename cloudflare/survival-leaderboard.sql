-- 《逆潮警报｜霜鲸港失压泵站》全服排行榜独立表结构
-- 注：worker.js 的 ensureSchema 也会自动创建表与索引

CREATE TABLE IF NOT EXISTS survival_scores (
  username TEXT PRIMARY KEY,
  best_score INTEGER NOT NULL DEFAULT 0,
  best_hard_score INTEGER NOT NULL DEFAULT 0,
  best_heat INTEGER NOT NULL DEFAULT 0,
  best_pressure INTEGER NOT NULL DEFAULT 0,
  best_hero INTEGER NOT NULL DEFAULT 0,
  best_build TEXT NOT NULL DEFAULT '',
  rush_best_ms INTEGER NOT NULL DEFAULT 0,
  rush_hero INTEGER NOT NULL DEFAULT 0,
  daily_key INTEGER NOT NULL DEFAULT 0,
  daily_score INTEGER NOT NULL DEFAULT 0,
  daily_hero INTEGER NOT NULL DEFAULT 0,
  daily_win INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0,
  runs INTEGER NOT NULL DEFAULT 0,
  total_kills INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_survival_score ON survival_scores(best_score DESC, best_heat DESC, best_pressure DESC, username ASC);
CREATE INDEX IF NOT EXISTS idx_survival_heat ON survival_scores(best_heat DESC, best_pressure DESC, best_score DESC, username ASC);
CREATE INDEX IF NOT EXISTS idx_survival_rush ON survival_scores(rush_best_ms ASC, best_score DESC, username ASC);
CREATE INDEX IF NOT EXISTS idx_survival_daily ON survival_scores(daily_key, daily_score DESC, daily_win DESC, updated_at ASC);
