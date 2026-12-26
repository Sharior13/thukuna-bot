const write = (stream, level, args) => stream(new Date().toISOString(), level, ...args);

module.exports = {
  info: (...a) => write(console.log, 'INFO', a),
  warn: (...a) => write(console.warn, 'WARN', a),
  error: (...a) => write(console.error, 'ERROR', a),
};
