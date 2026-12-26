// DiscordSRV's avatar address carries the SkinsRestorer texture ID when its placeholder resolves.
const TEXTURE = /^https:\/\/mc-heads\.net\/avatar\/([0-9a-f]{40,64})(?=[./#?]|$)/;
// SkinsRestorer's Steve and Alex stand-ins, sent for players with no skin set.
const DEFAULTS = new Set([
  '6d3b06c38504ffc0229b9492147c69fcf59fd2ed7885f78502152f77b4d50de1',
  'fb9ab3483f8106ecc9e76bd47c71312b0f16a58784d606864f3b3e9cb1fd7b6c',
]);

/** The texture ID in an avatar address, or null if it holds no custom skin. */
function textureId(iconUrl) {
  const id = TEXTURE.exec(iconUrl ?? '')?.[1];
  return id && !DEFAULTS.has(id) ? id : null;
}

module.exports = { textureId };
