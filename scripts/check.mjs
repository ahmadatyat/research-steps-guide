// Checks that every internal link and asset in docs/ points to a file that exists.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const docs = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(docs);

let bad = 0;
for (const file of files) {
  if (file.endsWith('404.html')) continue;
  const html = readFileSync(file, 'utf8');
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(url)) continue;
    if (url.startsWith('#')) { if (!ids.has(url.slice(1))) { bad++; console.log(`Missing anchor ${url} in ${file}`); } continue; }
    const [path] = url.split('#');
    let target = resolve(dirname(file), path);
    if (path.endsWith('/') || path === '' || path === './') target = join(target, 'index.html');
    if (!existsSync(target)) { bad++; console.log(`Broken ${url} in ${file}`); continue; }
    const hash = url.split('#')[1];
    if (hash && target.endsWith('.html') && !new RegExp(`id="${hash}"`).test(readFileSync(target, 'utf8'))) { bad++; console.log(`Missing anchor ${url} in ${file}`); }
  }
}
console.log(`${files.length} pages checked, ${bad} problem(s).`);
process.exit(bad ? 1 : 0);
