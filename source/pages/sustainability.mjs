import { html, opening, out } from '../layout.mjs';
import { imoList } from '../content/companies.mjs';

/** Round marks drawn for this site; they are not the official marks of these bodies. */
const marks = {
  hkc: ['HKC', 'Hong Kong Convention'],
  irs: ['IRS', 'Indian Register of Shipping'],
  classnk: ['ClassNK', 'Nippon Kaiji Kyokai, Japan'],
};

const yards = [
  {
    name: 'Taher & Company',
    path: 'industries/taher-and-company/',
    marks: ['hkc', 'irs'],
    facts: [
      ['Authorisation', html`<span class="keep">BSRB/2025/SRF-015</span>`],
      ['Valid until', '29 October 2030'],
      ['Green certification', 'Indian Register of Shipping (IRS)'],
    ],
  },
  {
    name: 'H.M. Shipping Lines',
    path: 'industries/#hm-shipping-lines',
    marks: ['hkc', 'irs', 'classnk'],
    facts: [
      ['Authorisation', html`<span class="keep">BSRB/2025/SRF-006</span>`],
      ['Valid until', '29 October 2030'],
      ['Green certification', 'Indian Register of Shipping (IRS); ClassNK, as reported by The Business Standard'],
    ],
  },
];

export const sustainability = ({ to, plate }) => ({
  title: 'Sustainability',
  description:
    'How recycled ships return their steel to use, training and health in the yards, and the official authorisations of the family’s two yards at Sitalpur, Sitakunda.',
  body: html`
${opening({
  tone: 'green',
  title: 'Sustainability',
  text: 'Recycled ships give their steel back. Two of our yards at Sitalpur are authorised under the Hong Kong Convention, the international treaty on ship recycling.',
  extra: html`<ul class="jump"><li><a href="#ship-to-steel">From ship to steel</a></li><li><a href="#training">Training and health</a></li><li><a href="#authorised">Our authorised yards</a></li><li><a href="#documents">Official documents</a></li></ul>`,
  picture: plate('yard-drill', 'Workers in helmets and orange suits train with a fire hose at Taher & Company’s ship recycling yard', { sizes: '100vw', eager: true }),
})}

<section class="band wrap about" id="ship-to-steel">
  <h2>From ship to steel</h2>
  <div>
    <p class="large">A ship is mostly steel. At the end of its working life, that steel can become bar for houses, roads and bridges.</p>
    <p>First the ship is surveyed for hazardous materials. Fuel, oil and other harmful substances are taken off. Then the hull is cut down in stages, and the steel is rolled again or melted into billets.</p>
    <p>Part of the raw material for our own mills comes from the family’s yards, a group director told The Business Standard in 2021. ${out('https://www.tbsnews.net/interviews/mostafa-hakim-group-generates-1100-jobs-pandemic-293191', 'Read the interview')}</p>
  </div>
</section>

<section class="band navy" id="training">
  <div class="wrap pair">
    ${plate('safety-classroom', 'Workers in blue helmets sit in a classroom while an instructor in a green helmet writes on the board', { sizes: '(min-width: 60rem) 52vw, 100vw' })}
    <div>
      <h2>Training, drills and health</h2>
      <p>Safe recycling depends on the people who do it. In our yards they learn the rules in the classroom, and they practise with the fire hose and with extinguishers.</p>
      <p><a class="link" href="${to('industries/ship-recycling/#safety')}">Safety and compliance in our yards</a></p>
    </div>
  </div>
</section>

<section class="band sheet" id="authorised">
  <div class="wrap">
    <h2 data-roll>Our authorised yards</h2>
    <div class="yards">
      ${yards.map((y) => html`
      <article>
        <h3><a href="${to(y.path)}">${y.name}</a></h3>
        <p class="meta">Sitalpur, Sitakunda, Chattogram</p>
        <ul class="marks">${y.marks.map((id) => html`<li><img src="${to(`assets/img/mark-${id}.svg`)}" width="128" height="128" alt="" loading="lazy" decoding="async"><span><b>${marks[id][0]}</b> ${marks[id][1]}</span></li>`)}</ul>
        <dl>${y.facts.map(([term, value]) => html`<div><dt>${term}</dt><dd>${value}</dd></div>`)}</dl>
      </article>`)}
    </div>
    <p class="yards-note">The Bangladesh Ship Recycling Board issues these authorisations under the Hong Kong Convention, which has been in force since 26 June 2025. Each authorisation covers one named yard. ${out(imoList, 'List of 17 November 2026, International Maritime Organization (PDF)')}</p>
    <p class="yards-note meta">The round symbols were drawn for this website. They are not the official marks of these bodies.</p>
  </div>
</section>

<section class="band navy">
  <div class="wrap pair">
    ${plate('golden-ispat-bars', 'Ribbed steel bars with the name Golden Ispat rolled into them', { sizes: '(min-width: 60rem) 50vw, 100vw' })}
    <div>
      <h2>Rolled while still hot</h2>
      <p>At Golden Ispat the billets go straight from casting to the rolling mill, so they do not have to be heated a second time. The company says it was the first in Bangladesh to use this method.</p>
      <p>${out('https://goldenispat.com/products/', 'Direct hot rolling on goldenispat.com')}</p>
    </div>
  </div>
</section>

<section class="band wrap links-band" id="documents">
  <h2>Official documents</h2>
  <ul class="link-list">
    <li>${out(imoList, 'Authorised ship recycling facilities, International Maritime Organization (PDF)')}</li>
    <li>${out('https://bsrb.gov.bd/wp-content/uploads/2025/09/BSRB-Newsletter.pdf', 'Newsletter, August 2025, Bangladesh Ship Recycling Board (PDF)')}</li>
    <li>${out('https://www.imo.org/en/mediacentre/pressbriefings/pages/hong-kong-convention-set-to-enter-into-force-.aspx', 'About the Hong Kong Convention, International Maritime Organization')}</li>
  </ul>
</section>`,
});
