const path = require('node:path');
const { Client, GatewayIntentBits, Options } = require('discord.js');
const { loadConfig } = require('./config');
const { openDatabase } = require('./database/connection');
const { createRepository } = require('./database/repositories');
const { createSync } = require('./ingest/sync');
const { loadAdvancements } = require('./stats/rarest');
const { startupBackoff } = require('./utils/backoff');
const { loadModules } = require('./utils/loader');
const log = require('./utils/logger');

async function main() {
  const config = loadConfig();
  const db = openDatabase(config.databasePath);
  const repo = createRepository(db);
  const advancements = loadAdvancements(config.mcVersion);

  // No presence option: DiscordSRV owns the bot's status.
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
    ],
    makeCache: Options.cacheWithLimits({
      ...Options.DefaultMakeCacheSettings,
      MessageManager: 0,
    }),
  });

  const getChannelId = () => repo.getSetting('channel_id') || config.channelId;
  const commands = new Map(loadModules(path.join(__dirname, 'commands')).map((c) => [c.name, c]));
  const sync = createSync({ client, repo, getChannelId, log });
  const context = { client, config, repo, commands, sync, getChannelId, advancements, log };

  for (const event of loadModules(path.join(__dirname, 'events'))) {
    client[event.once ? 'once' : 'on'](event.name, (...args) =>
      Promise.resolve(event.handle(context, ...args)).catch((e) => log.error(event.name, e)),
    );
  }
  client.on('error', (error) => log.error('Discord client:', error.message));

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, async () => {
      await client.destroy();
      db.close();
      process.exit(0);
    });
  }

  await startupBackoff(repo, log);
  await client.login(config.token);
}

main().catch((error) => {
  log.error('Startup failed:', error.message);
  process.exit(1);
});
