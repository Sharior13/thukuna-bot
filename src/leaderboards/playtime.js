const { computePlaytime } = require('../stats/playtime');
const { duration } = require('../utils/time');

const show = (p) => `${p.estimated ? '≈' : ''}${duration(p.ms)}${p.online ? ' 🟢' : ''}`;

module.exports = {
  name: 'playtime',
  title: 'Playtime',
  emoji: '⏱️',
  color: 0x3498db,
  empty: '0h 0m',
  note: '≈ estimated · 🟢 online',
  rows({ repo, config, since }) {
    const times = computePlaytime(repo.getEvents(), {
      now: Date.now(),
      maxMs: config.maxSessionMs,
      since,
    });
    return [...times]
      .filter(([, p]) => p.ms > 0 || !since)
      .sort(([, a], [, b]) => b.ms - a.ms)
      .map(([key, p]) => ({ key, name: p.name, value: show(p) }));
  },
};
