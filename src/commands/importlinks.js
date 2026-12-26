const { PermissionFlagsBits } = require('discord.js');
const { parseAccountsFile } = require('../stats/links');

const MAX_BYTES = 1_000_000;

module.exports = {
  name: 'importlinks',
  usage: '?importlinks (attach accounts.aof)',
  description: 'Admins: import existing DiscordSRV account links',
  async execute({ message, repo }) {
    if (!message.member?.permissions.has(PermissionFlagsBits.Administrator)) {
      return 'Administrators only.';
    }
    const file = message.attachments.first();
    if (!file || file.size > MAX_BYTES) return `Usage: ${module.exports.usage}`;
    const response = await fetch(file.url, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) return 'Could not download the file.';
    const links = parseAccountsFile(await response.text());
    if (!links.size) return 'No links found in that file.';
    repo.importLinks(links);
    return `Imported ${links.size} links.`;
  },
};
