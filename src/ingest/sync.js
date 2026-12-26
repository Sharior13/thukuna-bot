const { parseMessage } = require('./parse');

const BATCH = 100;
const RETRY_MS = 30_000;

const normalize = (m) => ({
  id: m.id,
  channelId: m.channelId,
  createdAt: m.createdTimestamp,
  content: m.content,
  embeds: m.embeds.map((e) => e.toJSON()),
  authorId: m.author.id,
  webhookId: m.webhookId,
});

/**
 * Backfill, catch-up and live messages all go through request(), which reads
 * forward from the saved message ID. Only one sync runs at a time.
 */
function createSync({ client, repo, getChannelId, log }) {
  let running = null;
  let again = false;
  let retry = null;

  async function syncChannel(channelId) {
    const channel = await client.channels.fetch(channelId);
    let after = repo.getProgress(channelId)?.last_message_id ?? '0';
    let total = 0;
    for (;;) {
      const page = await channel.messages.fetch({ limit: BATCH, after, cache: false });
      const batch = [...page.values()]
        .map(normalize)
        .sort((a, b) => (BigInt(a.id) < BigInt(b.id) ? -1 : 1));
      // Only the bot's own account counts. Webhooks and users are ignored.
      const own = batch.filter((m) => m.authorId === client.user.id && !m.webhookId);
      if (batch.length) after = batch.at(-1).id;
      const done = batch.length < BATCH;
      repo.saveBatch(channelId, own, own.flatMap(parseMessage), after, done);
      total += batch.length;
      if (done) break;
      if (total % 1000 === 0) log.info(`Backfill: ${total} messages read`);
    }
    if (total) log.info(`Synced ${total} messages from ${channelId}`);
  }

  async function drain() {
    do {
      again = false;
      await syncChannel(getChannelId());
    } while (again);
  }

  function request() {
    again = true;
    if (running) return running;
    clearTimeout(retry);
    running = drain()
      .catch((error) => {
        log.error('Sync failed, retrying:', error.message);
        retry = setTimeout(request, RETRY_MS);
      })
      .finally(() => {
        running = null;
      });
    return running;
  }

  return { request, isBusy: () => Boolean(running) };
}

module.exports = { createSync };
