const { countDeaths } = require('../stats/deaths');
const { plural } = require('../utils/embeds');

module.exports = {
  name: 'deaths',
  title: 'Deaths',
  emoji: '💀',
  color: 0x992d22,
  empty: '0 deaths',
  rows({ repo, since = 0 }) {
    const deaths = repo.getEvents('death').filter((e) => e.at >= since);
    return [...countDeaths(deaths)]
      .sort(([, a], [, b]) => b.count - a.count)
      .map(([key, d]) => ({ key, name: d.name, value: plural(d.count, 'death') }));
  },
};
