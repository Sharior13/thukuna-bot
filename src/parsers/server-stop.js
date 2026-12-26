const PATTERN = /^(?::octagonal_sign:|🛑) \*\*Server has stopped\*\*$/;

module.exports = {
  parse: ({ content }) => (PATTERN.test(content ?? '') ? { type: 'server_stop' } : null),
};
