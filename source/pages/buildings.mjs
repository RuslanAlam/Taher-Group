import { html, out } from '../layout.mjs';
import { buildings, drawings, projects } from '../content/buildings.mjs';

/** On the real estate page: the finished buildings in one row, the upcoming ones in the next. */
export const buildingRows = ({ row }) => html`
  <div class="part-rows buildings">
    ${buildings.map(({ title, small, pictures }) => html`
    <div${small && html` class="small"`}>
      <h3>${title}</h3>
      ${row(
        pictures.map((b) => [...b.photo, html`<b>${b.name}</b><span>${b.place}</span>${b.text && html`<span>${b.text}</span>`}`]),
        { wide: small ? 52 : 92 },
      )}
    </div>`)}
    <div class="buildings-note">
      <p class="meta">${drawings}</p>
      <p>${out(projects.url, projects.label)}</p>
    </div>
  </div>`;

/** On the page of the products: every building in one row, without the details. */
export const buildingStrip = ({ row }) => html`
  <div class="buildings">
    ${row(
      buildings.flatMap(({ title, pictures }) => pictures.map((b) => [...b.photo, html`<b>${b.name}</b><span>${title}</span>`])),
      { pairs: true },
    )}
    <p class="meta">${drawings}</p>
  </div>`;
