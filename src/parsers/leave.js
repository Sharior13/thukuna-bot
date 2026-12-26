const PATTERN = /^(\S+) left the server$/;

module.exports = {
  parse({ embed }) {
    if (embed?.color !== 0xff0000) return null;
    const match = PATTERN.exec(embed.author?.name ?? '');
    return match ? { type: 'leave', playerName: match[1] } : null;
  },
};
