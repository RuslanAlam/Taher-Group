import { html, out } from '../layout.mjs';
import { history } from '../content/history.mjs';
import { purpose } from '../content/purpose.mjs';
import { boards, directors, leads } from '../content/leadership.mjs';

export const story = ({ to, pic, plate, figure }) => ({
  title: 'Our Story',
  description:
    'The history of our family enterprise in Chattogram since 1960, its vision and purpose, and the chairman and directors who lead it.',
  scripts: ['bar'],
  body: html`
<section class="opening navy story-opening">
  <div class="wrap opening-text">
    <h1 data-roll>Our story</h1>
    <div class="opening-side">
      <p class="large">Our roots date to 1960, when the late Abdul Hakim founded the family’s construction firm in Chattogram. His sons carried it into ships and steel.</p>
      <ul class="jump">
        <li><a href="#history">History</a></li>
        <li><a href="#purpose">Vision</a></li>
        <li><a href="#leadership">Leadership</a></li>
        <li><a href="#boards">Boards</a></li>
      </ul>
    </div>
  </div>
</section>

<section class="rolled navy" id="history" data-rolled aria-labelledby="history-title">
  <script>{ const s = document.currentScript.parentElement; s.gl = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : window.graphics?.(document.createElement('canvas'), 'webgl', { alpha: true, antialias: false, depth: false }); s.classList.toggle('live', Boolean(s.gl)); }</script>
  <h2 id="history-title" class="sr">History since 1960</h2>
  <div class="rolled-stage"></div>
  <ol class="wrap milestones">
    ${history.map((h) => html`
    <li data-year="${h.year}"${h.photo && html` class="pictured"`}>
      <div class="milestone">
        <h3><span class="year">${h.year}</span> ${h.title}</h3>
        <p class="large">${h.text}</p>
        ${h.link && html`<p><a class="link" href="${to(h.link.path)}">${h.link.label}</a></p>`}
      </div>
      ${h.photo && figure(h.photo, h.alt, h.caption, { sizes: '(min-width: 60rem) 50vw, 100vw', view: h.photo.startsWith('view-'), plate: h.cutout ? 'bare' : '' })}
    </li>`)}
  </ol>
</section>

<section class="band" id="purpose">
  <div class="wrap purpose-head">
    <h2 data-roll>Vision and purpose</h2>
    <p class="large">What our companies say they work for, in their own words.</p>
  </div>
  <div class="wrap purpose">
    ${purpose.map((p) => html`
    <figure>
      <h3>${p.title}</h3>
      <blockquote><p>“${p.quote}”</p></blockquote>
      <figcaption>${p.by}<br>${out(p.link.url, p.link.label)}</figcaption>
    </figure>`)}
  </div>
</section>

<section class="band sheet" id="leadership">
  <div class="wrap">
    <h2 data-roll>Leadership</h2>
    ${leads.map((p) => html`
    <article class="leader" id="${p.id}">
      ${plate(p.photo, p.alt, { sizes: '(min-width: 60rem) 45vw, 100vw' })}
      <div>
        <h3>${p.name}</h3>
        <ul class="roles">${p.roles.map((r) => html`<li>${r}</li>`)}</ul>
        <blockquote><p>“${p.quote}”</p></blockquote>
        <p>${p.more}</p>
        <p>${out('https://goldenispat.com/message/', 'Full message on goldenispat.com')}</p>
      </div>
    </article>`)}
    <h3 class="people-title" id="directors">Directors</h3>
    <ul class="people">
      ${directors.map((p) => html`
      <li id="${p.id}">
        ${pic(`director-${p.id}`, p.name, { sizes: '(min-width: 60rem) 22vw, 45vw' })}
        <h4>${p.name}</h4>
        ${p.roles.map((r) => html`<p>${r}</p>`)}
      </li>`)}
    </ul>
  </div>
</section>

<section class="band wrap" id="boards">
  <h2 data-roll>Boards by company</h2>
  <div class="boards">
    ${boards.map((b) => html`
    <article>
      <h3>${b.company}</h3>
      <dl>${b.people.map(([post, names]) => html`<div><dt>${post}</dt>${names.map((n) => html`<dd>${n}</dd>`)}</div>`)}</dl>
      <p>${out(b.url, `Board on ${b.domain}`)}</p>
    </article>`)}
  </div>
</section>

<section class="band navy">
  <div class="wrap names-band">
    <h2>Three names, one family</h2>
    <dl class="names-list">
      <div><dt>Taher Group</dt><dd>The family enterprise that this website presents.</dd></div>
      <div><dt>Mostafa-Hakim Group</dt><dd>Our related family enterprise. Many of the companies on this site also carry its name.</dd></div>
      <div><dt>Taher &amp; Company Limited</dt><dd>One company: the ship recycling yard at Sitalpur, Sitakunda.</dd></div>
    </dl>
  </div>
</section>`,
});
