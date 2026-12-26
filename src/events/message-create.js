const { resolveDiscordId } = require('../stats/links');

const PREFIX = '?';
const MENTION = /^<@!?(\d{17,20})>$/;

/** Swaps @mentions for linked player names. Returns null if one is not linked. */
function resolveMentions(args, repo) {
  const resolved = args.map((arg) => {
    const id = MENTION.exec(arg)?.[1];
    if (!id) return arg;
    return resolveDiscordId(id, {
      events: repo.getEvents('link', 'unlink'),
      imported: repo.getImportedLink(id),
      names: repo.getNames(),
    });
  });
  return resolved.includes(null) ? null : resolved;
}

module.exports = {
  name: 'messageCreate',
  async handle(context, message) {
    const { client, config, repo, commands, sync, getChannelId, log } = context;
    const eventChannelId = getChannelId();
    if (message.author.id === client.user.id) {
      if (message.channelId === eventChannelId && !message.webhookId) sync.request();
      return;
    }
    if (message.author.bot || message.webhookId || !message.guild) return;
    if (!message.content.startsWith(PREFIX)) return;
    const [name, ...raw] = message.content.slice(PREFIX.length).trim().split(/\s+/);
    const command = commands.get(name.toLowerCase());
    if (!command) return; // silent, so DiscordSRV commands are unaffected
    if (config.commandChannelId) {
      if (message.channelId !== config.commandChannelId) return;
    } else if (message.channelId === eventChannelId) return;
    const home = client.channels.cache.get(eventChannelId)?.guildId;
    if (home && message.guildId !== home) return;

    const reply = (content) =>
      message.reply({ content: content.slice(0, 2000), allowedMentions: { parse: [] } });
    try {
      const args = resolveMentions(raw, repo);
      if (!args) return void (await reply('That Discord account isn’t linked to a player.'));
      let player = null;
      if (command.player && args[0]) {
        player = repo.findPlayer(args[0]);
        if (!player) return void (await reply('Unknown player.'));
      }
      const text = await command.execute({ ...context, message, args, player });
      const note = sync.isBusy() ? '\n-# Still importing history; numbers may change.' : '';
      await reply(text + note);
    } catch (error) {
      log.error(`Command ${command.name} failed:`, error);
      await reply('Something went wrong.').catch(() => {});
    }
  },
};
