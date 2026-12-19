-- 《潮塔回响》全服排行榜与每日挑战今日榜索引列（基于 chaota_saves 独立扩展）
-- 注：worker.js 的 ensureSchema 也会自动补齐缺失列与索引

ALTER TABLE chaota_saves ADD COLUMN best_score INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chaota_saves ADD COLUMN won_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chaota_saves ADD COLUMN max_abyss INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chaota_saves ADD COLUMN best_floor INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chaota_saves ADD COLUMN bank_pearls INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chaota_saves ADD COLUMN ach_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chaota_saves ADD COLUMN best_hero INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chaota_saves ADD COLUMN daily_key INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chaota_saves ADD COLUMN daily_score INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chaota_saves ADD COLUMN daily_hero INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chaota_saves ADD COLUMN daily_floor INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chaota_saves ADD COLUMN daily_result TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_chaota_score ON chaota_saves(best_score DESC, won_count DESC, best_floor DESC, username ASC);
CREATE INDEX IF NOT EXISTS idx_chaota_abyss ON chaota_saves(max_abyss DESC, won_count DESC, best_score DESC, username ASC);
CREATE INDEX IF NOT EXISTS idx_chaota_daily ON chaota_saves(daily_key, daily_score DESC, daily_floor DESC, updated_at ASC);
