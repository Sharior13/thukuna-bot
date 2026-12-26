// The template appends one "!", so "Diamonds!" arrives as "Diamonds!!".
const PATTERN = /^(\S+) has made the advancement (.+)!$/;

module.exports = {
  parse({ embed }) {
    if (embed?.color !== 0xffd700) return null;
    const match = PATTERN.exec(embed.author?.name ?? '');
    if (!match) return null;
    return { type: 'advancement', playerName: match[1], data: { title: match[2] } };
  },
};
