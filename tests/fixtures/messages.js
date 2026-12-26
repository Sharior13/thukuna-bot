// Shapes copied from real DiscordSRV messages (first join: DiscordSRV's default template).
let next = 0;
const message = (createdAt, content, embeds = []) => ({
  id: String(1586000000000000000n + BigInt(++next)),
  channelId: '1',
  createdAt: Date.parse(createdAt),
  content,
  embeds,
});
const embed = (name, color) => ({
  type: 'rich',
  ...(color !== undefined && { color }),
  author: {
    name,
    icon_url: 'https://mc-heads.net/avatar/%skinsrestorer_texture_id_or_steve%.png#',
  },
});

module.exports = {
  start: (at) => message(at, ':white_check_mark: **Server has started**'),
  stop: (at) => message(at, ':octagonal_sign: **Server has stopped**'),
  join: (at, p) => message(at, '', [embed(`${p} joined the server`, 65280)]),
  firstJoin: (at, p) =>
    message(at, '', [embed(`${p} joined the server for the first time`, 16766720)]),
  leave: (at, p) => message(at, '', [embed(`${p} left the server`, 16711680)]),
  death: (at, text) => message(at, '', [embed(text)]),
  advancement: (at, p, title) =>
    message(at, '', [embed(`${p} has made the advancement ${title}!`, 16766720)]),
  chat: (at, text) => message(at, text),
};
