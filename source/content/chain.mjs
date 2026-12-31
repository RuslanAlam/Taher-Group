/** The five steps of "From ship to skyline" on the front page. */
export const chain = [
  {
    title: 'It begins with a ship',
    text: 'Ships at the end of their working lives come ashore at Sitakunda, north of Chattogram. The family has worked in ship recycling since 1984.',
    link: { path: 'industries/#ship-recycling', label: 'Ship recycling' },
    photo: 'model-ship',
    alt: 'Drawing of a cargo ship built up from several thousand steel plates',
  },
  {
    title: 'Cut, plate by plate',
    text: 'Torches fed with oxygen take the hull apart, section by section. Golden Oxygen makes oxygen for cutting metal.',
    link: { path: 'industries/#gases-energy', label: 'Industrial gases' },
    photo: 'model-cut',
    alt: 'Drawing of the same ship cut into sections, with glowing edges and stacks of plate beside it',
    night: true,
  },
  {
    title: 'Melted and cast',
    text: 'H.M. Steel melts steel in induction furnaces and casts it into billets. Part of the mills’ raw material comes from the family’s own yards, a group director said in 2021.',
    link: { path: 'industries/hm-steel/', label: 'H.M. Steel' },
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
    title: 'Built into a skyline',
    text: 'With cement and bricks, bar becomes homes, schools, towers and bridges. Mostafa-Hakim Housing builds apartments in Chattogram.',
    link: { path: 'industries/#real-estate', label: 'Real estate' },
    photo: 'model-city',
    alt: 'Drawing of a city with towers, brick houses, a school and a bridge',
  },
];
