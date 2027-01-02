/**
 * The pages of the industries (industries/<id>/), and the way from the ship to the home
 * that joins them.
 *
 * lead     the sentence beside the title
 * opening  the large picture at the top; with low: true a laptop shows its lower part in the first
 *          window, right above the tabs: for a long row of trucks
 * numbers  large figures under the opening, and the line that says whose figures they are
 * parts    what follows, from top to bottom:
 *   id, title, text   one or more paragraphs
 *   tab               a shorter name for the list of parts at the top
 *   photo or view     name in images.json, description, and a line below the picture; if it is the
 *                     work of somebody else, also where it was published: { url, label }
 *   cut               'wide': a laptop gets the wide cut of the photograph, if there is one
 *   second, row       one more photograph under it, or several side by side
 *   rows              rows of photographs under the text; with steps: true they are numbered,
 *                     with pairs: true two stand side by side on a phone
 *   last              the last step: a large picture with its own title, text and links beside it
 *   ships             recycled ships side by side: id, title, photo, text, facts and proof of each
 *   people, pictures  the leaders in a panel, and three photographs beside them, all in one block
 *   buildings         true: the buildings from buildings.mjs stand under the text
 *   cutouts           pictures cut out of photographs: name and description
 *   tone              navy, green or sheet; without it the part stands on off-white
 *   wide              true if the picture takes the whole width
 *   flip              false: the picture stands on the left; without it the sides take turns
 *   facts             short facts under the text
 *   links             [label, page of this site] or { url, label } for another website
 *   proof             articles and records to check the facts with: { url, label }
 */
import { imoList } from './companies.mjs';

/** The line under every drawn picture. */
export const drawn = '3D view';

const atban = 'The bow of the tanker Atban on the beach, with a deep blue band above a pale grey hull and two anchor chains';

