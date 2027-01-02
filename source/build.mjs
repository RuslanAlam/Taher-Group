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
import { moved, site } from './content/site.mjs';
import { pages } from './pages/index.mjs';
import { notFound } from './pages/not-found.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const check = process.argv.includes('--check');
const files = new Map();

/**
 * Keeps words with a hyphen on one line: every one of them in a heading or in the small line under one,
 * and in running text the family's name, Mostafa-Hakim, and “machine-made”.
 */
const keep = '<span class="keep">$&</span>';
const keepNames = (page) =>
  page
    .replace(/<h([1-4])\b.*?<\/h\1>|<p class="meta">.*?<\/p>/gs, (line) =>
      line.replace(/>[^<]+/g, (text) => text.replace(/[\w’]+(?:-[\w’]+)+/g, keep)),
    )
    .replace(/<span class="keep">.*?<\/span>|<(script|style|title|option)\b.*?<\/\1>|<[^>]*>|[^<]+/gs, (part) =>
      part.startsWith('<') ? part : part.replace(/Mostafa-Hakim|[Mm]achine-made/g, keep),
    );

for (const [path, page] of pages) {
  const tools = toolsFor(path);
  files.set(`${path}index.html`, keepNames(layout({ path, tools, ...page(tools) })));
}

// old addresses lead to the new pages, and keep the part after the #
for (const [from, to] of Object.entries(moved)) {
  const { page: target, ...parts } = typeof to === 'string' ? { page: to } : to;
  const up = '../'.repeat(from.split('/').filter(Boolean).length);
  const link = up + target;
  const jump = JSON.stringify(link) + (target.includes('#') ? '' : ' + location.hash');
  const other = JSON.stringify(Object.fromEntries(Object.entries(parts).map(([part, page]) => [part, up + page])));
  files.set(
    `${from}index.html`,
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>This page has moved | ${site.name}</title>
<meta name="robots" content="noindex">
<script>location.replace(${Object.keys(parts).length ? `${other}[location.hash] ?? ${jump}` : jump})</script>
<meta http-equiv="refresh" content="0; url=${link}">
</head>
<body><p>This page has moved. <a href="${link}">Go to the new page</a></p></body>
</html>
`,
  );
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
