import { html, opening, out } from '../layout.mjs';
import { company } from '../content/companies.mjs';
import { barSizes, barUrl, moreProducts, steelProducts } from '../content/products.mjs';
import { buildingStrip } from './buildings.mjs';
import { nameLink } from './home.mjs';

/** Weight of one metre of round steel, from its size in millimetres, at 7,850 kg per cubic metre. */
const weight = (d) => (Math.PI / 4) * d * d * 0.00785;
const number = (value, digits = 0) =>
  value.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
/** The size that is chosen when the page opens. */
const first = 20;

export const products = (tools) => {
  const { to, pic, plate, figure } = tools;
  return {
  title: 'Products',
  description:
    'What the family’s companies make: reinforcing bar from H.M. Steel and Golden Ispat, billets, cement, bricks, industrial gases, yarn and jute, and the buildings of Mostafa-Hakim Housing.',
  body: html`
${opening({
  title: 'Products',
  text: 'Steel that holds buildings up, and the cement and bricks that go round it.',
  extra: html`<ul class="jump"><li><a href="#bar">Reinforcing bar</a></li><li><a href="#steel">Other steel</a></li><li><a href="#cement-bricks">Cement and bricks</a></li><li><a href="#industrial-gases">Industrial gases</a></li><li><a href="#more">More products</a></li><li><a href="#real-estate">Real estate</a></li></ul>`,
  picture: plate('mill-hall', 'Inside the H.M. Steel mill: a yellow overhead crane lifts a bundle of steel bar above stacks of finished bar', { sizes: '100vw', eager: true }),
})}

<section class="band sizes" id="bar" data-sizes>
  <div class="wrap sizes-grid">
    <div>
      <h2 data-roll>Reinforcing bar</h2>
      <p class="large">Golden Ispat rolls its B500CWR bar in eleven sizes, from ${barSizes[0]} to ${barSizes.at(-1)} millimetres. Its yield strength is at least 500 megapascals and its tensile strength at least 575.</p>
      ${figure('golden-ispat-bars', 'Ribbed steel bars with the name Golden Ispat rolled into them', 'Golden Ispat bar, with the name rolled into the steel', { sizes: '(min-width: 60rem) 42vw, 100vw' })}
    </div>
    <div>
      <form class="sizes-form">
        <fieldset>
          <legend>Choose a size in millimetres</legend>
          ${barSizes.map((d) => html`<label style="--d:${d}"><input type="radio" name="size" value="${d}"${d === first && html` checked`}><i></i><span>${d}</span></label>`)}
        </fieldset>
        <dl aria-live="polite">
          <div><dt>One metre weighs</dt><dd><b data-out="weight">${number(weight(first), 3)}</b> kg</dd></div>
          <div><dt>One tonne is</dt><dd><b data-out="metres">${number(Math.round(1000 / weight(first)))}</b> metres</dd></div>
          <div><dt>Cross-section</dt><dd><b data-out="area">${number((Math.PI / 4) * first * first, 1)}</b> mm²</dd></div>
        </dl>
      </form>
      <details class="more-rows">
        <summary>All sizes in one table</summary>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Table of bar sizes">
          <table class="sizes-table">
            <thead><tr><th scope="col">Size</th><th scope="col">One metre weighs</th><th scope="col">One tonne is</th><th scope="col">Cross-section</th></tr></thead>
            <tbody>${barSizes.map((d) => html`<tr data-size="${d}"><th scope="row">${d} mm</th><td>${number(weight(d), 3)} kg</td><td>${number(Math.round(1000 / weight(d)))} metres</td><td>${number((Math.PI / 4) * d * d, 1)} mm²</td></tr>`)}</tbody>
          </table>
        </div>
      </details>
      <p class="sizes-link">${out(barUrl, 'Specification of Golden Ispat B500CWR')}</p>
      <p class="note">Weights are worked out from the size, for steel of 7,850 kg per cubic metre; delivered bar varies within the limits of its standard.</p>
    </div>
  </div>
</section>

<section class="band sheet" id="steel">
  <div class="wrap">
    <h2 data-roll>Steel from our mills</h2>
    <ul class="products steel">
      ${steelProducts.map((x) => html`
      <li${!x.photo && html` class="plain"`}>
        ${x.photo && plate(x.photo, x.alt, { sizes: '(min-width: 60rem) 30vw, 100vw' })}
        <p class="meta">${x.maker}</p>
        <h3>${x.name}</h3>
        <p>${x.text}</p>
        <p>${out(x.url, 'Specification')}</p>
      </li>`)}
    </ul>
  </div>
</section>

<section class="mortar green" id="cement-bricks">
  <div class="mortar-photo" data-in>${pic('golden-bricks', 'Stacks of red bricks inside the Golden Bricks factory', { sizes: '(min-width: 60rem) 70vw, 100vw' })}</div>
  <div class="mortar-bag">${pic('cement-bag', 'A green, red and white bag of Mostafa-Hakim cement, Taj Mahal brand', { sizes: '(min-width: 60rem) 30vw, 60vw' })}</div>
  <div class="wrap mortar-text">
    <h2 data-roll>Cement and bricks</h2>
    <p class="slogan"><span lang="bn">যুগ যুগ ধরে নির্মাণে স্থায়ী নির্ভরতা</span> <span class="slogan-en">Lasting reliability in building, for ages.</span></p>
    <div class="mortar-two">
      <div>
        <h3>Mostafa-Hakim cement</h3>
        <p>Cement in 50 kg bags, sold under the Taj Mahal brand and made at Chhoto Kumira, Sitakunda.</p>
        <ul class="names">${nameLink(to, company('mostafa-hakim-cement'))}</ul>
      </div>
      <div>
        <h3>Machine-made bricks</h3>
        <p>Three-hole bricks. The photograph shows them stacked inside the Golden Bricks factory at Kumira, Sitakunda.</p>
        <ul class="names">${['golden-bricks-works', 'mostafa-hakim-bricks'].map((id) => nameLink(to, company(id)))}</ul>
      </div>
    </div>
  </div>
</section>

<section class="band navy" id="industrial-gases"><span id="oxygen"></span>
  <div class="wrap">
    <h2 data-roll>Industrial gases</h2>
    <div class="gases">
      <article>
        <div class="gases-picture">${pic('view-cylinders', 'Seven oxygen cylinders from small to large, bright metal with green shoulders', { sizes: '(min-width: 60rem) 32vw, 72vw' })}</div>
        <div>
          <h3>Oxygen</h3>
          <p>In cylinders, for hospitals, for industry and for cutting metal. The picture is a 3D view, drawn for this website.</p>
          <ul class="names">${['golden-oxygen', 'hm-oxygen'].map((id) => nameLink(to, company(id)))}</ul>
        </div>
      </article>
      <article>
        <div class="gases-picture">${plate('dab-station', 'The DAB filling station by day: a wide white roof on tall columns over rows of fuel pumps, with yellow trucks behind them', { sizes: '(min-width: 60rem) 54vw, 100vw' })}</div>
        <div>
          <h3>Gas filling station</h3>
          <p>DAB Filling Station at Kumira, on the highway between Dhaka and Chattogram. Liquefied petroleum gas comes from Golden LPG.</p>
          <ul class="names">${['dab-filling-station', 'golden-lpg'].map((id) => nameLink(to, company(id)))}</ul>
        </div>
      </article>
    </div>
    <p><a class="button" href="${to('industries/industrial-gases/')}">More about industrial gases</a></p>
  </div>
</section>

<section class="band wrap" id="more">
  <h2 data-roll>More products</h2>
  <ul class="more-products">
    ${moreProducts.map((x) => html`
    <li>
      ${x.photo && html`<div class="more-photo navy">${pic(x.photo[0], x.photo[1], { sizes: '200px' })}</div>`}
      <h3>${x.name}</h3>
      <div>
        ${x.text && html`<p>${x.text}</p>`}
        <ul class="names">${x.makers.map((id) => nameLink(to, company(id)))}</ul>
      </div>
    </li>`)}
  </ul>
</section>

<section class="band sheet" id="real-estate">
  <div class="wrap">
    <div class="goods-head">
      <h2 data-roll>Real estate</h2>
      <p><a class="button" href="${to('industries/real-estate/')}">See our buildings</a></p>
    </div>
    ${buildingStrip(tools)}
  </div>
</section>`,
  };
};
