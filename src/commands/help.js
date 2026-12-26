module.exports = {
  name: 'help',
  usage: '?help',
  description: 'List commands',
  execute({ commands }) {
    return [...commands.values()].map((c) => `\`${c.usage}\` ${c.description}`).join('\n');
  },
};
