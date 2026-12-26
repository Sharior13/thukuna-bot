const fs = require('node:fs');
const path = require('node:path');

/** Requires every .js file in a directory. */
function loadModules(dir) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.js'))
    .sort()
    .map((f) => require(path.join(dir, f)));
}

module.exports = { loadModules };
