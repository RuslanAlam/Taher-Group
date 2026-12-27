import { html, opening, out } from '../layout.mjs';
import { areas, bodies, officialLists, stories } from '../content/impact.mjs';
import { institutions } from '../content/institutions.mjs';

export const impact = ({ to, pic }) => ({
  title: 'Social Impact',
  description:
    'Schools, hospitals, places of worship and relief work of the Alhaj Mostafa-Hakim Welfare Foundation and the Alhaj Hosne Ara Manjur Welfare Trust.',
  body: html`
${opening({
  tone: 'forest',
  title: 'Social Impact',
  text: 'The family’s welfare foundation has worked in Chattogram since 1977: in schools, hospitals, places of worship and relief.',
  extra: html`<p><a class="button light" href="${to('social-impact/institutions/')}">Find an institution</a></p>`,
  aside: html`<figure class="pair">${pic('foundation-ramadan', 'People pray behind a table stacked with bags of food, under a banner of the welfare foundation', { eager: true })}${pic('foundation-meeting', 'A man speaks at a long table under a banner of the welfare foundation', { eager: true })}<figcaption>Ramadan food distributions by the foundation in Chattogram</figcaption></figure>`,
})}

<section class="section wrap story">
  <h2>The foundation and the trust</h2>
  <dl class="prose names-list stacked">
    ${bodies.map((b) => html`<div><dt>${b.name}</dt><dd>${b.text}</dd></div>`)}
  </dl>
</section>

<section class="section shade">
  <div class="wrap">
    <h2>Areas of work</h2>
    <ul class="areas">
      ${areas.map((a) => html`
      <li>
        <h3><a href="${to(`social-impact/institutions/#${a.id}`)}">${a.name}</a></h3>
        <p>${a.text}</p>
      </li>`)}
    </ul>
    <p class="more"><a class="button" href="${to('social-impact/institutions/')}">All institutions and projects</a></p>
  </div>
</section>

<section class="section wrap">
  <h2>In times of need</h2>
  <ul class="stories">
    ${stories.map((s) => html`
    <li>
      <p class="meta">${s.date}</p>
      <h3>${s.title}</h3>
      <p>${s.text}</p>
      <p>${out(s.url, s.source)}</p>
    </li>`)}
  </ul>
</section>`,
});

const order = ['education', 'healthcare', 'livelihoods', 'relief', 'infrastructure', 'religious-community'];

export const institutionsPage = ({ to }) => {
  const groups = order.map((id) => ({
    ...areas.find((a) => a.id === id),
    entries: institutions.filter((i) => i.areas[0] === id),
  }));
  const districts = [...new Set(institutions.map((i) => i.district))].sort();
  return {
    title: 'Institutions and Projects',
    description:
      'Search the schools, hospitals, places of worship and community projects of the family’s welfare foundation and trust by name, type or district.',
    body: html`
${opening({
  tone: 'forest',
  crumbs: [['Social Impact', to('social-impact/')]],
  title: 'Institutions and Projects',
  text: 'Schools, hospitals, places of worship and community projects of the Alhaj Mostafa-Hakim Welfare Foundation and the Alhaj Hosne Ara Manjur Welfare Trust.',
  extra: html`<p class="buttons">${out(officialLists[0].url, 'View official CSR inventory', 'button light')}</p>`,
})}
<div class="finder-band">
  <form class="wrap finder three" data-directory="institutions" role="search" hidden>
    <label class="finder-text">Name, type or place
      <input type="search" name="q" autocomplete="off" enterkeyhint="search">
    </label>
    <label>Area of work
      <select name="areas"><option value="">All areas</option>${groups.map((g) => html`<option value="${g.id}">${g.name}</option>`)}</select>
    </label>
    <label>District
      <select name="district"><option value="">All districts</option>${districts.map((d) => html`<option>${d}</option>`)}</select>
    </label>
    <div class="finder-count"><p data-count role="status"></p><button type="reset" class="link" hidden>Clear</button></div>
  </form>
</div>
<div class="wrap institutions" id="institutions">
  ${groups.map((g) => html`
  <section id="${g.id}" data-group>
    <h2>${g.name}</h2>
    <ul>
      ${g.entries.map((i) => html`
      <li data-search="${[i.name, ...(i.also ?? []), i.type, i.place, i.district, g.name].filter(Boolean).join(' ')}" data-areas="${i.areas.join(' ')}" data-district="${i.district}">
        <h3>${i.name}</h3>
        <p>${i.type}. ${[i.place, i.district].filter(Boolean).join(', ')}${i.note && html`. ${i.note.replace(/\.$/, '')}`}.</p>
      </li>`)}
    </ul>
  </section>`)}
</div>
<div class="wrap" data-empty hidden>
  <p class="nothing">Nothing matches your search. <button type="button" class="link">Show all institutions</button></p>
</div>
<section class="wrap official-lists">
  <h2>Official lists</h2>
  <ul class="link-list">${officialLists.map((l) => html`<li>${out(l.url, l.label)}</li>`)}</ul>
</section>`,
  };
};
