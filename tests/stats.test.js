const test = require('node:test');
const assert = require('node:assert');
const { computePlaytime } = require('../src/stats/playtime');
const { computeStreaks } = require('../src/stats/streaks');
const { countPlayerKills, killerName } = require('../src/stats/deaths');
const { countAdvancements } = require('../src/stats/advancements');

const H = 3_600_000;
const e = (type, hour, name = 'A') => ({ type, at: hour * H, name, key: name.toLowerCase() });
const run = (events, now = 100) =>
  computePlaytime(events, { now: now * H, maxMs: 24 * H }).get('a');

test('playtime: server stop ends sessions exactly', () => {
  const p = run([e('join', 1), e('server_stop', 3, '')]);
  assert.deepEqual([p.ms, p.estimated], [2 * H, false]);
});

test('playtime: crash ends at the last event before the next start', () => {
  const p = run([e('join', 1), e('death', 2), e('server_start', 50, '')]);
  assert.deepEqual([p.ms, p.estimated], [H, true]);
});

test('playtime: an open session cannot grow forever', () => {
  assert.equal(run([e('join', 1)], 1000).ms, 0);
  assert.equal(run([e('join', 1)], 3).ms, 2 * H);
});

test('streaks use Kathmandu days', () => {
  const join = (iso) => ({ key: 'a', name: 'A', at: Date.parse(iso) });
  // 18:00Z is 23:45 in Kathmandu; 18:30Z is already the next day.
  const s = computeStreaks(
    [join('2026-12-20T18:00:00Z'), join('2026-12-20T18:30:00Z')],
    Date.parse('2026-12-22T00:00:00Z'),
  ).get('a');
  assert.deepEqual([s.current, s.longest], [2, 2]);
});

test('kills count only other known players', () => {
  const death = (victim, killer) => ({ ...e('death', 1, victim), data: { killer } });
  const events = [
    e('join', 0, 'Bob'),
    death('A', 'bob'),
    death('A', 'Zombie'),
    death('Bob', 'Bob'),
  ];
  assert.deepEqual([...countPlayerKills(events)], [['bob', { name: 'Bob', count: 1 }]]);
});

test('weekly windows count only what happened inside them', () => {
  const events = [e('join', 1), e('leave', 5)];
  const options = { now: 100 * H, maxMs: 24 * H, since: 3 * H };
  assert.equal(computePlaytime(events, options).get('a').ms, 2 * H);
  const earned = [1, 4].map((hour) => ({ ...e('advancement', hour), data: { title: 'T' } }));
  assert.equal(countAdvancements(earned, 3 * H).size, 0);
});

test('nemesis names multi-word mobs', () => {
  assert.equal(killerName('A was slain by Iron Golem using Stick'), 'Iron Golem');
  assert.equal(
    killerName('A was squashed by a falling anvil whilst fighting Cave Spider'),
    'Cave Spider',
  );
  assert.equal(killerName('A fell from a high place'), null);
});
