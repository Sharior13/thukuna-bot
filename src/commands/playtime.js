const { computePlaytime } = require('../stats/playtime');
const { duration } = require('../utils/time');
const { escape, leaderboard } = require('../utils/format');

const show = (p) => `${p.estimated ? '≈' : ''}${duration(p.ms)}${p.online ? ' (online)' : ''}`;

module.exports = {
  name: 'playtime',
  usage: '?playtime [player|@user]',
  description: 'Total playtime (≈ means partly estimated)',
  player: true,
  execute({ repo, player, config }) {
    const times = computePlaytime(repo.getEvents(), {
      now: Date.now(),
      maxMs: config.maxSessionMs,
    });
    if (player) {
      const p = times.get(player.key) ?? { ms: 0 };
      return `**${escape(player.name)}**: ${show(p)}`;
    }
    const rows = [...times.values()].sort((a, b) => b.ms - a.ms);
    return leaderboard(
      'Playtime',
      rows.map((p) => ({ name: p.name, value: show(p) })),
    );
  },
};
