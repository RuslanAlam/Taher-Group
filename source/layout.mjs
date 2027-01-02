/** Header, tabs, menu, footer and the small building blocks that every page shares. */
import { readFileSync } from 'node:fs';
import { menu, officialSites, site, tabs } from './content/site.mjs';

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
/** A link to another website. The small arrow never stands alone on a line. */
export const out = (url, label, className = 'link') => {
  const last = label.lastIndexOf(' ') + 1;
  const words = html`${label.slice(0, last)}<span class="keep">${label.slice(last)}${outIcon}</span><span class="sr"> (opens in a new tab)</span>`;
  return html`<a${className && html` class="${className}"`} href="${url}" target="_blank" rel="noopener">${className.startsWith('button') ? html`<span>${words}</span>` : words}</a>`;
};

/** Tools bound to one page, so that every link works from any folder. */
export function toolsFor(path) {
  const root = '../'.repeat(path.split('/').filter(Boolean).length);
  const to = (target = '') => root + target || './';

  /**
   * A picture from source/content/images.json, in every size we have. With cut: 'wide' or
   * 'tall' a laptop gets that cut of the same photograph, if there is one. sizes says how
   * wide it is shown. Where it fills a box on a laptop, give the height of that box in vw as fill
   * instead, its width as least, and its width on a phone as phone: then a wide photograph is loaded
   * wide enough.
   */
  const pic = (name, alt, { sizes = '100vw', fill, least = 0, phone = '90vw', className = '', eager = false, cut } = {}) => {
    const image = images[name];
    if (!image) throw new Error(`No picture "${name}"`);
    const file = (width, of = name) => `${root}assets/img/${of}${width ? `-${width}` : ''}.webp`;
    const { widths, w, h } = image;
    const room = (of) => (fill ? `(min-width: 60rem) ${Math.ceil(Math.max(least, (fill * of.w) / of.h))}vw, ${phone}` : sizes);
    const other = image[cut];
    if (other) {
      return html`<picture><source media="(min-width: 60rem)" srcset="${other.widths.map((x) => `${file(x, other.name)} ${x}w`).join(', ')}" sizes="${room(other)}" width="${other.w}" height="${other.h}">${pic(name, alt, { sizes: room(image), className, eager })}</picture>`;
    }
    return html`<img${className && html` class="${className}"`} src="${file(widths[0])}"${
      widths.length > 1 && html` srcset="${widths.map((x) => `${file(x)} ${x}w`).join(', ')}" sizes="${room(image)}"`
    } width="${w}" height="${h}" alt="${alt}"${eager ? raw(' fetchpriority="high"') : raw(' loading="lazy" decoding="async"')}>`;
  };

  /** A picture in a plate with one corner cut off. It rolls open when it comes into view. */
  const plate = (name, alt, options = {}) =>
    html`<div class="cut${options.plate && ` ${options.plate}`}" data-in>${pic(name, alt, options)}</div>`;

  /** A 3D view. It has no background of its own and stands on the page. */
  const view = (name, alt, options = {}) =>
    html`<div class="view${options.plate && ` ${options.plate}`}" data-in>${pic(name, alt, options)}</div>`;

  const figure = (name, alt, caption, options = {}) =>
    html`<figure class="${options.figure ?? 'figure'}">${(options.view ? view : plate)(name, alt, options)}${caption && html`<figcaption>${caption}</figcaption>`}</figure>`;

  /**
   * Photographs side by side on a laptop, all of the same height; `wide` is the share of the screen they take
   * together. On a phone they stand one under the other, or in pairs, where the last of an odd number stands
   * alone. With `from` they are numbered steps.
   */
  const row = (pictures, { wide = 92, pairs = false, from = 0 } = {}) => {
    const shares = pictures.map(([name]) => images[name].w / images[name].h);
    const all = shares.reduce((sum, share) => sum + share);
    const items = pictures.map(([name, alt, caption], i) => {
      const beside = pairs && shares[i ^ 1];
      const pair = beside ? shares[i] / (shares[i] + beside) : 1;
      const sizes = `(min-width: 60rem) ${Math.ceil((shares[i] / all) * wide)}vw, ${Math.ceil(pair * 92)}vw`;
      return html`
      <li style="--share:${shares[i].toFixed(3)}${beside && `;--pair:${pair.toFixed(3)}`}">${figure(name, alt, from ? html`<b>${from + i}</b> ${caption}` : caption, { sizes })}</li>`;
    });
    const kind = html`class="photo-row${pairs && ' pairs'}"`;
    return from ? html`<ol ${kind}${from > 1 && html` start="${from}"`}>${items}</ol>` : html`<ul ${kind}>${items}</ul>`;
  };

  /**
   * Three photographs in one block on a laptop: the first across the whole width, the other two side by side
   * below it and equally high, all of them whole. On a phone they stand one under the other.
   */
  const block = (pictures) => {
    const [, second, third] = pictures.map(([name]) => images[name].w / images[name].h);
    const share = [1, second / (second + third), third / (second + third)];
    return html`
  <ul class="photo-block">
    ${pictures.map(([name, alt, caption], i) => html`<li style="--share:${(share[i] * 100).toFixed(2)}">${figure(name, alt, caption, { sizes: `(min-width: 60rem) ${Math.ceil(share[i] * 54)}vw, 92vw` })}</li>`)}
  </ul>`;
  };

  return { path, root, to, pic, plate, view, figure, row, block };
}

