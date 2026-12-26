module.exports = {
  name: 'clientReady',
  once: true,
  handle({ client, sync, log }) {
    log.info(`Logged in as ${client.user.tag}`);
    sync.request();
    // Safety net for messages missed during a reconnect.
    setInterval(sync.request, 5 * 60_000);
  },
};
