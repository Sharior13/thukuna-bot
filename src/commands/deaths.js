const board = require('../leaderboards/deaths');
const { statCommand } = require('../utils/stat-command');

module.exports = statCommand(board, { description: 'Death counts' });
