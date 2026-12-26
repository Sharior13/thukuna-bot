const { card } = require('../utils/embeds');

module.exports = {
  name: 'help',
  usage: '?help',
  description: 'List commands',
  execute({ commands }) {
    const lines = [...commands.values()].map((c) => `\`${c.usage}\`\n${c.description}`);
    return card('📖 Commands', lines.join('\n\n'));
  },
};
