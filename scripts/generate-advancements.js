// Usage: npm run advancements -- <minecraft version>
// Data: github.com/misode/mcmeta, extracted from the game's own files.
const fs = require('node:fs');

async function main(version) {
  if (!version) throw new Error('Give a Minecraft version, e.g. 26.4.1');
  const base = `https://raw.githubusercontent.com/misode/mcmeta/${version}-summary`;
  const get = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status} for ${url}`);
    return response.json();
  };
  const advancements = await get(`${base}/data/advancement/data.min.json`);
  const english = await get(
    `https://raw.githubusercontent.com/misode/mcmeta/${version}-assets-json/assets/minecraft/lang/en_us.json`,
  );

  const file = `data/advancements/${version}.json`;
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const difficulty = new Map(old.map((a) => [a.id, a.difficulty]));

  const list = Object.entries(advancements)
    .filter(([, a]) => a.display && a.display.announce_to_chat !== false)
    .map(([id, a]) => ({
      id,
      title: english[a.display.title.translate],
      type: a.display.frame ?? 'task',
      difficulty: difficulty.get(id) ?? 50,
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
  if (list.some((a) => !a.title)) throw new Error('Missing English titles');
  const lines = list.map((a) => `  ${JSON.stringify(a)}`);
  fs.writeFileSync(file, `[\n${lines.join(',\n')}\n]\n`);
  console.log(`Wrote ${list.length} advancements to ${file}`);
}

main(process.argv[2]).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
