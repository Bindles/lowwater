import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dir);
const errors = [];
const checked = new Set();

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html')) checkHtml(full);
  }
}

function checkHtml(file) {
  const html = fs.readFileSync(file, 'utf8');
  const re = /(?:href|src)="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const raw = m[1];
    if (!raw || raw.startsWith('#') || raw.startsWith('http:') || raw.startsWith('https:') || raw.startsWith('mailto:') || raw.startsWith('javascript:')) continue;
    const target = raw.split('#')[0];
    if (!target) continue;
    let resolved = path.resolve(path.dirname(file), decodeURIComponent(target));
    if (target.endsWith('/')) resolved = path.join(resolved, 'index.html');
    const key = `${file} -> ${resolved}`;
    if (checked.has(key)) continue;
    checked.add(key);
    if (!fs.existsSync(resolved)) errors.push(`${path.relative(root, file)}: missing ${raw}`);
  }
}

walk(root);

const required = [
  'index.html',
  'about.html',
  'read.html',
  'map.html',
  'blog/index.html',
  'blog/the-arithmetic-of-mercy.html',
  'blog/building-lowwater.html',
  'blog/four-plates.html',
  'assets/style.css',
  'assets/favicon.svg',
  'assets/cover.jpg',
  'assets/plate-mercy-quay.jpg',
  'assets/plate-glass-mile.jpg',
  'assets/plate-crown-anchorage.jpg',
  'assets/plate-exchange-tower.jpg',
  'assets/spot-lift.jpg',
  'assets/spot-kettle.jpg',
  'assets/spot-saint.jpg',
  'assets/lowwater-preview.pdf',
  'assets/lowwater.json',
  'robots.txt',
];
for (const f of required) {
  if (!fs.existsSync(path.join(root, f))) errors.push(`missing required file: ${f}`);
}

for (const f of ['assets/lowwater.json']) {
  try { JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')); }
  catch (e) { errors.push(`${f}: invalid JSON: ${e.message}`); }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`OK: ${checked.size} internal links checked, ${required.length} required files present.`);
