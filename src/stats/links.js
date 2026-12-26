const { createHash } = require('node:crypto');

/** The UUID an offline-mode server gives a name (case-sensitive). */
function offlineUuid(name) {
  const hash = createHash('md5').update(`OfflinePlayer:${name}`).digest();
  hash[6] = (hash[6] & 0x0f) | 0x30;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  return hash.toString('hex').replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
}

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const ADD = new RegExp(`^(\\d{17,20}) (${UUID})`);

/** Reads DiscordSRV's accounts.aof. Lines starting with "-" remove earlier links. */
function parseAccountsFile(text) {
  const links = new Map();
  for (const line of text.split(/\r?\n/)) {
    const added = ADD.exec(line);
    if (added) links.set(added[1], added[2]);
    else if (line.startsWith('-')) {
      for (const token of line.slice(1).split(' ')) {
        links.delete(token);
        for (const [id, uuid] of links) if (uuid === token) links.delete(id);
      }
    }
  }
  return links;
}

/**
 * Player name linked to a Discord ID, or null. The imported file and the
 * link/unlink events are applied in time order, so the newest one wins.
 */
function resolveDiscordId(discordId, { events, imported, names }) {
  let key = null;
  let pending = imported;
  const applyImport = () => {
    key = names.find((n) => offlineUuid(n) === pending.uuid)?.toLowerCase() ?? null;
    pending = null;
  };
  for (const e of events) {
    if (pending && e.at > pending.imported_at) applyImport();
    const same = e.data.discordId === discordId;
    if (e.type === 'link') {
      if (same) key = e.key;
      else if (e.key === key) key = null; // the player moved to another account
    } else if (same) key = null;
  }
  if (pending) applyImport();
  return key;
}

module.exports = { offlineUuid, parseAccountsFile, resolveDiscordId };
