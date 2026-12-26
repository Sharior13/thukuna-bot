const path = require('node:path');
const { avatar, card, escape, standing, usage } = require('../utils/embeds');
const { loadModules } = require('../utils/loader');

// Every leaderboard shows up here automatically.
const boards = loadModules(path.join(__dirname, '../leaderboards'));

module.exports = {
  name: 'profile',
  usage: '?profile [player|@user]',
  description: 'All stats for one player',
  player: true,
  execute(context) {
    const { player } = context;
    if (!player) return usage(module.exports.usage);
    const fields = boards.map((board) => {
      const { value, rank } = standing(board, player, board.rows(context));
      return { name: `${board.emoji} ${board.title}`, value: `${value}\n${rank}`, inline: true };
    });
    return {
      ...card(`📊 ${escape(player.name)}`),
      thumbnail: avatar(player.name),
      fields,
      footer: { text: '≈ estimated · 🟢 online' },
    };
  },
};
