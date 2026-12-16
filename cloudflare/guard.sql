-- Apply after the game schema. This migration grants no admin rights.
CREATE INDEX IF NOT EXISTS player_sessions_lookup ON players(token);
CREATE TABLE IF NOT EXISTS guard_state(
 username TEXT PRIMARY KEY, frozen INTEGER NOT NULL DEFAULT 0, hidden INTEGER NOT NULL DEFAULT 0,
 review INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS guard_ops(
 id TEXT PRIMARY KEY, actor TEXT NOT NULL CHECK(actor='222'),username TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('freeze','unfreeze','hide','show','credit','clear')),
 amount INTEGER NOT NULL,reason TEXT NOT NULL,at INTEGER NOT NULL,
 CHECK((kind='credit' AND amount BETWEEN 1 AND 10000000) OR (kind!='credit' AND amount=0))
);
CREATE INDEX IF NOT EXISTS guard_ops_recent ON guard_ops(username,at);
CREATE TABLE IF NOT EXISTS guard_history(
 username TEXT NOT NULL,revision INTEGER NOT NULL,cash INTEGER,warehouse INTEGER,
 delta INTEGER,raids INTEGER,kills INTEGER,PRIMARY KEY(username,revision)
);
CREATE TABLE IF NOT EXISTS guard_backup(username TEXT PRIMARY KEY,revision INTEGER,save_json TEXT);
CREATE TRIGGER IF NOT EXISTS guard_account_lock BEFORE UPDATE OF save_json ON players
WHEN EXISTS(SELECT 1 FROM guard_state WHERE username=OLD.username AND frozen=1)
BEGIN SELECT RAISE(ABORT,'GUARD_FROZEN'); END;
CREATE TRIGGER IF NOT EXISTS guard_record AFTER UPDATE OF save_json ON players
WHEN NEW.updated_at>OLD.updated_at AND NEW.save_json!=OLD.save_json
BEGIN
 INSERT INTO guard_backup VALUES(OLD.username,OLD.updated_at,OLD.save_json)
 ON CONFLICT(username) DO UPDATE SET revision=excluded.revision,save_json=excluded.save_json;
 INSERT INTO guard_history VALUES(NEW.username,NEW.updated_at,NEW.money,NEW.stash_value,
 NEW.total_wealth-OLD.total_wealth,json_extract(NEW.save_json,'$.stats.raids'),NEW.kills);
 DELETE FROM guard_history WHERE username=NEW.username AND revision < (
 SELECT revision FROM guard_history WHERE username=NEW.username ORDER BY revision DESC LIMIT 1 OFFSET 99);
 INSERT INTO guard_state(username,review)
 SELECT NEW.username,1 WHERE NEW.total_wealth-OLD.total_wealth>50000000
 OR NEW.kills-OLD.kills>500 OR NEW.best_run>MAX(50000000,OLD.best_run)
 ON CONFLICT(username) DO UPDATE SET review=1;
END;
CREATE TRIGGER IF NOT EXISTS guard_apply AFTER INSERT ON guard_ops
BEGIN
 INSERT INTO guard_state(username,version) VALUES(NEW.username,0) ON CONFLICT DO NOTHING;
 UPDATE guard_state SET version=version+1,
 frozen=CASE NEW.kind WHEN 'freeze' THEN 1 WHEN 'unfreeze' THEN 0 ELSE frozen END,
 hidden=CASE NEW.kind WHEN 'hide' THEN 1 WHEN 'show' THEN 0 ELSE hidden END,
 review=CASE NEW.kind WHEN 'clear' THEN 0 ELSE review END
 WHERE username=NEW.username;
 UPDATE players SET money=money+NEW.amount,total_wealth=total_wealth+NEW.amount,
 save_json=json_set(save_json,'$.money',money+NEW.amount),updated_at=MAX(NEW.at,updated_at+1)
 WHERE username=NEW.username AND NEW.kind='credit';
END;
