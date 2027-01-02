import { html, opening, out } from '../layout.mjs';
import { boards, directors, leads, posts } from '../content/leadership.mjs';

/** The posts of somebody, and in which companies. */
const roles = (person) => html`<dl class="roles">${posts(person).map(([post, companies]) => html`<div><dt>${post}</dt>${companies.map((c) => html`<dd>${c}</dd>`)}</div>`)}</dl>`;

/** What somebody has said in public, word for word, and where it was printed. */
const words = ({ said = [] }) => said.map(({ text, from, source }) => html`
        <figure class="said">
          <blockquote>${[text].flat().map((t) => html`<p>“${t}”</p>`)}</blockquote>
          ${source && html`<figcaption>${from} ${out(source.url, source.label)}</figcaption>`}
        </figure>`);

export const leadership = ({ to, pic, plate }) => ({
  title: 'Chairman and directors',
  description:
    'The family members who lead our companies: the chairman, the managing directors and the directors, what each of them says, and the boards of H.M. Steel, Golden Ispat and the Mostafa-Hakim Group.',
  body: html`
${opening({
  tone: 'navy',
  title: 'Chairman and directors',
  text: 'The family members who lead our companies: who they are, what they say, and which companies they direct.',
  parts: [
    ['Chairman and managing director', '#leaders'],
    ['Directors', '#directors'],
    ['Boards by company', '#boards'],
  ],
})}

<section class="band sheet" id="leaders" aria-label="Chairman and managing director">
  <div class="wrap">
    ${leads.map((p, i) => html`
    <article class="leader" id="${p.id}">
      ${plate(p.photo, p.alt, { sizes: '(min-width: 60rem) 42vw, 90vw', eager: !i })}
      <div>
        <h2>${p.name}</h2>
        ${roles(p)}${words(p)}
        <p class="leader-about">${p.about}</p>
      </div>
    </article>`)}
  </div>
</section>

<section class="band" id="directors">
  <div class="wrap">
    <h2 data-roll>Directors</h2>
    <ul class="directors">
      ${directors.map((p) => html`
      <li id="${p.id}">
        ${pic(`director-${p.id}`, p.name, { sizes: '(min-width: 60rem) 14vw, (min-width: 44rem) 11rem, 8rem' })}
        <div>
          <h3>${p.name}</h3>
          ${roles(p)}${words(p)}
          ${p.about && html`<p class="director-about">${p.about}</p>`}
          ${p.more && html`<p class="director-about"><a class="link" href="${to(p.more.path)}">${p.more.label}</a></p>`}
        </div>
      </li>`)}
    </ul>
  </div>
</section>

<section class="band sheet" id="boards">
  <div class="wrap">
    <h2 data-roll>Boards by company</h2>
    <div class="boards">
      ${boards.map((b) => html`
      <article>
        <h3>${b.company}</h3>
        <dl>${b.people.map(([post, names]) => html`<div><dt>${post}</dt>${names.map((n) => html`<dd>${n}</dd>`)}</div>`)}</dl>
        <p>${out(b.url, `Board on ${b.domain}`)}</p>
      </article>`)}
    </div>
  </div>
</section>

<section class="band navy">
  <div class="wrap names-band">
    <h2>Two groups, one family</h2>
    <dl class="names-list">
      <div><dt>Taher Group</dt><dd>Our leading group, and the one this website presents.</dd></div>
      <div><dt>Mostafa-Hakim Group</dt><dd>The second group of the same family. Many of the companies on this site carry its name.</dd></div>
    </dl>
  </div>
</section>`,
});
