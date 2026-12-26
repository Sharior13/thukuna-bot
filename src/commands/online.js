const { computePlaytime } = require('../stats/playtime');
const { card, escape } = require('../utils/embeds');

module.exports = {
  name: 'online',
  usage: '?online',
  description: 'Who is on the server now',
  execute({ repo, config }) {
    const times = computePlaytime(repo.getEvents(), {
      now: Date.now(),
      maxMs: config.maxSessionMs,
    });
    const names = [...times.values()].filter((p) => p.online).map((p) => p.name);
    const list = names.sort().map((n) => `🟢 ${escape(n)}`);
    return card(`🎮 Online now: ${names.length}`, list.join('\n') || 'Nobody is online.', 0x57f287);
  },
};
