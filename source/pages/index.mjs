import { businesses } from './businesses.mjs';
import { companyPage } from './company.mjs';
import { contact } from './contact.mjs';
import { home } from './home.mjs';
import { impact, institutionsPage } from './impact.mjs';
import { leadership } from './leadership.mjs';
import { legacy } from './legacy.mjs';
import { newsPage } from './news.mjs';
import { sustainability } from './sustainability.mjs';
import { profiles } from '../content/profiles.mjs';

/** Every page: its folder, and the function that writes it. */
export const pages = new Map([
  ['', home],
  ['legacy/', legacy],
  ['businesses/', businesses],
  ...Object.keys(profiles).map((id) => [`businesses/${id}/`, companyPage(id)]),
  ['leadership/', leadership],
  ['social-impact/', impact],
  ['social-impact/institutions/', institutionsPage],
  ['sustainability/', sustainability],
  ['news/', newsPage],
  ['contact/', contact],
]);
