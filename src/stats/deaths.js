function countDeaths(deaths) {
  const result = new Map();
  for (const e of deaths) {
    const player = result.get(e.key) ?? { name: e.name, count: 0 };
    player.count += 1;
    result.set(e.key, player);
  }
  return result;
}

/** How many times `killer` killed `victim`. */
const countKills = (deaths, killer, victim) =>
  deaths.filter((e) => e.key === victim && e.data.killer?.toLowerCase() === killer).length;

/** Kills of other players. A killer counts only if a player by that name has been seen. */
function countPlayerKills(events, since = 0) {
  const names = new Map(events.filter((e) => e.key).map((e) => [e.key, e.name]));
  const result = new Map();
  for (const e of events) {
    const killer = e.type === 'death' && e.at >= since ? e.data.killer?.toLowerCase() : null;
    if (!killer || killer === e.key || !names.has(killer)) continue;
    const player = result.get(killer) ?? { name: names.get(killer), count: 0 };
    player.count += 1;
    result.set(killer, player);
  }
  return result;
}

/** Who or what a death message blames, including multi-word mobs such as "Iron Golem". */
const killerName = (text) =>
  /^.*\b(?:by|fighting|escape|hurt) (.+)$/.exec(text.split(' using ')[0])?.[1] ?? null;

module.exports = {
  killerName,
  countDeaths,
  countKills,
  countPlayerKills,
};
