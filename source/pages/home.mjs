import { html, longDate, out } from '../layout.mjs';
import { chain } from '../content/chain.mjs';
import { film } from '../content/film.mjs';
import { sectors } from '../content/companies.mjs';
import { history } from '../content/history.mjs';
import { industries } from '../content/industries.mjs';
import { leads } from '../content/leadership.mjs';
import { news } from '../content/news.mjs';
import { purpose } from '../content/purpose.mjs';
import { industryPath } from './industry.mjs';

export const shortName = (name) => name.replace(/ Limited$/, '').replace(/^Alhaj /, '');
export const nameLink = (to, c) =>
  html`<li><a href="${to(c.page ? `industries/${c.id}/` : `industries/#${c.id}`)}">${shortName(c.name)}</a></li>`;

/** An industry with a page of its own has a large plate, the others have small ones below. */
const large = sectors.filter((s) => industries[s.id]);
const small = sectors.filter((s) => !industries[s.id]);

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
<section class="film" data-film aria-labelledby="hello">
  <div class="film-stage"><picture>
    <source media="not all and (min-aspect-ratio: 9/10) and (min-height: 32.01rem)" srcset="${set('whole')}" sizes="(min-aspect-ratio: 9/10) 60vw, 100vw" width="1200" height="675">
    <img src="${to(filmFile(first, 'wide', first.wide.widths[0]))}" srcset="${set('wide')}" sizes="100vw" width="2000" height="1093" alt="${first.alt}" fetchpriority="high">
  </picture></div>
  <div class="film-text">
    <h1 id="hello"><span>A legacy of</span> <span>enterprise</span> <span>and service</span></h1>
    <p class="large">Rooted in Chattogram, Bangladesh, since 1960.</p>
    <p><a class="button watch" href="#chain">Watch: from ship to skyline</a></p>
  </div>
  <ol class="film-scenes" aria-label="Places in the pictures">
    ${film.map((scene, i) => html`<li${!i && html` class="on"`}><a href="${to(scene.path)}" data-scene="${sceneData(scene, to)}">${scene.place}</a></li>`)}
  </ol>
</section>`;
};

export const home = (tools) => {
  const { to, pic, plate, figure } = tools;
  return {
    title: null,
    page: 'home',
    scripts: ['film', 'chain'],
    body: html`${opening(tools)}

<section class="chain" id="chain" data-chain aria-labelledby="chain-title">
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
      ${chain.map((step) => html`
      <li class="chain-step${step.night && ' navy'}" id="step-${step.id}">
        <div class="chain-still">${pic(step.photo, step.alt, { sizes: '(min-width: 60rem) 60vw, 100vw' })}</div>
        <div class="chain-text">
          <h3>${step.title}</h3>
          <p>${step.text}</p>
          <p class="chain-more"><a class="link" href="${to(step.link.path)}">${step.link.label}</a></p>
        </div>
      </li>`)}
    </ol>
  </div>
</section>

<section class="band wrap about">
  <h2>A family business from Chattogram</h2>
  <div>
    <p class="huge" data-words>Our family enterprise brings together industrial businesses and long-standing community initiatives. The late Abdul Hakim began it as a construction firm. His sons took it into ships and steel.</p>
    <p><a class="button" href="${to('story/')}">Our story</a></p>
  </div>
</section>

<section class="plates" aria-labelledby="industries-title">
  <div class="wrap plates-head">
    <h2 id="industries-title" data-roll>Our industries</h2>
    <p class="large">Nine fields of work. Five of them join into one chain, from the ship to the finished home.</p>
  </div>
  <div class="plates-stack">
    ${large.map((sector, i) => {
      const [photo, alt] = sector.photo;
      return html`
    <article class="plate ${['navy', 'sheet', 'navy', 'green', 'sheet', 'navy'][i]}">
      <div class="plate-text">
        <h3><a href="${to(industryPath(sector.id))}">${sector.name}</a></h3>
        <p>${sector.text}</p>
        <ul class="names">${sector.companies.map((c) => nameLink(to, c))}</ul>
      </div>
      <div class="plate-photo">${pic(photo, alt, { sizes: '(min-width: 60rem) 60vw, 100vw', cut: 'tall' })}</div>
    </article>`;
    })}
  </div>
  <div class="wrap plates-more">
    ${small.map((sector) => {
      const [photo, alt, cutout] = sector.photo;
      return html`
    <article>
      ${plate(photo, alt, { sizes: '(min-width: 60rem) 30vw, 100vw', plate: cutout && 'cutout navy' })}
      <h3><a href="${to(industryPath(sector.id))}">${sector.name}</a></h3>
      <p>${sector.text}</p>
    </article>`;
    })}
  </div>
</section>

