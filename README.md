# Minecraft leaderboard bot

Builds leaderboards from DiscordSRV messages. Needs Node.js 22 or newer.

## Setup

1. `npm ci`. The included `.npmrc` skips install scripts, because `better-sqlite3` ships prebuilt
   binaries and needs no Python or compiler.
2. Copy `.env.example` to `.env`. Use the **same token as DiscordSRV**.
3. In the Discord Developer Portal, enable **Message Content Intent**.
4. The bot needs View Channel and Read Message History in the event channel, and Send Messages
   Embed Links and Attach Files in the command channel.
5. `npm start`. The first run imports the whole channel history.

## Keep these DiscordSRV settings

- `Experiment_WebhookChatMessageDelivery: true`, so chat cannot fake events.
- Webhooks **off** for join, leave, death and advancement messages in `messages.yml`.
- The default message text and colours. Parsers depend on them.

## Commands

| Command                                                                 | Shows                                                                       |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `?leaderboards <advancements\|deaths\|kills\|playtime\|streaks> [week]` | Top players. `week` means the last 7 days (not for streaks)                 |
| `?advancements`, `?deaths`, `?kills`, `?playtime`, `?streak`            | Your stats if linked, otherwise the leaderboard                             |
| `?profile [player]`                                                     | All stats for one player                                                    |
| `?seen [player]`                                                        | When a player was last on                                                   |
| `?nemesis [player]`                                                     | What has killed a player most                                               |
| `?online`                                                               | Who is on now                                                               |
| `?versus [a] <b>`                                                       | Kills between two players. With one name, linked users are compared with it |
| `?help`                                                                 | All commands                                                                |
| `?setchannel <id>`                                                      | Admins: choose the DiscordSRV channel                                       |

`[player]` can be a name or an @mention, and defaults to you if your account is linked.
If it isn't, the stat commands show the leaderboard with a warning, and `?profile`, `?seen` and
`?nemesis` ask for a name.

## Player heads

Replies use the first of these that exists:

1. The player's SkinsRestorer skin, read from DiscordSRV's avatar on their newest game message.
2. Their SKLauncher skin, matched by exact username.
3. The mc-heads.net head for their name.

For SkinsRestorer, set this in DiscordSRV's `config.yml`, then restart the server. `{texture}` is
built into DiscordSRV, so PlaceholderAPI is not needed:

```yaml
AvatarUrl: 'https://mc-heads.net/avatar/{texture}.png'
```

## Linked accounts

`?deaths` and `?deaths @someone` work for players who linked Discord through DiscordSRV.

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

- After changing a parser: stop the bot, run `npm run reparse`.
- `npm test`, `npm run lint`.
