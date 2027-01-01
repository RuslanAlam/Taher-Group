/**
 * The six steps of "From our ship to our skyline" on the front page: how one company's work
 * becomes the raw material of the next (vertical integration).
 * name    the short name on the button
 * photo   a still picture for readers without 3D graphics
 */
export const chain = [
  {
    id: 'ship',
    name: 'Ship',
    title: 'Our ship, the Atban',
    text: 'Our example: a very large crude carrier, 340 metres long. In 2019 she came to Chattogram, and our H.M. yard recycled her.',
    link: { path: 'industries/ship-recycling/', label: 'Ship recycling' },
    photo: 'atban',
    alt: 'The bow of the tanker Atban on the beach, with a deep blue band above a pale grey hull and two anchor chains',
  },
  {
    id: 'yard',
    name: 'Yard',
    title: 'Our yard takes her apart',
    text: 'Torches fed with oxygen cut the hull into sections, and the sections into plates. Golden Oxygen makes oxygen for cutting metal.',
    link: { path: 'industries/gas-logistics/#oxygen', label: 'Golden Oxygen' },
    photo: 'chain-yard',
    alt: 'The Atban at dusk, cut into sections, with torches glowing at the cuts and plates lying on the sand',
    night: true,
  },
  {
    id: 'trucks',
    name: 'Trucks',
    title: 'DAB carries the steel',
    text: 'DAB is our own carrier, with more than 200 trucks. They take the plates from the beach to the mills.',
    link: { path: 'industries/gas-logistics/#logistics', label: 'DAB logistics' },
    photo: 'chain-truck',
    alt: 'A yellow DAB truck loaded with plates from the Atban, her name on top, in front of the half dismantled ship',
  },
  {
    id: 'steel',
    name: 'Steel',
    title: 'H.M. Steel melts it',
    text: 'Induction furnaces melt the steel, and it is cast into billets: long blocks that are ready for rolling.',
    link: { path: 'industries/steel/', label: 'Our steel mills' },
    photo: 'rolling-line',
    alt: 'A glowing line of steel runs between the blue and green machines of the mill, with sparks below it',
    night: true,
  },
  {
    id: 'bars',
    name: 'Bars',
    title: 'Golden Ispat rolls it into bar',
    text: 'Billets go in, ribbed bar comes out, with the name rolled into the steel. The sizes run from 8 to 32 millimetres.',
    link: { path: 'products/#bar', label: 'Reinforcing bar' },
    photo: 'golden-ispat-bars',
    alt: 'Ribbed steel bars side by side, one with the words Golden Ispat B400DWR G60 12 rolled into it',
    night: true,
  },
  {
    id: 'homes',
    name: 'Homes',
    title: 'It is built into our homes',
    text: 'With cement and bricks, the bar becomes a building. This one is Mostafa Hakim Valley, by Mostafa-Hakim Housing.',
    link: { path: 'industries/mostafa-hakim-housing/', label: 'Mostafa-Hakim Housing' },
    photo: 'valley',
    alt: 'Mostafa Hakim Valley: a long blue-grey apartment building of ten floors with yellow stair towers, behind trees and a railway line',
  },
];
