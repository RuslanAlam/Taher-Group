import { html, opening } from '../layout.mjs';
import { history } from '../content/history.mjs';

export const legacy = ({ to, pic, figure }) => ({
  title: 'Our Legacy',
  description:
    'The history of our family enterprise in Chattogram: from a construction firm founded by the late Abdul Hakim in 1960 to ship recycling, steel and beyond.',
  body: html`
${opening({
  title: 'Our Legacy',
  text: 'Our roots date to 1960, when the late Abdul Hakim founded the family’s construction firm in Chattogram.',
  picture: pic('rolling-line', 'Glowing steel running through the blue rolling stands at H.M. Steel', { sizes: '(min-width: 1000px) 60vw, 100vw', eager: true }),
})}

<section class="section wrap story">
  <h2>Abdul Hakim and his sons</h2>
  <div class="prose">
    <p class="large">Abdul Hakim began in construction. His sons carried the business into the industries that Chattogram is known for: ships and steel.</p>
    <p>In 1984 they started ship recycling and opened Golden Iron Works, the family’s first steel mill. Steel from ships is raw material for the mills, and the family’s own yards still supply part of it.</p>
    <p>The business grew from there into cement, bricks, oxygen, gas, real estate, textiles and jute. The family’s welfare foundation, established in 1977, grew alongside it.</p>
  </div>
</section>

<section class="section shade">
  <div class="wrap">
    <h2>Since 1960</h2>
    <ol class="timeline">
      ${history.map((h) => html`
      <li${h.photo && html` class="pictured"`}>
        <h3><span>${h.year}</span> ${h.title}</h3>
        <div>
          <p>${h.text}</p>
          ${h.link && html`<p><a class="link" href="${to(h.link.path)}">${h.link.label}</a></p>`}
        </div>
        ${h.photo && figure(h.photo, h.alt, h.caption, { sizes: '(min-width: 1000px) 480px, 100vw' })}
      </li>`)}
    </ol>
  </div>
</section>

<section class="section wrap">
  <h2>Three names, one family</h2>
  <dl class="names-list">
    <div><dt>Taher Group</dt><dd>The family enterprise that this website presents.</dd></div>
    <div><dt>Mostafa-Hakim Group</dt><dd>Our related family enterprise. Many of the companies on this site also carry its name.</dd></div>
    <div><dt>Taher &amp; Company Limited</dt><dd>One company: the ship recycling yard at Sitalpur, Sitakunda.</dd></div>
  </dl>
  <p class="more buttons"><a class="button" href="${to('businesses/')}">Our Businesses</a><a class="button line-dark" href="${to('leadership/')}">Leadership</a></p>
</section>`,
});
