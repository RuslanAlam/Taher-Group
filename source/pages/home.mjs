import { html, longDate, out, raw } from '../layout.mjs';
import { chain } from '../content/chain.mjs';
import { film } from '../content/film.mjs';
import { sectors } from '../content/companies.mjs';
import { history } from '../content/history.mjs';
import { directors, leads } from '../content/leadership.mjs';
import { news } from '../content/news.mjs';
import { purpose } from '../content/purpose.mjs';
import { mapLink } from '../content/site.mjs';
import { industryPath } from './industry.mjs';

export const shortName = (name) => name.replace(/ Limited$/, '').replace(/^Alhaj /, '');
export const nameLink = (to, c) =>
  html`<li><a href="${to(c.page ? `industries/${c.id}/` : `industries/#${c.id}`)}">${shortName(c.name)}</a></li>`;

/** What somebody is, in a few words: a sentence on a laptop, and on a phone a line for each company. */
const brief = (short) => html`<p class="brief">${short.map(([post, ...names], i) => html`${i > 0 && html`<span class="join">; </span>`}<span class="post">${post}</span>${names.map((name, n) => html`<span class="join">${n && n === names.length - 1 ? ' and ' : ', '}</span><span>${name}</span>`)}`)}</p>`;

/** The colours of the industries, one after the other. */
const tones = ['navy', 'sheet', 'navy', 'green', 'sheet', 'navy', 'sheet', 'green'];

/*
 * The photograph of an industry fills a box beside the words: 58% of the window wide, as high as the window, at most
 * 64rem. Where that box is no wider than this many times its height, the tall cut of the photograph is shown. In wider
 * ones the tall cut would lose its top (a roof, a sign), so they get the whole photograph.
 */
const tall = { atban: 1.5, 'dab-trucks': 1.28, 'bagan-bari': 1.08, 'golden-oxygen': 1.08, 'yarn-store': 1.08 };
const windows = (share) =>
  `(min-width: 60rem) and (max-width: ${Math.floor((share * 64) / 0.58)}rem) and (min-height: 36rem) and (max-aspect-ratio: ${Math.floor((share / 0.58) * 100)}/100)`;
const play = raw('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.500v19L21 12z"/></svg>');
const pause = raw('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>');
const arrow = raw('<svg class="line" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17M5 13.500l7 7 7-7"/></svg>');

const filmFile = (scene, cut, width) => `assets/img/film/${scene.id}-${cut}-${width}.webp`;

/** What film.js needs to know about a scene. */
const sceneData = (scene, to) => {
  const cut = (kind) => ({
    src: to(filmFile(scene, kind, scene[kind].widths[0])),
    rect: scene[kind].rect,
    focus: scene[kind].focus,
  });
  const { size, camera, flow, live, push, alt } = scene;
  return JSON.stringify({
    map: to(`assets/img/film/${scene.id}-map.webp`), size, camera, flow, live, push, alt,
    wide: cut('wide'), whole: cut('whole'),
  });
};

const opening = ({ to }) => {
  const [first] = film;
  const set = (kind) => first[kind].widths.map((w) => `${to(filmFile(first, kind, w))} ${w}w`).join(', ');
  return html`
<section class="film" data-film data-tab="story" aria-labelledby="hello">
  <div class="film-stage"><picture>
    <source media="not all and (min-aspect-ratio: 9/10) and (min-height: 32.01rem)" srcset="${set('whole')}" sizes="(min-aspect-ratio: 9/10) 60vw, 100vw" width="1200" height="675">
    <img src="${to(filmFile(first, 'wide', first.wide.widths[0]))}" srcset="${set('wide')}" sizes="100vw" width="2000" height="1093" alt="${first.alt}" fetchpriority="high">
  </picture></div>
  <div class="film-text">
    <h1 id="hello"><span>A legacy of</span> <span>enterprise</span> <span>and service</span></h1>
    <p class="large">Chattogram, Bangladesh, since 1960</p>
  </div>
  <ol class="film-scenes" aria-label="Places in the pictures">
    ${film.map((scene, i) => html`<li${!i && html` class="on"`}><a href="${to(scene.path)}" data-scene="${sceneData(scene, to)}">${scene.place}</a></li>`)}
  </ol>
</section>`;
};

