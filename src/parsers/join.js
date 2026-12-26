const PATTERN = /^(\S+) joined the server$/;

module.exports = {
  parse({ embed }) {
    if (embed?.color !== 0x00ff00) return null;
    const match = PATTERN.exec(embed.author?.name ?? '');
    return match ? { type: 'join', playerName: match[1] } : null;
  },
};
