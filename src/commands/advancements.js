const board = require('../leaderboards/advancements');
const { statCommand } = require('../utils/stat-command');

module.exports = statCommand(board, { description: 'Advancements earned' });
