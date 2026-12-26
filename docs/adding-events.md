# Adding an event type

Create `src/parsers/<name>.js` exporting `parse({ content, embed })`, returning
`{ type, playerName?, data? }` or `null`. Write it from a real message sample, make sure it cannot
overlap another parser, and add a test. Then run `npm run reparse`.
