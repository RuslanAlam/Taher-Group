/**
 * The company directory.
 *
 * name    the company's full name
 * also    other spellings; the search finds these too
 * text    one or two sentences
 * place   where it works, or null
 * site    its own website, or null
 * listed  the official page that names it, for companies without a website
 * page    true if the company has its own page (its text is in profiles.mjs)
 * photo   a picture from images.json: name, description, and true for a cut-out
 *
 * short   (industries) a shorter name for its button
 * was     (industries) the names its section had in earlier links, so that they still work
 * fields  (industries) parts of an industry that are not companies; they are listed like companies
 *         and lead to the part of the same id on the industry's page
 *
 * Each industry has a picture of its own. Pictures whose name begins with "cut-" are cut out
 * of a photograph, those with "view-" are 3D views: both have no background. Every industry has
 * a page in industries.mjs. The first five form the chain from the ship to the home.
 */
const concerns = { url: 'https://mostafahakim.com/concern/', label: 'Listing on mostafahakim.com' };
const hmSister = { url: 'https://hmsteel.com.bd/sister-concern/', label: 'Listing on hmsteel.com.bd' };
const hmProfile = { url: 'https://hmsteel.com.bd/company-profile/', label: 'History on hmsteel.com.bd' };
const hmGroup = { url: 'https://hmsteel.com.bd/group-profile/', label: 'Listing on hmsteel.com.bd' };
const goldenSister = {
  url: 'https://goldenispat.com/about-us/sister-concern/',
  label: 'Listing on goldenispat.com',
};
export const imoList =
  'https://wwwcdn.imo.org/localresources/en/OurWork/Environment/Documents/Ship%20Recycling/1%20-%20LIST%20OF%20SRFs%20as%20of%2017%20November%202026.pdf';

