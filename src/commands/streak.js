const board = require('../leaderboards/streaks');
const { statCommand } = require('../utils/stat-command');

module.exports = statCommand(board, {
  name: 'streak',
  description: 'Current and best daily login streak',
});
