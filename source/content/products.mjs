/** What the companies make. Sizes and strengths as the companies publish them. */

/** Golden Ispat B500CWR, in millimetres: https://goldenispat.com/products/golden-ispat-b500cwr/ */
export const barSizes = [8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32];
export const barUrl = 'https://goldenispat.com/products/golden-ispat-b500cwr/';

export const steelProducts = [
  {
    name: 'HM X-PERT B500CWR',
    maker: 'H.M. Steel',
    text: 'Ribbed bar for reinforced concrete.',
    photo: 'testing-machine',
    alt: 'A bar marked HM X-PERT B500CWR in the jaws of a testing machine',
    url: 'https://hmsteel.com.bd/hm-x-pert-b500cwr/',
  },
  {
    name: 'HM Steel B400DWR 60',
    maker: 'H.M. Steel',
    text: 'Ribbed bar, formerly sold as HM Steel 60 Grade.',
    photo: 'steel-bars',
    alt: 'Bundles of finished steel bar stacked in the mill',
    url: 'https://hmsteel.com.bd/hm-steel-b400dwr-60/',
  },
  {
    name: 'Golden Ispat B400DWR',
    maker: 'Golden Ispat',
    text: 'Ribbed bar with a yield strength of at least 420 megapascals and a tensile strength of at least 620.',
    photo: 'golden-ispat-bars',
    alt: 'Ribbed steel bars with the words Golden Ispat B400DWR rolled into them',
    url: 'https://goldenispat.com/products/golden-ispat-grade-b400dwr/',
  },
  {
    name: 'Billets',
    maker: 'H.M. Steel and Golden Ispat',
    text: 'Cast square billets, 100 by 100 mm and 3 metres long.',
    photo: 'billets',
    alt: 'Red-hot steel billets moving along the rollers',
    url: 'https://hmsteel.com.bd/hm-billets/',
  },
  {
    name: 'Angles, channels and flats',
    maker: 'H.M. Steel',
    text: 'Structural steel: angles, channels, square bars and flat bars.',
    url: 'https://hmsteel.com.bd/products/',
  },
];

export const moreProducts = [
  { name: 'Oxygen', text: 'For hospitals, for industry and for cutting metal.', makers: ['golden-oxygen', 'hm-oxygen'] },
  { name: 'Liquefied petroleum gas', text: null, makers: ['golden-lpg'] },
  { name: 'Yarn, polyester and towels', text: null, makers: ['eagle-star-textile'], photo: ['yarn', 'Three cones of white yarn'] },
  { name: 'Spun jute', text: null, makers: ['mutual-jute-spinners'] },
  { name: 'Apartments and building plots', text: null, makers: ['mostafa-hakim-housing'] },
];
