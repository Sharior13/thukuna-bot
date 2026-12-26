const fs = require('node:fs');
const path = require('node:path');

function migrate(db, dir = path.join(__dirname, 'migrations')) {
  db.exec(
    'CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at INTEGER NOT NULL)',
  );
  const applied = new Set(db.prepare('SELECT version FROM schema_migrations').pluck().all());
  for (const file of fs.readdirSync(dir).sort()) {
    const version = Number.parseInt(file, 10);
    if (applied.has(version)) continue;
    db.transaction(() => {
      db.exec(fs.readFileSync(path.join(dir, file), 'utf8'));
      db.prepare('INSERT INTO schema_migrations VALUES (?, ?)').run(version, Date.now());
    })();
  }
}

module.exports = { migrate };