export const industries = {
  'ship-recycling': {
    title: 'Ship recycling',
    lead: 'Ships at the end of their working lives come ashore at Sitakunda. Our yards take them apart, and the steel goes back to work.',
    description: 'The family’s ship recycling yards at Sitakunda: more than 900 ships recycled, the Atban and the EM Vitality, the recycling process from the ship to the steel plate, safety and compliance, and the leadership.',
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
        id: 'projects',
        title: 'Recycled projects',
        text: ['Two sister ships, each 340 metres long, were both recycled at our H.M. yard.'],
        ships: [
          {
            id: 'atban',
            title: 'The Atban, 2019',
            photo: [
              'atban-stern',
              'The Atban from behind, with her white deckhouse and her deep blue stern, where her name, Malakal Harbor and IMO 9102253 are painted',
            ],
            text: [
              'A very large crude carrier (VLCC): one of the biggest ships recycled in Bangladesh at that time, and one of the ten largest tankers recycled anywhere in the world that year.',
              'Mohammed Shahin Alam, the ship’s agent, sold her within the family to Mohammad Manjur Alam. His yard, H.M. Ship Breaking Industry, took her apart.',
            ],
            facts: [
              ['Built', '1996, Nagasaki'],
              ['Length', '340 metres'],
              ['Could carry', '300,000 tonnes'],
              ['Formerly', 'Watban'],
              ['IMO number', '9102253'],
              ['Price', 'Tk180 crore, US$21 million'],
            ],
            proof: [
              { url: 'https://www.tbsnews.net/economy/tk223-crore-supertanker-ends-its-journey-ctg-275437', label: 'The Business Standard' },
              { url: 'https://maritime-executive.com/article/does-first-vlcc-sale-in-18-months-signal-beginning-of-demolition-wave', label: 'The Maritime Executive' },
              { url: 'https://www.aukevisser.nl/supertankers/VLCC-W/id160.htm', label: 'Ship register' },
            ],
          },
          {
            id: 'em-vitality',
            title: 'The EM Vitality, 2021',
            photo: [
              'em-vitality',
              'The EM Vitality from her bow: a long hull, deep blue above and grey below, rises high out of the brown water in front of our yard',
            ],
            text: [
              'One of the ten largest oil carriers in the world by the yard’s count. Her price was the highest in ten years, The Business Standard reported.',
              'In July 2021 more than 500 people were taking her apart at H.M. Ship Breaking Industry. Her steel, about 48,000 tonnes, was meant for our own mills.',
            ],
            facts: [
              ['Built', '1996, Nagasaki'],
              ['Length', '340 metres'],
              ['Could carry', '300,000 tonnes'],
              ['Formerly', 'Hawtah'],
              ['IMO number', '9102265'],
              ['Price with duty', 'Tk223 crore, US$26 million'],
            ],
            proof: [
              { url: 'https://www.tbsnews.net/economy/tk223-crore-supertanker-ends-its-journey-ctg-275437', label: 'The Business Standard' },
              { url: 'https://www.prothomalo.com/business/economics/%E0%A7%A8%E0%A7%AB-%E0%A6%AC%E0%A6%9B%E0%A6%B0%E0%A7%87%E0%A6%B0-%E0%A6%AA%E0%A7%81%E0%A6%B0%E0%A7%8B%E0%A6%A8%E0%A7%8B-%E0%A6%A6%E0%A6%BE%E0%A6%AE-%E0%A7%A8%E0%A7%A8%E0%A7%A9-%E0%A6%95%E0%A7%8B%E0%A6%9F%E0%A6%BF', label: 'Prothom Alo' },
              { url: 'https://www.aukevisser.nl/supertankers/VLCC-H/id541.htm', label: 'Ship register' },
              { url: 'https://www.shipspotting.com/photos/3245983', label: 'ShipSpotting' },
            ],
          },
        ],
      },
      {
        id: 'process',
        title: 'Recycling process',
        text: [
          'Our yards take a ship apart step by step. While the crane holds a block, torches cut it free. Then the crane lifts it off and sets it down on the yard floor.',
        ],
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
              ['ship-hold', 'The open hull of a ship seen from the front, with cut plates on its floor', 'The open hull is taken down from inside'],
              ['ship-side', 'A ship with a large part of her side and deck already gone, under a blue sky', 'Her side goes, part by part'],
              ['ship-stern', 'The stern of a ship on the beach, cut through so that one can look into her decks', 'The stern is the last to go'],
            ],
          },
        ],
        last: {
          picture: ['steel-plates', 'Stacks of large steel plates in many sizes, side by side in a high hall', 'The plates are stored by size'],
          title: 'From blocks to steel plates',
          text: [
            'After that, the blocks are cut further, into steel plates.',
            'The plates are of different sizes, and each size is stored in its own area of the yard. Our own trucks then take them to the steel mills.',
          ],
          links: [['Our trucks', 'industries/logistics/'], ['Our steel mills', 'industries/steel/']],
        },
      },
      {
        id: 'yard',
        title: 'Taher & Company’s yard',
        tab: 'The yard',
        text: ['A wide paved court leads to the beach where the ships lie. Walkways and safety lines are marked on the ground.'],
        rows: [
          {
            pictures: [
              ['yard-front', 'The wide paved court in front of Taher & Company’s yard, with two ships on the beach behind it', 'The front of the yard, with two ships on the beach'],
              ['yard-court', 'The paved court and the light blue building of Taher & Company’s yard, with safety markings on the ground', 'The court and the office, Sitalpur'],
            ],
          },
        ],
        tone: 'sheet',
        links: [['About Taher & Company', 'industries/taher-and-company/']],
      },
      {
        id: 'safety',
        title: 'Safety and compliance',
        tab: 'Safety',
        text: [
          'Our yards train their people in the classroom and on the yard floor, with the fire hose and with extinguishers.',
          'The yard follows the “Gate to Gate PPE” principle: everyone wears protective equipment from the moment they come in until they leave. A medical room, an ambulance and an eye wash station stand ready.',
          'The project management board in the yard lists the work of the day, its dangers and what is done against them.',
          'Two of our yards at Sitalpur, Taher & Company and H.M. Shipping Lines, are authorised under the Hong Kong Convention, the international treaty on safe ship recycling.',
        ],
        photo: ['yard-drill', 'Workers in helmets and orange suits aim a fire hose across Taher & Company’s ship recycling yard', 'Water drill at Taher & Company’s yard'],
        flip: false,
        tone: 'green',
        rows: [
          {
            pictures: [
              ['safety-classroom', 'Workers in blue helmets sit in a classroom while an instructor in a green helmet writes on the board', 'Training: safety lessons in the classroom'],
              ['safety-extinguisher', 'A worker aims a fire extinguisher at a smoking pan while others in yellow helmets watch, in front of the opened hull of a ship', 'Fire drill: practice with extinguishers'],
            ],
          },
          {
            pictures: [
              ['medical-room', 'The entrance of the medical room of Taher & Company Limited, a blue-grey building with flowers on both sides of the steps', 'Health: the medical room at the yard'],
              ['yard-board', 'The project management board of Taher & Company Limited, with lists for the workers and the dangers of each job, and a white ambulance beside it', 'Planning: the project management board, and the yard’s ambulance'],
              ['safety-eye-wash', 'A worker in a yellow helmet and an orange suit rinses one eye at a basin under the sign Eye Wash, Taher & Company Limited', 'Health: an eye wash station'],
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
            text: 'More than 25 years of experience in the industry. Under his vision, Taher & Company and the family’s H.M. yard at Sitalpur gained their green certification under the Hong Kong Convention (HKC), with the Indian Register of Shipping (IRS).',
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
            text: 'First elected president of the Bangladesh Ship Breakers and Recyclers Association in 2014, and re-elected in 2023.',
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
        pictures: [
          ['yard-inspection', 'People in red and white helmets stand on the deck of a pontoon at the beach, under umbrellas, in front of a large red and blue ship', 'Compliance inspection at the yard'],
          ['forum-2026', 'Three men in dark suits meet in a hall, and two of them shake hands', 'TradeWinds Ship Recycling Forum, Turkey 2026'],
          ['golf-tournament', 'A speaker in a blue suit at a lectern with flowers, in front of a green banner for the 5th Golden Ispat and HM Steel Golf Tournament 2023', 'Golf tournament sponsored by Golden Ispat and H.M. Steel, 2023'],
        ],
        links: [['Chairman and directors', 'leadership/']],
      },
    ],
  },

  logistics: {
    title: 'Logistics and distribution',
    lead: 'DAB is our own carrier. More than 200 trucks bring our steel and our materials where they are needed.',
    description: 'DAB Logistics and Distribution, the family’s own carrier: more than 200 trucks, tippers and long trailers that carry steel and building materials by road.',
    opening: { photo: 'dab-trucks', alt: 'A row of yellow DAB trucks under the roof of the filling station, below a blue sky with white clouds', low: true },
    parts: [
      {
        id: 'trucks',
        title: 'Tippers and long trailers',
        tab: 'The trucks',
        text: ['The trucks carry the name DAB on their fronts and doors. Tippers take loose loads, and long trailers take plates and bar.'],
        cutouts: [
          ['cut-truck', 'A yellow tipper truck with the name DAB on its front and door'],
          ['cut-trailer', 'A yellow DAB truck with a long flat trailer behind it'],
        ],
        tone: 'navy',
      },
      {
        id: 'fleet',
        title: 'The DAB fleet',
        tab: 'The fleet',
        text: [
          'The fleet has more than 200 trucks. Here some of them stand in a row at our own filling station at Kumira, on the highway between Dhaka and Chattogram.',
        ],
        photo: ['dab-sign', 'Yellow DAB trucks in a row under the roof of the DAB filling station', 'DAB trucks at the DAB Filling Station, Kumira'],
        cut: 'wide',
        links: [['The filling station', 'industries/industrial-gases/#filling-station']],
      },
      {
        id: 'to-the-mills',
        title: 'From the yard to the mills',
        tab: 'From yard to mill',
        text: [
          'When a ship has been taken apart, our trucks load her plates at the yard and take them to our steel mills.',
        ],
        photo: ['chain-truck', 'A yellow DAB truck loaded with steel plates, in front of the half dismantled ship and a crane', 'A scene from our film, put together from photographs'],
        tone: 'sheet',
        links: [['Watch: from ship to skyline', '#chain'], ['The recycling process', 'industries/ship-recycling/#process']],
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

  'real-estate': {
    title: 'Real estate',
    lead: 'Apartment buildings and residential areas in Chattogram, by Mostafa-Hakim Housing.',
    description: 'The buildings of Mostafa-Hakim Housing & Real Estate in Chattogram: Mostafa Hakim Valley, T.M. Tower, Garden View and City Heights.',
    opening: {
      photo: 'bagan-bari',
      alt: 'A long apartment building in blue-grey with yellow stair towers, beside a railway line',
    },
    parts: [
      {
        id: 'buildings',
        title: 'Our buildings',
        text: [
          'We build at Bagan Bari in North Kattali, on North Ice Factory Road and on P.C. Road.',
          'The large picture above shows our apartments at Bagan Bari, seen from the railway. Our film from ship to skyline ends there.',
        ],
        links: [['Watch: from ship to skyline', '#chain']],
        buildings: true,
      },
    ],
  },

  'industrial-gases': {
    title: 'Industrial gases',
    lead: 'Oxygen for hospitals, for industry and for cutting steel, and a gas filling station at Kumira.',
    description: 'Golden Oxygen and H.M. Oxygen, and the DAB gas filling station at Kumira on the highway between Dhaka and Chattogram.',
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
        title: 'Gas filling station',
        tab: 'Filling station',
        text: [
          'DAB Filling Station stands at Kumira, on the highway between Dhaka and Chattogram. It is a dealer of Jamuna Oil Company Ltd.',
          'The pumps stand in rows under one wide roof. At night its edge lights up in green.',
        ],
        photo: ['dab-station', 'The DAB filling station by day: a wide white roof on tall columns over rows of fuel pumps, with yellow trucks behind them', 'DAB Filling Station, Kumira'],
        second: ['dab-night', 'The same filling station at night, its roof edged with green light and the pumps lit from above', 'The same station at night'],
        links: [['Our trucks', 'industries/logistics/']],
      },
    ],
  },

  'textiles-jute': {
    title: 'Textiles and jute',
    lead: 'Yarn, polyester and towels from Eagle Star Textile Mills, and spun jute from Mutual Jute Spinners.',
    description: 'The family’s textile and jute mills: Eagle Star Textile Mills at North Kattali, Chattogram, with yarn, polyester and towels, and Mutual Jute Spinners.',
    opening: { photo: 'yarn-store', alt: 'Large cones of white yarn, with more of them in the dark behind' },
    parts: [
      {
        id: 'yarn',
        title: 'Yarn and polyester',
        text: [
          'Eagle Star Textile Mills at North Kattali in Chattogram makes yarn, polyester and towels.',
          'The mill was founded in the early 1970s and has been part of the group since 2006.',
        ],
        tone: 'navy',
        links: [['Yarn among our products', 'products/#more'], { url: 'https://mostafahakim.com/concern/', label: 'Listing on mostafahakim.com' }],
      },
      {
        id: 'jute',
        title: 'Jute',
        text: ['Jute is a strong natural fibre that grows in Bangladesh. Mutual Jute Spinners spins it into yarn.'],
        tone: 'sheet',
        links: [{ url: 'https://goldenispat.com/about-us/sister-concern/', label: 'Listing on goldenispat.com' }],
      },
    ],
  },

  'fisheries-agro': {
    title: 'Fisheries and agro',
    lead: 'Fishing at sea with trawlers, and cattle that we keep mainly for our own family.',
    description: 'Fisheries and agro in the family’s group: fishing at sea with trawlers, and cattle kept mainly for the family.',
    opening: { photo: 'trawler', alt: 'A fishing trawler at sea, with a net on each side and gulls behind it' },
    parts: [
      {
        id: 'fisheries',
        title: 'Fisheries',
        text: ['We fish at sea with trawlers and sell the catch.', 'The boats tow their nets through the water, one on each side.'],
        tone: 'navy',
      },
      {
        id: 'agro',
        title: 'Agro',
        text: ['We keep cattle, mainly for our own family. The animals are not for sale.'],
        photo: ['cattle', 'Black and white cattle eat from a long trough in an airy shed', null],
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
    id: 'logistics',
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
    picture: ['cut-home', 'Mostafa Hakim Valley, a white apartment building'],
  },
];
