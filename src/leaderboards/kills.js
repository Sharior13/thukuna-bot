const { countPlayerKills } = require('../stats/deaths');
const { plural } = require('../utils/embeds');

module.exports = {
  name: 'kills',
  title: 'Player kills',
  emoji: '⚔️',
  color: 0xe67e22,
  empty: '0 kills',
  rows({ repo, since }) {
    return [...countPlayerKills(repo.getEvents(), since)]
      .sort(([, a], [, b]) => b.count - a.count)
      .map(([key, k]) => ({ key, name: k.name, value: plural(k.count, 'kill') }));
  },
};
