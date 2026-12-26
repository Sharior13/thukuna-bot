const test = require('node:test');
const assert = require('node:assert');
const { openDatabase } = require('../src/database/connection');
const { createRepository } = require('../src/database/repositories');
const { createSync } = require('../src/ingest/sync');
const { parseMessage } = require('../src/ingest/parse');
const f = require('./fixtures/messages');

const log = { info() {}, error: console.error };

test('duplicates are counted once', () => {
  const repo = createRepository(openDatabase(':memory:'));
  const m = f.join('2026-12-25T20:00:00Z', 'A');
  repo.saveBatch('1', [m], parseMessage(m), m.id, true);
  repo.saveBatch('1', [m], parseMessage(m), m.id, true);
  assert.equal(repo.getEvents().length, 1);
  repo.reparse(parseMessage);
  assert.equal(repo.getEvents().length, 1);
});

test('sync pages oldest first, ignores others and resumes', async () => {
  const repo = createRepository(openDatabase(':memory:'));
  const history = [];
  const add = (author, webhookId = null) => {
    const m = f.join('2026-12-25T20:00:00Z', 'A');
    history.push({
      ...m,
      createdTimestamp: m.createdAt,
      embeds: m.embeds.map((x) => ({ toJSON: () => x })),
      author: { id: author },
      webhookId,
    });
  };
  for (let i = 0; i < 150; i++) add('bot');
  add('user');
  add('bot', 'hook');
  const fetch = async ({ after, limit }) =>
    new Map(
      history
        .filter((m) => BigInt(m.id) > BigInt(after))
        .slice(0, limit)
        .reverse()
        .map((m) => [m.id, m]),
    );
  const client = {
    user: { id: 'bot' },
    channels: { fetch: async () => ({ messages: { fetch } }) },
  };
  const sync = createSync({ client, repo, getChannelId: () => '1', log });
  await sync.request();
  assert.equal(repo.getEvents().length, 150);
  add('bot');
  await sync.request();
  assert.equal(repo.getEvents().length, 151);
});
