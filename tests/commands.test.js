const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { openDatabase } = require('../src/database/connection');
const { createRepository } = require('../src/database/repositories');
const { parseMessage } = require('../src/ingest/parse');
const { loadModules } = require('../src/utils/loader');
const messageCreate = require('../src/events/message-create');
const f = require('./fixtures/messages');

// No real skin lookups from tests.
globalThis.fetch = async () => ({ status: 404 });

const commands = new Map(
  loadModules(path.join(__dirname, '../src/commands')).map((c) => [c.name, c]),
);

test('every leaderboard type builds an embed that is not read back as an event', () => {
  const repo = createRepository(openDatabase(':memory:'));
  const at = '2026-12-25T20:00:00Z';
  for (const m of [
    f.join(at, 'A'),
    f.join(at, 'B'),
    f.death(at, 'A was slain by B'),
    f.advancement(at, 'A', 'Diamonds!'),
  ]) {
    repo.saveBatch('1', [m], parseMessage(m), m.id, true);
  }
  const context = { repo, config: { maxSessionMs: 3_600_000 }, commands };
  const run = (name, args = [], player = null) =>
    commands.get(name).execute({ ...context, args, player });

  const embeds = [run('leaderboards'), run('help'), run('versus', ['A', 'B'])];
  for (const type of ['advancements', 'deaths', 'kills', 'playtime', 'streaks']) {
    const embed = run('leaderboards', [type]);
    assert.match(embed.description, /🥇/, type);
    embeds.push(embed);
  }
  embeds.push(run('deaths', [], repo.findPlayer('A')), run('online'));
  for (const name of ['profile', 'seen', 'nemesis']) {
    embeds.push(run(name, [], repo.findPlayer('A')));
    assert.match(run(name).description, /isn’t linked/, name);
  }
  assert.match(run('nemesis', [], repo.findPlayer('B')).description, /No deaths yet/);
  assert.match(run('kills').footer.text, /isn’t linked/);
  assert.match(run('leaderboards', ['streaks', 'week']).description, /no weekly/);
  assert.match(run('leaderboards', ['deaths', 'month']).title, /Usage/);
  for (const embed of embeds) {
    assert.deepEqual(parseMessage({ content: '', embeds: [embed] }), [], embed.title);
  }
});

test('no argument shows your own stats if linked, otherwise the leaderboard', async () => {
  const repo = createRepository(openDatabase(':memory:'));
  const at = '2026-12-25T20:00:00Z';
  const id = '725232902010437712';
  for (const m of [f.join(at, 'A'), f.join(at, 'B'), f.chat(at, `[link] A ${id}`)]) {
    repo.saveBatch('1', [m], parseMessage(m), m.id, true);
  }
  const context = {
    client: { user: { id: 'bot' }, channels: { cache: new Map() } },
    config: { maxSessionMs: 3_600_000 },
    repo,
    commands,
    sync: { isBusy: () => false },
    getChannelId: () => '1',
    log: { error: assert.fail },
  };
  const send = async (content, author) => {
    let embed;
    await messageCreate.handle(context, {
      content,
      author: { id: author },
      channelId: '2',
      guild: {},
      reply: async (r) => ([embed] = r.embeds),
    });
    return embed;
  };

  for (const name of ['advancements', 'deaths', 'kills', 'playtime', 'streak', 'profile', 'seen']) {
    assert.match((await send(`?${name}`, id)).title, / A$/, name);
  }
  assert.match((await send('?nemesis', id)).title, /A’s nemesis$/);
  for (const name of ['advancements', 'deaths', 'kills', 'playtime', 'streak']) {
    assert.match((await send(`?${name}`, '111111111111111111')).title, /leaderboard$/, name);
  }
  assert.match((await send('?leaderboards deaths', id)).title, /leaderboard$/);
  assert.match((await send('?versus B', id)).description, /\*\*A\*\*.*\*\*B\*\*/);
  assert.match((await send('?versus B A', id)).description, /\*\*B\*\*.*\*\*A\*\*/);
  assert.match((await send('?versus', id)).title, /Usage/);
  assert.match((await send('?versus B', '111111111111111111')).title, /Usage/);
});
