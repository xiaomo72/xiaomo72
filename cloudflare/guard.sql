-- Apply after the game schema. This migration grants no admin rights.
CREATE INDEX IF NOT EXISTS player_sessions_lookup ON players(token);
CREATE TABLE IF NOT EXISTS guard_state(
 username TEXT PRIMARY KEY, frozen INTEGER NOT NULL DEFAULT 0, hidden INTEGER NOT NULL DEFAULT 0,
 review INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 0
);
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

-- Keep one receipt per cat encounter even after fish are traded.
CREATE TABLE IF NOT EXISTS guard_cat_claim(username TEXT NOT NULL, receipt TEXT NOT NULL,
 PRIMARY KEY(username,receipt));
CREATE TRIGGER IF NOT EXISTS guard_cat_receipt AFTER UPDATE OF save_json ON players
WHEN NEW.save_json!=OLD.save_json AND instr(NEW.save_json,'cat_')>0
BEGIN
 INSERT INTO guard_cat_claim(username,receipt)
 SELECT NEW.username,json_extract(j.value,'$.uid') FROM json_each(NEW.save_json,'$.stash') j
 WHERE json_extract(j.value,'$.id')='songfish' AND json_extract(j.value,'$.uid') GLOB 'cat_*_0'
 AND NOT EXISTS(SELECT 1 FROM json_each(OLD.save_json,'$.stash') old_item
 WHERE json_extract(old_item.value,'$.uid')=json_extract(j.value,'$.uid'));
END;
