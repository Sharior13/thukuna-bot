const test = require('node:test');
const assert = require('node:assert');
const { parseMessage } = require('../src/ingest/parse');
const f = require('./fixtures/messages');

const at = '2026-12-25T20:00:00Z';
const one = (m) => parseMessage(m)[0];

test('server, join, first join and leave', () => {
  assert.equal(one(f.start(at)).type, 'server_start');
  assert.equal(one(f.stop(at)).type, 'server_stop');
  assert.equal(one(f.join(at, 'Sharior13')).playerName, 'Sharior13');
  assert.equal(one(f.firstJoin(at, 'New')).type, 'join');
  assert.equal(one(f.leave(at, 'DrHavoc')).type, 'leave');
});

test('advancement keeps punctuation in the title', () => {
  assert.equal(one(f.advancement(at, 'Lunarcore7', 'Diamonds!')).data.title, 'Diamonds!');
});

test('death killers', () => {
  const cases = {
    'A was slain by IamNoodman': 'IamNoodman',
    'A was shot by Bob using Gift from Eve': 'Bob',
    'A suffocated in a wall while fighting IamNoodman': 'IamNoodman',
    'A was killed by Witch using magic': 'Witch',
    'A was slain by Iron Golem': null,
    'A was struck by lightning': 'lightning',
    'A was killed': null,
  };
  for (const [text, killer] of Object.entries(cases)) {
    assert.equal(one(f.death(at, text)).data.killer, killer, text);
  }
});

test('chat text is not an event', () => {
  assert.deepEqual(parseMessage(f.chat(at, 'Bob joined the server')), []);
  assert.deepEqual(parseMessage(f.chat(at, 'yo')), []);
});
