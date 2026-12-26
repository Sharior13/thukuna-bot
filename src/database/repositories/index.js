function createRepository(db) {
  const insertMessage = db.prepare(
    `INSERT OR IGNORE INTO messages VALUES (@id, @channelId, @createdAt, @content, @embeds)`,
  );
  const insertEvent = db.prepare(
    `INSERT OR IGNORE INTO events
       (message_id, event_index, type, occurred_at, player_key, player_name, data)
     VALUES (@messageId, @index, @type, @occurredAt, @playerKey, @playerName, @data)`,
  );
  const saveProgress = db.prepare(
    `INSERT INTO channel_progress VALUES (?, ?, ?, ?)
     ON CONFLICT (channel_id) DO UPDATE SET last_message_id = excluded.last_message_id,
       backfill_done = max(backfill_done, excluded.backfill_done), updated_at = excluded.updated_at`,
  );

  function insert(messages, events) {
    for (const m of messages) insertMessage.run({ ...m, embeds: JSON.stringify(m.embeds) });
    for (const e of events) {
      insertEvent.run({
        ...e,
        playerKey: e.playerName?.toLowerCase() ?? null,
        playerName: e.playerName ?? null,
        data: JSON.stringify(e.data ?? {}),
      });
    }
  }

  return {
    getSetting: (key) => db.prepare('SELECT value FROM settings WHERE key = ?').pluck().get(key),
    setSetting: (key, value) =>
      db.prepare('INSERT OR REPLACE INTO settings VALUES (?, ?)').run(key, value),
    getProgress: (channelId) =>
      db.prepare('SELECT * FROM channel_progress WHERE channel_id = ?').get(channelId),
    saveBatch: db.transaction((channelId, messages, events, lastId, done) => {
      insert(messages, events);
      saveProgress.run(channelId, lastId, done ? 1 : 0, Date.now());
    }),

    /** Events oldest first, optionally limited to some types. */
    getEvents(...types) {
      const where = types.length ? `WHERE type IN (${types.map(() => '?')})` : '';
      return db
        .prepare(
          `SELECT type, occurred_at AS at, player_key AS key, player_name AS name, data FROM events
           ${where} ORDER BY occurred_at, length(message_id), message_id, event_index`,
        )
        .all(...types)
        .map((row) => ({ ...row, data: JSON.parse(row.data) }));
    },

    importLinks: db.transaction((links) => {
      db.prepare('DELETE FROM imported_links').run();
      const add = db.prepare('INSERT INTO imported_links VALUES (?, ?, ?)');
      for (const [discordId, uuid] of links) add.run(discordId, uuid, Date.now());
    }),
    getImportedLink: (discordId) =>
      db.prepare('SELECT * FROM imported_links WHERE discord_id = ?').get(discordId),
    /** Every spelling of every player name seen. */
    getNames: () =>
      db
        .prepare('SELECT DISTINCT player_name FROM events WHERE player_name IS NOT NULL')
        .pluck()
        .all(),

    /** The avatar address on a player's newest in-game message. */
    getIconUrl(key) {
      const row = db
        .prepare(
          `SELECT m.embeds, e.event_index AS i FROM events e JOIN messages m USING (message_id)
           WHERE e.player_key = ? AND e.type IN ('join', 'leave', 'death', 'advancement')
           ORDER BY e.occurred_at DESC, length(m.message_id) DESC, m.message_id DESC LIMIT 1`,
        )
        .get(key);
      return row ? JSON.parse(row.embeds)[row.i]?.author?.icon_url : undefined;
    },

    findPlayer: (name) =>
      db
        .prepare(
          `SELECT player_key AS key, player_name AS name FROM events
           WHERE player_key = ? ORDER BY occurred_at DESC LIMIT 1`,
        )
        .get(name.toLowerCase()),

    reparse: db.transaction((parse) => {
      db.prepare('DELETE FROM events').run();
      const rows = db.prepare('SELECT * FROM messages').all();
      for (const r of rows) {
        const message = {
          id: r.message_id,
          createdAt: r.created_at,
          content: r.content,
          embeds: JSON.parse(r.embeds),
        };
        insert([], parse(message));
      }
      return rows.length;
    }),
  };
}

module.exports = { createRepository };
