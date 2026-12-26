# Architecture

`ingest/sync.js` reads the channel forward from the saved message ID in batches of 100. Backfill,
restart catch-up and live messages share this path, one at a time. Each batch and its progress are
saved in one transaction. Only the bot's own non-webhook messages are stored.

`messages` holds raw input, `events` holds parsed results, and stats are computed on each command.
Edited or deleted Discord messages are not re-read.

## Estimates and rules

- Server stop ends all sessions exactly (no leave message is sent then).
- Missing leave and stop: the session ends at the last event before the next server start.
- Rejoin without a leave: ends at that player's last seen event.
- Any session is capped at `MAX_SESSION_HOURS`. Estimates show as `≈`.
- Kill credit includes "by X" and "while fighting/escaping X". Indirect wording is in `parsers/death.js`.
- Players are matched by name, ignoring case (offline mode).
- `?setchannel` keeps events already imported from earlier channels. A channel that mirrors the
  same events would count them twice.

## Account links

`link`/`unlink` events and the `imported_links` table (migration 002) are applied in time order by
`stats/links.js`. Mentions are swapped for player names in `events/message-create.js`, so commands
only ever see names.

## Replies and leaderboards

Commands return a Discord embed object, built with the helpers in `utils/embeds.js`. Each file in
`leaderboards/` defines one stat. `?leaderboards` loads them all, and `?deaths`, `?playtime` and
`?streak` and `?kills` reuse the same definitions through `utils/stat-command.js`. With no argument,
these show the sender's linked player, or the leaderboard if there is none.

Any command with `player: true` can receive no player, when there is no argument and the bot knows
no link for the sender. It must say so (`notLinked` or a footer warning), not show its usage.

Keep a colour and a title on every reply embed, so the parsers never read one as a game event.

Player kills count deaths whose killer is the name of another player seen in the channel.

`?profile` shows every leaderboard for one player.

`?versus` with one name uses the sender's linked player as the other side, through `ownName()`.

## Player heads

`utils/skin-head.js` runs just before a reply is sent. It first reads the SkinsRestorer texture ID
from the avatar on the player's newest game message (`stats/server-skin.js`). The bot never talks
to the Minecraft server. A changed skin shows after the player's next join, leave, death or
advancement.

Otherwise it looks up the player's offline UUID on
SKLauncher's session server (an undocumented address), crops the head and attaches it. Results,
including misses, are cached for 10 minutes. Every failure falls back to mc-heads.net.

## Weekly leaderboards

`?leaderboards <type> week` passes `since` (7 days ago) to the board's `rows`. Sessions that cross
the boundary count only the part inside it. An advancement counts in the week it was first earned.

`?nemesis` reads the killer from the stored death text, so multi-word mobs need no reparse.
