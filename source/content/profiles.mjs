/**
 * The companies that have a page of their own (industries/<id>/).
 * photo   the large picture at the top
 * real    a photograph beside the history
 * next    the two companies shown at the end of the page
 */
import { imoList } from './companies.mjs';

export const profiles = {
  'hm-steel': {
    next: ['golden-ispat', 'taher-and-company'],
    title: 'H.M. Steel & Industry',
    lead: 'Our newest steel mill, at Juldha, Karnaphuli. It makes billets and rolls them into reinforcing bar.',
    photo: 'mill-hall',
    alt: 'Inside the H.M. Steel mill: a yellow overhead crane above stacks of finished steel bar',
    logo: 'logo-hm-steel',
    website: { url: 'https://hmsteel.com.bd/', label: 'hmsteel.com.bd' },
    facts: [
      ['Production since', 'March 2021'],
      ['Mill', 'Dangarchar, Juldha, Karnaphuli, Chattogram'],
      ['Office', '218 D.T. Road, Dewanhat, Chattogram'],
      ['Telephone', [
        { url: 'tel:+8802333310610', label: '+880 2 333310610' },
        { url: 'tel:+8802333316471', label: '+880 2 333316471' },
      ]],
      ['Email', [{ url: 'mailto:info@hmsteel.com.bd', label: 'info@hmsteel.com.bd' }]],
    ],
    heading: 'History',
    history: [
      'The family has made steel since 1984, when it opened Golden Iron Works. Golden Steel Alloy Works followed in 1987 and Golden Ispat in 2017.',
      'H.M. Steel & Industry came next. The mill was built on 25 acres at Dangarchar, Juldha, and began production in March 2021. The company then gave the combined capacity of H.M. Steel and Golden Ispat as 600,000 tonnes a year.',
    ],
    wide: {
      photo: 'mill-aerial',
      alt: 'The H.M. Steel mill from the air, a long blue hall among fields and trees',
      caption: 'The mill at Juldha, Karnaphuli',
    },
    products: [
      {
        name: 'HM X-PERT B500CWR',
        text: 'Ribbed bar for reinforced concrete.',
        photo: 'testing-machine',
        alt: 'A bar marked HM X-PERT B500CWR in the jaws of a testing machine',
        url: 'https://hmsteel.com.bd/hm-x-pert-b500cwr/',
      },
      {
        name: 'HM Steel B400DWR 60',
        text: 'Ribbed bar, formerly sold as HM Steel 60 Grade.',
        photo: 'steel-bars',
        alt: 'Bundles of finished steel bar stacked in the mill',
        url: 'https://hmsteel.com.bd/hm-steel-b400dwr-60/',
      },
      {
        name: 'Billets',
        text: 'Cast square billets, ready for rolling. A structural mill also makes angles, channels, square bars and flat bars.',
        photo: 'billets',
        alt: 'Red-hot steel billets moving along the rollers',
        url: 'https://hmsteel.com.bd/hm-billets/',
      },
    ],
    quality: {
      title: 'Tested in the mill’s own laboratory',
      text: 'The laboratory has mechanical, metallographic, spectrometric and chemical units. It checks the steel from raw material to finished bar: strength, elongation, bending and hardness.',
      photo: 'testing-lab',
      alt: 'A technician sets a steel bar in a testing machine beside an H.M. Steel sign',
      link: { url: 'https://hmsteel.com.bd/test-report/', label: 'Test reports on hmsteel.com.bd' },
    },
    links: [
      { url: 'https://hmsteel.com.bd/', label: 'Official website' },
      { url: 'https://hmsteel.com.bd/wp-content/uploads/2021/09/HMSTEELbrochure.pdf', label: 'Company brochure (PDF)' },
      { url: 'https://hmsteel.com.bd/distribution-partners-network/', label: 'Dealers and distributors' },
      { url: 'https://hmsteel.com.bd/board-of-directors/', label: 'Board of directors' },
      { url: 'https://www.facebook.com/hmsteelbangladesh', label: 'Facebook' },
    ],
  },

  'golden-ispat': {
    next: ['hm-steel', 'taher-and-company'],
    title: 'Golden Ispat',
    lead: 'Reinforcing bar and billets from Kumira, Sitakunda, since 2017.',
    photo: 'ispat-gate',
    alt: 'The front of Golden Ispat: a blue gate with the red company sign in English and Bengali, the white office with its name board, a tall chimney and the blue mill hall',
    logo: 'logo-golden-ispat',
    website: { url: 'https://goldenispat.com/', label: 'goldenispat.com' },
    facts: [
      ['Founded', '2017'],
      ['Mill', 'Kumira, Sitakunda, Chattogram'],
      ['Office', '218 D.T. Road, Dewanhat, Chattogram'],
    ],
    heading: 'History',
    history: [
      'Golden Ispat was founded in 2017. The automatic mill at Kumira stands on 12 acres. Trial production began that August, and the mill opened in October.',
      'The billets are rolled straight after casting, while they are still hot, so they do not have to be heated again. The company says it was the first in Bangladesh to use this method, called direct hot rolling.',
    ],
    real: {
      photo: 'ispat-factory',
      alt: 'The whole Golden Ispat factory from the side: the white office with its name board, the long mill hall and a blue guard house among green plants',
      caption: 'The whole factory from the side, Kumira',
    },
    wide: {
      photo: 'golden-ispat-bars',
      alt: 'Ribbed steel bars with the name Golden Ispat rolled into them',
      caption: 'Golden Ispat bar, with the name rolled into the steel',
    },
    quote: {
      text: 'The story of Golden Ispat is not an ordinary one. It is the story of a vision.',
      name: 'Mohammad Manjur Alam',
      role: 'Managing Director, Golden Ispat',
      photo: 'managing-director',
      url: 'https://goldenispat.com/message/',
    },
    products: [
      {
        name: 'Golden Ispat B500CWR',
        text: 'Ribbed bar for reinforced concrete, from 8 to 32 mm.',
        url: 'https://goldenispat.com/products/golden-ispat-b500cwr/',
      },
      {
        name: 'Golden Ispat B400DWR',
        text: 'Ribbed bar for reinforced concrete.',
        url: 'https://goldenispat.com/products/golden-ispat-grade-b400dwr/',
      },
      {
        name: 'Billets',
        text: 'Cast square billets, 100 by 100 mm and 3 metres long.',
        url: 'https://goldenispat.com/products/billet/',
      },
    ],
    quality: {
      title: 'ISO certificate, June 2018',
      text: 'On 7 June 2018 Golden Ispat received an ISO 9001:2015 certificate for quality management from the certification body UNICERT.',
      photo: 'iso-award',
      alt: 'The managing director and guests hold up the ISO 9001:2015 certificate at the award ceremony',
      link: { url: 'https://goldenispat.com/test-certificate/', label: 'Test certificates on goldenispat.com' },
    },
    links: [
      { url: 'https://goldenispat.com/', label: 'Official website' },
      { url: 'https://www.youtube.com/watch?v=lBnI_vR8OoE', label: 'Corporate film' },
      { url: 'https://goldenispat.com/distribution-partners-network/', label: 'Dealers and distributors' },
      { url: 'https://goldenispat.com/about-us/board-of-directors/', label: 'Board of directors' },
      { url: 'https://www.facebook.com/goldenispatlimited', label: 'Facebook' },
      { url: 'https://www.youtube.com/@goldenispatlimited', label: 'YouTube' },
    ],
  },

  'taher-and-company': {
    next: ['hm-steel', 'golden-ispat'],
    title: 'Taher & Company',
    lead: 'A ship recycling yard at Sitalpur, Sitakunda, on the coast north of Chattogram.',
    photo: 'yard-court',
    alt: 'The paved court and the light blue building of Taher & Company’s yard, with safety markings on the ground',
    facts: [
      ['Yard', 'Sitalpur, Sitakunda, Chattogram'],
      ['Authorisation', 'BSRB/2025/SRF-015'],
      ['Issued by', 'Bangladesh Ship Recycling Board'],
      ['Valid until', '29 October 2030'],
    ],
    heading: 'The yard',
    wide: {
      photo: 'yard-front',
      alt: 'The wide paved court in front of Taher & Company’s yard, with two ships on the beach behind it',
      caption: 'The front of the yard, with two ships on the beach',
    },
    history: [
      'The family has worked in ship recycling since 1984. At the yard, ships at the end of their working lives are taken apart, and their steel goes back into use. Mohammed Shahin Alam leads this work today.',
      'The Bangladesh Ship Recycling Board has authorised the yard under the Hong Kong Convention, the international treaty on safe ship recycling. The International Maritime Organization includes it in its list of authorised yards.',
      'Our second authorised yard, H.M. Shipping Lines, is also at Sitalpur.',
    ],
    quality: {
      title: 'Safety at the yard',
      text: 'Workers learn the safety rules in the classroom and train together with the fire hose. An eye wash station stands beside the court.',
      more: { path: 'industries/ship-recycling/#safety', label: 'Safety and compliance in our yards' },
      photo: 'yard-drill',
      alt: 'Workers in helmets and orange suits aim a fire hose across Taher & Company’s yard',
    },
    links: [
      { url: imoList, label: 'List of authorised yards, International Maritime Organization (PDF)' },
      { url: 'https://bsrb.gov.bd/', label: 'Bangladesh Ship Recycling Board' },
    ],
    more: { path: 'industries/ship-recycling/', label: 'More about ship recycling' },
  },

  'mostafa-hakim-housing': {
    next: ['hm-steel', 'taher-and-company'],
    title: 'Mostafa-Hakim Housing & Real Estate',
    lead: 'Apartment buildings and residential areas in Chattogram.',
    photo: 'valley',
    alt: 'Mostafa Hakim Valley: a nine-storey apartment building in blue-grey and cream, seen over trees and a railway line',
    logo: 'logo-mostafa-hakim',
    website: { url: 'https://mostafahakim.com/', label: 'mostafahakim.com' },
    facts: [
      ['Company', 'Alhaj Mostafa-Hakim Housing & Real Estate Limited'],
      ['Office', '218 D.T. Road, Dewanhat, Chattogram'],
      ['Member of', 'Real Estate & Housing Association of Bangladesh'],
    ],
    heading: 'The company',
    history: [
      'The family business began in 1960 as a construction firm, and property is still one of its fields.',
      'The company developed the Mostafa-Hakim Bagan Bari Residential Area in North Kattali, where Mostafa Hakim Valley stands. It also builds on North Ice Factory Road and on P.C. Road.',
    ],
    real: {
      photo: 'valley-street',
      alt: 'Looking up at Mostafa Hakim Valley: blue-grey and cream walls, balconies and a red stairwell against a pale sky',
      caption: 'Mostafa Hakim Valley from the street, Bagan Bari',
    },
    projects: [
      { name: 'Mostafa Hakim Valley', place: 'Bagan Bari, North Kattali', text: '90 apartments.', photo: 'project-valley', status: 'Finished' },
      { name: 'T.M. Tower', place: 'North Ice Factory Road', text: 'Apartments.', photo: 'project-tm-tower', status: 'Handed over' },
      { name: 'Mostafa Hakim Garden View', place: 'Bagan Bari, North Kattali', text: 'An apartment building.', photo: 'project-garden-view', status: 'Upcoming' },
      { name: 'Mostafa Hakim City Heights', place: 'P.C. Road, Saraipara', text: 'Two buildings of ten storeys and one of eighteen.', photo: 'project-city-heights', status: 'Upcoming' },
    ],
    links: [
      { url: 'https://mostafahakim.com/', label: 'Official website' },
      { url: 'https://www.rehab-bd.org/member-details/1127', label: 'Member page, Real Estate & Housing Association' },
      { url: 'https://www.facebook.com/pages/Alhaj-Mostafa-Hakim-Housing-Real-Estate-Ltd/679856478750202', label: 'Facebook' },
    ],
  },
};
