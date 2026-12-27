import { html, longDate, opening, out } from '../layout.mjs';
import { documents, films, news, topics } from '../content/news.mjs';
import { officialSites } from '../content/site.mjs';

export const newsPage = ({ pic }) => {
  const years = [...new Set(news.map((n) => n.date.slice(0, 4)))];
  return {
    title: 'News & Resources',
    description: 'Press coverage of the family’s companies and foundation, with films, brochures and official documents.',
    body: html`
${opening({
  title: 'News & Resources',
  text: 'Press coverage of our companies and the foundation, with films, brochures and official documents.',
  picture: pic('testing-lab', 'A technician sets a steel bar in a testing machine beside an H.M. Steel sign', { sizes: '(min-width: 1000px) 60vw, 100vw', eager: true }),
})}
<section class="section wrap">
  <h2>In the news</h2>
  <form class="finder small" data-directory="news" role="search" hidden>
    <label>Topic
      <select name="topics"><option value="">All topics</option>${topics.map((t) => html`<option value="${t.id}">${t.name}</option>`)}</select>
    </label>
    <label class="finder-text">Search the headlines
      <input type="search" name="q" autocomplete="off" enterkeyhint="search">
    </label>
    <div class="finder-count"><p data-count role="status"></p><button type="reset" class="link" hidden>Clear</button></div>
  </form>
  <div id="news">
    ${years.map((year) => html`
    <section class="year" data-group>
      <h3>${year}</h3>
      <ul>
        ${news.filter((n) => n.date.startsWith(year)).map((n) => html`
        <li data-search="${`${n.title} ${n.text} ${n.source}`}" data-topics="${n.topics.join(' ')}">
          <p class="meta">${n.source}, <time datetime="${n.date}">${longDate(n.date)}</time></p>
          <h4>${out(n.url, n.title, '')}</h4>
          <p>${n.text}</p>
        </li>`)}
      </ul>
    </section>`)}
  </div>
  <div data-empty hidden>
    <p class="nothing">No article matches your search. <button type="button" class="link">Show all articles</button></p>
  </div>
</section>

<section class="section navy-band">
  <div class="wrap resources">
    <div>
      <h2>Documents</h2>
      <ul class="link-list">${documents.map((d) => html`<li>${out(d.url, d.title)}<span class="meta">${d.source}</span></li>`)}</ul>
    </div>
    <div>
      <h2>Films</h2>
      <ul class="link-list">${films.map((d) => html`<li>${out(d.url, d.title)}<span class="meta">${d.source}</span></li>`)}</ul>
    </div>
    <div>
      <h2>Company websites</h2>
      <ul class="link-list">${officialSites.map((s) => html`<li>${out(s.url, s.domain)}<span class="meta">${s.name}</span></li>`)}</ul>
    </div>
  </div>
</section>`,
  };
};
