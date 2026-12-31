import { html, opening, out } from '../layout.mjs';

export const contact = ({ plate }) => ({
  title: 'Contact',
  description: 'Office address in Chattogram, and contact details of the family’s companies.',
  body: html`
${opening({
  title: 'Contact',
  text: '218 D.T. Road, Dewanhat, Chattogram, Bangladesh',
  extra: html`<p>${out('https://www.google.com/maps/search/?api=1&query=218+D.T.+Road%2C+Dewanhat%2C+Chattogram%2C+Bangladesh', 'Open in Google Maps', 'button')}</p>`,
})}
<section class="wrap contacts" aria-label="Our companies">
  <article>
    <h2>H.M. Steel &amp; Industry</h2>
    <dl>
      <div><dt>Telephone</dt><dd><a class="link" href="tel:+8802333310610">+880 2 333310610</a></dd><dd><a class="link" href="tel:+8802333316471">+880 2 333316471</a></dd></div>
      <div><dt>Email</dt><dd><a class="link" href="mailto:info@hmsteel.com.bd">info@hmsteel.com.bd</a></dd></div>
      <div><dt>Mill</dt><dd>Dangarchar, Juldha, Karnaphuli, Chattogram</dd></div>
      <div><dt>Dhaka office</dt><dd>A &amp; A Tower, 3rd floor, 173 Arambagh, Motijheel, Dhaka 1000</dd></div>
      <div><dt>Noakhali office</dt><dd>Jaman Tower, 3rd floor, Miarpool, Chowmohoni, Begumganj, Noakhali 3825</dd></div>
    </dl>
    <p>${out('https://hmsteel.com.bd/contact/', 'Contact page on hmsteel.com.bd')}</p>
  </article>
  <article>
    <h2>Golden Ispat</h2>
    <dl>
      <div><dt>Mill</dt><dd>Kumira, Sitakunda, Chattogram</dd></div>
    </dl>
    <p>${out('https://goldenispat.com/contact/', 'Contact page on goldenispat.com')}</p>
  </article>
  <article>
    <h2>Mostafa-Hakim Group</h2>
    <dl>
      <div><dt>Property projects</dt><dd>Alhaj Mostafa-Hakim Housing &amp; Real Estate</dd></div>
    </dl>
    <p>${out('https://mostafahakim.com/contact-us/', 'Contact page on mostafahakim.com')}</p>
  </article>
</section>
<div class="wide">${plate('mill-aerial', 'The H.M. Steel mill from the air, a long blue hall among fields and trees', { sizes: '100vw' })}</div>
<section class="band wrap links-band">
  <h2>Facebook and YouTube</h2>
  <ul class="link-list">
    <li>${out('https://www.facebook.com/hmsteelbangladesh', 'H.M. Steel on Facebook')}</li>
    <li>${out('https://www.facebook.com/goldenispatlimited', 'Golden Ispat on Facebook')}</li>
    <li>${out('https://www.youtube.com/@goldenispatlimited', 'Golden Ispat on YouTube')}</li>
    <li>${out('https://www.facebook.com/pages/Alhaj-Mostafa-Hakim-Housing-Real-Estate-Ltd/679856478750202', 'Mostafa-Hakim Housing on Facebook')}</li>
  </ul>
</section>`,
});
