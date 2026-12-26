const { dayNumber } = require('../utils/time');

/** Current and longest streaks per player, from join events. */
function computeStreaks(joins, now) {
  const days = new Map();
  for (const e of joins) {
    if (!days.has(e.key)) days.set(e.key, { name: e.name, set: new Set() });
    days.get(e.key).set.add(dayNumber(e.at));
  }
  const today = dayNumber(now);
  const result = new Map();
  for (const [key, { name, set }] of days) {
    let run = 0;
    let longest = 0;
    let previous = null;
    for (const day of [...set].sort((a, b) => a - b)) {
      run = day - 1 === previous ? run + 1 : 1;
      longest = Math.max(longest, run);
      previous = day;
    }
    result.set(key, { name, longest, current: previous >= today - 1 ? run : 0 });
  }
  return result;
}

module.exports = { computeStreaks };