<section class="band goods" aria-labelledby="goods-title">
  <div class="wrap goods-head">
    <h2 id="goods-title" data-roll>What we make</h2>
    <p><a class="button" href="${to('products/')}">All products</a></p>
  </div>
  <div class="wrap goods-grid">
    <article class="good">
      ${plate('golden-ispat-bars', 'Ribbed steel bars with the name Golden Ispat rolled into them', { sizes: '(min-width: 60rem) 60vw, 100vw' })}
      <h3><a href="${to('products/#bar')}">Reinforcing bar</a></h3>
      <p>Ribbed bar from H.M. Steel and Golden Ispat, with the maker’s name rolled into the steel.</p>
    </article>
    <article class="good build">
      <div class="build-photo" data-in>${pic('golden-bricks', 'Stacks of red bricks inside the Golden Bricks factory', { sizes: '(min-width: 60rem) 40vw, 100vw' })}</div>
      ${pic('cement-bag', 'A green, red and white bag of Mostafa-Hakim cement, Taj Mahal brand', { sizes: '(min-width: 60rem) 20vw, 45vw', className: 'build-bag' })}
      <h3><a href="${to('products/#cement-bricks')}">Cement and bricks</a></h3>
      <p>Mostafa-Hakim cement, sold as the Taj Mahal brand, and machine-made bricks from the Golden Bricks factory.</p>
    </article>
    <article class="good air navy">
      <div class="air-photo">${pic('view-cylinders', '3D view of seven oxygen cylinders from small to large, bright metal with green shoulders', { sizes: '(min-width: 60rem) 34vw, 80vw' })}</div>
      <div>
        <h3><a href="${to('products/#industrial-gases')}">Industrial gases</a></h3>
        <p>Oxygen for hospitals, for industry and for cutting metal, and our own gas filling station at Kumira.</p>
      </div>
      ${plate('dab-night', 'The DAB filling station at night, its roof edged with green light and the pumps lit from above', { sizes: '(min-width: 60rem) 34vw, 90vw' })}
    </article>
  </div>
</section>

<section class="band since navy" aria-labelledby="since-title">
  <div class="wrap since-grid">
    <h2 id="since-title" data-roll>Since 1960</h2>
    ${figure('yard-front', 'The wide paved court in front of Taher & Company’s yard, with two ships on the beach behind it', 'The front of Taher & Company’s yard, with two ships on the beach', { sizes: '(min-width: 60rem) 44vw, 100vw' })}
    <div class="since-text">
      <ol>${history.filter((h) => h.home).map((h) => html`<li><b>${h.year}</b><span>${h.home}</span></li>`)}</ol>
      <p><a class="button" href="${to('story/')}">Follow the whole story</a></p>
    </div>
  </div>
</section>

<section class="band wrap aims" aria-labelledby="aims-title">
  <h2 id="aims-title" data-roll>Vision and purpose</h2>
  <div class="aims-three">
    ${purpose.filter((p) => p.home).map((p) => html`
    <figure>
      <h3>${p.title}</h3>
      <blockquote><p>“${p.quote}”</p></blockquote>
      <figcaption>${p.by}</figcaption>
    </figure>`)}
  </div>
  <p><a class="button" href="${to('story/#purpose')}">What we work for</a></p>
</section>

<section class="giving green" aria-labelledby="giving-title">
  <div class="giving-photo">${plate('college', 'The buildings of Al-Haj Mostafa Hakim Degree College around a paved court', { sizes: '100vw' })}</div>
  <div class="wrap giving-text">
    <h2 id="giving-title" data-roll>A foundation since 1977</h2>
    <div>
      <p class="large">The Alhaj Mostafa-Hakim Welfare Foundation and the Alhaj Hosne Ara Manjur Welfare Trust support colleges, schools, hospitals, places of worship and relief work in Chattogram and beyond.</p>
      <p>The picture shows <a class="link" href="${to('community/#college')}">Al-Haj Mostafa Hakim Degree College</a> in North Kattali.</p>
      <p class="buttons"><a class="button" href="${to('community/')}">Our philanthropic initiatives</a><a class="button line" href="${to('community/institutions/')}">Find an institution</a></p>
    </div>
  </div>
</section>

<section class="band wrap leads-band" aria-labelledby="leads-title">
  <div class="leads-head">
    <h2 id="leads-title" data-roll>Led by the family</h2>
    <p><a class="button" href="${to('story/#leadership')}">Chairman and directors</a></p>
  </div>
  <div class="leads">
    ${leads.map((p) => html`
    <article>
      ${plate(p.photo, p.alt, { sizes: '(min-width: 60rem) 30vw, 50vw' })}
      <h3>${p.name}</h3>
      <p>${p.short}</p>
    </article>`)}
  </div>
</section>

<section class="band sheet">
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
</section>`,
  };
};
