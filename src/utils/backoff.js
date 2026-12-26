const WINDOW_MS = 10 * 60_000;

/** Delays startup after repeated restarts, to protect the token DiscordSRV shares. */
async function startupBackoff(repo, log) {
  const now = Date.now();
  const recent = JSON.parse(repo.getSetting('startups') || '[]').filter((t) => now - t < WINDOW_MS);
  repo.setSetting('startups', JSON.stringify([...recent, now].slice(-10)));
  if (recent.length < 3) return;
  const wait = Math.min(30_000 * 2 ** (recent.length - 3), WINDOW_MS);
  log.warn(`${recent.length} recent restarts; waiting ${wait / 1000}s before login`);
  await new Promise((resolve) => setTimeout(resolve, wait));
}

module.exports = { startupBackoff };
