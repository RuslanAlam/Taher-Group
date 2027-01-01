/**
 * The five steps of "From our ship to our skyline" on the front page.
 * photo   a still picture of the 3D model, for readers without 3D graphics
 * real    a photograph of the same thing, shown small beside the words
 */
export const chain = [
  {
    title: 'Our ship: the Atban',
    text: 'A very large crude carrier, 340 metres long. She carried oil for more than twenty years. In 2019 she came to Chattogram, and our H.M. yard recycled her.',
    link: { path: 'industries/ship-recycling/', label: 'Ship recycling' },
    photo: 'model-ship',
    alt: 'Drawing of the tanker Atban built up from several thousand steel plates: deep blue above, pale grey below, her name at the bow',
    real: ['atban', 'The Atban on the beach', 'The Atban'],
  },
  {
    title: 'Our yard takes her apart',
    text: 'Torches fed with oxygen cut the hull into sections, and the sections into plates. Golden Oxygen makes oxygen for cutting metal.',
    link: { path: 'industries/gas-logistics/', label: 'Gas and logistics' },
    photo: 'model-cut',
    alt: 'Drawing of the same ship cut into sections, with glowing edges and stacks of plate beside it',
    night: true,
  },
  {
    title: 'Our mills melt the steel',
    text: 'H.M. Steel melts steel in induction furnaces and casts it into billets. Salvaged iron goes to H.M. Steel and Golden Ispat, a group director said in 2021.',
    link: { path: 'industries/steel/', label: 'Our steel mills' },
    photo: 'model-cast',
    alt: 'Drawing of glowing steel that runs down from a caster and cools into billets',
    night: true,
  },
  {
    title: 'Rolled into bar',
    text: 'Billets go in, ribbed bar comes out. Golden Ispat rolls it straight after casting, while the steel is still hot, in sizes from 8 to 32 millimetres.',
    link: { path: 'products/#bar', label: 'Reinforcing bar' },
    photo: 'model-bars',
    alt: 'Drawing of a stack of ribbed steel bars, still glowing at one end',
    night: true,
  },
  {
    title: 'Built into our homes',
    text: 'With cement and bricks, bar becomes homes. The two blue-grey towers are Mostafa Hakim Valley at Bagan Bari, by Mostafa-Hakim Housing.',
    link: { path: 'industries/mostafa-hakim-housing/', label: 'Mostafa-Hakim Housing' },
    photo: 'model-city',
    alt: 'Drawing of a city: the two towers of Mostafa Hakim Valley in the middle, other towers, brick houses, a school and a bridge around them',
  },
];
