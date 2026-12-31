import { html, opening, out } from '../layout.mjs';
import { company } from '../content/companies.mjs';
import { profiles } from '../content/profiles.mjs';
import { shortName } from './home.mjs';

const plainLink = ({ url, label }) => html`<a class="link" href="${url}">${label}</a>`;

export const companyPage = (id) => ({ to, pic, plate, figure }) => {
  const c = company(id);
  const p = profiles[id];
  return {
    title: p.title,
    description: `${c.name}: ${p.lead}`,
    body: html`
${opening({
  crumbs: [['Industries', to('industries/')], [c.sector.name, to(`industries/#${c.sector.id}`)]],
  title: p.title,
  text: p.lead,
  extra: p.website && html`<p>${out(p.website.url, p.website.label, 'button')}</p>`,
  picture: p.photo && plate(p.photo, p.alt, { sizes: '100vw', eager: true }),
})}

<section class="band wrap profile">
  <div>
    <h2>${p.heading}</h2>
    ${p.history.map((text, i) => html`<p${!i && html` class="large"`}>${text}</p>`)}
    ${p.more && html`<p><a class="link" href="${to(p.more.path)}">${p.more.label}</a></p>`}
  </div>
  <aside class="facts sheet">
    ${p.logo && pic(p.logo, `${p.title} logo`)}
    <dl>${p.facts.map(([term, value]) => html`<div><dt>${term}</dt>${Array.isArray(value) ? value.map((v) => html`<dd>${plainLink(v)}</dd>`) : html`<dd>${value}</dd>`}</div>`)}</dl>
  </aside>
</section>

${p.wide && html`<div class="wide">${figure(p.wide.photo, p.wide.alt, p.wide.caption, { sizes: '100vw', plate: p.wide.drawn ? 'drawn' : '' })}</div>`}

${p.quote && html`
<section class="band navy">
  <div class="wrap quote">
    ${plate(p.quote.photo, p.quote.name, { sizes: '(min-width: 60rem) 30vw, 60vw' })}
    <figure>
      <blockquote><p>“${p.quote.text}”</p></blockquote>
      <figcaption><b>${p.quote.name}</b><br>${p.quote.role}<br>${out(p.quote.url, 'Read the message')}</figcaption>
    </figure>
  </div>
</section>`}

${p.products && html`
<section class="band wrap">
  <h2 data-roll>Products</h2>
  <ul class="products${p.products[0].photo ? '' : ' plain'}">
    ${p.products.map((x) => html`
    <li>
      ${x.photo && plate(x.photo, x.alt, { sizes: '(min-width: 60rem) 30vw, 100vw' })}
      <h3>${x.name}</h3>
      <p>${x.text}</p>
      <p>${out(x.url, 'Specification')}</p>
    </li>`)}
  </ul>
</section>`}

${p.projects && html`
<section class="band wrap">
  <h2 data-roll>Projects</h2>
  <ul class="projects">
    ${p.projects.map((x) => html`
    <li>
      ${pic(x.photo, '', { sizes: '200px' })}
      <div>
        <h3>${x.name}</h3>
        <p class="meta">${x.place}</p>
        <p>${x.text} ${x.status}.</p>
      </div>
    </li>`)}
  </ul>
  <p>${out('https://mostafahakim.com/ongoing-projects/', 'Projects and floor areas on mostafahakim.com')}</p>
</section>`}

${p.quality && html`
<section class="band sheet">
  <div class="wrap pair">
    ${plate(p.quality.photo, p.quality.alt, { sizes: '(min-width: 60rem) 50vw, 100vw' })}
    <div>
      <h2>${p.quality.title}</h2>
      <p>${p.quality.text}</p>
      ${p.quality.link && html`<p>${out(p.quality.link.url, p.quality.link.label)}</p>`}
    </div>
  </div>
</section>`}

<section class="band wrap links-band">
  <h2>Links</h2>
  <ul class="link-list">${p.links.map((x) => html`<li>${out(x.url, x.label)}</li>`)}</ul>
</section>

<section class="band navy">
  <div class="wrap">
    <h2>More of our companies</h2>
    <div class="further">
      ${p.next.map(company).map((n) => html`
      <article>
        ${plate(n.photo[0], n.photo[1], { sizes: '(min-width: 60rem) 45vw, 100vw' })}
        <h3><a href="${to(`industries/${n.id}/`)}">${shortName(n.name)}</a></h3>
        <p>${n.place}</p>
      </article>`)}
    </div>
    <p><a class="button" href="${to('industries/')}">All companies</a></p>
  </div>
</section>`,
  };
};
