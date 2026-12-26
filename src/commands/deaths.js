const { countDeaths } = require('../stats/deaths');
const { escape, leaderboard } = require('../utils/format');

module.exports = {
  name: 'deaths',
  usage: '?deaths [player|@user]',
  description: 'Death counts',
  player: true,
  execute({ repo, player }) {
    const deaths = countDeaths(repo.getEvents('death'));
    if (player) return `**${escape(player.name)}**: ${deaths.get(player.key)?.count ?? 0} deaths`;
    const rows = [...deaths.values()].sort((a, b) => b.count - a.count);
    return leaderboard(
      'Deaths',
      rows.map((d) => ({ name: d.name, value: d.count })),
    );
  },
};
