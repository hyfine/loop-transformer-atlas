import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readRoute} from '../assets/navigation.mjs';
import {deepDives} from '../data/deep-dives.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => readFileSync(join(root, name), 'utf8');
const bilingual = pair => {
  assert.equal(pair.length, 2);
  assert.match(pair[0], /[A-Za-z]/);
  assert.match(pair[1], /\p{Script=Han}/u);
};

assert.equal(new Set(deepDives.map(d => d.id)).size, deepDives.length, 'Duplicate deep-dive ID');
assert.deepEqual(readRoute('#deep-dives'), {tab: 'deepdives', dive: ''});

for (const d of deepDives) {
  assert.match(d.date, /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, `Invalid date: ${d.id}`);
  assert.equal(new URL(d.paperUrl).protocol, 'https:', `Non-HTTPS paperUrl: ${d.id}`);
  [d.scale, d.title, d.summary, d.limit, d.heroFigure.alt, d.heroFigure.credit, ...d.metrics].forEach(bilingual);
  assert(existsSync(join(root, d.heroFigure.path)), `Missing hero figure: ${d.heroFigure.path}`);
  assert(d.docs.en || d.docs.zh, `Deep dive ${d.id} needs at least one doc`);
  for (const p of Object.values(d.docs)) assert(existsSync(join(root, p)), `Missing doc: ${p}`);
  assert.deepEqual(readRoute(`#deep-dives/${d.id}`), {tab: 'deepdives', dive: d.id});
}

const walkMd = dir => readdirSync(join(root, dir), {withFileTypes: true}).flatMap(e =>
  e.isDirectory() ? walkMd(`${dir}/${e.name}`) : e.name.endsWith('.md') ? [`${dir}/${e.name}`] : []);

const docs = ['README.md', 'README.zh-CN.md', 'CONTRIBUTING.md', 'EVIDENCE.md',
  ...walkMd('docs'), ...walkMd('deep-dives')];

let linkCount = 0;
for (const name of docs) {
  const md = read(name);
  for (const m of md.matchAll(/(?:\]\(|(?:src|href)=")([^)"\s]+)[)"]/g)) {
    const u = m[1];
    linkCount++;
    if (u.startsWith('https://hyfine.github.io/loop-transformer-atlas/')) {
      const url = new URL(u);
      const file = decodeURIComponent(url.pathname.slice('/loop-transformer-atlas/'.length));
      if (file) assert(existsSync(join(root, file)), `${name}: missing Pages file ${u}`);
      else assert(readRoute(url.hash), `${name}: invalid web route ${u}`);
    } else if (!/^[a-z]+:/i.test(u)) {
      const [file, frag] = u.split('#');
      const target = file ? resolve(root, dirname(name), file) : join(root, name);
      assert(existsSync(target), `${name}: missing target ${u}`);
      if (frag) assert(readFileSync(target, 'utf8').includes(`id="${frag}"`), `${name}: missing #${frag} in ${target}`);
    }
  }
}

const reader = JSON.parse(read('data/deep-dives-reader.json'));
for (const d of deepDives) {
  assert(reader[d.id], `Missing compiled reader entry for ${d.id}`);
  for (const lang of ['en', 'zh']) {
    if (d.docs[lang]) {
      const compiled = reader[d.id][lang];
      assert(compiled && compiled.html && compiled.headings.length > 0, `Missing compiled ${lang} content for ${d.id}`);
      assert.doesNotMatch(compiled.html, /<(?:script|iframe|object)\b|(?:src|href)="javascript:/i);
    }
  }
}
execFileSync('python3', ['scripts/build_deep_dives.py', '--check'], {cwd: root, stdio: 'pipe'});
execFileSync(process.execPath, ['--check', 'assets/app.mjs'], {cwd: root, stdio: 'pipe'});

console.log(`OK: ${deepDives.length} deep dives, ${docs.length} markdown files, ${linkCount} links/images/anchors, and compiled reader JSON verified.`);
