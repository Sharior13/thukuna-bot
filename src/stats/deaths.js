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

module.exports = { countDeaths, countKills };
