const test = require('node:test');
const assert = require('node:assert');
const { computePlaytime } = require('../src/stats/playtime');
const { computeStreaks } = require('../src/stats/streaks');
const { computeRarest, loadAdvancements } = require('../src/stats/rarest');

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

test('rarest ranks by type, then difficulty, keeping ties', () => {
  const known = new Map(
    [
      { title: 'T', type: 'task', difficulty: 99 },
      { title: 'C1', type: 'challenge', difficulty: 5 },
      { title: 'C2', type: 'challenge', difficulty: 5 },
    ].map((a) => [a.title, a]),
  );
  const unknown = [];
  const events = ['T', 'C1', 'C2', 'C1', 'Custom'].map((title) => ({ key: 'a', data: { title } }));
  const best = computeRarest(events, known, (t) => unknown.push(t)).get('a');
  assert.deepEqual(
    best.top.map((a) => a.title),
    ['C1', 'C2'],
  );
  assert.deepEqual(unknown, ['Custom']);
  assert.ok(loadAdvancements('26.4.1').has('Take Aim'));
});
