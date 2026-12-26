const test = require('node:test');
const assert = require('node:assert');
const { PNG } = require('pngjs');
const { openDatabase } = require('../src/database/connection');
const { createRepository } = require('../src/database/repositories');
const { parseMessage } = require('../src/ingest/parse');
const { cropHead, withSkinHead } = require('../src/utils/skin-head');
const f = require('./fixtures/messages');

function skin() {
  const png = new PNG({ width: 64, height: 64 });
  png.data.fill(0);
  // Red face, one blue hat pixel in the top left corner.
  for (let y = 8; y < 16; y++) {
    for (let x = 8; x < 16; x++) png.data.set([255, 0, 0, 255], (y * 64 + x) * 4);
  }
  png.data.set([0, 0, 255, 255], (8 * 64 + 40) * 4);
  return PNG.sync.write(png);
}

test('crops the face with the hat on top', () => {
  const head = PNG.sync.read(cropHead(skin()));
  assert.equal(head.width, 128);
  assert.deepEqual([...head.data.subarray(0, 4)], [0, 0, 255, 255]);
  assert.deepEqual([...head.data.subarray(-4)], [255, 0, 0, 255]);
});

test('uses the SKLauncher skin, and keeps the default head when there is none', async () => {
  const url = 'https://textures.skmedix.pl/a.png';
  const file = skin();
  globalThis.fetch = async (address) => {
    if (String(address).endsWith('.png')) {
      const headers = new Map();
      return { status: 200, headers, arrayBuffer: async () => Uint8Array.from(file).buffer };
    }
    return { status: 200, json: async () => ({ textures: { SKIN: { url } } }) };
  };
  const embed = (name) => ({ thumbnail: { url: `https://mc-heads.net/avatar/${name}/100` } });
  const found = await withSkinHead(embed('HasSkin'));
  assert.equal(found.embeds[0].thumbnail.url, 'attachment://head.png');
  assert.equal(found.files.length, 1);

  globalThis.fetch = async () => ({ status: 404 });
  assert.deepEqual(await withSkinHead(embed('NoSkin')), { embeds: [embed('NoSkin')] });
});

test('a SkinsRestorer skin from the game message wins, but its Steve stand-in does not', async () => {
  globalThis.fetch = async () => ({ status: 404 });
  const repo = createRepository(openDatabase(':memory:'));
  const id = 'a'.repeat(64);
  const join = (name, texture, at) => {
    const m = f.join(at, name);
    m.embeds[0].author.icon_url = `https://mc-heads.net/avatar/${texture}.png#x`;
    repo.saveBatch('1', [m], parseMessage(m), m.id, true);
  };
  join('A', id, '2026-12-25T10:00:00Z');
  join(
    'B',
    '6d3b06c38504ffc0229b9492147c69fcf59fd2ed7885f78502152f77b4d50de1',
    '2026-12-25T10:00:00Z',
  );
  const embed = (name) => ({ thumbnail: { url: `https://mc-heads.net/avatar/${name}/100` } });
  const a = await withSkinHead(embed('A'), repo.getIconUrl);
  assert.equal(a.embeds[0].thumbnail.url, `https://mc-heads.net/avatar/${id}/100`);
  assert.deepEqual(await withSkinHead(embed('B'), repo.getIconUrl), { embeds: [embed('B')] });
});
