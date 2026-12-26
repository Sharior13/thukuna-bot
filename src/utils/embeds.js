const COLORS = { info: 0x5865f2, success: 0x57f287, error: 0xed4245 };
const MEDALS = ['🥇', '🥈', '🥉'];
const TOP = 10;

const escape = (text) => text.replace(/([\\*_~`|>[\]])/g, '\\$1');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const avatar = (name) => ({ url: `https://mc-heads.net/avatar/${encodeURIComponent(name)}/100` });

// Every reply has a colour and a title, so the death parser can never read one back as a death.
const card = (title, description, color = COLORS.info) => ({ title, description, color });
const success = (description) => card('✅ Done', description, COLORS.success);
const error = (description) => card('❌ Oops', description, COLORS.error);
const usage = (text) => card('ℹ️ Usage', `\`${text}\``);

const notLinked = (name) =>
  error(
    `Your Discord account isn’t linked to a player I know, so I can’t show your stats.\nUse \`?${name} <player>\`, or link your account.`,
  );

function leaderboardCard(board, rows) {
  const title = `${board.emoji} ${board.title} leaderboard`;
  if (!rows.length) return card(title, 'No data yet.', board.color);
  const lines = rows
    .slice(0, TOP)
    .map((r, i) => `${MEDALS[i] ?? `\`#${i + 1}\``} **${escape(r.name)}** · ${r.value}`);
  const count = `Top ${Math.min(rows.length, TOP)} of ${plural(rows.length, 'player')}`;
  return {
    ...card(title, lines.join('\n'), board.color),
    thumbnail: avatar(rows[0].name),
    footer: { text: [count, board.note].filter(Boolean).join(' · ') },
  };
}

function standing(board, player, rows) {
  const index = rows.findIndex((r) => r.key === player.key);
  const rank = index < 0 ? 'Unranked' : `${MEDALS[index] ?? `#${index + 1}`} of ${rows.length}`;
  return { value: String(rows[index]?.value ?? board.empty), rank };
}

function playerCard(board, player, rows) {
  const { value, rank } = standing(board, player, rows);
  return {
    title: `${board.emoji} ${escape(player.name)}`,
    color: board.color,
    thumbnail: avatar(player.name),
    fields: [
      { name: board.title, value, inline: true },
      { name: 'Rank', value: rank, inline: true },
    ],
    ...(board.note && { footer: { text: board.note } }),
  };
}

module.exports = {
  card,
  success,
  error,
  usage,
  notLinked,
  escape,
  plural,
  avatar,
  standing,
  leaderboardCard,
  playerCard,
};