export const home = (tools) => {
  const { to, pic, plate } = tools;
  return {
    title: null,
    page: 'home',
    scripts: ['film', 'bar', 'chain'],
    body: html`${opening(tools)}

<section class="band tale" id="story" data-tab="story" aria-labelledby="story-title">
  <div class="wrap tale-head">
    <h2 id="story-title" data-roll>Our story</h2>
    <p class="huge" data-words>It began in 1960, when the late Abdul Hakim founded a construction firm in Chattogram. His sons took it into ships and steel. Today our family enterprise brings together industrial businesses and long-standing community initiatives.</p>
  </div>
  <div class="rolled navy" data-rolled role="group" aria-label="The years since 1960">
    <script>{ const s = document.currentScript.parentElement; s.gl = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : window.graphics?.(document.createElement('canvas'), 'webgl', { alpha: true, antialias: false, depth: false }); s.classList.toggle('live', Boolean(s.gl)); }</script>
    <div class="rolled-stage"></div>
    <div class="wrap rolled-row">
      <ol>${history.map((h) => html`<li><button type="button">${h.year}<span class="sr">, ${h.title}</span></button></li>`)}</ol>
      <button class="rolled-stop" type="button">${pause}<span>Pause</span></button>
    </div>
    <ol class="wrap rolled-items">
      ${history.map((h, i) => html`
      <li data-year="${h.year}"${(h.photo || !i) && html` class="${[h.photo && 'pictured', !i && 'on'].filter(Boolean).join(' ')}"`}>
        <h3><span class="when">${h.year}</span> ${h.title}</h3>
        <div class="year-text">
          <p class="large">${h.text}</p>
          ${h.link && html`<p><a class="link" href="${to(h.link.path)}">${h.link.label}</a></p>`}
        </div>
        ${h.photo && html`<div class="year-photo">${pic(h.photo, h.alt, { sizes: '(min-width: 60rem) 26vw, 90vw' })}</div>`}
      </li>`)}
    </ol>
  </div>
  <div class="wrap aims" id="purpose">
    ${purpose.map((p) => html`
    <figure>
      <h3>${p.title}</h3>
      <blockquote><p>“${p.quote}”</p></blockquote>
      <figcaption>${out(p.url, p.by)}</figcaption>
    </figure>`)}
  </div>
</section>

<section class="band navy board" id="board" data-tab="story" aria-labelledby="board-title">
  <div class="wrap board-grid">
    <div class="board-head">
      <h2 id="board-title" data-roll>Led by the family</h2>
      <p class="large">The chairman, the managing directors and the directors of our companies.</p>
      <p><a class="button" href="${to('leadership/')}">Chairman and directors</a></p>
    </div>
    <ul class="leads">
      ${leads.map((p) => html`
      <li>
        ${plate(p.photo, p.alt, { sizes: '(min-width: 60rem) 28vw, 50vw' })}
        <h3>${p.name}</h3>
        ${brief(p.short)}
      </li>`)}
    </ul>
    <ul class="faces" aria-label="Directors">
      ${directors.map((p) => html`
      <li>
        ${pic(`director-${p.id}`, '', { sizes: '(min-width: 60rem) 12vw, (min-width: 44rem) 22vw, 30vw' })}
        <h3>${p.name}</h3>
        ${brief(p.short)}
      </li>`)}
      <li class="faces-more"><a href="${to('leadership/#boards')}">Boards by company</a></li>
    </ul>
  </div>
</section>

<section class="chain" id="chain" data-chain data-tab="industries" aria-labelledby="chain-title">
  <div class="chain-stage">
    <div class="chain-head">
      <div>
        <h2 id="chain-title">From our ship to our skyline</h2>
        <p>Our vertical integration, step by step<span>: what one company makes, the next one works with</span>.</p>
      </div>
      <nav class="chain-nav" aria-label="From our ship to our skyline: the six steps">
        <ol>
          ${chain.map((step) => html`<li><a href="#step-${step.id}">${step.name}</a></li>`)}
        </ol>
      </nav>
    </div>
    <ol class="chain-steps">
      ${chain.map((step, i) => html`
      <li class="chain-step${step.night && ' navy'}" id="step-${step.id}">
        <div class="chain-still">${pic(step.photo, step.alt, { sizes: '(min-width: 60rem) 60vw, 94vw' })}</div>
        <div class="chain-text">
          <h3>${step.title}</h3>
          <p>${step.text}</p>
          <p class="chain-more"><a class="link" href="${to(step.link.path)}">${step.link.label}</a></p>
          ${!i && html`<div class="chain-ways" hidden>
            <button type="button">${play}<span>Watch the film</span></button>
            <button type="button">${arrow}<span>or scroll <span>slowly</span></span></button>
          </div>`}
        </div>
      </li>`)}
    </ol>
  </div>
</section>

<section class="plates" data-tab="industries" aria-labelledby="industries-title">
  <div class="wrap plates-head">
    <h2 id="industries-title" data-roll>Our industries</h2>
    <p class="large">Eight industries. Five of them join into one chain, from the ship to the finished home.</p>
  </div>
  <div class="plates-stack">
    ${sectors.map((sector, i) => {
      const [photo, alt] = sector.photo;
      const own = sector.page !== false; // the last one has no page and no links, but a second photograph
      return html`
    <article class="plate ${tones[i]}${!own && ' both'}">
      <div class="plate-text">
        <h3>${own ? html`<a href="${to(industryPath(sector.id))}">${sector.name}</a>` : sector.name}</h3>
        <p>${sector.text}</p>
        ${own ? html`<ul class="names">${sector.companies.map((c) => nameLink(to, c))}</ul>` : plate(...sector.second, { sizes: '(min-width: 60rem) 38vw, 90vw', plate: 'plate-second' })}
      </div>
      <div class="plate-photo">${pic(photo, alt, { fill: 55, least: 58, phone: '94vw', ...(tall[photo] && { cut: 'tall', media: windows(tall[photo]) }) })}</div>
    </article>`;
    })}
  </div>
</section>

<section class="band goods" data-tab="products" aria-labelledby="goods-title">
  <div class="wrap goods-head">
    <h2 id="goods-title" data-roll>What we make</h2>
    <p><a class="button" href="${to('products/')}">All products</a></p>
  </div>
  <div class="wrap goods-grid">
    <article class="good">
      ${plate('golden-ispat-bars', 'Ribbed steel bars with the name Golden Ispat rolled into them', { sizes: '(min-width: 60rem) 60vw, 90vw' })}
      <h3><a href="${to('products/#bar')}">Reinforcing bar</a></h3>
      <p>Ribbed bar from H.M. Steel and Golden Ispat, with the maker’s name rolled into the steel.</p>
    </article>
    <article class="good build">
      <div class="build-photo" data-in>${pic('golden-bricks', 'Stacks of red bricks inside the Golden Bricks factory', { sizes: '(min-width: 60rem) 48vw, 94vw' })}</div>
      ${pic('cement-bag', 'A green, red and white bag of Mostafa-Hakim cement, Taj Mahal brand', { sizes: '(min-width: 60rem) 16.5vw, 33vw', className: 'build-bag' })}
      <h3><a href="${to('products/#cement-bricks')}">Cement and bricks</a></h3>
      <p>Mostafa-Hakim cement, sold as the Taj Mahal brand, and machine-made bricks from the Golden Bricks factory.</p>
    </article>
    <article class="good air navy">
      <div class="air-photo">${pic('view-cylinders', '3D view of seven oxygen cylinders from small to large, bright metal with green shoulders', { sizes: '(min-width: 60rem) 21vw, 60vw' })}</div>
      <div>
        <h3><a href="${to('products/#industrial-gases')}">Industrial gases</a></h3>
        <p>Oxygen for hospitals, for industry and for cutting metal, and our own gas filling station at Kumira.</p>
      </div>
      ${plate('dab-night', 'The DAB filling station at night, its roof edged with green light and the pumps lit from above', { sizes: '(min-width: 60rem) 34vw, 90vw' })}
    </article>
  </div>
</section>

<section class="giving green" data-tab="community" aria-labelledby="giving-title">
  <div class="giving-photo">${plate('college', 'The buildings of Al-Haj Mostafa Hakim Degree College around a paved court', { sizes: '100vw' })}</div>
  <div class="wrap giving-text">
    <h2 id="giving-title" data-roll>More than 120 philanthropic initiatives</h2>
    <div>
      <p class="large">The Alhaj Mostafa-Hakim Welfare Foundation, established in 1977, and the Alhaj Hosne Ara Manjur Welfare Trust support colleges, schools, hospitals, places of worship and relief work in Chattogram and beyond.</p>
      <p>The picture shows <a class="link" href="${to('community/#college')}">Al-Haj Mostafa Hakim Degree College</a> in North Kattali.</p>
      <p class="buttons"><a class="button" href="${to('community/')}">Our philanthropic initiatives</a><a class="button line" href="${to('community/institutions/')}">Find an institution</a></p>
    </div>
  </div>
</section>

<section class="band sheet" data-tab="contact">
  <div class="wrap news-teaser">
    <h2>In the news</h2>
    <ul class="news-list">
      ${news.filter((n) => ['2026-03-28', '2023-08-09', '2022-06-30'].includes(n.date)).map((n) => html`
      <li>
        <p class="meta">${n.source}, <time datetime="${n.date}">${longDate(n.date)}</time></p>
        <h3>${out(n.url, n.title, '')}</h3>
        <p>${n.text}</p>
      </li>`)}
    </ul>
    <p><a class="button" href="${to('news/')}">All news</a></p>
  </div>
</section>

<section class="band wrap reach" id="contact" data-tab="contact" aria-labelledby="contact-title">
  <h2 id="contact-title" data-roll>Contact</h2>
  <div>
    <p class="huge">218 D.T. Road, Dewanhat, Chattogram, Bangladesh</p>
    <p class="buttons"><a class="button" href="${to('contact/')}">Telephone and email</a>${out(mapLink, 'Open in Google Maps', 'button line')}</p>
  </div>
</section>`,
  };
};
