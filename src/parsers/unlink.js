// Sent by a DiscordSRV console command. See README, "Linked accounts".
const PATTERN = /^\[unlink\] (.*?) ?(\d{17,20})$/;

module.exports = {
  parse({ content }) {
    const match = PATTERN.exec((content ?? '').replace(/\\/g, ''));
    return match ? { type: 'unlink', data: { discordId: match[2] } } : null;
  },
};
