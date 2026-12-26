const { PermissionFlagsBits } = require('discord.js');
const { parseAccountsFile } = require('../stats/links');
const { error, success, usage } = require('../utils/embeds');

const MAX_BYTES = 1_000_000;

module.exports = {
  name: 'importlinks',
  usage: '?importlinks (attach accounts.aof)',
  description: 'Admins: import existing DiscordSRV account links',
  async execute({ message, repo }) {
    if (!message.member?.permissions.has(PermissionFlagsBits.Administrator)) {
      return error('Administrators only.');
    }
    const file = message.attachments.first();
    if (!file || file.size > MAX_BYTES) return usage(module.exports.usage);
    const response = await fetch(file.url, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) return error('Could not download the file.');
    const links = parseAccountsFile(await response.text());
    if (!links.size) return error('No links found in that file.');
    repo.importLinks(links);
    return success(`Imported ${links.size} links.`);
  },
};
