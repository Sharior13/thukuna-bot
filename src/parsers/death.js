// Death embeds are the only player embeds without a colour.
const NOT_DEATH = / (?:joined the server|left the server|has made the advancement )/;
// First phrase naming a single-word killer, optionally followed by " using <item>".
const KILLER =
  /\b(?:by|fighting|trying to escape|to escape|due to|because of|same world as) (\S+)(?= using |$)/;

module.exports = {
  parse({ content, embed }) {
    if (content || !embed || embed.color !== undefined) return null;
    if (embed.title || embed.description || !embed.author?.icon_url) return null;
    const text = embed.author.name ?? '';
    const match = /^(\S+) (.+)$/.exec(text);
    if (!match || NOT_DEATH.test(text)) return null;
    const killer = KILLER.exec(match[2])?.[1] ?? null;
    return { type: 'death', playerName: match[1], data: { text, killer } };
  },
};
