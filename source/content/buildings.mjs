/**
 * The buildings of Mostafa-Hakim Housing, in two groups. On a laptop the pictures of a group
 * are shown whole and equally high.
 * small   true if the pictures are small ones: they then take about half of the width
 * photo   name in images.json and description
 * name, place, text   what stands below the picture
 */
export const buildings = [
  {
    title: 'Finished',
    pictures: [
      {
        photo: ['mostafa-hakim-valley', 'Looking up at Mostafa Hakim Valley: a white apartment building of eight floors with wide balconies'],
        name: 'Mostafa Hakim Valley',
        place: 'Bagan Bari, North Kattali',
        text: '90 apartments.',
      },
      {
        photo: ['bagan-bari-street', 'Looking up at an apartment building with blue-grey and cream walls, balconies and a red stairwell'],
        name: 'Apartment buildings',
        place: 'Bagan Bari, North Kattali',
      },
      {
        photo: ['project-tm-tower', 'Drawing of T.M. Tower: a slim apartment tower in light blue, cream and dark red above two floors of green glass'],
        name: 'T.M. Tower',
        place: 'North Ice Factory Road',
        text: 'Apartments, handed over.',
      },
    ],
  },
  {
    title: 'Upcoming',
    small: true,
    pictures: [
      {
        photo: ['project-garden-view', 'Drawing of Mostafa Hakim Garden View: an apartment building of seven floors with brick-red walls between its balconies'],
        name: 'Mostafa Hakim Garden View',
        place: 'Bagan Bari, North Kattali',
        text: 'An apartment building.',
      },
      {
        photo: ['project-city-heights', 'Drawing of Mostafa Hakim City Heights: a white front with red balconies above a glass hall'],
        name: 'Mostafa Hakim City Heights',
        place: 'P.C. Road, Saraipara',
        text: 'Two buildings of ten storeys and one of eighteen.',
      },
    ],
  },
];

/** Which of the pictures are not photographs. */
export const drawings = 'T.M. Tower, Garden View and City Heights are shown as drawings.';

export const projects = { url: 'https://mostafahakim.com/ongoing-projects/', label: 'Projects and floor areas on mostafahakim.com' };
