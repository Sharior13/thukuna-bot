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
      return context.player
        ? playerCard(board, context.player, rows)
        : leaderboardCard(board, rows);
    },
  };
}

module.exports = { statCommand };
