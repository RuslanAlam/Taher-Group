/** Settings and links used on every page. */
export const site = {
  name: 'Taher Group',
  description:
    'Taher Group is a family enterprise from Chattogram, Bangladesh, with roots in 1960: ship recycling, logistics, steel, cement and bricks, real estate, industrial gases, textiles and jute, fisheries and agro.',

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
 * path    the page of the section; the story stands on the front page itself
 * open    what stands beside the title in the panel, if it is not "Open the page"
 * all     how the menu on a phone names the page of the whole section
 * parts   name, path, a short line, and a picture from images.json (menu: false keeps a part out of the menu)
 * also    pages outside its folder that belong to the tab
 * sites   websites of companies, shown with their logos
 */
export const tabs = [
  {
    path: '#story',
    label: 'Story',
    title: 'Our story',
    open: 'On the front page',
    all: 'Our story since 1960',
    also: ['leadership/'],
    parts: [
      { name: 'Our story since 1960', path: '#story', text: 'From a construction firm to ships and steel', photo: 'ispat-gate', menu: false },
      { name: 'Mission, purpose, vision', path: '#purpose', text: 'What our companies work for', photo: 'mill-hall' },
      { name: 'Chairman and directors', path: 'leadership/', text: 'Who leads our companies, and what they say', photo: 'chairman' },
      { name: 'Boards by company', path: 'leadership/#boards', text: 'Who sits on which board', photo: 'managing-director' },
    ],
  },
  {
    path: 'industries/',
    label: 'Industries',
    title: 'Industries',
    all: 'All industries',
    parts: [
      { name: 'From our ship to our skyline', path: '#chain', text: 'Watch the film: how our companies work together', photo: 'chain-truck', menu: false, lead: true },
      { name: 'Ship recycling', path: 'industries/ship-recycling/', text: 'Recycled projects, the process and our yards', photo: 'cut-atban' },
      { name: 'Logistics and distribution', path: 'industries/logistics/', text: 'DAB, more than 200 trucks', photo: 'cut-truck' },
      { name: 'Steel', path: 'industries/steel/', text: 'H.M. Steel, Golden Ispat, Golden Iron Works', photo: 'cut-golden-ispat' },
      { name: 'Construction materials', path: 'industries/construction-materials/', text: 'Mostafa-Hakim Cement, Golden Bricks', photo: 'cut-cement-bricks' },
      { name: 'Real estate', path: 'industries/real-estate/', text: 'Our buildings, by Mostafa-Hakim Housing', photo: 'cut-home' },
      { name: 'Industrial gases', path: 'industries/industrial-gases/', text: 'Oxygen and the DAB filling station', photo: 'dab-station' },
      { name: 'Textiles and jute', path: 'industries/textiles-jute/', text: 'Eagle Star Textile, Mutual Jute Spinners', photo: 'yarn' },
      { name: 'Fisheries and agro', path: 'industries/#fisheries-agro', text: 'Three fishing trawlers, and our own cattle', photo: 'trawler' },
      { name: 'All companies', path: 'industries/#find', text: 'Find a company by its name', photo: 'mill-aerial' },
    ],
  },
  {
    path: 'products/',
    label: 'Products',
    title: 'Products',
    all: 'All products',
    parts: [
      { name: 'Reinforcing bar', path: 'products/#bar', text: 'Eleven sizes, 8 to 32 millimetres', photo: 'golden-ispat-bars' },
      { name: 'Billets and other steel', path: 'products/#steel', text: 'From H.M. Steel and Golden Ispat', photo: 'billets' },
      { name: 'Cement and bricks', path: 'products/#cement-bricks', text: 'Taj Mahal cement, three-hole bricks', photo: 'cut-cement-bricks' },
      { name: 'Industrial gases', path: 'products/#industrial-gases', text: 'Oxygen and the gas filling station', photo: 'view-cylinders' },
      { name: 'More products', path: 'products/#more', text: 'Yarn, polyester, towels and jute', photo: 'yarn' },
      { name: 'Real estate', path: 'products/#real-estate', text: 'The buildings of Mostafa-Hakim Housing', photo: 'mostafa-hakim-valley' },
    ],
  },
  {
    path: 'community/',
    label: 'Community',
    title: 'Community',
    all: 'Our philanthropic initiatives',
    also: ['sustainability/'],
    parts: [
      { name: 'The foundation and the trust', path: 'community/#foundation', text: 'Established in 1977', photo: 'foundation-meeting' },
      { name: 'Areas of work', path: 'community/#areas', text: 'Education, healthcare, relief and more', photo: 'college' },
      { name: 'In times of need', path: 'community/#relief', text: 'Oxygen, food and help after floods', photo: 'foundation-ramadan' },
      { name: 'Sustainability', path: 'sustainability/', text: 'Our authorised yards and recycled steel', photo: 'yard-drill', menu: false },
    ],
  },
  {
    path: 'contact/',
    label: 'Contact',
    title: 'Contact',
    also: ['news/'],
    parts: [
      { name: 'Address and telephone', path: 'contact/', text: '218 D.T. Road, Dewanhat, Chattogram', photo: 'mill-aerial', menu: false },
      { name: 'News', path: 'news/', text: 'Press reports, documents and films', photo: 'iso-award', menu: false },
    ],
    sites: true,
  },
];

/** Every page and its parts: the menu, and the foot of each page. */
const section = ({ path, title, all, also, parts }) => ({
  path,
  label: title,
  all,
  also: path.startsWith('#') ? also : [], // a section on the front page is marked on its other pages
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

/** The office in Google Maps. */
export const mapLink = 'https://www.google.com/maps/search/?api=1&query=218+D.T.+Road%2C+Dewanhat%2C+Chattogram%2C+Bangladesh';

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

/**
 * Old addresses of the site, and where they lead now. Where the parts of an old page went to
 * different pages, `page` is the new page and the names of the parts stand below it.
 */
export const moved = {
  'industries/fisheries-agro/': 'industries/#fisheries-agro',
  'industries/gas-logistics/': { page: 'industries/industrial-gases/', '#logistics': 'industries/logistics/' },
  'legacy/': '#story',
  'story/': { page: '#story', '#leadership': 'leadership/', '#directors': 'leadership/#directors', '#boards': 'leadership/#boards', '#purpose': '#purpose' },
  'businesses/': 'industries/',
  'businesses/hm-steel/': 'industries/hm-steel/',
  'businesses/golden-ispat/': 'industries/golden-ispat/',
  'businesses/taher-and-company/': 'industries/taher-and-company/',
  'businesses/mostafa-hakim-housing/': 'industries/mostafa-hakim-housing/',
  'social-impact/': 'community/',
  'social-impact/institutions/': 'community/institutions/',
};
