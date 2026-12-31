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
 * Each industry has a photo of its own, and "makes" says in a few words what it makes.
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
        place: null,
        site: null,
        listed: concerns,
        page: false,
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
    id: 'ship-recycling',
    photo: ['yard-drill', 'Workers in orange suits train with a fire hose at one of the family’s ship recycling yards'],
    name: 'Ship recycling',
    text: 'Steel from ships at the end of their working lives. The family has done this work since 1984.',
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
        photo: ['yard-court', 'The paved court and the office building of a ship recycling yard, with safety markings on the ground'],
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
        text: 'Ship recycling.',
        place: null,
        site: null,
        listed: hmSister,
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
    id: 'gases-energy',
    photo: ['model-cutting', 'Drawing of a ship’s hull being cut into sections, the edges glowing'],
    name: 'Industrial gases and energy',
    text: 'Oxygen for hospitals and industry, and liquefied petroleum gas.',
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
    id: 'real-estate',
    photo: ['model-skyline', 'Drawing of a city with towers, brick houses and a bridge'],
    name: 'Real estate',
    text: 'Apartment buildings and building plots in Chattogram.',
    companies: [
      {
        id: 'mostafa-hakim-housing',
        name: 'Alhaj Mostafa-Hakim Housing & Real Estate Limited',
        also: ['Alhaj Mostafa Hakim Housing & Real Estate Ltd.', 'Mostafa-Hakim Housing'],
        text: 'Apartments and land projects in Chattogram. A member of the Real Estate & Housing Association of Bangladesh.',
        place: 'Chattogram',
        site: { url: 'https://mostafahakim.com/', label: 'mostafahakim.com' },
        listed: null,
        page: true,
        photo: ['model-skyline', 'Drawing of a city with towers, brick houses and a bridge'],
      },
    ],
  },
  {
    id: 'textiles-jute',
    photo: ['yarn', 'Three cones of white yarn', true],
    name: 'Textiles and jute',
    text: 'Yarn, polyester and towels, and spun jute.',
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
        photo: ['yarn', 'Three cones of white yarn', true],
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
];

export const companies = sectors.flatMap((sector) =>
  sector.companies.map((company) => ({ ...company, sector })),
);
export const company = (id) => {
  const found = companies.find((c) => c.id === id);
  if (!found) throw new Error(`No company "${id}"`);
  return found;
};
