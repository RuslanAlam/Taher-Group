/**
 * The pages of the industries (industries/<id>/), and the way from the ship to the home
 * that joins them.
 *
 * lead     the sentence beside the title
 * opening  the large picture at the top: a photograph, or a 3D view
 * parts    what follows, from top to bottom:
 *   id, title, text   one or more paragraphs
 *   photo or view     name in images.json, description, and a line below the picture
 *   tone              navy, green or sheet; without it the part stands on off-white
 *   wide              true if the picture takes the whole width
 *   facts             short facts under the text
 *   links             [label, page of this site] or { url, label } for another website
 */
import { imoList } from './companies.mjs';

/** The line under every drawn picture. */
export const drawn = '3D view, drawn for this website.';

const atban = 'The bow of the tanker Atban on the beach, with a deep blue band above a pale grey hull and two anchor chains';
const ispatView = 'The front of Golden Ispat: the white office with its name board, a tall chimney, the blue mill hall and a straight blue gate with the red company sign';
const valleyView = 'Two nine-storey apartment blocks in blue-grey and cream with a red recess down the middle, behind a garden wall';

export const industries = {
  'ship-recycling': {
    title: 'Ship recycling',
    lead: 'Ships at the end of their working lives come ashore at Sitakunda. Our yards take them apart, and the steel goes back to work.',
    description: 'The family’s ship recycling yards at Sitakunda: the Atban, the yard front, fire drill, leadership and official authorisations.',
    opening: { photo: 'atban', alt: atban },
    parts: [
      {
        id: 'atban',
        title: 'Our ship: the Atban',
        text: [
          'She carried crude oil for more than twenty years. In 2019 she came to Chattogram on her last voyage, and H.M. Ship Breaking Industry took her apart.',
          'On our front page you can follow a ship like her, from the beach to the skyline.',
        ],
        facts: [
          ['Built', '1996, Nagasaki, Japan'],
          ['Length', '340 metres'],
          ['Width', '56 metres'],
          ['Recycled by', 'H.M. Ship Breaking Industry'],
        ],
        links: [['From ship to skyline', '#chain']],
      },
      {
        id: 'yard',
        title: 'The front of the yard',
        text: [
          'A wide paved court leads to the beach where the ships lie. Walkways and safety lines are marked on the ground.',
          'Two of our yards at Sitalpur, Taher & Company and H.M. Shipping Lines, are authorised under the Hong Kong Convention, the international treaty on safe ship recycling.',
        ],
        photo: ['yard-front', 'A wide paved court in front of a ship recycling yard, with two ships on the beach behind it', 'The front of one of the family’s yards'],
        second: ['yard-court', 'The paved court and the blue office building of a ship recycling yard, with safety markings on the ground', 'The court and the office'],
        tone: 'sheet',
        links: [['The yards and their authorisations', 'sustainability/'], { url: imoList, label: 'List of authorised yards, International Maritime Organization (PDF)' }],
      },
      {
        id: 'drill',
        title: 'Water drill at the yard',
        text: ['Workers in helmets and orange suits train together with the fire hose. The picture was taken at one of the family’s yards.'],
        photo: ['yard-drill', 'Workers in helmets and orange suits aim a fire hose across a ship recycling yard', null],
        wide: true,
        tone: 'navy',
      },
      {
        id: 'leadership',
        title: 'Leadership at the yards',
        people: [
          {
            name: 'M. A. Taher',
            photo: 'chairman',
            role: 'Chairman, Mostafa-Hakim Group',
            text: 'He was first elected president of the Bangladesh Ship Breakers and Recyclers Association in 2014, and re-elected in 2023.',
          },
          {
            name: 'Mohammad Saiful Alam',
            photo: 'director-saiful-alam',
            role: 'Director, H.M. Steel & Industry and Golden Ispat',
            quote: 'Salvaged iron will go to our HM Steel and Golden Ispat factory for steel making.',
            source: {
              url: 'https://www.tbsnews.net/economy/tk223-crore-supertanker-ends-its-journey-ctg-275437',
              label: 'On the EM Vitality, The Business Standard, 15 July 2021',
            },
          },
        ],
        photo: ['yard-visit', 'Men in helmets, under umbrellas, look out over the beach at a ship recycling yard', 'At one of the family’s yards'],
        links: [['Chairman and directors', 'story/#leadership']],
      },
      {
        id: 'em-vitality',
        title: 'The next giant: EM Vitality',
        text: [
          'In July 2021 H.M. Ship Breaking Industry brought in a second tanker of the same length, 340 metres, built in Japan in 1996. The Business Standard reported that more than 500 people were at work on her.',
        ],
        links: [{ url: 'https://www.tbsnews.net/economy/tk223-crore-supertanker-ends-its-journey-ctg-275437', label: 'Read the report' }],
        tone: 'sheet',
      },
    ],
  },

  steel: {
    title: 'Steel',
    lead: 'Billets and reinforcing bar from our own mills. The family opened its first mill in 1984 and its newest in 2021.',
    description: 'The family’s steel mills in Chattogram: Golden Iron Works, Golden Steel Alloy Works, Golden Ispat and H.M. Steel.',
    opening: { photo: 'rolling-line', alt: 'Glowing steel runs through the blue rolling stands at H.M. Steel' },
    parts: [
      {
        id: 'golden-iron-works',
        title: 'Golden Iron Works, 1984',
        text: ['Our first steel mill stands at Sitakunda and makes mild steel bar.', 'A second mill, Golden Steel Alloy Works, followed in 1987.'],
        view: ['view-iron-works', 'Golden Iron Works: a grey gate with the name in blue Bengali letters, and beside it a two-storey works of red brick with a clean yard in front', `Golden Iron Works, Sitakunda. ${drawn}`],
        links: [{ url: 'https://mostafahakim.com/concern/', label: 'Listing on mostafahakim.com' }],
      },
      {
        id: 'golden-ispat',
        title: 'Golden Ispat, 2017',
        text: ['At Kumira the billets are rolled straight after casting, while they are still hot. They leave the mill as ribbed bar with the name Golden Ispat in the steel.'],
        view: ['view-golden-ispat', ispatView, `Golden Ispat, Kumira. ${drawn}`],
        tone: 'sheet',
        links: [['About Golden Ispat', 'industries/golden-ispat/'], { url: 'https://goldenispat.com/', label: 'goldenispat.com' }],
      },
      {
        id: 'hm-steel',
        title: 'H.M. Steel, 2021',
        text: ['Our newest mill stands on 25 acres at Juldha, Karnaphuli. It melts steel, casts it into billets and rolls them into bar. A laboratory in the mill tests the steel.'],
        photo: ['mill-aerial', 'The H.M. Steel mill from the air: a long blue hall among fields and trees', 'H.M. Steel, Juldha, Karnaphuli'],
        wide: true,
        tone: 'navy',
        links: [['About H.M. Steel', 'industries/hm-steel/'], { url: 'https://hmsteel.com.bd/', label: 'hmsteel.com.bd' }],
      },
    ],
  },

  'gas-logistics': {
    title: 'Gas and logistics',
    lead: 'Oxygen for hospitals, for industry and for cutting steel. A filling station at Kumira, and lorries that carry the loads.',
    description: 'Golden Oxygen and H.M. Oxygen, the DAB filling station at Kumira, and DAB distribution and logistics.',
    opening: {
      view: 'view-golden-oxygen',
      alt: 'Golden Oxygen: a long yellow hall with its name on a white board, cylinders in rows at the loading dock and a lorry full of cylinders',
      caption: `Golden Oxygen, Unit 2, Sitakunda. ${drawn}`,
    },
    parts: [
      {
        id: 'oxygen',
        title: 'Oxygen',
        text: [
          'Golden Oxygen and H.M. Oxygen make oxygen for hospitals and for industry. The same gas feeds the torches that cut ships and steel.',
          'H.M. Oxygen opened at Juldha in May 2022.',
        ],
        view: ['view-cylinders', 'Seven oxygen cylinders from small to large, bright metal with green shoulders', `Oxygen cylinders. ${drawn}`],
        tall: true,
        tone: 'navy',
        links: [{ url: 'https://www.tbsnews.net/economy/industry/mostafa-hakim-group-produce-12000-cubic-metres-oxygen-daily-425550', label: 'Opening of H.M. Oxygen, The Business Standard' }],
      },
      {
        id: 'filling-station',
        title: 'DAB Filling Station',
        text: ['Our gas filling station stands at Kumira, on the highway between Dhaka and Chattogram.'],
        view: ['view-filling-station', 'A filling station with a yellow and blue canopy marked DAB, pumps, a tipper and a long trailer', `DAB Filling Station. ${drawn}`],
      },
      {
        id: 'logistics',
        title: 'Distribution and logistics',
        text: ['DAB lorries carry loads by road. The fleet has tippers and long trailers.'],
        view: ['view-lorries', 'Two yellow DAB lorries on the road: a long trailer with a blue cover, and a tipper', `DAB lorries. ${drawn}`],
        tone: 'sheet',
      },
    ],
  },

  'construction-materials': {
    title: 'Construction materials',
    lead: 'Cement in 50 kg bags and three-hole bricks, made by machine.',
    description: 'Mostafa-Hakim cement, sold as the Taj Mahal brand, and machine-made bricks from Golden Bricks Works and Mostafa-Hakim Bricks.',
    opening: { photo: 'golden-bricks', alt: 'Stacks of red bricks on their cars inside the Golden Bricks factory' },
    parts: [
      {
        id: 'cement',
        title: 'Cement',
        text: ['Mostafa-Hakim cement comes in 50 kg bags under the Taj Mahal brand. It is made at Chhoto Kumira, Sitakunda.'],
        cutout: ['cement-bag', 'A green, red and white bag of Mostafa-Hakim cement, Taj Mahal brand'],
        tone: 'green',
        links: [['Cement and bricks among our products', 'products/#cement-bricks']],
      },
      {
        id: 'bricks',
        title: 'Bricks',
        text: ['Golden Bricks Works at Kumira and the two units of Mostafa-Hakim Bricks make three-hole bricks by machine.'],
        cutout: ['bricks', 'Red bricks with three holes'],
      },
    ],
  },
};

/** From the ship to the home: how the companies work together. */
export const way = [
  {
    id: 'ship-recycling',
    title: 'Our ship',
    text: 'The Atban comes ashore at Sitakunda. Our yard takes her apart.',
    photo: ['atban', atban],
  },
  {
    id: 'gas-logistics',
    title: 'Our gas and lorries',
    text: 'Oxygen cuts the hull into plates. Lorries take the loads on.',
    view: ['view-lorries', 'Two yellow DAB lorries on the road'],
  },
  {
    id: 'steel',
    title: 'Our steel mills',
    text: 'Golden Ispat and H.M. Steel make steel and roll it into bar.',
    view: ['view-golden-ispat', ispatView],
  },
  {
    id: 'construction-materials',
    title: 'Our cement and bricks',
    text: 'Cement and bricks close around the steel and become walls.',
    photo: ['golden-bricks', 'Stacks of red bricks on their cars inside the Golden Bricks factory'],
  },
  {
    id: 'real-estate',
    title: 'Our buildings',
    text: 'Mostafa-Hakim Housing builds homes in Chattogram.',
    view: ['view-valley', valleyView],
  },
];
