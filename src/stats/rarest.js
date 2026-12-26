const fs = require('node:fs');
const path = require('node:path');

const TYPE_RANK = { task: 1, goal: 2, challenge: 3 };

function loadAdvancements(version) {
  const file = path.join(__dirname, `../../data/advancements/${version}.json`);
  return new Map(JSON.parse(fs.readFileSync(file, 'utf8')).map((a) => [a.title, a]));
}

const compare = (a, b) => TYPE_RANK[a.type] - TYPE_RANK[b.type] || a.difficulty - b.difficulty;

/** Each player's highest-ranked advancements, keeping all ties. */
function computeRarest(events, known, onUnknown = () => {}) {
  const result = new Map();
  for (const e of events) {
    const advancement = known.get(e.data.title);
    if (!advancement) {
      onUnknown(e.data.title);
      continue;
    }
    const best = result.get(e.key);
    const order = best ? compare(advancement, best.top[0]) : 1;
    if (order > 0) result.set(e.key, { name: e.name, top: [advancement] });
    else if (order === 0 && !best.top.includes(advancement)) best.top.push(advancement);
  }
  return result;
}

module.exports = { computeRarest, loadAdvancements, compare };
