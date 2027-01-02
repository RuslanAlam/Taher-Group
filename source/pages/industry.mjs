import { html, opening, out } from '../layout.mjs';
import { sectors } from '../content/companies.mjs';
import { industries, way } from '../content/industries.mjs';
import { buildingRows } from './buildings.mjs';

/** The page of an industry. */
export const industryPath = (id) => `industries/${id}/`;

/** From the ship to the home, in five steps. Each step leads to its industry. */
export const waySteps = ({ to, pic }, current) => html`
<ol class="way">
  ${way.map((step) => {
    const [name] = step.picture;
    const here = step.id === current;
    return html`
  <li${here && html` class="here"`}>
    <a href="${to(industryPath(step.id))}"${here && html` aria-current="page"`}>
      <span class="way-picture">${pic(name, '', { sizes: '(min-width: 60rem) 20vw, 40vw' })}</span>
      <span class="way-text"><b>${step.title}</b> <span>${step.text}</span></span>
    </a>
  </li>`;
  })}
</ol>`;

const link = (to, x) => (Array.isArray(x) ? html`<li><a class="link" href="${to(x[1])}">${x[0]}</a></li>` : html`<li>${out(x.url, x.label)}</li>`);

const facts = (list) =>
  html`<dl class="part-facts">${list.map(([term, value]) => html`<div><dt>${term}</dt><dd>${value}</dd></div>`)}</dl>`;

const person = ({ pic }, p) => html`
      <li>
        ${pic(p.photo, '', { sizes: '7rem' })}
        <div>
          <h3>${p.name}</h3>
          <p class="meta">${p.role}</p>
          ${p.text && html`<p>${p.text}</p>`}
          ${p.quote && html`<blockquote><p>“${p.quote}”</p></blockquote>`}
          ${p.source && html`<p class="source">${out(p.source.url, p.source.label)}</p>`}
        </div>
      </li>`;

/** Rows of photographs under the text. Steps are numbered from the first row to the last. */
const rows = ({ row }, p) => {
  let from = 1;
  return html`<div class="part-rows">${p.rows.map(({ pictures, pairs }) => {
    const made = row(pictures, { pairs, from: p.steps ? from : 0 });
    from += pictures.length;
    return made;
  })}</div>`;
};

/** A recycled ship: her photograph, a few words, the facts, and the articles that prove them. */
const ship = (tools, s) => html`
    <article class="ship" id="${s.id}" aria-labelledby="${s.id}-title">
      ${tools.figure(s.photo[0], s.photo[1], null, { sizes: '(min-width: 60rem) 45vw, 90vw' })}
      <h3 id="${s.id}-title">${s.title}</h3>
      <div class="ship-text">${s.text.map((text) => html`<p>${text}</p>`)}</div>
      ${facts(s.facts)}
      <div class="ship-proof">
        <h4>Articles and records</h4>
        <ul class="part-links">${s.proof.map((x) => link(tools.to, x))}</ul>
      </div>
    </article>`;

/** The last step: a large picture, and beside it what happens then. */
const last = ({ to, figure }, { picture: [name, alt, caption], title, text, links }, number) => html`
  <div class="part-last">
    ${figure(name, alt, html`<b>${number}</b> ${caption}`, { sizes: '(min-width: 60rem) 52vw, 92vw' })}
    <div>
      <h3>${title}</h3>
      ${text.map((t, i) => html`<p${!i && html` class="large"`}>${t}</p>`)}
      <ul class="part-links">${links.map((x) => link(to, x))}</ul>
    </div>
  </div>`;

/** Who leads: the first of them with the photographs beside them, then the others. */
const helm = (tools, { id, title, people: [first, ...others], pictures, links }) => html`
<section class="part helm-part" id="${id}" aria-labelledby="${id}-title">
  <h2 id="${id}-title">${title}</h2>
  <ul class="helm">${person(tools, first)}</ul>
  ${tools.block(pictures)}
  <ul class="helm">${others.map((x) => person(tools, x))}</ul>
  <ul class="part-links">${links.map((x) => link(tools.to, x))}</ul>
</section>`;

