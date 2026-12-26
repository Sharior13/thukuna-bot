const { PNG } = require('pngjs');
const { offlineUuid } = require('../stats/links');
const { textureId } = require('../stats/server-skin');

// Not a documented API: it is what SKLauncher skin mods use, so it may change.
const PROFILE_URL = 'https://sessionserver.skmedix.pl/profile/secure/';
const SKIN_HOSTS = /(^|\.)(skmedix\.pl|minecraft\.net)$/;
const MC_HEADS = /^https:\/\/mc-heads\.net\/avatar\/([^/]+)\//;
const MAX_BYTES = 1_000_000;
const CACHE_MS = 10 * 60_000;
const SIZE = 128;
const cache = new Map();

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
  return response.status === 200 ? response : null;
}

/** The skin address in a profile, whether plain or in Mojang's base64 "textures" property. */
function skinUrl(profile) {
  const encoded = profile.properties?.find((p) => p.name === 'textures')?.value;
  const data = encoded ? JSON.parse(Buffer.from(encoded, 'base64')) : profile;
  return data.textures?.SKIN?.url ?? data.SKIN?.url ?? null;
}

/** Cuts the face, plus the hat layer, out of a skin and enlarges it. */
function cropHead(file) {
  // Check the size in the header before decoding, so a huge image cannot exhaust memory.
  const width = file.readUInt32BE(16);
  const height = file.readUInt32BE(20);
  if (width < 64 || width > 1024 || width % 64 || (height !== width && height !== width / 2)) {
    return null;
  }
  const skin = PNG.sync.read(file);
  const unit = width / 64;
  const pixel = (x, y) => (y * width + x) * 4;
  const head = new PNG({ width: SIZE, height: SIZE });

  // Some old skins fill the unused hat area with a solid colour; drawing it would hide the face.
  let hat = false;
  for (let y = 8 * unit; y < 16 * unit; y++) {
    for (let x = 40 * unit; x < 48 * unit; x++) hat ||= skin.data[pixel(x, y) + 3] < 128;
  }

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const u = Math.floor((x * 8 * unit) / SIZE);
      const v = Math.floor((y * 8 * unit) / SIZE) + 8 * unit;
      let from = pixel(u + 8 * unit, v);
      const over = pixel(u + 40 * unit, v);
      if (hat && skin.data[over + 3] >= 128) from = over;
      const to = (y * SIZE + x) * 4;
      skin.data.copy(head.data, to, from, from + 3);
      head.data[to + 3] = 255;
    }
  }
  return PNG.sync.write(head);
}

async function fetchHead(name) {
  const uuid = offlineUuid(name).replaceAll('-', '');
  const profile = await get(`${PROFILE_URL}${uuid}.json`);
  const found = profile && skinUrl(await profile.json());
  if (!found) return null;
  const url = new URL(found);
  if (!SKIN_HOSTS.test(url.hostname)) return null;
  url.protocol = 'https:';
  const skin = await get(url);
  if (!skin || Number(skin.headers.get('content-length')) > MAX_BYTES) return null;
  const file = Buffer.from(await skin.arrayBuffer());
  return file.length > MAX_BYTES ? null : cropHead(file);
}

/** A player's SKLauncher head as PNG, or null. Never throws. */
async function headFor(name) {
  const cached = cache.get(name);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.head;
  const head = await fetchHead(name).catch(() => null);
  if (cache.size >= 200) cache.clear();
  cache.set(name, { head, at: Date.now() });
  return head;
}

/**
 * A reply with the default head swapped for the player's own skin: SkinsRestorer's first, then
 * SKLauncher's. `iconUrlFor` gives the avatar address last seen for a player.
 */
async function withSkinHead(embed, iconUrlFor = () => undefined) {
  const match = MC_HEADS.exec(embed.thumbnail?.url ?? '');
  if (!match) return { embeds: [embed] };
  const name = decodeURIComponent(match[1]);
  const show = (url) => ({ embeds: [{ ...embed, thumbnail: { url } }] });

  const texture = textureId(iconUrlFor(name.toLowerCase()));
  if (texture) return show(`https://mc-heads.net/avatar/${texture}/100`);
  const head = await headFor(name);
  if (!head) return { embeds: [embed] };
  return { ...show('attachment://head.png'), files: [{ attachment: head, name: 'head.png' }] };
}

module.exports = { withSkinHead, cropHead };
