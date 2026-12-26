const { leaderboardCard, playerCard } = require('./embeds');

/** A command for one stat: a player's card, or the leaderboard if there is no player. */
function statCommand(board, { name = board.name, description }) {
  return {
    name,
    usage: `?${name} [player|@user]`,
    description,
    player: true,
    execute(context) {
      const rows = board.rows(context);
      if (context.player) return playerCard(board, context.player, rows);
      // No player means no argument and no linked account: say why this isn't their own card.
      const embed = leaderboardCard(board, rows);
      const note = `⚠️ Your account isn’t linked, so this is the leaderboard. Try ?${name} <player>.`;
      embed.footer = { text: [embed.footer?.text, note].filter(Boolean).join('\n') };
      return embed;
    },
  };
}

module.exports = { statCommand };
