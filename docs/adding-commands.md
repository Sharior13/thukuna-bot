# Adding a command

Create `src/commands/<name>.js` exporting `{ name, usage, description, execute(context) }` and
return the reply text. Set `player: true` to receive the resolved `context.player`. It is loaded
automatically and appears in `?help`. Add it to the README.
