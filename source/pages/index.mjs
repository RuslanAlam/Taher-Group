import { community, institutionsPage } from './community.mjs';
import { companyPage } from './company.mjs';
import { contact } from './contact.mjs';
import { home } from './home.mjs';
import { industries } from './industries.mjs';
import { industryPage } from './industry.mjs';
import { leadership } from './leadership.mjs';
import { newsPage } from './news.mjs';
import { products } from './products.mjs';
import { sustainability } from './sustainability.mjs';
import { industries as fields } from '../content/industries.mjs';
import { profiles } from '../content/profiles.mjs';

/** Every page: its folder, and the function that writes it. */
export const pages = new Map([
  ['', home],
  ['leadership/', leadership],
  ['industries/', industries],
  ...Object.keys(fields).map((id) => [`industries/${id}/`, industryPage(id)]),
  ...Object.keys(profiles).map((id) => [`industries/${id}/`, companyPage(id)]),
  ['products/', products],
  ['community/', community],
  ['community/institutions/', institutionsPage],
  ['sustainability/', sustainability],
  ['news/', newsPage],
  ['contact/', contact],
]);
