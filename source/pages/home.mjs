import { html, out, longDate } from '../layout.mjs';
import { officialSites } from '../content/site.mjs';
import { sectors } from '../content/companies.mjs';
import { history } from '../content/history.mjs';
import { leads } from '../content/leadership.mjs';
import { news } from '../content/news.mjs';

const nameLink = (to, c) =>
  html`<li><a href="${to(c.page ? `businesses/${c.id}/` : `businesses/#${c.id}`)}">${c.name.replace(/ Limited$/, '').replace(/^Alhaj /, '')}</a></li>`;

export const home = ({ to, pic, figure }) => {
  const [steel, ships, ...others] = sectors;
  const big = (sector, photo) => html`
    <article class="industry">
      <a class="industry-photo" href="${to(`businesses/#${sector.id}`)}" tabindex="-1" aria-hidden="true">${photo}</a>
      <h3><a href="${to(`businesses/#${sector.id}`)}">${sector.name}</a></h3>
      <p>${sector.text}</p>
      <ul class="names">${sector.companies.map((c) => nameLink(to, c))}</ul>
    </article>`;
  return {
    title: null,
    body: html`
<div class="front">
  <figure class="front-photo">
    ${pic('mill-aerial', 'The H.M. Steel mill from the air: a long blue hall with H.M. Steel painted on the roof, among fields and trees', { sizes: '100vw', eager: true })}
    <figcaption>H.M. Steel &amp; Industry, Juldha, Karnaphuli</figcaption>
  </figure>
  <section class="front-panel">
    <h1>A Legacy of Enterprise and Service</h1>
    <p>Rooted in Chattogram, Bangladesh, since 1960, our family enterprise brings together industrial businesses and long-standing community initiatives.</p>
    <ul>
      <li><a href="${to('businesses/')}">Our Businesses</a></li>
      <li><a href="${to('legacy/')}">Our Legacy</a></li>
      <li><a href="${to('social-impact/')}">Social Impact</a></li>
    </ul>
  </section>
  <section class="front-about">
    <h2>A family business from Chattogram</h2>
    <p class="large">The late Abdul Hakim founded the family’s construction firm in 1960. In 1984 his sons took the business into ship recycling and opened their first steel mill.</p>
    <p>Golden Ispat followed in 2017 and H.M. Steel in 2021. Around them stand companies in cement, bricks, oxygen, gas, real estate, textiles and jute. Many of them also carry the name of Mostafa-Hakim Group, our related family enterprise.</p>
    <p><a class="link" href="${to('legacy/')}">Read our history</a></p>
  </section>
  <div class="front-hall">${pic('mill-hall', 'Inside the H.M. Steel mill: a yellow overhead crane above stacks of finished steel bar', { sizes: '(min-width: 1000px) 45vw, 100vw' })}</div>
</div>

<section class="section wrap">
  <h2>Our businesses</h2>
  <div class="industries">
    ${big(steel, pic('rolling-line', 'Glowing steel running through the blue rolling stands at H.M. Steel', { sizes: '(min-width: 1000px) 700px, 100vw' }))}
    ${big(ships, pic('taher-yard', 'Two beached ships behind the yellow office of Taher & Company at Sitalpur', { sizes: '(min-width: 1000px) 520px, 100vw' }))}
  </div>
  <div class="sectors">
    ${others.map((sector) => html`
    <article>
      <h3><a href="${to(`businesses/#${sector.id}`)}">${sector.name}</a></h3>
      <ul class="names">${sector.companies.map((c) => nameLink(to, c))}</ul>
    </article>`)}
  </div>
  <p class="more"><a class="button" href="${to('businesses/')}">All companies</a></p>
</section>

<section class="section shade">
  <div class="wrap">
    <h2>Company websites</h2>
    <ul class="sites">
      ${officialSites.map((s) => html`
      <li>
        <div class="site-logo">${pic(s.logo, `${s.name} logo`)}</div>
        <h3>${s.name}</h3>
        <p>${s.text}</p>
        <p>${out(s.url, s.domain)}</p>
      </li>`)}
    </ul>
  </div>
</section>

<section class="since">
  <div class="since-photo">${pic('steel-bars', 'Bundles of finished steel bar stacked in the H.M. Steel mill', { sizes: '(min-width: 1000px) 50vw, 100vw' })}</div>
  <div class="since-text">
    <h2>Since 1960</h2>
    <ol>${history.filter((h) => h.home).map((h) => html`<li><b>${h.year}</b><span>${h.home}</span></li>`)}</ol>
    <p><a class="button light" href="${to('legacy/')}">Our Legacy</a></p>
  </div>
</section>

<section class="section wrap">
  <h2>Leadership</h2>
  <div class="leads">
    ${leads.map((p) => html`
    <article class="lead">
      ${pic(p.photo, p.alt, { sizes: '(min-width: 1000px) 300px, 40vw' })}
      <div>
        <h3>${p.name}</h3>
        <p class="roles">${p.short}</p>
      </div>
    </article>`)}
  </div>
  <p class="more"><a class="button" href="${to('leadership/')}">All directors</a></p>
</section>

<section class="impact">
  <div class="wrap impact-grid">
    <div>
      <h2>Social impact</h2>
      <p>The Alhaj Mostafa-Hakim Welfare Foundation was established in 1977. With the Alhaj Hosne Ara Manjur Welfare Trust it supports schools, hospitals, places of worship and relief work in Chattogram and beyond.</p>
      <p class="buttons"><a class="button light" href="${to('social-impact/')}">Our social impact</a><a class="button line" href="${to('social-impact/institutions/')}">Find an institution</a></p>
    </div>
    <div class="impact-photos">
      ${figure('foundation-ramadan', 'People pray behind a table stacked with bags of food, under a banner of the welfare foundation', 'Ramadan food distribution by the foundation')}
      ${figure('foundation-meeting', 'A man speaks at a long table under a banner of the welfare foundation', 'Ramadan event for imams and muezzins')}
    </div>
  </div>
</section>

<section class="section wrap">
  <h2>In the news</h2>
  <ul class="news-cards">
    ${news.filter((n) => ['2026-03-28', '2023-08-09', '2022-06-30'].includes(n.date)).map((n) => html`
    <li>
      <p class="meta">${n.source}, <time datetime="${n.date}">${longDate(n.date)}</time></p>
      <h3>${out(n.url, n.title, '')}</h3>
      <p>${n.text}</p>
    </li>`)}
  </ul>
  <p class="more"><a class="button" href="${to('news/')}">All news</a></p>
</section>`,
  };
};
