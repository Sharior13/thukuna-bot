const fs = require('node:fs');

function loadConfig() {
  if (fs.existsSync('.env')) process.loadEnvFile('.env');
  const env = process.env;
  for (const key of ['DISCORD_TOKEN', 'DISCORD_CHANNEL_ID']) {
    if (!env[key]) throw new Error(`Missing ${key} in .env`);
  }
  const hours = Number(env.MAX_SESSION_HOURS || 24);
  if (!(hours > 0)) throw new Error('MAX_SESSION_HOURS must be a positive number');
  return {
    token: env.DISCORD_TOKEN,
    channelId: env.DISCORD_CHANNEL_ID,
    commandChannelId: env.COMMAND_CHANNEL_ID || null,
    databasePath: env.DATABASE_PATH || './leaderboards.db',
    mcVersion: env.MC_VERSION || '26.4.1',
    maxSessionMs: hours * 3_600_000,
  };
}

module.exports = { loadConfig };
