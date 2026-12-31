import { community, institutionsPage } from './community.mjs';
import { companyPage } from './company.mjs';
import { contact } from './contact.mjs';
import { home } from './home.mjs';
import { industries } from './industries.mjs';
import { newsPage } from './news.mjs';
import { products } from './products.mjs';
import { story } from './story.mjs';
import { sustainability } from './sustainability.mjs';
import { profiles } from '../content/profiles.mjs';

/** Every page: its folder, and the function that writes it. */
export const pages = new Map([
  ['', home],
  ['story/', story],
  ['industries/', industries],
  ...Object.keys(profiles).map((id) => [`industries/${id}/`, companyPage(id)]),
  ['products/', products],
  ['community/', community],
  ['community/institutions/', institutionsPage],
  ['sustainability/', sustainability],
  ['news/', newsPage],
  ['contact/', contact],
]);
