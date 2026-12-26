# Adding a leaderboard

Do this for every new stat. Create `src/leaderboards/<name>.js` (plural name) exporting:

- `name`, `title`, `emoji`, `color`
- `empty`: the value shown for a player with no data
- `note` (optional): footer text
- `rows(context)`: every player as `{ key, name, value }`, best first. If `context.since` is set,
  count only what happened from then on
- `weekly: false` (optional): for stats that have no weekly version

Then give it a command, `src/commands/<name>.js`:

```js
const board = require('../leaderboards/<name>');
const { statCommand } = require('../utils/stat-command');

module.exports = statCommand(board, { description: '...' });
```

The command shows the sender's own stats if linked, otherwise the leaderboard with a
"not linked" warning.

The leaderboard file is picked up by `?leaderboards` and listed in its usage automatically. Add the type to the
README, and add it to the lists in `tests/commands.test.js`.
