/**
 * Pairs joins with leaves. A server stop ends every session (DiscordSRV sends no
 * leave then). Missing messages give estimated sessions, capped at maxMs.
 */
function computePlaytime(events, { now, maxMs, since = 0 }) {
  const players = new Map();
  const open = new Map();
  let lastAny = 0;

  function close(key, end, estimated) {
    const session = open.get(key);
    const length = Math.max(0, end - session.start);
    const player = players.get(key);
    // Cap the session first, then keep only the part inside the window.
    const counted = session.start + Math.min(length, maxMs) - Math.max(session.start, since);
    if (counted > 0) {
      player.ms += counted;
      player.estimated ||= estimated || length > maxMs;
    }
    open.delete(key);
  }

  for (const e of events) {
    if (e.type === 'server_start') {
      for (const key of [...open.keys()]) close(key, lastAny, true);
    } else if (e.type === 'server_stop') {
      for (const key of [...open.keys()]) close(key, e.at, false);
    } else if (e.type === 'join') {
      if (open.has(e.key)) close(e.key, open.get(e.key).seen, true);
      if (!players.has(e.key)) players.set(e.key, { name: e.name, ms: 0, estimated: false });
      open.set(e.key, { start: e.at, seen: e.at });
    } else if (open.has(e.key)) {
      if (e.type === 'leave') close(e.key, e.at, false);
      else open.get(e.key).seen = e.at;
    }
    if (e.type !== 'server_start') lastAny = e.at;
  }

  for (const [key, session] of [...open]) {
    if (now - session.start <= maxMs) {
      players.get(key).online = true;
      close(key, now, false);
    } else close(key, lastAny, true);
  }
  return players;
}

module.exports = { computePlaytime };
