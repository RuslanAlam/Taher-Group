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

/**
 * The five tabs at the bottom of the screen, the same on a phone and on a laptop. A tab opens a
 * panel with the parts of its section. The same list feeds the menu and the foot of each page.
 *
 * parts   name, path, a short line, and a picture from images.json (menu: false keeps a part out of the menu)
 * sites   websites of companies, shown with their logos
 */
export const tabs = [
  {
    path: 'story/',
    label: 'Story',
    title: 'Our story',
    parts: [
      { name: 'History since 1960', path: 'story/#history', text: 'From a construction firm to ships and steel', photo: 'yard-front' },
      { name: 'Vision and purpose', path: 'story/#purpose', text: 'What our companies work for', photo: 'mill-hall' },
      { name: 'Chairman and directors', path: 'story/#leadership', text: 'The family members who lead the companies', photo: 'chairman' },
      { name: 'Boards by company', path: 'story/#boards', text: 'Who sits on which board', photo: 'managing-director' },
      { name: 'News', path: 'news/', text: 'Press reports, documents and films', photo: 'iso-award', menu: false },
    ],
  },
  {
    path: 'industries/',
    label: 'Industries',
    title: 'Industries',
    parts: [
      { name: 'From our ship to our skyline', path: '#chain', text: 'Watch how our companies work together', photo: 'chain-truck', menu: false, lead: true },
      { name: 'Ship recycling', path: 'industries/ship-recycling/', text: 'Taher & Company, H.M. Shipping Lines, H.M. Ship Breaking', photo: 'cut-atban' },
      { name: 'Gas and logistics', path: 'industries/gas-logistics/', text: 'Golden Oxygen, H.M. Oxygen, DAB', photo: 'cut-truck' },
      { name: 'Steel', path: 'industries/steel/', text: 'H.M. Steel, Golden Ispat, Golden Iron Works', photo: 'cut-golden-ispat' },
      { name: 'Construction materials', path: 'industries/construction-materials/', text: 'Mostafa-Hakim Cement, Golden Bricks', photo: 'cut-cement-bricks' },
      { name: 'Real estate', path: 'industries/mostafa-hakim-housing/', text: 'Mostafa-Hakim Housing', photo: 'cut-home' },
      { name: 'Textiles and jute', path: 'industries/#textiles-jute', text: 'Eagle Star Textile, Mutual Jute Spinners', photo: 'yarn' },
      { name: 'All companies', path: 'industries/#find', text: 'Find a company by its name', photo: 'mill-aerial' },
    ],
  },
  {
    path: 'products/',
    label: 'Products',
    title: 'Products',
    parts: [
      { name: 'Reinforcing bar', path: 'products/#bar', text: 'Eleven sizes, 8 to 32 millimetres', photo: 'golden-ispat-bars' },
      { name: 'Billets and other steel', path: 'products/#steel', text: 'From H.M. Steel and Golden Ispat', photo: 'billets' },
      { name: 'Cement and bricks', path: 'products/#cement-bricks', text: 'Taj Mahal cement, three-hole bricks', photo: 'cut-cement-bricks' },
      { name: 'Oxygen', path: 'products/#oxygen', text: 'For hospitals, industry and cutting metal', photo: 'view-cylinders' },
      { name: 'More products', path: 'products/#more', text: 'Gas, yarn, jute and others', photo: 'yarn' },
    ],
  },
  {
    path: 'community/',
    label: 'Community',
    title: 'Community',
    parts: [
      { name: 'Mostafa Hakim Degree College', path: 'community/#college', text: 'Our college in North Kattali', photo: 'college' },
      { name: 'Areas of work', path: 'community/#areas', text: 'Education, health, relief and more', photo: 'foundation-meeting' },
      { name: 'In times of need', path: 'community/#relief', text: 'Oxygen, food and help after floods', photo: 'foundation-ramadan' },
      { name: 'Institutions and projects', path: 'community/institutions/', text: 'Find a school, hospital or mosque', photo: 'college' },
      { name: 'Sustainability', path: 'sustainability/', text: 'Our authorised yards and recycled steel', photo: 'yard-drill', menu: false },
    ],
  },
  {
    path: 'contact/',
    label: 'Contact',
    title: 'Contact',
    parts: [
      { name: 'Address and telephone', path: 'contact/', text: '218 D.T. Road, Dewanhat, Chattogram', photo: 'mill-aerial', menu: false },
    ],
    sites: true,
  },
];

/** Every page and its parts: the menu, and the foot of each page. */
const section = ({ path, title, parts }) => ({
  path,
  label: title,
  parts: parts.filter((p) => p.menu !== false).map((p) => [p.name, p.path]),
});
const [story, industries, products, community, contact] = tabs.map(section);
export const menu = [
  { path: '', label: 'Home' },
  story,
  industries,
  products,
  community,
  { path: 'sustainability/', label: 'Sustainability' },
  { path: 'news/', label: 'News' },
  contact,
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
    text: 'The second group of our family: its companies, property projects and social work.',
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
