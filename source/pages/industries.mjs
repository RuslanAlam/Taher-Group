import { html, opening, out } from '../layout.mjs';
import { sectors } from '../content/companies.mjs';
import { industryPath, waySteps } from './industry.mjs';

const isView = (name) => name.startsWith('view-');

/** Words the search finds something by. */
const words = (...list) => list.flat().filter(Boolean).join(' ');

const entry = ({ to, pic }, sector) => (c) => {
  const [photo, alt, cutout] = c.photo ?? [];
  const link = c.page && to(`industries/${c.id}/`);
  // the picture of the whole industry is not shown twice
  const own = photo && photo !== sector.photo[0];
  const picture = own && pic(photo, alt, { sizes: '(min-width: 60rem) 16.5vw, 40vw' });
  return html`
      <article class="company${own && ' pictured'}" id="${c.id}" data-search="${words(c.name, c.also, c.text, c.place, sector.name)}" data-sector="${sector.id}">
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

/** An industry and its companies: in front the industry, beside it each company. */
const withCompanies = (tools, sector) => {
  const { to, plate } = tools;
  const [photo, alt, cutout] = sector.photo;
  return html`
      <header>
        <h2>${sector.name}</h2>
        <p class="large">${sector.text}</p>
        <p><a class="button" href="${to(industryPath(sector.id))}">More about ${(sector.short ?? sector.name).toLowerCase()}</a></p>
        ${plate(photo, alt, { sizes: '(min-width: 60rem) 39vw, 90vw', plate: `sector-photo${cutout ? ' cutout navy' : ''}` })}
      </header>
      <div class="companies">${sector.companies.map(entry(tools, sector))}
      </div>`;
};

/** An industry without companies: a few words and its two photographs, without links. */
const withPictures = ({ row }, sector) => html`
      <header>
        <h2>${sector.name}</h2>
        <p class="large">${sector.text}</p>
      </header>
      <div data-search="${words(sector.name, sector.also, sector.text)}" data-sector="${sector.id}">${row([sector.photo, sector.second])}
      </div>`;

export const industries = (tools) => {
  const { to } = tools;
  return {
    title: 'Industries',
    description:
      'The family’s fields of work: ship recycling, logistics, steel, construction materials, real estate, industrial gases, textiles and jute, fisheries and agro, with the companies and their official links.',
    body: html`
${opening({
  title: 'Industries',
  text: 'Eight industries. Five of them join into one chain, from a ship on the beach to a finished home.',
  parts: sectors.map((s) => [s.name, to(s.page === false ? `industries/#${s.id}` : industryPath(s.id))]),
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
  ${sectors.map((sector, i) => html`
  <section class="sector${i % 2 > 0 && ' sheet'}${sector.page === false && ' pictures'}" id="${sector.id}" data-group>${sector.was?.map((id) => html`<span id="${id}"></span>`)}
    <div class="wrap">${(sector.page === false ? withPictures : withCompanies)(tools, sector)}
    </div>
  </section>`)}
</div>
<div class="wrap" data-empty hidden>
  <p class="nothing">No company matches your search. <button type="button" class="link">Show all companies</button></p>
</div>`,
  };
};