/**
 * The parts of a page, [name, link] each, joined in one bar. Where they stand on the page itself, the bar stays
 * at the top of the screen and marks the part that is being read (site.js).
 */
const jump = (parts, title) => {
  const stays = parts.some(([, link]) => link.startsWith('#'));
  return html`
<nav class="jump${stays ? ' stays' : ' many'}" aria-label="${stays ? 'On this page' : title}">
  <ul>${parts.map(([name, link]) => html`<li><a href="${link}">${name}</a></li>`)}</ul>
</nav>`;
};

/** The opening of every inner page: a large title, a sentence beside it, then the parts of the page and a photograph. */
export const opening = ({ title, text, crumbs, picture, low, extra, parts, tone = '' }) => html`
<section class="opening${tone && ` ${tone}`}">
  <div class="wrap opening-text">
    ${crumbs && html`<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs.map(([label, link]) => html`<li><a href="${link}">${label}</a></li>`)}</ol></nav>`}
    <h1 data-roll>${title}</h1>
    ${(text || extra) && html`<div class="opening-side">${text && html`<p class="large">${text}</p>`}${extra}</div>`}
  </div>
</section>
${parts && jump(parts, title)}
${picture && html`<div class="opening-photo${low && ' low'}">${picture}</div>`}`;

/** The check for 3D graphics, short enough to stand in the page itself. */
const graphics = readFileSync(new URL('./graphics.js', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\/\s*/g, '')
  .replace(/\s*\n\s*/g, ' ')
  .trim();
new Function(graphics); // stops the build if it does not work on one line

const lines = raw('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.500h18M3 15.500h18"/></svg>');
const down = raw('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>');
const cross = raw('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>');

/** The panel of a tab: every part of its section, with a picture. It stays hidden without JavaScript. */
const tray = ({ to, pic }, { path, label, title, open = 'Open the page', parts, sites }) => html`
    <div class="tray" id="tab-${label.toLowerCase()}" role="group" aria-label="${title}" hidden>
      <p class="tray-title"><a href="${to(path)}">${title} <span>${open}</span></a></p>
      <ul>
        ${parts.map((p) => html`
        <li${p.lead && html` class="lead"`}><a href="${to(p.path)}">${pic(p.photo, '', { sizes: p.lead ? '12rem' : '5.5rem', className: p.photo.startsWith('cut-') || p.photo.startsWith('view-') || p.photo === 'yarn' ? 'whole' : '' })}<span><b>${p.name}</b> <span>${p.text}</span></span></a></li>`)}
        ${sites && officialSites.map((s) => html`
        <li><a href="${s.url}" target="_blank" rel="noopener">${pic(s.logo, '', { sizes: '5.5rem', className: 'whole' })}<span><b>${s.name}${outIcon}</b> <span>${s.domain}</span></span><span class="sr"> (opens in a new tab)</span></a></li>`)}
      </ul>
    </div>`;

/** The menu. On a phone a section opens its parts below its name, on a laptop they stand in columns. */
const menuEntry = (to, current) => ({ path, label, all, also, parts = [] }) => {
  const id = `menu-${path.replace(/\W/g, '')}`;
  if (!parts.length) return html`
        <li><a href="${to(path)}"${current(path)}>${label}</a></li>`;
  return html`
        <li><a href="${to(path)}"${current(path, also)} data-opens="${id}">${label}${down}</a>
          <ul id="${id}">
            <li class="menu-all"><a href="${to(path)}">${all}</a></li>
            ${parts.map(([name, target]) => html`<li><a href="${to(target)}">${name}</a></li>`)}
          </ul>
        </li>`;
};

export function layout({ path, title, description, body, tools, page = '', scripts = [] }) {
  const { to } = tools;
  const current = (target, also = []) =>
    path === target ? raw(' aria-current="page"') : target && [target, ...also].some((x) => path.startsWith(x)) ? raw(' aria-current="true"') : '';
  const address = site.address?.replace(/\/?$/, '/');
  const trays = html`${tabs.map((tab) => tray(tools, tab))}`;
  const logo = (extra = '') =>
    html`<img src="${to('assets/img/logo-wide.svg')}" width="477" height="94" alt="Taher Group, since 1960"${raw(extra)}>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escape(title ? `${title} | ${site.name}` : `${site.name} | Chattogram, Bangladesh`)}</title>
<meta name="description" content="${escape(description ?? site.description)}">
${site.searchEngines ? '' : '<meta name="robots" content="noindex, nofollow">\n'}<meta name="theme-color" content="#f5f3ec">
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
<link rel="preload" href="${to('assets/fonts/mona-sans.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${to('assets/css/site.css')}">
<script>document.documentElement.classList.add('js')</script>${scripts.length ? `\n<script>${graphics}</script>` : ''}
<script src="${to('assets/js/site.js')}" defer></script>${scripts
    .map((name) => `\n<script src="${to(`assets/js/${name}.js`)}" defer></script>`)
    .join('')}
<script type="speculationrules">{"prefetch":[{"where":{"selector_matches":".tabs a:not([target]), .menu a:not([target])"},"eagerness":"moderate"}]}</script>
</head>
<body${page && ` class="${page}"`}>
${html`<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="brand" href="${to()}"${current('')}>${logo()}</a>
  <a class="menu-button" href="#all-pages"><span>Menu</span>${lines}</a>
</header>
<nav class="tabs" aria-label="Main">
  <div class="dock">
    <ul>${tabs.map((tab) => html`<li><a href="${to(tab.path)}" data-name="${tab.label.toLowerCase()}"${current(tab.path, tab.also)}><span>${tab.label}</span></a></li>`)}</ul>
    <i class="dock-progress" aria-hidden="true"></i>
  </div>
  <div class="trays">${trays}</div>
</nav>
<dialog class="menu" id="menu" aria-label="Menu">
  <div class="top">
    <a class="brand" href="${to()}">${logo(' loading="lazy"')}</a>
    <button class="menu-button menu-close" type="button" autofocus><span>Close</span>${cross}</button>
  </div>
  <div class="menu-panel navy">
    <nav class="wrap" aria-label="All pages">
      <ul class="menu-list">${menu.map(menuEntry(to, current))}
      </ul>
      <div class="menu-sites"><h2>Company websites</h2><ul>${officialSites.map((s) => html`<li>${out(s.url, s.name, '')}</li>`)}</ul></div>
    </nav>
  </div>
</dialog>`}
<main id="main" tabindex="-1">${body}</main>
${html`<footer class="foot navy" id="all-pages">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <a href="${to()}" class="foot-logo"><img src="${to('assets/img/logo.svg')}" width="356" height="190" alt="Taher Group, since 1960" loading="lazy" decoding="async"></a>
      <address>218 D.T. Road, Dewanhat<br>Chattogram, Bangladesh</address>
    </div>
    <nav aria-label="Pages">
      <h2>Taher Group</h2>
      <ul>${menu.map((item) => html`<li><a href="${to(item.path)}">${item.label}</a></li>`)}</ul>
    </nav>
    <nav aria-label="Companies">
      <h2>Companies</h2>
      <ul>
        <li><a href="${to('industries/hm-steel/')}">H.M. Steel</a></li>
        <li><a href="${to('industries/golden-ispat/')}">Golden Ispat</a></li>
        <li><a href="${to('industries/taher-and-company/')}">Taher &amp; Company</a></li>
        <li><a href="${to('industries/mostafa-hakim-housing/')}">Mostafa-Hakim Housing</a></li>
        <li><a href="${to('industries/')}">All companies</a></li>
      </ul>
    </nav>
    <nav aria-label="Official websites">
      <h2>Official websites</h2>
      <ul>${officialSites.map((s) => html`<li>${out(s.url, s.domain, '')}</li>`)}<li>${out('https://www.mhdc.edu.bd/', 'mhdc.edu.bd', '')}</li></ul>
    </nav>
  </div>
  <div class="wrap foot-end">
    <p>© ${site.year} Taher Group</p>
  </div>
</footer>`}
</body>
</html>
`;
}
