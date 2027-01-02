import { html, opening, out } from '../layout.mjs';
import { areas, bodies, college, officialLists, stories } from '../content/impact.mjs';
import { institutions } from '../content/institutions.mjs';

export const community = ({ to, pic, plate, figure }) => ({
  title: 'Community',
  description:
    'More than 120 philanthropic initiatives: colleges, schools, hospitals, places of worship and relief work of the Alhaj Mostafa-Hakim Welfare Foundation and the Alhaj Hosne Ara Manjur Welfare Trust.',
  body: html`
${opening({
  tone: 'green',
  title: 'Our philanthropic initiatives',
  text: html`<b>More than 120 philanthropic initiatives</b> since 1977: schools, hospitals, places of worship and relief work, in Chattogram and beyond.`,
  parts: [
    ['Institutions', '#institutions'],
    ['Areas of work', '#areas'],
    ['In times of need', '#relief'],
    ['Find an institution', to('community/institutions/')],
  ],
  picture: plate('college', college.alt, { sizes: '100vw', eager: true }),
})}

<section class="band wrap" id="institutions">
  <h2 data-roll>Institutions</h2>
  <article class="college" id="college">
    <h3>${college.name}</h3>
    <div>
      <p class="large">${college.lead}</p>
      ${college.text.map((t) => html`<p>${t}</p>`)}
      <p class="buttons">${out(college.site.url, college.site.label, 'button')}</p>
    </div>
  </article>
  <div class="college more-institutions">
    <h3>Schools, hospitals and places of worship</h3>
    <div>
      <p>The foundation and the trust also support many other institutions, in Chattogram and beyond. The list shows many of them, each with its place.</p>
      <p class="buttons"><a class="button" href="${to('community/institutions/')}">Find an institution</a></p>
    </div>
  </div>
</section>

<section class="band sheet">
  <div class="wrap bodies">
    <h2>The foundation and the trust</h2>
    <dl>
      ${bodies.map((b) => html`<div><dt>${b.name}</dt><dd>${b.text}</dd></div>`)}
    </dl>
  </div>
</section>

<section class="band wrap" id="areas">
  <h2 data-roll>Areas of work</h2>
  <ul class="areas">
    ${areas.map((a) => html`
    <li>
      <h3><a href="${to(`community/institutions/#${a.id}`)}">${a.name}</a></h3>
      <p>${a.text}</p>
    </li>`)}
  </ul>
  <p><a class="button" href="${to('community/institutions/')}">All institutions and projects</a></p>
</section>

<section class="band green" id="relief">
  <div class="wrap relief">
    <h2 data-roll>In times of need</h2>
    <div class="relief-photos">
      ${figure('foundation-ramadan', 'People pray behind a table stacked with bags of food, under a banner of the welfare foundation', 'Ramadan food from the foundation', { sizes: '300px' })}
      ${figure('foundation-meeting', 'A man speaks at a long table under a banner of the welfare foundation', 'Ramadan event for imams and muezzins', { sizes: '300px' })}
    </div>
    <ul class="stories">
      ${stories.map((s) => html`
      <li>
        <p class="meta">${s.date}</p>
        <h3>${s.title}</h3>
        <p>${s.text}</p>
        <p>${out(s.url, s.source)}</p>
      </li>`)}
    </ul>
  </div>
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
  tone: 'green',
  crumbs: [['Community', to('community/')]],
  title: 'Institutions and projects',
  text: 'Schools, hospitals, places of worship and community projects of the Alhaj Mostafa-Hakim Welfare Foundation and the Alhaj Hosne Ara Manjur Welfare Trust.',
  extra: html`<p class="buttons">${out(officialLists[0].url, 'View official CSR inventory', 'button')}</p>`,
})}
<form class="wrap finder three" data-directory="institutions" role="search">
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
<div class="wrap institutions" id="institutions">
  ${groups.map((g) => html`
  <section id="${g.id}" data-group>
    <h2>${g.name}</h2>
    <ul>
      ${g.entries.map((i) => html`
      <li data-search="${[i.name, ...(i.also ?? []), i.type, i.place, i.district, g.name].filter(Boolean).join(' ')}" data-areas="${i.areas.join(' ')}" data-district="${i.district}">
        <h3>${i.id === college.id ? html`<a href="${to('community/#college')}">${i.name}</a>` : i.name}</h3>
        <p>${i.type}. ${[i.place, i.district].filter(Boolean).join(', ')}${i.note && html`. ${i.note.replace(/\.$/, '')}`}.</p>
      </li>`)}
    </ul>
  </section>`)}
</div>
<div class="wrap" data-empty hidden>
  <p class="nothing">Nothing matches your search. <button type="button" class="link">Show all institutions</button></p>
</div>
<section class="band wrap links-band">
  <h2>Official lists</h2>
  <ul class="link-list">${officialLists.map((l) => html`<li>${out(l.url, l.label)}</li>`)}</ul>
</section>`,
  };
};
