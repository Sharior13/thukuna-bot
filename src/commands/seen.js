const { computePlaytime } = require('../stats/playtime');
const { avatar, card, escape, usage } = require('../utils/embeds');

const IN_GAME = ['join', 'leave', 'death', 'advancement'];
/** Discord shows this in each reader's own time zone. */
const stamp = (ms, style) => `<t:${Math.floor(ms / 1000)}:${style}>`;

module.exports = {
  name: 'seen',
  usage: '?seen [player|@user]',
  description: 'When a player was last on',
  player: true,
  execute({ repo, player, config }) {
    if (!player) return usage(module.exports.usage);
    const events = repo.getEvents();
    const own = events.filter((e) => e.key === player.key && IN_GAME.includes(e.type));
    const times = computePlaytime(events, { now: Date.now(), maxMs: config.maxSessionMs });
    let last = 'No activity recorded';
    if (times.get(player.key)?.online) last = '🟢 Online now';
    else if (own.length) last = `${stamp(own.at(-1).at, 'R')} (${stamp(own.at(-1).at, 'f')})`;
    return {
      ...card(`👀 ${escape(player.name)}`),
      thumbnail: avatar(player.name),
      fields: [
        { name: 'Last seen', value: last },
        { name: 'First seen', value: own.length ? stamp(own[0].at, 'D') : 'Unknown' },
      ],
    };
  },
};
