#!/usr/bin/env node
// Makes one page that shows each screen that changed, before and after. See "Checks" in the README.
// Usage: compare-screens <folder before> <folder after> <page to write>
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const [before, after, out] = process.argv.slice(2);
const screens = (folder) =>
  existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.png')).map((file) => file.slice(0, -4)) : [];

/** Ignores differences too small to see, such as one step of colour that the browser rounds either way. */
function isChanged(name) {
  const [a, b] = [before, after].map((folder) => PNG.sync.read(readFileSync(`${folder}/${name}.png`)));
  return a.width !== b.width || a.height !== b.height || pixelmatch(a.data, b.data, undefined, a.width, a.height) > 0;
}

const old = new Set(screens(before));
const now = new Set(screens(after));
if (now.size === 0) {
  console.error(`No screens in ${after}. The screen tests did not run.`);
  process.exit(1);
}
const groups = {
  Changed: [...now].filter((name) => old.has(name) && isChanged(name)),
  New: [...now].filter((name) => !old.has(name)),
  Removed: [...old].filter((name) => !now.has(name)),
};

const counts = Object.entries(groups).map(([group, names]) => `${names.length} ${group.toLowerCase()}`).join(', ');
console.log(`### Screens: ${counts}, ${now.size} in total`);
for (const [group, names] of Object.entries(groups)) {
  if (names.length) console.log(`\n**${group}**\n\n${names.map((name) => `- ${name}`).join('\n')}`);
}

const picture = (folder, name, title) =>
  existsSync(`${folder}/${name}.png`)
    ? `<figure><figcaption>${title}</figcaption><img alt="${name}, ${title.toLowerCase()}" src="data:image/png;base64,${readFileSync(`${folder}/${name}.png`, 'base64')}"></figure>`
    : '';
const sections = Object.entries(groups).flatMap(([group, names]) =>
  names.map((name) => `<h2>${name} (${group.toLowerCase()})</h2><div>${picture(before, name, 'Before')}${picture(after, name, 'After')}</div>`));
writeFileSync(out, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Screens before and after</title>
<style>:root{color-scheme:light dark}body{font:16px system-ui;margin:1.5rem}div{display:flex;gap:1rem;align-items:start}figure{flex:1;min-width:0;margin:0}img{max-width:100%;border:1px solid gray}</style>
<h1>Screens: ${counts}</h1>${sections.join('\n') || '<p>No screen changed.</p>'}</html>`);
