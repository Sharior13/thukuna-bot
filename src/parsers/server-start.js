const PATTERN = /^(?::white_check_mark:|✅) \*\*Server has started\*\*$/;

module.exports = {
  parse: ({ content }) => (PATTERN.test(content ?? '') ? { type: 'server_start' } : null),
};
