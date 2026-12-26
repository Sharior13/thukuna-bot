// Rebuilds events from stored messages. Stop the bot first.
const fs = require('node:fs');
const { openDatabase } = require('../src/database/connection');
const { createRepository } = require('../src/database/repositories');
const { parseMessage } = require('../src/ingest/parse');

if (fs.existsSync('.env')) process.loadEnvFile('.env');
const db = openDatabase(process.env.DATABASE_PATH || './leaderboards.db');
console.log(`Reparsed ${createRepository(db).reparse(parseMessage)} messages`);
db.close();
