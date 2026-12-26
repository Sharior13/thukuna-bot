const board = require('../leaderboards/playtime');
const { statCommand } = require('../utils/stat-command');

module.exports = statCommand(board, { description: 'Total playtime' });
