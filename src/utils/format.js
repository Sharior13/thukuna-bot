const escape = (text) => text.replace(/([\\*_~`|>])/g, '\\$1');

function leaderboard(title, rows) {
  if (!rows.length) return `**${title}**\nNo data yet.`;
  const lines = rows.slice(0, 10).map((r, i) => `${i + 1}. ${escape(r.name)}: ${r.value}`);
  return [`**${title}**`, ...lines].join('\n');
}

module.exports = { escape, leaderboard };
