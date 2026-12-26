const PATTERN = /^(\S+) joined the server for the first time$/;

module.exports = {
  parse({ embed }) {
    if (embed?.color !== 0xffd700) return null;
    const match = PATTERN.exec(embed.author?.name ?? '');
    return match ? { type: 'join', playerName: match[1], data: { first: true } } : null;
  },
};
