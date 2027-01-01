/**
 * The pages of the industries (industries/<id>/), and the way from the ship to the home
 * that joins them.
 *
 * lead     the sentence beside the title
 * opening  the large picture at the top: a photograph, or a 3D view
 * numbers  large figures under the opening, and the line that says whose figures they are
 * parts    what follows, from top to bottom:
 *   id, title, text   one or more paragraphs
 *   tab               a shorter name for the list of parts at the top
 *   photo or view     name in images.json, description, and a line below the picture
 *   cutouts           pictures cut out of photographs: name and description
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

export const industries = {
  'ship-recycling': {
    title: 'Ship recycling',
    lead: 'Ships at the end of their working lives come ashore at Sitakunda. Our yards take them apart, and the steel goes back to work.',
    description: 'The family’s ship recycling yards at Sitakunda: more than 900 ships recycled, the Atban, Taher & Company’s yard, the water drill and the leadership.',
    opening: { photo: 'atban', alt: atban },
    numbers: {
      list: [
        ['More than 900', 'ships recycled'],
        ['Around 11', 'yards, the most in Bangladesh'],
        ['Since 1984', 'in ship recycling'],
      ],
      note: 'The family’s own figures, January 2027.',
    },
    parts: [
      {
        id: 'atban',
        title: 'Our ship: the Atban',
        tab: 'The Atban',
        text: [
          'She was a VLCC, a very large crude carrier: one of the biggest ships recycled in Bangladesh at that time, and one of the ten largest tankers recycled anywhere in the world that year.',
          'In 2019 Mohammed Shahin Alam, the ship’s agent, sold her for almost 25 million US dollars to Mohammad Manjur Alam. The ship stayed in the family: his H.M. yard took her apart.',
          'On our front page you can watch her become steel, and the steel become homes.',
        ],
        facts: [
          ['Type', 'Very large crude carrier (VLCC)'],
          ['Built', '1996, Nagasaki, Japan'],
          ['Length', '340 metres'],
          ['Width', '56 metres'],
          ['Sold for', 'Almost 25 million US dollars, 2019'],
          ['Recycled by', 'H.M. Ship Breaking Industry'],
        ],
        links: [['From our ship to our skyline', '#chain']],
      },
      {
        id: 'yard',
        title: 'Taher & Company’s yard',
        tab: 'The yard',
        text: [
          'A wide paved court leads to the beach where the ships lie. Walkways and safety lines are marked on the ground.',
          'Two of our yards at Sitalpur, Taher & Company and H.M. Shipping Lines, are authorised under the Hong Kong Convention, the international treaty on safe ship recycling.',
        ],
        photo: ['yard-court', 'The paved court and the light blue building of Taher & Company’s yard, with safety markings on the ground', 'The court and the office of Taher & Company, Sitalpur'],
        second: ['yard-front', 'The wide paved court in front of Taher & Company’s yard, with two ships on the beach behind it', 'The front of the yard, with two ships on the beach'],
        tone: 'sheet',
        links: [['The yards and their authorisations', 'sustainability/#authorised'], ['About Taher & Company', 'industries/taher-and-company/'], { url: imoList, label: 'List of authorised yards, International Maritime Organization (PDF)' }],
      },
      {
        id: 'drill',
        title: 'Water drill at the yard',
        tab: 'Water drill',
        text: ['Workers in helmets and orange suits train together with the fire hose at Taher & Company’s yard.'],
        photo: ['yard-drill', 'Workers in helmets and orange suits aim a fire hose across Taher & Company’s ship recycling yard', null],
        wide: true,
        tone: 'navy',
      },
      {
        id: 'leadership',
        title: 'Leadership at the yards',
        tab: 'Leadership',
        people: [
          {
            name: 'Mohammed Shahin Alam',
            photo: 'director-shahin-alam',
            role: 'Leads the family’s ship recycling; Director, Golden Ispat',
            text: 'He has more than 25 years of experience in the industry. Under his vision, Taher & Company and the family’s H.M. yard at Sitalpur gained their green certification under the Hong Kong Convention (HKC), with the Indian Register of Shipping (IRS).',
          },
          {
            name: 'Mohammad Manjur Alam',
            photo: 'managing-director',
            role: 'Runs the H.M. ship recycling yard; Managing Director, Mostafa-Hakim Group',
            text: 'In 2019 he bought the Atban, and his yard recycled her.',
          },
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
        photo: ['shahin-yard', 'A group in helmets, some of them under blue Golden Ispat umbrellas, talks on the quay in front of a large ship', 'At the yard with Mohammed Shahin Alam'],
        second: ['shahin-office', 'Two men in white shirts hold a black paper bag together in an office with blue walls', 'In the office with Mohammed Shahin Alam'],
        links: [['Chairman and directors', 'story/#leadership']],
      },
      {
        id: 'em-vitality',
        title: 'The next giant: EM Vitality',
        tab: 'EM Vitality',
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
        tab: 'Golden Iron Works',
        text: ['Our first steel mill stands at Sitakunda and makes mild steel bar.', 'A second mill, Golden Steel Alloy Works, followed in 1987.'],
        view: ['view-iron-works', 'Golden Iron Works: a grey gate with the name in blue Bengali letters, and beside it a two-storey works of red brick with a clean yard in front', `Golden Iron Works, Sitakunda. ${drawn}`],
        links: [{ url: 'https://mostafahakim.com/concern/', label: 'Listing on mostafahakim.com' }],
      },
      {
        id: 'golden-ispat',
        title: 'Golden Ispat, 2017',
        tab: 'Golden Ispat',
        text: ['At Kumira the billets are rolled straight after casting, while they are still hot. They leave the mill as ribbed bar with the name Golden Ispat in the steel.'],
        view: ['view-golden-ispat', ispatView, `Golden Ispat, Kumira. ${drawn}`],
        tone: 'sheet',
        links: [['About Golden Ispat', 'industries/golden-ispat/'], { url: 'https://goldenispat.com/', label: 'goldenispat.com' }],
      },
      {
        id: 'hm-steel',
        title: 'H.M. Steel, 2021',
        tab: 'H.M. Steel',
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
    lead: 'Oxygen for hospitals, for industry and for cutting steel. A filling station at Kumira, and more than 200 trucks on the road.',
    description: 'Golden Oxygen and H.M. Oxygen, the DAB filling station at Kumira, and DAB, our logistics and distribution company with more than 200 trucks.',
    opening: {
      view: 'view-golden-oxygen',
      alt: 'Golden Oxygen: a long yellow hall with its name on a white board, cylinders in rows at the loading dock and a truck full of cylinders',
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
        id: 'logistics',
        title: 'DAB, more than 200 trucks',
        tab: 'DAB trucks',
        text: ['DAB is our own logistics and distribution company. Its fleet of more than 200 trucks, tippers and long trailers, carries our steel and our materials by road.'],
        cutouts: [['cut-truck', 'A yellow tipper truck with the name DAB on its front and door'], ['cut-trailer', 'A yellow tractor unit with the name DAB on its front and door, and a long trailer behind it']],
        tone: 'sheet',
      },
      {
        id: 'filling-station',
        title: 'DAB Filling Station',
        tab: 'Filling station',
        text: ['Our gas filling station stands at Kumira, on the highway between Dhaka and Chattogram.'],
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
        cutouts: [['cement-bag', 'A green, red and white bag of Mostafa-Hakim cement, Taj Mahal brand']],
        tone: 'green',
        links: [['Cement and bricks among our products', 'products/#cement-bricks']],
      },
      {
        id: 'bricks',
        title: 'Bricks',
        text: ['Golden Bricks Works at Kumira and the two units of Mostafa-Hakim Bricks make three-hole bricks by machine.'],
        cutouts: [['bricks', 'Red bricks with three holes']],
      },
    ],
  },
};

/** From the ship to the home: how the companies work together. Every picture is cut out of a photograph. */
export const way = [
  {
    id: 'ship-recycling',
    title: 'Our ship',
    text: 'The Atban comes ashore at Sitakunda. Our yard takes her apart.',
    picture: ['cut-atban', 'The tanker Atban'],
  },
  {
    id: 'gas-logistics',
    title: 'Our gas and trucks',
    text: 'Oxygen cuts the hull into plates. DAB trucks take the loads on.',
    picture: ['cut-truck', 'A yellow DAB truck'],
  },
  {
    id: 'steel',
    title: 'Our steel mills',
    text: 'Golden Ispat and H.M. Steel make steel and roll it into bar.',
    picture: ['cut-golden-ispat', 'The Golden Ispat mill'],
  },
  {
    id: 'construction-materials',
    title: 'Our cement and bricks',
    text: 'Cement and bricks close around the steel and become walls.',
    picture: ['cut-cement-bricks', 'A bag of Mostafa-Hakim cement and red bricks'],
  },
  {
    id: 'real-estate',
    title: 'Our buildings',
    text: 'Mostafa-Hakim Housing builds homes in Chattogram.',
    picture: ['cut-home', 'A white apartment building'],
  },
];
