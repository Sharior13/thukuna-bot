CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE TABLE channel_progress (
  channel_id      TEXT PRIMARY KEY,
  last_message_id TEXT,
  backfill_done   INTEGER NOT NULL DEFAULT 0,
  updated_at      INTEGER NOT NULL
);

CREATE TABLE messages (
  message_id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  content    TEXT,
  embeds     TEXT
);

CREATE TABLE events (
  id          INTEGER PRIMARY KEY,
  message_id  TEXT NOT NULL REFERENCES messages(message_id),
  event_index INTEGER NOT NULL,
  type        TEXT NOT NULL,
  occurred_at INTEGER NOT NULL,
  player_key  TEXT,
  player_name TEXT,
  data        TEXT NOT NULL,
  UNIQUE (message_id, event_index)
);
CREATE INDEX events_type_player ON events (type, player_key, occurred_at);
CREATE INDEX events_time ON events (occurred_at, message_id);
