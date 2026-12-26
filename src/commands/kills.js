const board = require('../leaderboards/kills');
const { statCommand } = require('../utils/stat-command');

module.exports = statCommand(board, { description: 'Player kill counts' });
