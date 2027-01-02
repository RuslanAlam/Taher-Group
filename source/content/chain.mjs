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
    text: 'Our example is a very large crude carrier, 340 metres long. She was beached at one of our ship recycling facilities, the H.M. yard at Chattogram.',
    link: { path: 'industries/ship-recycling/', label: 'The Atban and our yards' },
    photo: 'atban',
    alt: 'The bow of the tanker Atban on the beach, with a deep blue band above a pale grey hull and two anchor chains',
  },
  {
    id: 'yard',
    name: 'Yard',
    title: 'Taken apart, part by part',
    text: 'The yard cuts her down with machines and heavy equipment. Cranes gather the parts, which are cut into plates and stored by size until they are loaded.',
    link: { path: 'industries/ship-recycling/#process', label: 'The recycling process' },
    photo: 'chain-yard',
    alt: 'The Atban at dusk, cut into sections: a green Kobelco crane holds a block of her hull in the air, torches glow at the cuts, and plates are stacked on the sand',
    night: true,
  },
  {
    id: 'trucks',
    name: 'Trucks',
    title: 'Our own trucks carry it',
    text: 'DAB is our own carrier, with more than 200 trucks. They take the parts from the yard to the steel mills.',
    link: { path: 'industries/logistics/', label: 'Our trucks' },
    photo: 'chain-truck',
    alt: 'A yellow DAB truck loaded with steel plates, in front of the half dismantled ship and a green Kobelco crane',
  },
  {
    id: 'steel',
    name: 'Steel',
    title: 'Our mills melt it',
    text: 'The steel goes to H.M. Steel and Golden Ispat, and we supply other steel mills as well. It is melted and cast into long billets.',
    link: { path: 'industries/steel/', label: 'Our steel mills' },
    photo: 'rolling-line',
    alt: 'A glowing line of steel runs between the blue and green machines of the mill, with sparks below it',
    night: true,
  },
  {
    id: 'bars',
    name: 'Bars',
    title: 'The finished steel comes out',
    text: 'The glowing billets run through the rolling mill and come out as ribbed bar, ready for building.',
    link: { path: 'products/#bar', label: 'Reinforcing bar' },
    photo: 'golden-ispat-bars',
    alt: 'Ribbed steel bars side by side, one with the words Golden Ispat B400DWR G60 12 rolled into it',
    night: true,
  },
  {
    id: 'homes',
    name: 'Homes',
    title: 'It goes into our real estate',
    text: 'The bar becomes the frame of our own buildings, such as these apartments at Bagan Bari, by Mostafa-Hakim Housing.',
    link: { path: 'industries/real-estate/', label: 'Our buildings' },
    photo: 'bagan-bari',
    alt: 'A long apartment building in blue-grey with yellow stair towers, beside a railway line',
  },
];
