const { countKills } = require('../stats/deaths');
const { card, error, escape, usage } = require('../utils/embeds');

module.exports = {
  name: 'versus',
  usage: '?versus [a|@user] <b|@user>',
  description: 'Kills between two players, or between you and one (if linked)',
  execute({ repo, args, ownName }) {
    let names = args;
    if (args.length === 1) {
      // One name: the sender is the other side.
      const own = ownName();
      if (!own) {
        const embed = usage(module.exports.usage);
        embed.footer = { text: '⚠️ Your account isn’t linked, so give two players.' };
        return embed;
      }
      names = [own, args[0]];
    }
    if (names.length !== 2) return usage(module.exports.usage);
    const [a, b] = names.map((name) => repo.findPlayer(name));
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
