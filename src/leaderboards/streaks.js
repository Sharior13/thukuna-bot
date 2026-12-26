const { computeStreaks } = require('../stats/streaks');
const { plural } = require('../utils/embeds');

module.exports = {
  name: 'streaks',
  weekly: false,
  title: 'Login streak',
  emoji: '🔥',
  color: 0xf1c40f,
  empty: '0 days',
  note: 'Days are counted in Nepal time',
  rows({ repo }) {
    return [...computeStreaks(repo.getEvents('join'), Date.now())]
      .sort(([, a], [, b]) => b.current - a.current || b.longest - a.longest)
      .map(([key, s]) => ({
        key,
        name: s.name,
        value: `${plural(s.current, 'day')} (best ${s.longest})`,
      }));
  },
};