const part = (tools, p, flip) => {
  if (p.people) return helm(tools, p);
  const { to, pic, figure, row } = tools;
  const [name, alt, words, source] = p.view ?? p.photo ?? [];
  const caption = source ? html`${words} ${out(source.url, source.label)}` : words;
  const sizes = p.wide ? '(min-width: 60rem) 100vw, 98vw' : '(min-width: 60rem) 60vw, 90vw';
  const kind = p.wide ? 'wide-part' : p.view ? `view-part${p.tall ? ' tall' : ''}` : p.cutouts ? (p.cutouts.length > 1 ? 'cutouts-part' : 'cutout-part') : name ? 'photo-part' : 'text-part';
  return html`
<section class="part ${kind}${flip && ' flip'}${p.tone && ` ${p.tone}`}" id="${p.id}" aria-labelledby="${p.id}-title">
  ${name && html`<div class="part-pictures">
    ${figure(name, alt, caption, { sizes, view: Boolean(p.view), cut: p.cut })}
    ${p.second && figure(p.second[0], p.second[1], p.second[2], { sizes })}
    ${p.row && row(p.row, { wide: 56 })}
  </div>`}
  ${p.cutouts && html`<div class="part-cutout">${p.cutouts.map(([file, text]) => pic(file, text, { sizes: '(min-width: 60rem) 45vw, 90vw' }))}</div>`}
  <div class="part-text">
    <h2 id="${p.id}-title">${p.title}</h2>
    <div>
      ${p.text?.map((text, i) => html`<p${!i && html` class="large"`}>${text}</p>`)}
      ${p.facts && facts(p.facts)}
      ${p.links && html`<ul class="part-links">${p.links.map((x) => link(to, x))}</ul>`}
    </div>
  </div>
  ${p.ships && html`<div class="ships">${p.ships.map((s) => ship(tools, s))}</div>`}
  ${p.rows && rows(tools, p)}
  ${p.last && last(tools, p.last, p.rows.reduce((sum, { pictures }) => sum + pictures.length, 1))}
  ${p.buildings && buildingRows(tools)}
</section>`;
};

export const industryPage = (id) => (tools) => {
  const { to, plate } = tools;
  const page = industries[id];
  const sector = sectors.find((s) => s.id === id);
  const first = page.opening;
  const ours = [false, 'Our company'][sector.companies.length] ?? 'Our companies';
  return {
    title: page.title,
    description: page.description,
    page: 'industry',
    body: html`
${opening({
  crumbs: [['Industries', to('industries/')]],
  title: page.title,
  text: page.lead,
  parts: [...page.parts.map((p) => [p.tab ?? p.title, `#${p.id}`]), ...(ours ? [[ours, '#companies']] : [])],
  picture: plate(first.photo, first.alt, { sizes: '100vw', eager: true, cut: 'wide' }),
  low: first.low,
})}
${page.numbers && html`
<section class="wrap numbers" aria-label="In numbers">
  <dl>${page.numbers.list.map(([value, label]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`)}</dl>
  <p class="meta">${page.numbers.note}</p>
</section>`}
${page.parts.map((p, i) => part(tools, p, p.flip ?? i % 2 === 1))}

${ours && html`<section class="band wrap firms" id="companies" aria-labelledby="firms-title">
  <h2 id="firms-title">${ours}</h2>
  <ul>
    ${sector.companies.map((c) => html`
    <li>
      <h3>${c.page ? html`<a href="${to(`industries/${c.id}/`)}">${c.name}</a>` : c.name}</h3>
      ${c.place && html`<p class="meta">${c.place}</p>`}
      ${c.text && html`<p>${c.text}</p>`}
      ${!c.page && c.listed && html`<p>${out(c.listed.url, c.listed.label)}</p>`}
    </li>`)}
  </ul>
</section>`}

<section class="band navy" aria-labelledby="way-title">
  <div class="wrap way-head">
    <h2 id="way-title">From our ship to our skyline</h2>
    <p class="large">One company’s work is the next one’s raw material.</p>
    <p><a class="button watch" href="${to('#chain')}">Watch the film</a></p>
  </div>
  <div class="wrap">${waySteps(tools, id)}</div>
</section>`,
  };
};
