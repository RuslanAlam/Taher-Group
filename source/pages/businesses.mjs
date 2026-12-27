import { html, opening, out } from '../layout.mjs';
import { sectors } from '../content/companies.mjs';

const entry = ({ to, pic }, sector) => (c) => {
  const [photo, alt, cutout] = c.photo ?? [];
  const link = c.page && to(`businesses/${c.id}/`);
  const picture = photo && pic(photo, alt, { sizes: '(min-width: 1000px) 420px, 100vw' });
  return html`
      <article class="company${photo && ' pictured'}" id="${c.id}" data-search="${[c.name, ...c.also, c.text, c.place, sector.name].filter(Boolean).join(' ')}" data-sector="${sector.id}">
        ${photo && html`<div class="company-photo${cutout && ' cutout'}">${link ? html`<a href="${link}" tabindex="-1" aria-hidden="true">${picture}</a>` : picture}</div>`}
        <h3>${link ? html`<a href="${link}">${c.name}</a>` : c.name}</h3>
        ${c.place && html`<p class="meta">${c.place}</p>`}
        ${c.text && html`<p>${c.text}</p>`}
        <ul class="company-links">
          ${link && html`<li><a class="link" href="${link}">Company profile</a></li>`}
          ${c.site && html`<li>${out(c.site.url, c.site.label)}</li>`}
          ${!link && !c.site && c.listed && html`<li>${out(c.listed.url, c.listed.label)}</li>`}
        </ul>
      </article>`;
};

export const businesses = (tools) => {
  const { pic } = tools;
  return {
    title: 'Our Businesses',
    description:
      'Directory of the family’s companies in steel, ship recycling, construction materials, industrial gases, real estate, textiles and jute, with links to their official websites.',
    body: html`
${opening({
  title: 'Our Businesses',
  text: 'From steel mills and ship recycling yards to housing and textiles: our companies, with their places of work and official links.',
  picture: pic('billets', 'Red-hot steel billets moving along the rollers', { sizes: '(min-width: 1000px) 60vw, 100vw', eager: true }),
})}
<div class="finder-band">
  <form class="wrap finder" data-directory="companies" role="search" hidden>
    <label class="finder-text">Find a company
      <input type="search" name="q" autocomplete="off" enterkeyhint="search">
    </label>
    <label>Field
      <select name="sector"><option value="">All fields</option>${sectors.map((s) => html`<option value="${s.id}">${s.name}</option>`)}</select>
    </label>
    <div class="finder-count"><p data-count role="status"></p><button type="reset" class="link" hidden>Clear</button></div>
  </form>
</div>
<div class="wrap sectors-list" id="companies">
  ${sectors.map((sector) => html`
  <section class="sector" id="${sector.id}" data-group>
    <header>
      <h2>${sector.name}</h2>
      <p>${sector.text}</p>
    </header>
    <div class="companies ${sector.id}">${sector.companies.map(entry(tools, sector))}
    </div>
  </section>`)}
</div>
<div class="wrap" data-empty hidden>
  <p class="nothing">No company matches your search. <button type="button" class="link">Show all companies</button></p>
</div>`,
  };
};
