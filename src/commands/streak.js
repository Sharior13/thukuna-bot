const { computeStreaks } = require('../stats/streaks');
const { escape, leaderboard } = require('../utils/format');

module.exports = {
  name: 'streak',
  usage: '?streak [player|@user]',
  description: 'Current and longest daily login streak (Nepal time)',
  player: true,
  execute({ repo, player }) {
    const streaks = computeStreaks(repo.getEvents('join'), Date.now());
    if (player) {
      const s = streaks.get(player.key) ?? { current: 0, longest: 0 };
      return `**${escape(player.name)}**: current ${s.current} days, longest ${s.longest} days`;
    }
    const rows = [...streaks.values()]
      .sort((a, b) => b.current - a.current || b.longest - a.longest)
      .map((s) => ({ name: s.name, value: `${s.current} days (longest ${s.longest})` }));
    return leaderboard('Login streaks', rows);
  },
};
