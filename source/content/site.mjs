/** Settings and links used on every page. */
export const site = {
  name: 'Taher Group',
  description:
    'Taher Group is a family enterprise from Chattogram, Bangladesh, with roots in 1960: steel, ship recycling, cement and bricks, industrial gas and logistics, real estate, textiles and jute.',

  /**
   * Set this to true once the family has approved the site. Until then every
   * page asks search engines not to list it.
   */
  searchEngines: false,

  /**
   * The full public address. The picture and text that appear when somebody
   * shares a link need it, and so does the sitemap. Change it here when the
   * site moves to a domain of its own.
   */
  address: 'https://ruslanalam.github.io/Taher-Group/',

  year: 2027,
};

/** The five tabs at the bottom of the screen, the same on a phone and on a laptop. */
export const tabs = [
  { path: 'story/', label: 'Story' },
  { path: 'industries/', label: 'Industries' },
  { path: 'products/', label: 'Products' },
  { path: 'community/', label: 'Community' },
  { path: 'contact/', label: 'Contact' },
];

/** Every page and its parts: the menu, and the foot of each page. */
export const menu = [
  { path: '', label: 'Home' },
  {
    path: 'story/',
    label: 'Our story',
    parts: [
      ['History since 1960', 'story/#history'],
      ['Vision and purpose', 'story/#purpose'],
      ['Chairman and directors', 'story/#leadership'],
      ['Boards by company', 'story/#boards'],
    ],
  },
  {
    path: 'industries/',
    label: 'Industries',
    parts: [
      ['Ship recycling', 'industries/ship-recycling/'],
      ['Gas and logistics', 'industries/gas-logistics/'],
      ['Steel', 'industries/steel/'],
      ['Construction materials', 'industries/construction-materials/'],
      ['Real estate', 'industries/mostafa-hakim-housing/'],
      ['Textiles and jute', 'industries/#textiles-jute'],
    ],
  },
  {
    path: 'products/',
    label: 'Products',
    parts: [
      ['Reinforcing bar', 'products/#bar'],
      ['Cement and bricks', 'products/#cement-bricks'],
      ['Oxygen', 'products/#oxygen'],
      ['More products', 'products/#more'],
    ],
  },
  {
    path: 'community/',
    label: 'Community',
    parts: [
      ['Mostafa Hakim Degree College', 'community/#college'],
      ['Areas of work', 'community/#areas'],
      ['Institutions and projects', 'community/institutions/'],
    ],
  },
  { path: 'sustainability/', label: 'Sustainability' },
  { path: 'news/', label: 'News' },
  { path: 'contact/', label: 'Contact' },
];

/** The official websites of the family's companies. */
export const officialSites = [
  {
    name: 'H.M. Steel & Industry',
    url: 'https://hmsteel.com.bd/',
    domain: 'hmsteel.com.bd',
    logo: 'logo-hm-steel',
    text: 'Products, test reports, dealers and the company brochure.',
    page: 'industries/hm-steel/',
  },
  {
    name: 'Golden Ispat',
    url: 'https://goldenispat.com/',
    domain: 'goldenispat.com',
    logo: 'logo-golden-ispat',
    text: 'Reinforcing bar, billets, prices and company history.',
    page: 'industries/golden-ispat/',
  },
  {
    name: 'Mostafa-Hakim Group',
    url: 'https://mostafahakim.com/',
    domain: 'mostafahakim.com',
    logo: 'logo-mostafa-hakim',
    text: 'Our related family enterprise: its concerns, property projects and social work.',
    page: null,
  },
];

/** Old addresses of the site, and where they lead now. */
export const moved = {
  'legacy/': 'story/',
  'leadership/': 'story/#leadership',
  'businesses/': 'industries/',
  'businesses/hm-steel/': 'industries/hm-steel/',
  'businesses/golden-ispat/': 'industries/golden-ispat/',
  'businesses/taher-and-company/': 'industries/taher-and-company/',
  'businesses/mostafa-hakim-housing/': 'industries/mostafa-hakim-housing/',
  'social-impact/': 'community/',
  'social-impact/institutions/': 'community/institutions/',
};
