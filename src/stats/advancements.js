/** Different advancements per player, counting only those first earned at or after `since`. */
function countAdvancements(events, since = 0) {
  const seen = new Set();
  const result = new Map();
  for (const e of events) {
    const id = `${e.key}\n${e.data.title}`;
    if (seen.has(id)) continue;
    seen.add(id);
    if (e.at < since) continue;
    const player = result.get(e.key) ?? { name: e.name, count: 0 };
    player.count += 1;
    result.set(e.key, player);
  }
  return result;
}

module.exports = { countAdvancements };
