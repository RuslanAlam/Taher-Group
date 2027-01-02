/**
 * The chairman, the managing director and the directors: the page leadership/ and the front page.
 *
 * Posts, names and portraits as the companies publish them:
 *   https://goldenispat.com/about-us/board-of-directors/
 *   https://hmsteel.com.bd/board-of-directors/
 *   https://mostafahakim.com/our-family/
 *
 * The directors stand in the family's own order: do not sort them. The boards at the end stay as they are.
 *
 * taherGroup  the post in Taher Group, as the family gives it; the group has no published board
 * short   stands under the portrait on the front page: [[post, company, …], …]
 * also    posts besides those in Taher Group and on the three boards below
 * about   what the person does, in our own words
 * said    the person's own words, exactly as they were published, and where. Never write words for somebody:
 *         whoever has not been quoted anywhere simply has none here until the family sends a sentence.
 */
const taher = 'Taher Group';
const golden = 'Golden Ispat';
const steel = 'H.M. Steel & Industry';
const group = 'Mostafa-Hakim Group';

const goldenMessage = { url: 'https://goldenispat.com/message/', label: 'goldenispat.com' };
const steelMessage = { url: 'https://hmsteel.com.bd/message/', label: 'hmsteel.com.bd' };

export const leads = [
  {
    id: 'taher',
    name: 'M. A. Taher',
    photo: 'chairman',
    alt: 'M. A. Taher at his desk',
    taherGroup: 'Chairman',
    short: [['Chairman', taher, group, golden]],
    about: 'He was first elected president of the Bangladesh Ship Breakers and Recyclers Association in 2014, and re-elected in 2023.',
    said: [
      {
        text: 'The reputation that the Golden Ispat brand enjoys today is built on loyalty and uninterrupted customer support, the culmination of many years of tireless work and pursuit.',
      },
      {
        text: 'In the context of new challenges in the Steel Sector, Golden Ispat has been determined to work ever more intensively to develop a deep understanding of the needs of the customers and the communities it serves, not only to balance the demand and supply but also to have sustained growth.',
        from: 'Both from the chairman’s message,',
        source: goldenMessage,
      },
    ],
  },
  {
    id: 'manjur-alam',
    name: 'Mohammad Manjur Alam',
    photo: 'managing-director',
    alt: 'Mohammad Manjur Alam seated in his office',
    short: [['Managing Director', group, golden], ['Chairman', steel]],
    about: 'He also runs the family’s H.M. ship recycling yard. He was elected Mayor of Chattogram in 2010.',
    said: [
      {
        text: 'The story of Golden Ispat is not an ordinary one. It is the story of a vision.',
        from: 'Managing director’s message,',
        source: goldenMessage,
      },
      {
        text: [
          'Relying on the power of science and technology and through innovative integration, we will take steel forward through modernization in new ways. We believe innovative steel will help our country and the people to realize their dreams in the future.',
          'We will strive to be a role model of practicing clean production and green development so that more sustainable development can do its part to improve the ecological environment and build a beautiful Bangladesh.',
        ],
        from: 'Chairman’s message,',
        source: steelMessage,
      },
    ],
  },
];

