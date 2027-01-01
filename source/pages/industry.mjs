import { html, opening, out } from '../layout.mjs';
import { sectors } from '../content/companies.mjs';
import { industries, way } from '../content/industries.mjs';

/** Where an industry is shown: its own page, its company's page, or its place in the directory. */
export const industryPath = (id) =>
  industries[id] ? `industries/${id}/` : id === 'real-estate' ? 'industries/mostafa-hakim-housing/' : `industries/#${id}`;

/** From the ship to the home, in five steps. Each step leads to its industry. */
export const waySteps = ({ to, pic }, current) => html`
<ol class="way">
  ${way.map((step) => {
    const [name] = step.picture;
    const here = step.id === current;
    return html`
  <li${here && html` class="here"`}>
    <a href="${to(industryPath(step.id))}"${here && html` aria-current="page"`}>
      <span class="way-picture">${pic(name, '', { sizes: '(min-width: 60rem) 20vw, 44vw' })}</span>
      <span class="way-text"><b>${step.title}</b> <span>${step.text}</span></span>
    </a>
  </li>`;
  })}
</ol>`;

const link = (to, x) =>
  Array.isArray(x)
    ? html`<li><a class="link" href="${x[1].startsWith('#') ? to(x[1]) : to(x[1])}">${x[0]}</a></li>`
    : html`<li>${out(x.url, x.label)}</li>`;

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

const part = (tools, p, flip) => {
  const { to, pic, figure, row } = tools;
  const [name, alt, caption] = p.view ?? p.photo ?? [];
  const sizes = p.wide ? '100vw' : '(min-width: 60rem) 60vw, 100vw';
  const kind = p.wide ? 'wide-part' : p.view ? `view-part${p.tall ? ' tall' : ''}` : p.cutouts ? 'cutout-part' : name ? 'photo-part' : 'text-part';
  return html`
<section class="part ${kind}${flip && ' flip'}${p.tone && ` ${p.tone}`}" id="${p.id}" aria-labelledby="${p.id}-title">
  ${name && html`<div class="part-pictures">
    ${figure(name, alt, caption, { sizes, view: Boolean(p.view) })}
    ${p.second && figure(p.second[0], p.second[1], p.second[2], { sizes })}
    ${p.row && row(p.row, { wide: 56 })}
  </div>`}
  ${p.cutouts && html`<div class="part-cutout${p.cutouts.length > 1 && ' several'}">${p.cutouts.map(([file, text]) => pic(file, text, { sizes: '(min-width: 60rem) 45vw, 90vw' }))}</div>`}
  <div class="part-text">
    <h2 id="${p.id}-title">${p.title}</h2>
    <div>
      ${p.text?.map((text, i) => html`<p${!i && html` class="large"`}>${text}</p>`)}
      ${p.people && html`<ul class="helm">${p.people.map((x) => person(tools, x))}</ul>`}
      ${p.facts && facts(p.facts)}
      ${p.links && html`<ul class="part-links">${p.links.map((x) => link(to, x))}</ul>`}
      ${p.also && html`<aside class="part-note">
        <h3>${p.also.title}</h3>
        <p>${p.also.text}</p>
        <p>${out(p.also.source.url, p.also.source.label)}</p>
      </aside>`}
    </div>
  </div>
  ${p.rows && rows(tools, p)}
</section>`;
};

export const industryPage = (id) => (tools) => {
  const { to, plate } = tools;
  const page = industries[id];
  const sector = sectors.find((s) => s.id === id);
  const first = page.opening;
  return {
    title: page.title,
    description: page.description,
    page: 'industry',
    body: html`
${opening({
  crumbs: [['Industries', to('industries/')]],
  title: page.title,
  text: page.lead,
  extra: html`<ul class="jump">${page.parts.map((p) => html`<li><a href="#${p.id}">${p.tab ?? p.title}</a></li>`)}<li><a href="#companies">Our companies</a></li></ul>`,
  picture: plate(first.photo, first.alt, { sizes: '100vw', eager: true, cut: 'wide' }),
})}
${page.numbers && html`
<section class="wrap numbers" aria-label="In numbers">
  <dl>${page.numbers.list.map(([value, label]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`)}</dl>
  <p class="meta">${page.numbers.note}</p>
</section>`}
${page.parts.map((p, i) => part(tools, p, i % 2 === 1))}

<section class="band wrap firms" id="companies" aria-labelledby="firms-title">
  <h2 id="firms-title">Our companies</h2>
  <ul>
    ${sector.companies.map((c) => html`
    <li>
      <h3>${c.page ? html`<a href="${to(`industries/${c.id}/`)}">${c.name}</a>` : c.name}</h3>
      ${c.place && html`<p class="meta">${c.place}</p>`}
      ${c.text && html`<p>${c.text}</p>`}
      ${!c.page && c.listed && html`<p>${out(c.listed.url, c.listed.label)}</p>`}
    </li>`)}
  </ul>
</section>

<section class="band navy" aria-labelledby="way-title">
  <div class="wrap way-head">
    <h2 id="way-title">From our ship to our skyline</h2>
    <p class="large">One company’s work is the next one’s raw material.</p>
  </div>
  <div class="wrap">${waySteps(tools, id)}</div>
</section>`,
  };
};
