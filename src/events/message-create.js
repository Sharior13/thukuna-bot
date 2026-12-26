const { resolveDiscordId } = require('../stats/links');
const { error: errorCard } = require('../utils/embeds');
const { withSkinHead } = require('../utils/skin-head');

const PREFIX = '?';
const MENTION = /^<@!?(\d{17,20})>$/;

/** The player name (lower case) linked to a Discord ID, or null. */
const linkedPlayer = (discordId, repo) =>
  resolveDiscordId(discordId, {
    events: repo.getEvents('link', 'unlink'),
    imported: repo.getImportedLink(discordId),
    names: repo.getNames(),
  });

/** Swaps @mentions for linked player names. Returns null if one is not linked. */
function resolveMentions(args, repo) {
  const resolved = args.map((arg) => {
    const id = MENTION.exec(arg)?.[1];
    return id ? linkedPlayer(id, repo) : arg;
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

    const send = (payload) => message.reply({ ...payload, allowedMentions: { parse: [] } });
    const reply = async (embed) => {
      const payload = await withSkinHead(embed, repo.getIconUrl);
      try {
        await send(payload);
      } catch (error) {
        if (!payload.files) throw error;
        log.warn('Could not attach the skin head (missing Attach Files?):', error.message);
        await send({ embeds: [embed] });
      }
    };
    try {
      const args = resolveMentions(raw, repo);
      if (!args) {
        return void (await reply(errorCard('That Discord account isn’t linked to a player.')));
      }
      let player = null;
      if (command.player && args[0]) {
        player = repo.findPlayer(args[0]);
        if (!player) return void (await reply(errorCard('Unknown player.')));
      } else if (command.player) {
        // No argument: the sender's own stats if linked, otherwise the leaderboard.
        const own = linkedPlayer(message.author.id, repo);
        if (own) player = repo.findPlayer(own);
      }
      const ownName = () => linkedPlayer(message.author.id, repo);
      const embed = await command.execute({ ...context, message, args, player, ownName });
      if (sync.isBusy()) {
        const note = '⏳ Still importing history; numbers may change.';
        embed.footer = { text: [embed.footer?.text, note].filter(Boolean).join('\n') };
      }
      await reply(embed);
    } catch (error) {
      log.error(`Command ${command.name} failed:`, error);
      await reply(errorCard('Something went wrong.')).catch(() => {});
    }
  },
};
