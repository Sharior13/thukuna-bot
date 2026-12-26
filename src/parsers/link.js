// Sent by a DiscordSRV console command. See README, "Linked accounts".
const PATTERN = /^\[link\] (\S+) (\d{17,20})$/;

module.exports = {
  parse({ content }) {
    const match = PATTERN.exec((content ?? '').replace(/\\/g, ''));
    return match ? { type: 'link', playerName: match[1], data: { discordId: match[2] } } : null;
  },
};
