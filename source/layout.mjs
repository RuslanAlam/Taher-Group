/** Header, footer and the small building blocks that every page shares. */
import { readFileSync } from 'node:fs';
import { nav, officialSites, site } from './content/site.mjs';

const images = Object.fromEntries(
  JSON.parse(readFileSync(new URL('./content/images.json', import.meta.url), 'utf8')).map((i) => [i.name, i]),
);

/* html`…` escapes everything put into it, except other html`…` pieces. */
class Raw {
  constructor(text) {
    this.text = text;
  }
  toString() {
    return this.text;
  }
}
const escape = (text) =>
  String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const put = (value) => {
  if (value === null || value === undefined || value === false || value === true) return '';
  if (Array.isArray(value)) return value.map(put).join('');
  return value instanceof Raw ? value.text : escape(value);
};
export const html = (strings, ...values) =>
  new Raw(strings.reduce((out, text, i) => out + text + (i < values.length ? put(values[i]) : ''), ''));
export const raw = (text) => new Raw(text);

const months = 'January February March April May June July August September October November December'.split(' ');
export const longDate = (iso) => {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${months[month - 1]} ${year}`;
};

const outIcon = raw(
  '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5H3.5v9h9V10M9 3.5h3.5V7M12.5 3.5 7 9"/></svg>',
);
/** A link to another website. */
export const out = (url, label, className = 'link') =>
  html`<a class="${className}" href="${url}" target="_blank" rel="noopener">${label}${outIcon}<span class="sr"> (opens in a new tab)</span></a>`;

/** Tools bound to one page, so that every link works from any folder. */
export function toolsFor(path) {
  const root = '../'.repeat(path.split('/').filter(Boolean).length);
  const to = (target = '') => root + target || './';

  /** A picture from source/content/images.json, in every size we have. */
  const pic = (name, alt, { sizes = '100vw', className = '', eager = false } = {}) => {
    const image = images[name];
    if (!image) throw new Error(`No picture "${name}"`);
    const file = (width) => `${root}assets/img/${name}${width ? `-${width}` : ''}.webp`;
    const { widths, w, h } = image;
    return html`<img${className && html` class="${className}"`} src="${file(widths[0])}"${
      widths.length > 1 && html` srcset="${widths.map((x) => `${file(x)} ${x}w`).join(', ')}" sizes="${sizes}"`
    } width="${w}" height="${h}" alt="${alt}"${eager ? raw(' fetchpriority="high"') : raw(' loading="lazy" decoding="async"')}>`;
  };

  const figure = (name, alt, caption, options = {}) =>
    html`<figure class="${options.figure ?? 'figure'}">${pic(name, alt, options)}${caption && html`<figcaption>${caption}</figcaption>`}</figure>`;

  return { path, root, to, pic, figure };
}

/**
 * The opening of every inner page: a solid panel with the title, beside a photograph
 * (picture) or with something else inside the panel (aside).
 */
export const opening = ({ title, text, crumbs, picture, aside, extra, tone = 'navy' }) => html`
<section class="opening ${tone}${picture && ' with-photo'}${aside && ' with-aside'}">
  <div class="opening-text">
    ${crumbs && html`<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs.map(([label, link]) => html`<li><a href="${link}">${label}</a></li>`)}</ol></nav>`}
    <h1>${title}</h1>
    ${text && html`<p class="large">${text}</p>`}
    ${extra}
  </div>
  ${picture && html`<div class="opening-photo">${picture}</div>`}
  ${aside && html`<div class="opening-aside">${aside}</div>`}
</section>`;

export function layout({ path, title, description, body, tools }) {
  const { to } = tools;
  const here = (target) => (path === target ? raw(' aria-current="page"') : target && path.startsWith(target) ? raw(' aria-current="true"') : '');
  const address = site.address?.replace(/\/?$/, '/');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escape(title ? `${title} | ${site.name}` : `${site.name} | Chattogram, Bangladesh`)}</title>
<meta name="description" content="${escape(description ?? site.description)}">
${site.searchEngines ? '' : '<meta name="robots" content="noindex, nofollow">\n'}<meta name="theme-color" content="#ffffff">
<meta property="og:site_name" content="${site.name}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(title ?? site.name)}">
<meta property="og:description" content="${escape(description ?? site.description)}">${
    address
      ? `\n<link rel="canonical" href="${address}${path}">\n<meta property="og:url" content="${address}${path}">\n<meta property="og:image" content="${address}assets/img/share.jpg">\n<meta name="twitter:card" content="summary_large_image">`
      : ''
  }
<link rel="icon" href="${to('assets/img/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${to('assets/img/apple-touch-icon.png')}">
<link rel="preload" href="${to('assets/fonts/libre-franklin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${to('assets/fonts/frank-ruhl-libre.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${to('assets/css/site.css')}">
<script>document.documentElement.classList.add('js')</script>
<script src="${to('assets/js/site.js')}" defer></script>
</head>
<body>
${html`<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href="${to()}"${here('')}><img src="${to('assets/img/logo-wide.svg')}" width="477" height="94" alt="Taher Group, since 1960"></a>
    <nav class="websites" aria-label="Company websites">
      ${officialSites.map((s) => out(s.url, s.name, ''))}
    </nav>
    <button class="menu-button" type="button" aria-expanded="false" aria-controls="menu" hidden>
      <span class="menu-label">Menu</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path class="lines" d="M3 7h18M3 12h18M3 17h18"/><path class="cross" d="m5 5 14 14M19 5 5 19"/></svg>
    </button>
  </div>
  <nav class="menu" id="menu" aria-label="Main">
    <div class="wrap">
      <ul>${nav.map((item) => html`<li><a href="${to(item.path)}"${here(item.path)}>${item.label}</a></li>`)}</ul>
      <div class="menu-sites"><p>Company websites</p><ul>${officialSites.map((s) => html`<li>${out(s.url, s.name, '')}</li>`)}</ul></div>
    </div>
  </nav>
</header>`}
<main id="main" tabindex="-1">${body}</main>
${html`<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <img src="${to('assets/img/logo.svg')}" width="356" height="190" alt="Taher Group, since 1960" loading="lazy" decoding="async">
      <address>218 D.T. Road, Dewanhat<br>Chattogram, Bangladesh</address>
    </div>
    <nav aria-label="Footer">
      <h2>Taher Group</h2>
      <ul>${nav.map((item) => html`<li><a href="${to(item.path)}">${item.label}</a></li>`)}</ul>
    </nav>
    <nav aria-label="Companies">
      <h2>Companies</h2>
      <ul>
        <li><a href="${to('businesses/hm-steel/')}">H.M. Steel</a></li>
        <li><a href="${to('businesses/golden-ispat/')}">Golden Ispat</a></li>
        <li><a href="${to('businesses/taher-and-company/')}">Taher &amp; Company</a></li>
        <li><a href="${to('businesses/mostafa-hakim-housing/')}">Mostafa-Hakim Housing</a></li>
        <li><a href="${to('businesses/')}">All companies</a></li>
      </ul>
    </nav>
    <nav aria-label="Official websites">
      <h2>Official websites</h2>
      <ul>${officialSites.map((s) => html`<li>${out(s.url, s.domain, '')}</li>`)}</ul>
    </nav>
  </div>
  <div class="footer-end"><p class="wrap">© ${site.year} Taher Group</p></div>
</footer>`}
</body>
</html>
`;
}
