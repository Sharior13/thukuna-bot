const path = require('node:path');
const { loadModules } = require('../utils/loader');

const parsers = loadModules(path.join(__dirname, '../parsers'));

/** Turns one stored message into zero or more events. */
function parseMessage(message) {
  const inputs = message.embeds.length
    ? message.embeds.map((embed) => ({ content: message.content, embed }))
    : [{ content: message.content }];
  return inputs.flatMap((input, index) => {
    for (const parser of parsers) {
      const event = parser.parse(input);
      if (event) return [{ ...event, index, messageId: message.id, occurredAt: message.createdAt }];
    }
    return [];
  });
}

module.exports = { parseMessage };