export const directors = [
  {
    id: 'shahin-alam',
    name: 'Mohammed Shahin Alam',
    taherGroup: 'Managing Director',
    also: [['Managing Director', 'Taher & Company Limited']],
    short: [['Managing Director', taher]],
    about: 'He leads the family’s ship recycling and has more than 25 years of experience in the industry. Under his vision, Taher & Company and the H.M. yard at Sitalpur gained their green certification under the Hong Kong Convention.',
    more: { path: 'industries/ship-recycling/#leadership', label: 'Leadership at the yards' },
  },
  {
    id: 'didarul-alam',
    name: 'Didarul Alam',
    taherGroup: 'Director',
    short: [['Director', taher, golden]],
  },
  {
    id: 'nizamul-alam',
    name: 'Mohammad Nizamul Alam',
    short: [['Managing Director', 'H.M. Steel']],
    also: [['Managing Director', 'H.M. Shipping Lines']],
    said: [
      {
        text: 'Keeping our eyes firmly on the demands of the future, we are constantly striving to become a symbol of corporate excellence – benefiting every stakeholder and every member of the community we connect with.',
        from: 'Managing director’s message,',
        source: steelMessage,
      },
      {
        text: 'Getting green certification is not easy. We’ve invested more than Tk150 crore in equipment and infrastructure upgrades.',
        from: 'On our ship recycling yards,',
        source: {
          url: 'https://www.tbsnews.net/supplement/bangladeshs-shipyards-invest-tk2000cr-greener-industry-978816',
          label: 'The Business Standard, 29 October 2024',
        },
      },
    ],
  },
  {
    id: 'sarwar-alam',
    name: 'Mohammad Sarwar Alam',
    short: [['Director', 'H.M. Steel', golden]],
    said: [
      {
        text: 'My father is my mentor. He taught me three things – how to run a business, how to live an honest life, and how to make a living honestly.',
        from: 'Interview,',
        source: {
          url: 'https://www.tbsnews.net/interviews/mostafa-hakim-group-generates-1100-jobs-pandemic-293191',
          label: 'The Business Standard, 25 August 2021',
        },
      },
      {
        text: 'We have been doing humanitarian work for the past 25 years. When a crisis emerges, we always try to stand by people.',
        from: 'On free oxygen in the pandemic,',
        source: {
          url: 'https://www.tbsnews.net/companies/corporate-ctg-reaches-out-oxygen-242656',
          label: 'The Business Standard, 6 May 2021',
        },
      },
    ],
  },
  { id: 'faruk-azam', name: 'Mohammad Faruk Azam', short: [['Director', 'H.M. Steel', golden]] },
  {
    id: 'saiful-alam',
    name: 'Mohammad Saiful Alam',
    short: [['Director', 'H.M. Steel', golden]],
    said: [
      {
        text: ['The dismantling of the gigantic ship is a gigantic task.', 'Salvaged iron will go to our HM Steel and Golden Ispat factory for steel making.'],
        from: 'On the EM Vitality,',
        source: {
          url: 'https://www.tbsnews.net/economy/tk223-crore-supertanker-ends-its-journey-ctg-275437',
          label: 'The Business Standard, 15 July 2021',
        },
      },
    ],
  },
  { id: 'shahidul-alam', name: 'Mohammad Shahidul Alam', short: [['Director', 'H.M. Steel', golden]] },
];

/** Each board as the company itself publishes it. */
export const boards = [
  {
    company: steel,
    url: 'https://hmsteel.com.bd/board-of-directors/',
    domain: 'hmsteel.com.bd',
    people: [
      ['Chairman', ['Mohammad Manjur Alam']],
      ['Managing Director', ['Mohammad Nizamul Alam']],
      ['Directors', ['Mohammad Sarwar Alam', 'Mohammad Faruk Azam', 'Mohammad Saiful Alam', 'Mohammad Shahidul Alam']],
    ],
  },
  {
    company: golden,
    url: 'https://goldenispat.com/about-us/board-of-directors/',
    domain: 'goldenispat.com',
    people: [
      ['Chairman', ['M. A. Taher']],
      ['Managing Director', ['Mohammad Manjur Alam']],
      ['Directors', ['Didarul Alam', 'Mohammad Nizamul Alam', 'Mohammed Shahin Alam', 'Mohammad Sarwar Alam', 'Mohammad Faruk Azam', 'Mohammad Saiful Alam', 'Mohammad Shahidul Alam']],
    ],
  },
  {
    company: group,
    url: 'https://mostafahakim.com/our-family/',
    domain: 'mostafahakim.com',
    people: [
      ['Chairman', ['M. A. Taher']],
      ['Managing Director', ['Mohammad Manjur Alam']],
      ['Directors', ['Didarul Alam', 'Mohammad Nizamul Alam', 'Mohammad Sarwar Alam', 'Mohammad Faruk Azam', 'Mohammad Saiful Alam', 'Mohammad Shahidul Alam']],
    ],
  },
];

/** The posts of one person, [post, [companies]] each: first Taher Group, then the boards, then any others. */
export const posts = ({ name, taherGroup, also = [] }) => {
  const all = new Map();
  const add = (post, company) => all.set(post, [...(all.get(post) ?? []), company]);
  if (taherGroup) add(taherGroup, taher);
  for (const { company, people } of boards) {
    for (const [post, names] of people) if (names.includes(name)) add(post.replace(/s$/, ''), company);
  }
  for (const [post, company] of also) add(post, company);
  return [...all];
};
