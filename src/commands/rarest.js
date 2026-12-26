const { computeRarest, compare } = require('../stats/rarest');
const { escape, leaderboard } = require('../utils/format');

const show = (top) => `${top.map((a) => a.title).join(', ')} (${top[0].type})`;
const warned = new Set();

module.exports = {
  name: 'rarest',
  usage: '?rarest [player|@user]',
  description: 'Hardest advancement earned',
  player: true,
  execute({ repo, player, advancements, log }) {
    const best = computeRarest(repo.getEvents('advancement'), advancements, (title) => {
      if (!warned.has(title)) log.warn(`Unknown advancement, not ranked: ${title}`);
      warned.add(title);
    });
    if (player) {
      const found = best.get(player.key);
      return `**${escape(player.name)}**: ${found ? show(found.top) : 'no ranked advancements'}`;
    }
    const rows = [...best.values()].sort((a, b) => compare(b.top[0], a.top[0]));
    return leaderboard(
      'Best advancements',
      rows.map((r) => ({ name: r.name, value: show(r.top) })),
    );
  },
};
