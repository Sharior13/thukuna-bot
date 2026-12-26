# Minecraft leaderboard bot

Builds leaderboards from DiscordSRV messages. Needs Node.js 22 or newer.

## Setup

1. `npm ci`. The included `.npmrc` skips install scripts, because `better-sqlite3` ships prebuilt
   binaries and needs no Python or compiler.
2. Copy `.env.example` to `.env`. Use the **same token as DiscordSRV**.
3. In the Discord Developer Portal, enable **Message Content Intent**.
4. The bot needs View Channel and Read Message History in the event channel, and Send Messages
   in the command channel.
5. `npm start`. The first run imports the whole channel history.

## Keep these DiscordSRV settings

- `Experiment_WebhookChatMessageDelivery: true`, so chat cannot fake events.
- Webhooks **off** for join, leave, death and advancement messages in `messages.yml`.
- The default message text and colours. Parsers depend on them.

## Commands

`?streak`, `?deaths`, `?playtime`, `?rarest`, `?versus <a> <b>`, `?help`, `?setchannel <id>` (admins).

## Linked accounts

`?deaths @someone` works for players who linked Discord through DiscordSRV.

New links: set these in DiscordSRV's `config.yml`, using your event channel ID, then restart the
server:

```yaml
MinecraftDiscordAccountLinkedConsoleCommands:
  ['discord broadcast #CHANNEL_ID [link] %minecraftplayername% %discordid%']
MinecraftDiscordAccountUnlinkedConsoleCommands:
  ['discord broadcast #CHANNEL_ID [unlink] %minecraftplayername% %discordid%']
```

Existing links: download `plugins/DiscordSRV/accounts.aof` and send `?importlinks` with it
attached (admins). Delete that message afterwards. Imported links match players the bot has
seen, using offline-mode UUIDs.

## Hosting

- Keep the database file on persistent storage, and back it up.
- Run under a process manager that restarts on exit. Repeated restarts trigger a login delay,
  because the token is shared with DiscordSRV.
- `npm start` caps the JavaScript heap at 160 MB for a 256 MB host.

## Maintenance

- Check the server's Minecraft version and set `MC_VERSION`. For another version, run
  `npm run advancements -- <version>`. Edit `difficulty` in the data file (higher is harder).
  The initial values are subjective estimates, not statistics.
- After changing a parser: stop the bot, run `npm run reparse`.
- `npm test`, `npm run lint`.
