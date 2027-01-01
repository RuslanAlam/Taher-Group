import { html, opening, out } from '../layout.mjs';
import { sectors } from '../content/companies.mjs';
import { industryPath, waySteps } from './industry.mjs';

const isView = (name) => name.startsWith('view-');

const entry = ({ to, pic }, sector) => (c) => {
  const [photo, alt, cutout] = c.photo ?? [];
  const link = c.page && to(`industries/${c.id}/`);
  // the picture of the whole industry is not shown twice
  const own = photo && photo !== sector.photo[0];
  const picture = own && pic(photo, alt, { sizes: '(min-width: 60rem) 20vw, 40vw' });
  return html`
      <article class="company${own && ' pictured'}" id="${c.id}" data-search="${[c.name, ...c.also, c.text, c.place, sector.name].filter(Boolean).join(' ')}" data-sector="${sector.id}">
        <div class="company-text">
          <h3>${link ? html`<a href="${link}">${c.name}</a>` : c.name}</h3>
          ${c.place && html`<p class="meta">${c.place}</p>`}
          ${c.text && html`<p>${c.text}</p>`}
          <ul class="company-links">
            ${link && html`<li><a class="link" href="${link}">Company profile</a></li>`}
            ${c.site && html`<li>${out(c.site.url, c.site.label)}</li>`}
            ${!link && !c.site && c.listed && html`<li>${out(c.listed.url, c.listed.label)}</li>`}
          </ul>
        </div>
        ${own && html`<div class="company-photo${cutout ? ' cutout' : isView(photo) ? ' stands' : ''}">${picture}</div>`}
      </article>`;
};

/** An industry without companies of its own: its words on one side, its photograph on the other. */
const field = ({ figure }, { id, name, text, photo, note, also = [] }) => html`
    <div class="wrap" data-search="${[name, text, ...also].join(' ')}" data-sector="${id}">
      <header>
        <h2>${name}</h2>
        <p class="large">${text}</p>
      </header>
      ${figure(photo[0], photo[1], note, { sizes: '(min-width: 60rem) 50vw, 100vw', plate: 'sector-photo' })}
    </div>`;

export const industries = (tools) => {
  const { to, plate } = tools;
  return {
    title: 'Industries',
    description:
      'The family’s fields of work: ship recycling, logistics, steel, construction materials, real estate, industrial gases, textiles and jute, fisheries and agro, with the companies and their official links.',
    body: html`
${opening({
  title: 'Industries',
  text: 'Nine fields of work. Five of them join into one chain, from a ship on the beach to a finished home.',
  extra: html`<ul class="jump">${sectors.map((s) => html`<li><a href="${to(industryPath(s.id))}">${s.name}</a></li>`)}</ul>`,
})}
<section class="navy way-band" aria-labelledby="way-title">
  <div class="wrap way-head">
    <h2 id="way-title">From our ship to our skyline</h2>
    <p class="large">One company’s work is the next one’s raw material. Choose a step to see it, or watch the whole way as a film.</p>
    <p><a class="button watch" href="${to('#chain')}">Watch the film</a></p>
  </div>
  <div class="wrap">${waySteps(tools)}</div>
</section>
<div class="wrap firms-head" id="find">
  <h2>Industries and companies</h2>
</div>
<form class="wrap finder" data-directory="companies" role="search">
  <label class="finder-text">Find a company
    <input type="search" name="q" autocomplete="off" enterkeyhint="search">
  </label>
  <label>Industry
    <select name="sector"><option value="">All industries</option>${sectors.map((s) => html`<option value="${s.id}">${s.name}</option>`)}</select>
  </label>
  <div class="finder-count"><p data-count role="status"></p><button type="reset" class="link" hidden>Clear</button></div>
</form>
<div class="sectors" id="companies">
  ${sectors.map((sector, i) => {
    const [photo, alt, cutout] = sector.photo;
    const tone = ['', 'sheet'][i % 2];
    if (!sector.companies.length) return html`
  <section class="sector ${tone}" id="${sector.id}" data-group>${field(tools, sector)}
  </section>`;
    return html`
  <section class="sector ${tone}" id="${sector.id}" data-group>${sector.was?.map((id) => html`<span id="${id}"></span>`)}
    <div class="wrap">
      <header>
        <h2>${sector.name}</h2>
        <p class="large">${sector.text}</p>
        ${industryPath(sector.id).includes('#') ? '' : html`<p><a class="button" href="${to(industryPath(sector.id))}">More about ${sector.name.toLowerCase()}</a></p>`}
        ${plate(photo, alt, { sizes: '(min-width: 60rem) 42vw, 100vw', plate: `sector-photo${cutout ? ' cutout navy' : ''}` })}
      </header>
      <div class="companies">${sector.companies.map(entry(tools, sector))}
      </div>
    </div>
  </section>`;
  })}
</div>
<div class="wrap" data-empty hidden>
  <p class="nothing">No company matches your search. <button type="button" class="link">Show all companies</button></p>
</div>`,
  };
};
