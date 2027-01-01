/**
 * The pages of the industries (industries/<id>/), and the way from the ship to the home
 * that joins them.
 *
 * lead     the sentence beside the title
 * opening  the large picture at the top
 * numbers  large figures under the opening, and the line that says whose figures they are
 * parts    what follows, from top to bottom:
 *   id, title, text   one or more paragraphs
 *   tab               a shorter name for the list of parts at the top
 *   photo or view     name in images.json, description, and a line below the picture
 *   second, row       one more photograph under it, or several side by side
 *   rows              rows of photographs under the text; with steps: true they are numbered,
 *                     with pairs: true two stand side by side on a phone
 *   cutouts           pictures cut out of photographs: name and description
 *   tone              navy, green or sheet; without it the part stands on off-white
 *   wide              true if the picture takes the whole width
 *   facts             short facts under the text
 *   links             [label, page of this site] or { url, label } for another website
 *   also              a short note of its own at the end: title, text, source
 */
import { imoList } from './companies.mjs';

/** The line under every drawn picture. */
export const drawn = '3D view, drawn for this website.';

const atban = 'The bow of the tanker Atban on the beach, with a deep blue band above a pale grey hull and two anchor chains';

export const industries = {
  'ship-recycling': {
    title: 'Ship recycling',
    lead: 'Ships at the end of their working lives come ashore at Sitakunda. Our yards take them apart, and the steel goes back to work.',
    description: 'The family’s ship recycling yards at Sitakunda: more than 900 ships recycled, the Atban, how a ship is taken apart block by block, safety and compliance, and the leadership.',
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
          'On our front page you can watch the Atban become steel, and the steel become homes.',
        ],
        facts: [
          ['Type', 'Very large crude carrier (VLCC)'],
          ['Former name', 'Watban'],
          ['Built', '1996, Nagasaki, Japan'],
          ['Length', '340 metres'],
          ['Width', '56 metres'],
          ['Could carry', 'About 300,000 tonnes'],
          ['Sold for', 'Almost 25 million US dollars, 2019'],
          ['Recycled by', 'H.M. Ship Breaking Industry'],
        ],
        links: [['Watch: from ship to skyline', '#chain']],
        also: {
          title: 'A second ship: the EM Vitality',
          text: 'Two years later, in July 2021, another tanker of the same size came to H.M. Ship Breaking Industry. With import duty she cost Tk223 crore, about 26 million US dollars. The yard counted her among the ten largest oil carriers in the world.',
          source: { url: 'https://www.tbsnews.net/economy/tk223-crore-supertanker-ends-its-journey-ctg-275437', label: 'The Business Standard, 15 July 2021' },
        },
      },
      {
        id: 'blocks',
        title: 'Block by block',
        text: [
          'A ship leaves our yards in blocks. Torches cut a block free while the crane holds it. Then the crane lifts it off and sets it down.',
          'On the yard floor the parts are cut smaller, gathered and stored. Our own trucks take them to the steel mills.',
        ],
        links: [['Our trucks', 'industries/gas-logistics/#logistics'], ['Our steel mills', 'industries/steel/']],
        tone: 'navy',
        steps: true,
        rows: [
          {
            pairs: true,
            pictures: [
              ['ship-hook', 'The black and red bow of a large ship on the beach, with the hook of a lattice crane above it', 'The crane takes hold'],
              ['ship-cut', 'A cut runs down through the side of the bow while the crane holds the block beside it', 'Torches cut a block free'],
              ['ship-lift', 'The crane lifts the block, painted blue and red, away from the bow', 'The crane lifts it off'],
              ['ship-block', 'The block hangs from the crane above the wet yard floor, with the steel frames inside it to be seen', 'It swings over to the yard floor'],
            ],
          },
          {
            pictures: [
              ['ship-hold', 'The open hull of a ship seen from the front, with cut plates on its floor', 'In the open hull the plates are cut and gathered'],
              ['ship-side', 'A ship with a large part of her side and deck already gone, under a blue sky', 'Her side goes, part by part'],
              ['ship-stern', 'The stern of a ship on the beach, cut through so that one can look into her decks', 'The stern is the last to go'],
            ],
          },
        ],
      },
      {
        id: 'yard',
        title: 'Taher & Company’s yard',
        tab: 'The yard',
        text: ['A wide paved court leads to the beach where the ships lie. Walkways and safety lines are marked on the ground.'],
        photo: ['yard-court', 'The paved court and the light blue building of Taher & Company’s yard, with safety markings on the ground', 'The court and the office of Taher & Company, Sitalpur'],
        second: ['yard-front', 'The wide paved court in front of Taher & Company’s yard, with two ships on the beach behind it', 'The front of the yard, with two ships on the beach'],
        tone: 'sheet',
        links: [['About Taher & Company', 'industries/taher-and-company/']],
      },
      {
        id: 'safety',
        title: 'Safety and compliance',
        tab: 'Safety',
        text: [
          'Our yards train their people in the classroom and on the yard floor, with the fire hose and with extinguishers.',
          'Workers wear helmets, protective suits and boots. An eye wash station stands beside the court.',
          'Two of our yards at Sitalpur, Taher & Company and H.M. Shipping Lines, are authorised under the Hong Kong Convention, the international treaty on safe ship recycling.',
        ],
        photo: ['yard-drill', 'Workers in helmets and orange suits aim a fire hose across Taher & Company’s ship recycling yard', 'Water drill at Taher & Company’s yard'],
        wide: true,
        tone: 'green',
        rows: [
          {
            pictures: [
              ['safety-classroom', 'Workers in blue helmets sit in a classroom while an instructor in a green helmet writes on the board', 'Training: safety lessons in the classroom'],
              ['safety-extinguisher', 'A worker aims a fire extinguisher at a smoking pan while others in yellow helmets watch, in front of the opened hull of a ship', 'Fire drill: practice with extinguishers'],
              ['safety-eye-wash', 'A worker in a yellow helmet and an orange suit rinses one eye at a basin under the sign Eye Wash, Taher & Company Limited', 'Health: an eye wash station at the yard'],
            ],
          },
        ],
        links: [['The yards and their authorisations', 'sustainability/#authorised'], { url: imoList, label: 'List of authorised yards, International Maritime Organization (PDF)' }],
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
        photo: ['shahin-yard', 'A group in helmets, some of them under blue Golden Ispat umbrellas, talks on the quay in front of a large ship', null],
        second: ['shahin-office', 'Two men in white shirts hold a black paper bag together in an office with blue walls', null],
        links: [['Chairman and directors', 'story/#leadership']],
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
        photo: ['golden-iron-works', 'Golden Iron Works on the road at Sitakunda: the grey gate with the name in blue Bengali letters, and a brick works of two floors behind a long wall', 'Golden Iron Works, Sitakunda. Edited view: the front is shown cleared and renewed.'],
        links: [{ url: 'https://mostafahakim.com/concern/', label: 'Listing on mostafahakim.com' }],
      },
      {
        id: 'golden-ispat',
        title: 'Golden Ispat, 2017',
        tab: 'Golden Ispat',
        text: ['At Kumira the billets are rolled straight after casting, while they are still hot. They leave the mill as ribbed bar with the name Golden Ispat in the steel.'],
        photo: ['ispat-factory', 'The whole Golden Ispat factory from the side: the white office with its name board, the long mill hall and a blue guard house among green plants', 'Golden Ispat, Kumira'],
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
      photo: 'golden-oxygen',
      alt: 'Golden Oxygen: a long yellow hall with its name on a white board, a blue truck of H.M. Steel in front and the name once more on a bridge over the drive',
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
        tab: 'Filling station',
        text: [
          'Our gas filling station stands at Kumira, on the highway between Dhaka and Chattogram. It is a dealer of Jamuna Oil Company Ltd.',
          'The pumps stand in rows under one wide roof. At night its edge lights up in green.',
        ],
        photo: ['dab-station', 'The DAB filling station by day: a wide white roof on tall columns over rows of fuel pumps, with yellow trucks behind them', 'DAB Filling Station, Kumira'],
        row: [
          ['dab-night', 'The same filling station at night, its roof edged with green light and the pumps lit from above', null],
          ['dab-sign', 'Yellow DAB trucks in a row under the roof with the name DAB Filling Station', null],
        ],
      },
      {
        id: 'logistics',
        title: 'DAB, more than 200 trucks',
        tab: 'DAB trucks',
        text: ['DAB is our own logistics and distribution company. Its fleet of more than 200 trucks, tippers and long trailers, carries our steel and our materials by road.'],
        photo: ['dab-trucks', 'A row of yellow DAB trucks under the roof of the filling station, below a blue sky with white clouds', 'Part of the DAB fleet at the filling station'],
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
    text: 'The Atban was beached at our H.M. yard and taken apart, part by part.',
    picture: ['cut-atban', 'The tanker Atban'],
  },
  {
    id: 'gas-logistics',
    title: 'Our trucks',
    text: 'DAB, our own carrier, takes the parts to the steel mills.',
    picture: ['cut-truck', 'A yellow DAB truck'],
  },
  {
    id: 'steel',
    title: 'Our steel mills',
    text: 'H.M. Steel and Golden Ispat melt it and roll it into bar. We supply other mills as well.',
    picture: ['cut-golden-ispat', 'The Golden Ispat mill'],
  },
  {
    id: 'construction-materials',
    title: 'Our cement and bricks',
    text: 'They join the steel on the building site.',
    picture: ['cut-cement-bricks', 'A bag of Mostafa-Hakim cement and red bricks'],
  },
  {
    id: 'real-estate',
    title: 'Our buildings',
    text: 'It all comes together in the homes of Mostafa-Hakim Housing.',
    picture: ['cut-home', 'A white apartment building'],
  },
];
