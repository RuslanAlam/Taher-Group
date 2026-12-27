import { html, opening, out } from '../layout.mjs';
import { company } from '../content/companies.mjs';
import { profiles } from '../content/profiles.mjs';

const plainLink = ({ url, label }) => html`<a class="link" href="${url}">${label}</a>`;

export const companyPage = (id) => ({ to, pic, figure }) => {
  const c = company(id);
  const p = profiles[id];
  return {
    title: p.title,
    description: `${c.name}: ${p.lead}`,
    body: html`
${opening({
  crumbs: [['Our Businesses', to('businesses/')], [c.sector.name, to(`businesses/#${c.sector.id}`)]],
  title: p.title,
  text: p.lead,
  extra: p.website && html`<p>${out(p.website.url, p.website.label, 'button light')}</p>`,
  picture: p.photo && pic(p.photo, p.alt, { sizes: '(min-width: 1000px) 60vw, 100vw', eager: true }),
})}

<section class="section wrap profile">
  <div class="prose">
    <h2>${p.heading}</h2>
    ${p.history.map((text) => html`<p>${text}</p>`)}
    ${p.more && html`<p><a class="link" href="${to(p.more.path)}">${p.more.label}</a></p>`}
  </div>
  <aside class="facts">
    ${p.logo && pic(p.logo, `${p.title} logo`)}
    <dl>${p.facts.map(([term, value]) => html`<div><dt>${term}</dt>${Array.isArray(value) ? value.map((v) => html`<dd>${plainLink(v)}</dd>`) : html`<dd>${value}</dd>`}</div>`)}</dl>
  </aside>
</section>

${p.wide && html`<div class="wide">${figure(p.wide.photo, p.wide.alt, p.wide.caption, { sizes: '100vw' })}</div>`}

${p.quote && html`
<section class="quote-band">
  <div class="wrap">
    ${pic(p.quote.photo, p.quote.name, { sizes: '260px' })}
    <figure>
      <blockquote><p>“${p.quote.text}”</p></blockquote>
      <figcaption><b>${p.quote.name}</b><br>${p.quote.role}<br>${out(p.quote.url, 'Read the message')}</figcaption>
    </figure>
  </div>
</section>`}

${p.products && html`
<section class="section wrap">
  <h2>Products</h2>
  <ul class="products${p.products[0].photo ? '' : ' plain'}">
    ${p.products.map((x) => html`
    <li>
      ${x.photo && pic(x.photo, x.alt, { sizes: '(min-width: 700px) 420px, 100vw' })}
      <h3>${x.name}</h3>
      <p>${x.text}</p>
      <p>${out(x.url, 'Specification')}</p>
    </li>`)}
  </ul>
</section>`}

${p.projects && html`
<section class="section wrap">
  <h2>Projects</h2>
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
  <p class="more">${out('https://mostafahakim.com/ongoing-projects/', 'Projects and floor areas on mostafahakim.com')}</p>
</section>`}

${p.quality && html`
<section class="split shade">
  <div class="split-photo">${pic(p.quality.photo, p.quality.alt, { sizes: '(min-width: 1000px) 50vw, 100vw' })}</div>
  <div class="split-text">
    <h2>${p.quality.title}</h2>
    <p>${p.quality.text}</p>
    <p>${out(p.quality.link.url, p.quality.link.label)}</p>
  </div>
</section>`}

<section class="section wrap story">
  <h2>Links</h2>
  <ul class="link-list columns">${p.links.map((x) => html`<li>${out(x.url, x.label)}</li>`)}</ul>
</section>

<section class="section wrap">
  <div class="further">
    <div>
      <h2>More of our companies</h2>
      <p><a class="button" href="${to('businesses/')}">All companies</a></p>
    </div>
    ${p.next.map(company).map((n) => html`
    <article>
      <a href="${to(`businesses/${n.id}/`)}" tabindex="-1" aria-hidden="true">${pic(n.photo[0], n.photo[1], { sizes: '(min-width: 700px) 420px, 100vw' })}</a>
      <h3><a href="${to(`businesses/${n.id}/`)}">${n.name}</a></h3>
      <p class="meta">${n.place}</p>
    </article>`)}
  </div>
</section>`,
  };
};
