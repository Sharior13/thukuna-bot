const { countAdvancements } = require('../stats/advancements');
const { plural } = require('../utils/embeds');

module.exports = {
  name: 'advancements',
  title: 'Advancements',
  emoji: '🌟',
  color: 0x9b59b6,
  empty: '0 advancements',
  rows({ repo, since }) {
    return [...countAdvancements(repo.getEvents('advancement'), since)]
      .sort(([, a], [, b]) => b.count - a.count)
      .map(([key, a]) => ({ key, name: a.name, value: plural(a.count, 'advancement') }));
  },
};
