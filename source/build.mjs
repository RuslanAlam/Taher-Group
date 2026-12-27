/**
 * Writes the finished pages.
 *
 *   node source/build.mjs          writes every page
 *   node source/build.mjs --check  only says whether a page is out of date
 *
 * No packages are needed, only Node 20 or newer.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout, toolsFor } from './layout.mjs';
import { site } from './content/site.mjs';
import { pages } from './pages/index.mjs';
import { notFound } from './pages/not-found.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const check = process.argv.includes('--check');
const files = new Map();

/** Keeps a name such as Mostafa-Hakim on one line where it stands in a heading. */
const keepNames = (page) =>
  page.replace(/<h([1-4])\b.*?<\/h\1>/gs, (heading) =>
    heading.replace(/>[^<]+/g, (text) =>
      text.replace(/[\w’]+(?:-[\w’]+)+/g, '<span class="keep">$&</span>'),
    ),
  );

for (const [path, page] of pages) {
  const tools = toolsFor(path);
  const { title, description, body } = page(tools);
  files.set(`${path}index.html`, keepNames(layout({ path, title, description, body, tools })));
}

files.set('404.html', notFound());

const address = site.address?.replace(/\/?$/, '/');
files.set(
  'robots.txt',
  site.searchEngines
    ? `User-agent: *\nAllow: /\n${address ? `Sitemap: ${address}sitemap.xml\n` : ''}`
    : 'User-agent: *\nDisallow: /\n',
);
if (site.searchEngines && address) {
  const urls = [...pages.keys()].map((path) => `  <url><loc>${address}${path}</loc></url>`).join('\n');
  files.set(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
}

const stale = [];
for (const [name, text] of files) {
  const file = join(root, name);
  if (existsSync(file) && readFileSync(file, 'utf8') === text) continue;
  stale.push(name);
  if (check) continue;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}
if (check && stale.length) {
  console.error(`Out of date: ${stale.join(', ')}. Run: node source/build.mjs`);
  process.exit(1);
}
console.log(check ? 'Every page is up to date.' : `${files.size} files, ${stale.length} changed.`);
