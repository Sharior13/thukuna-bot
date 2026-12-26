const { killerName } = require('../stats/deaths');
const { avatar, card, escape, plural, notLinked } = require('../utils/embeds');

module.exports = {
  name: 'nemesis',
  usage: '?nemesis [player|@user]',
  description: 'What has killed a player most, and their last death',
  player: true,
  execute({ repo, player }) {
    if (!player) return notLinked('nemesis');
    const deaths = repo.getEvents('death').filter((e) => e.key === player.key);
    const title = `😈 ${escape(player.name)}’s nemesis`;
    if (!deaths.length) {
      return { ...card(title, 'No deaths yet, so no nemesis. 🛡️'), thumbnail: avatar(player.name) };
    }
    const counts = new Map();
    for (const e of deaths) {
      const killer = killerName(e.data.text);
      if (killer) counts.set(killer, (counts.get(killer) ?? 0) + 1);
    }
    const most = Math.max(0, ...counts.values());
    const top = [...counts].filter(([, n]) => n === most).map(([name]) => escape(name));
    const nemesis = most ? `**${top.join(', ')}** · ${plural(most, 'kill')}` : 'None yet';
    return {
      ...card(title, nemesis, 0x992d22),
      thumbnail: avatar(player.name),
      fields: [{ name: 'Last death', value: escape(deaths.at(-1).data.text) }],
    };
  },
};