export const sectors = [
  {
    id: 'ship-recycling',
    photo: ['atban', 'The bow of the tanker Atban on the beach at Chattogram'],
    name: 'Ship recycling',
    text: 'Steel from ships at the end of their working lives. Since 1984 the family has recycled more than 900 ships. It has around 11 yards, the most in Bangladesh.',
    companies: [
      {
        id: 'taher-and-company',
        name: 'Taher & Company Limited',
        also: ['Taher & Co. Ltd.', 'Taher and Company Limited', 'Taher & Co'],
        text: 'A ship recycling yard authorised under the Hong Kong Convention.',
        place: 'Sitalpur, Sitakunda',
        site: null,
        listed: { url: imoList, label: 'International Maritime Organization list (PDF)' },
        page: true,
        photo: ['yard-court', 'The paved court and the light blue building of Taher & Company’s yard, with safety markings on the ground'],
      },
      {
        id: 'hm-shipping-lines',
        name: 'H.M. Shipping Lines Limited',
        also: ['H.M Shipping Lines Ltd.', 'HM Shipping Lines', 'Shitalpur'],
        text: 'A ship recycling yard authorised under the Hong Kong Convention.',
        place: 'Sitalpur, Sitakunda',
        site: null,
        listed: { url: imoList, label: 'International Maritime Organization list (PDF)' },
        page: false,
      },
      {
        id: 'hm-ship-breaking',
        name: 'H.M. Ship Breaking Industry Limited',
        also: ['H. M Ship Breaking Industries Ltd.', 'HM Ship Breaking'],
        text: 'Ship recycling. Two tankers of 340 metres, the Atban and the EM Vitality, were taken apart here.',
        place: null,
        site: null,
        listed: hmSister,
        page: false,
      },
    ],
  },
  {
    id: 'logistics',
    photo: ['dab-trucks', 'A row of yellow DAB trucks under the roof of the filling station, below a blue sky with white clouds'],
    name: 'Logistics and distribution',
    short: 'Logistics',
    text: 'DAB is our own carrier. Its fleet of more than 200 trucks brings our steel and our materials where they are needed.',
    companies: [
      {
        id: 'dab-logistics',
        name: 'DAB Logistics and Distribution',
        also: ['DAB', 'DAB Distribution and Logistics', 'trucks', 'lorries', 'transport'],
        text: 'Our logistics and distribution company, with more than 200 trucks.',
        place: null,
        site: null,
        listed: null,
        page: false,
        photo: ['cut-truck', 'A yellow tipper truck with the name DAB on its front and door', true],
      },
    ],
  },
  {
    id: 'steel',
    photo: ['rolling-line', 'Glowing steel runs through the blue rolling stands at H.M. Steel'],
    name: 'Steel',
    text: 'Reinforcing bar, billets, angles and channels. The family opened its first mill in 1984 and its newest in 2021.',
    companies: [
      {
        id: 'hm-steel',
        name: 'H.M. Steel & Industry Limited',
        also: ['H M Steel & Industry Limited', 'H.M Steel & Industries Ltd.', 'HM Steel'],
        text: 'Billets and reinforcing bar, made in an integrated mill that began production in March 2021.',
        place: 'Juldha, Karnaphuli',
        site: { url: 'https://hmsteel.com.bd/', label: 'hmsteel.com.bd' },
        listed: null,
        page: true,
        photo: ['mill-aerial', 'The H.M. Steel mill from the air'],
      },
      {
        id: 'golden-ispat',
        name: 'Golden Ispat Limited',
        also: ['Golden Ispat Ltd.'],
        text: 'Billets and reinforcing bar. Founded in 2017.',
        place: 'Kumira, Sitakunda',
        site: { url: 'https://goldenispat.com/', label: 'goldenispat.com' },
        listed: null,
        page: true,
        photo: ['golden-ispat-bars', 'Steel bars with the name Golden Ispat rolled into them'],
      },
      {
        id: 'golden-iron-works',
        name: 'Golden Iron Works Limited',
        also: ['Golden Ironworks Limited'],
        text: 'Mild steel bar. This was the family’s first steel mill, set up in 1984.',
        place: 'Sitakunda',
        site: null,
        listed: concerns,
        page: false,
        photo: ['golden-iron-works', 'Golden Iron Works, edited view: the grey gate with the name in blue letters, and a brick works of two floors behind a long wall'],
      },
      {
        id: 'golden-steel-alloy-works',
        name: 'Golden Steel Alloy Works Limited',
        also: ['Golden Steel Alloy Works Ltd.'],
        text: 'Mild steel bar. The second mill, set up in 1987.',
        place: null,
        site: null,
        listed: hmProfile,
        page: false,
      },
    ],
  },
  {
    id: 'construction-materials',
    photo: ['golden-bricks', 'Stacks of red bricks inside the Golden Bricks factory'],
    name: 'Construction materials',
    text: 'Cement in bags and machine-made bricks.',
    companies: [
      {
        id: 'mostafa-hakim-cement',
        name: 'Alhaj Mostafa-Hakim Cement Industries Limited',
        also: ['Mostafa-Hakim Cement', 'Al-Haj Mostafa Hakim Cement', 'Taj Mahal'],
        text: 'Cement in 50 kg bags, sold under the Taj Mahal brand.',
        place: 'Chhoto Kumira, Sitakunda',
        site: null,
        listed: concerns,
        page: false,
        photo: ['cement-bag', 'A green, red and white bag of Mostafa-Hakim cement, Taj Mahal brand', true],
      },
      {
        id: 'mostafa-hakim-bricks',
        name: 'Alhaj Mostafa-Hakim Bricks Limited',
        also: ['Mostafa-Hakim Bricks (Unit 01 and 02)'],
        text: 'Machine-made three-hole bricks, from two units.',
        place: null,
        site: null,
        listed: concerns,
        page: false,
        photo: ['bricks', 'Red bricks with three holes', true],
      },
      {
        id: 'golden-bricks-works',
        name: 'Golden Bricks Works Limited',
        also: ['Golden Brick Works'],
        text: 'Machine-made three-hole bricks.',
        place: 'Kumira, Sitakunda',
        site: null,
        listed: concerns,
        page: false,
        photo: ['golden-bricks', 'Stacks of red bricks inside the Golden Bricks factory'],
      },
    ],
  },
  {
    id: 'real-estate',
    photo: ['bagan-bari', 'A long apartment building in blue-grey with yellow stair towers, beside a railway line'],
    name: 'Real estate',
    text: 'Apartment buildings and residential areas in Chattogram.',
    companies: [
      {
        id: 'mostafa-hakim-housing',
        name: 'Alhaj Mostafa-Hakim Housing & Real Estate Limited',
        also: ['Alhaj Mostafa Hakim Housing & Real Estate Ltd.', 'Mostafa-Hakim Housing'],
        text: 'Apartments and residential areas in Chattogram. A member of the Real Estate & Housing Association of Bangladesh.',
        place: 'Chattogram',
        site: { url: 'https://mostafahakim.com/', label: 'mostafahakim.com' },
        listed: null,
        page: true,
        photo: ['bagan-bari', 'A long apartment building in blue-grey with yellow stair towers, beside a railway line'],
      },
    ],
  },
  {
    id: 'industrial-gases',
    was: ['gas-logistics', 'gases-energy'],
    photo: ['golden-oxygen', 'Golden Oxygen: a long yellow hall with its name on a white board, a blue truck of H.M. Steel in front and the name once more on a bridge over the drive'],
    name: 'Industrial gases',
    text: 'Oxygen for hospitals and for industry, and a gas filling station at Kumira.',
    companies: [
      {
        id: 'golden-oxygen',
        name: 'Golden Oxygen Limited',
        also: ['Golden Oxygen Ltd.', 'Golden Oxyzen'],
        text: 'Oxygen for hospitals and for cutting metal.',
        place: 'Sitakunda',
        site: null,
        listed: concerns,
        page: false,
        photo: ['golden-oxygen', 'Golden Oxygen: a long yellow hall with its name on a white board, a blue truck of H.M. Steel in front and the name once more on a bridge over the drive'],
      },
      {
        id: 'hm-oxygen',
        name: 'H.M. Oxygen Limited',
        also: ['HM Oxygen Limited'],
        text: 'An oxygen plant that opened in May 2022 to supply hospitals and the group’s own factories.',
        place: 'Juldha, Karnaphuli',
        site: null,
        listed: {
          url: 'https://www.tbsnews.net/economy/industry/mostafa-hakim-group-produce-12000-cubic-metres-oxygen-daily-425550',
          label: 'Opening report, The Business Standard',
        },
        page: false,
      },
      {
        id: 'dab-filling-station',
        name: 'DAB Filling Station',
        also: ['DAB', 'DAB gas filling station', 'petrol pump', 'fuel'],
        text: 'A gas filling station on the highway between Dhaka and Chattogram, and a dealer of Jamuna Oil Company Ltd.',
        place: 'Kumira, Sitakunda',
        site: null,
        listed: null,
        page: false,
        photo: ['dab-station', 'The DAB filling station: a wide white roof on tall columns over rows of fuel pumps'],
      },
      {
        id: 'golden-lpg',
        name: 'Golden LPG Limited',
        also: ['Golden LPG Ltd.'],
        text: 'Liquefied petroleum gas.',
        place: null,
        site: null,
        listed: concerns,
        page: false,
      },
      {
        id: 'golden-petro-chemical',
        name: 'Golden Petro Chemical Limited',
        also: ['Golden Petrochemical Limited'],
        text: null,
        place: null,
        site: null,
        listed: hmGroup,
        page: false,
      },
    ],
  },
  {
    id: 'textiles-jute',
    photo: ['yarn-store', 'Large cones of white yarn, with more of them in the dark behind'],
    name: 'Textiles and jute',
    text: 'Yarn, polyester and towels from Eagle Star Textile Mills, and spun jute from Mutual Jute Spinners.',
    companies: [
      {
        id: 'eagle-star-textile',
        name: 'Eagle Star Textile Mills Limited',
        also: ['Eagle Star Textile Mills Ltd.'],
        text: 'Yarn, polyester and towels. Founded in the early 1970s and part of the group since 2006.',
        place: 'North Kattali, Chattogram',
        site: null,
        listed: concerns,
        page: false,
        photo: null,
      },
      {
        id: 'mutual-jute-spinners',
        name: 'Mutual Jute Spinners Limited',
        also: ['Mutual Jute Spinners Ltd.'],
        text: 'Jute spinning.',
        place: null,
        site: null,
        listed: goldenSister,
        page: false,
      },
    ],
  },
  {
    id: 'fisheries-agro',
    photo: ['trawler', 'A fishing trawler at sea, with a net on each side and gulls behind it'],
    name: 'Fisheries and agro',
    text: 'Fishing at sea with trawlers, and cattle that we keep mainly for our own family.',
    companies: [],
    fields: [
      {
        id: 'fisheries',
        name: 'Fisheries',
        also: ['fish', 'fishing', 'trawler', 'boat', 'sea'],
        text: 'Fishing at sea with trawlers. We sell the catch.',
      },
      {
        id: 'agro',
        name: 'Agro',
        also: ['agriculture', 'cattle', 'cows', 'livestock'],
        text: 'Cattle, kept mainly for our own family.',
        photo: ['cattle', 'Black and white cattle eat from a long trough in an airy shed'],
      },
    ],
  },
];

export const companies = sectors.flatMap((sector) =>
  sector.companies.map((company) => ({ ...company, sector })),
);
export const company = (id) => {
  const found = companies.find((c) => c.id === id);
  if (!found) throw new Error(`No company "${id}"`);
  return found;
};
