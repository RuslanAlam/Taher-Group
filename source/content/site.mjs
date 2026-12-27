/** Settings and links used on every page. */
export const site = {
  name: 'Taher Group',
  description:
    'Taher Group is a family enterprise from Chattogram, Bangladesh, with roots in 1960: steel, ship recycling, construction materials, industrial gases, real estate, textiles and jute.',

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

  year: 2026,
};

export const nav = [
  { path: '', label: 'Home' },
  { path: 'legacy/', label: 'Our Legacy' },
  { path: 'businesses/', label: 'Our Businesses' },
  { path: 'leadership/', label: 'Leadership' },
  { path: 'social-impact/', label: 'Social Impact' },
  { path: 'sustainability/', label: 'Sustainability' },
  { path: 'news/', label: 'News & Resources' },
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
    page: 'businesses/hm-steel/',
  },
  {
    name: 'Golden Ispat',
    url: 'https://goldenispat.com/',
    domain: 'goldenispat.com',
    logo: 'logo-golden-ispat',
    text: 'Reinforcing bar, billets, prices and company history.',
    page: 'businesses/golden-ispat/',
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
