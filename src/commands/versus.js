const { countKills } = require('../stats/deaths');
const { escape } = require('../utils/format');

module.exports = {
  name: 'versus',
  usage: '?versus <a|@user> <b|@user>',
  description: 'How often two players killed each other',
  execute({ repo, args }) {
    if (args.length !== 2) return `Usage: ${module.exports.usage}`;
    const [a, b] = args.map((name) => repo.findPlayer(name));
    if (!a || !b) return 'Unknown player.';
    if (a.key === b.key) return 'Pick two different players.';
    const deaths = repo.getEvents('death');
    return `**${escape(a.name)}** ${countKills(deaths, a.key, b.key)} : ${countKills(deaths, b.key, a.key)} **${escape(b.name)}**`;
  },
};
