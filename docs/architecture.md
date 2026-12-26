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
