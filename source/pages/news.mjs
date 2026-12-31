import { html, longDate, opening, out } from '../layout.mjs';
import { documents, films, news, topics } from '../content/news.mjs';
import { officialSites } from '../content/site.mjs';

export const newsPage = () => {
  const years = [...new Set(news.map((n) => n.date.slice(0, 4)))];
  return {
    title: 'News',
    description: 'Press coverage of the family’s companies and foundation, with films, brochures and official documents.',
    body: html`
${opening({
  title: 'News',
  text: 'Press coverage of our companies and the foundation, with films, brochures and official documents.',
  extra: html`<ul class="jump"><li><a href="#news">Press</a></li><li><a href="#documents">Documents</a></li><li><a href="#films">Films</a></li></ul>`,
})}
<section class="wrap press">
  <h2 class="sr">In the news</h2>
  <form class="finder" data-directory="news" role="search">
    <label class="finder-text">Search the headlines
      <input type="search" name="q" autocomplete="off" enterkeyhint="search">
    </label>
    <label>Topic
      <select name="topics"><option value="">All topics</option>${topics.map((t) => html`<option value="${t.id}">${t.name}</option>`)}</select>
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

<section class="band navy">
  <div class="wrap resources">
    <div id="documents">
      <h2>Documents</h2>
      <ul class="link-list">${documents.map((d) => html`<li>${out(d.url, d.title)}<span class="meta">${d.source}</span></li>`)}</ul>
    </div>
    <div id="films">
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
