const path = require('node:path');
const { card, error, leaderboardCard, usage } = require('../utils/embeds');
const { loadModules } = require('../utils/loader');

// Every file in src/leaderboards/ becomes a type.
const boards = loadModules(path.join(__dirname, '../leaderboards'));
const types = boards.map((b) => b.name);
const WEEK_MS = 7 * 86_400_000;

module.exports = {
  name: 'leaderboards',
  usage: `?leaderboards <${types.join('|')}> [week]`,
  description: 'Top players for a stat',
  execute(context) {
    const type = context.args[0]?.toLowerCase();
    const board = boards.find((b) => b.name === type || b.name === `${type}s`);
    if (board) {
      const period = context.args[1]?.toLowerCase();
      if (!period) return leaderboardCard(board, board.rows(context));
      if (period !== 'week') return usage(module.exports.usage);
      if (board.weekly === false) return error(`${board.title} has no weekly leaderboard.`);
      const rows = board.rows({ ...context, since: Date.now() - WEEK_MS });
      const note = ['Last 7 days', board.note].filter(Boolean).join(' · ');
      return leaderboardCard({ ...board, note }, rows);
    }
    const list = boards.map((b) => `${b.emoji} \`?leaderboards ${b.name}\` ${b.title}`);
    list.push('', 'Add `week` for the last 7 days.');
    return card('🏆 Leaderboards', list.join('\n'));
  },
};
