const { countKills } = require('../stats/deaths');
const { card, error, escape, usage } = require('../utils/embeds');

module.exports = {
  name: 'versus',
  usage: '?versus <a|@user> <b|@user>',
  description: 'How often two players killed each other',
  execute({ repo, args }) {
    if (args.length !== 2) return usage(module.exports.usage);
    const [a, b] = args.map((name) => repo.findPlayer(name));
    if (!a || !b) return error('Unknown player.');
    if (a.key === b.key) return error('Pick two different players.');
    const deaths = repo.getEvents('death');
    const aKills = countKills(deaths, a.key, b.key);
    const bKills = countKills(deaths, b.key, a.key);
    let verdict = 'All square.';
    if (aKills !== bKills) verdict = `👑 **${escape((aKills > bKills ? a : b).name)}** leads.`;
    const score = `**${escape(a.name)}**  \`${aKills} : ${bKills}\`  **${escape(b.name)}**`;
    return card('⚔️ Head to head', `${score}\n\n${verdict}`, 0xe67e22);
  },
};
