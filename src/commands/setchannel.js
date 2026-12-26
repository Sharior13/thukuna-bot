const { PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'setchannel',
  usage: '?setchannel <channel id>',
  description: 'Admins: choose the DiscordSRV channel',
  async execute({ message, args, repo, sync }) {
    if (!message.member?.permissions.has(PermissionFlagsBits.Administrator)) {
      return 'Administrators only.';
    }
    const id = /^(?:<#)?(\d{17,20})>?$/.exec(args[0] ?? '')?.[1];
    if (!id) return `Usage: ${module.exports.usage}`;
    const channel = await message.guild.channels.fetch(id).catch(() => null);
    if (!channel?.isTextBased()) return 'That is not a text channel in this server.';
    const me = await message.guild.members.fetchMe();
    const needed = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory];
    if (!channel.permissionsFor(me).has(needed)) return 'I cannot read that channel’s history.';
    repo.setSetting('channel_id', id);
    sync.request();
    return `Now reading <#${id}>. Backfill started.`;
  },
};
