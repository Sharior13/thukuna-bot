const test = require('node:test');
const assert = require('node:assert');
const { offlineUuid, parseAccountsFile, resolveDiscordId } = require('../src/stats/links');
const { parseMessage } = require('../src/ingest/parse');
const f = require('./fixtures/messages');

const ID = '725232902010437712';
const at = '2026-12-26T10:00:00Z';

test('offline UUID matches the server formula', () => {
  assert.equal(offlineUuid('Notch'), 'b50ad385-829d-3141-a216-7e7d7539ba7f');
});

test('link and unlink messages', () => {
  const [link] = parseMessage(f.chat(at, `[link] Sharior13 ${ID}`));
  assert.deepEqual([link.playerName, link.data.discordId], ['Sharior13', ID]);
  assert.equal(parseMessage(f.chat(at, `[unlink] Sharior13 ${ID}`))[0].type, 'unlink');
});

test('import, removal lines and later unlink', () => {
  const uuid = offlineUuid('Sharior13');
  assert.equal(parseAccountsFile(`${ID} ${uuid}\n-${ID} ${uuid}\n`).size, 0);
  const imported = { uuid: parseAccountsFile(`${ID} ${uuid}\n`).get(ID), imported_at: 10 };
  const names = ['Sharior13'];
  assert.equal(resolveDiscordId(ID, { events: [], imported, names }), 'sharior13');
  const unlink = { type: 'unlink', at: 20, data: { discordId: ID } };
  assert.equal(resolveDiscordId(ID, { events: [unlink], imported, names }), null);
});
