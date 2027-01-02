import { html, opening, out } from '../layout.mjs';
import { company } from '../content/companies.mjs';
import { profiles } from '../content/profiles.mjs';
import { shortName } from './home.mjs';
import { industryPath } from './industry.mjs';

const plainLink = ({ url, label }) => html`<a class="link" href="${url}">${label}</a>`;

export const companyPage = (id) => (tools) => {
  const { to, pic, plate, figure, row } = tools;
  const c = company(id);
  const p = profiles[id];
  return {
    title: p.title,
    description: `${c.name}: ${p.lead}`,
    body: html`
${opening({
  crumbs: [['Industries', to('industries/')], [c.sector.name, to(industryPath(c.sector.id))]],
  title: p.title,
  text: p.lead,
  extra: p.website && html`<p>${out(p.website.url, p.website.label, 'button')}</p>`,
  picture: plate(p.photo, p.alt, { sizes: '100vw', eager: true, cut: 'wide' }),
})}

<section class="band wrap profile">
  <div>
    <h2>${p.heading}</h2>
    ${p.history.map((text, i) => html`<p${!i && html` class="large"`}>${text}</p>`)}
    ${p.more && html`<p><a class="link" href="${to(p.more.path)}">${p.more.label}</a></p>`}
    ${p.real && figure(p.real.photo, p.real.alt, p.real.caption, { sizes: '(min-width: 60rem) 48vw, 90vw' })}
  </div>
  <aside class="facts sheet">
    ${p.logo && pic(p.logo, `${p.title} logo`)}
    <dl>${p.facts.map(([term, value]) => html`<div><dt>${term}</dt>${Array.isArray(value) ? value.map((v) => html`<dd>${plainLink(v)}</dd>`) : html`<dd>${value}</dd>`}</div>`)}</dl>
  </aside>
</section>

${p.wide && html`<div class="wide">${figure(p.wide.photo, p.wide.alt, p.wide.caption, { sizes: '(min-width: 60rem) 100vw, 98vw' })}</div>`}

${p.row && html`<div class="wrap photo-pair">${row(p.row)}</div>`}

${p.quote && html`
<section class="band navy">
  <div class="wrap quote">
    ${plate(p.quote.photo, p.quote.name, { sizes: '(min-width: 60rem) 30vw, 54vw' })}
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
      ${x.photo && plate(x.photo, x.alt, { fill: 20 })}
      <h3>${x.name}</h3>
      <p>${x.text}</p>
      <p>${out(x.url, 'Specification')}</p>
    </li>`)}
  </ul>
</section>`}

${p.quality && html`
<section class="band sheet">
  <div class="wrap pair">
    ${plate(p.quality.photo, p.quality.alt, { sizes: '(min-width: 60rem) 50vw, 90vw' })}
    <div>
      <h2>${p.quality.title}</h2>
      <p>${p.quality.text}</p>
      ${p.quality.link && html`<p>${out(p.quality.link.url, p.quality.link.label)}</p>`}
      ${p.quality.more && html`<p><a class="link" href="${to(p.quality.more.path)}">${p.quality.more.label}</a></p>`}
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
        ${plate(n.photo[0], n.photo[1], { sizes: '(min-width: 60rem) 45vw, 90vw' })}
        <h3><a href="${to(`industries/${n.id}/`)}">${shortName(n.name)}</a></h3>
        <p>${n.place}</p>
      </article>`)}
    </div>
    <p><a class="button" href="${to('industries/')}">All companies</a></p>
  </div>
</section>`,
  };
};
