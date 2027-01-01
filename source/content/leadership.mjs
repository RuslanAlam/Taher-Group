/**
 * Names, titles and portraits as the companies publish them:
 *   https://goldenispat.com/about-us/board-of-directors/
 *   https://hmsteel.com.bd/board-of-directors/
 *   https://mostafahakim.com/our-family/
 */
const golden = 'Golden Ispat';
const steel = 'H.M. Steel & Industry';
const group = 'Mostafa-Hakim Group';

export const leads = [
  {
    id: 'taher',
    name: 'M. A. Taher',
    photo: 'chairman',
    alt: 'M. A. Taher at his desk',
    short: `Chairman, ${group} and ${golden}`,
    roles: [`Chairman, ${group}`, `Chairman, ${golden}`],
    quote:
      'The reputation that the Golden Ispat brand enjoys today is built on loyalty and uninterrupted customer support, the culmination of many years of tireless work and pursuit.',
    more: 'He was first elected president of the Bangladesh Ship Breakers and Recyclers Association in 2014, and re-elected in 2023.',
  },
  {
    id: 'manjur-alam',
    name: 'Mohammad Manjur Alam',
    photo: 'managing-director',
    alt: 'Mohammad Manjur Alam seated in his office',
    short: `Managing Director, ${group} and ${golden}; Chairman, ${steel}`,
    roles: [`Managing Director, ${group}`, `Managing Director, ${golden}`, `Chairman, ${steel}`],
    quote:
      'The story of Golden Ispat is not an ordinary one. It is the story of a vision.',
    more: 'He also runs the family’s H.M. ship recycling yard. He was elected Mayor of Chattogram in 2010.',
  },
];

/** "short" stands under the portrait on the front page, the roles on Our Story. */
const both = { short: 'Director, H.M. Steel and Golden Ispat', roles: [`Director, ${steel}`, `Director, ${golden}`] };
export const directors = [
  {
    id: 'nizamul-alam',
    name: 'Mohammad Nizamul Alam',
    short: 'Managing Director, H.M. Steel',
    roles: [`Managing Director, ${steel}`, `Director, ${golden}`],
  },
  { id: 'sarwar-alam', name: 'Mohammad Sarwar Alam', ...both },
  { id: 'didarul-alam', name: 'Didarul Alam', short: `Director, ${golden}`, roles: [`Director, ${golden}`] },
  {
    id: 'shahin-alam',
    name: 'Mohammed Shahin Alam',
    short: 'Leads our ship recycling',
    roles: ['Leads the family’s ship recycling', `Director, ${golden}`],
  },
  { id: 'faruk-azam', name: 'Mohammad Faruk Azam', ...both },
  { id: 'saiful-alam', name: 'Mohammad Saiful Alam', ...both },
  { id: 'shahidul-alam', name: 'Mohammad Shahidul Alam', ...both },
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
