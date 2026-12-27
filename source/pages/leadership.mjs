import { html, opening, out } from '../layout.mjs';
import { boards, directors, leads } from '../content/leadership.mjs';

export const leadership = ({ to, pic }) => ({
  title: 'Leadership',
  description: 'The family members who lead our companies, with the posts that each company lists for them.',
  body: html`
${opening({
  title: 'Leadership',
  text: 'The late Abdul Hakim founded the business in 1960. His family still leads it.',
})}

<section class="section wrap">
  ${leads.map((p) => html`
  <article class="leader" id="${p.id}">
    ${pic(p.photo, p.alt, { sizes: '(min-width: 1000px) 480px, 100vw', eager: p === leads[0] })}
    <div>
      <h2>${p.name}</h2>
      <ul class="roles">${p.roles.map((r) => html`<li>${r}</li>`)}</ul>
      <blockquote><p>“${p.quote}”</p></blockquote>
      <p>${p.more}</p>
      <p>${out('https://goldenispat.com/message/', 'Read the full message on goldenispat.com')}</p>
    </div>
  </article>`)}
</section>

<section class="section shade">
  <div class="wrap">
    <h2>Directors</h2>
    <ul class="people">
      ${directors.map((p) => html`
      <li id="${p.id}">
        ${pic(`director-${p.id}`, p.name, { sizes: '(min-width: 1000px) 300px, 45vw' })}
        <h3>${p.name}</h3>
        ${p.roles.map((r) => html`<p>${r}</p>`)}
      </li>`)}
    </ul>
  </div>
</section>

<section class="section wrap">
  <h2>Boards by company</h2>
  <div class="boards">
    ${boards.map((b) => html`
    <article>
      <h3>${b.company}</h3>
      <dl>${b.people.map(([post, names]) => html`<div><dt>${post}</dt>${names.map((n) => html`<dd>${n}</dd>`)}</div>`)}</dl>
      <p>${out(b.url, `Board on ${b.domain}`)}</p>
    </article>`)}
  </div>
</section>`,
});
