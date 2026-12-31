/**
 * The scenes of the opening on the front page. The pictures lie in assets/img/film/:
 * a wide cut, a tall cut for phones, and a small map that gives the picture depth.
 *
 * size    width and height of the whole photograph
 * camera  how far the camera moves sideways, up and forward, and the depth it turns about
 * flow    things that run: speed, reach, and the slope of their way
 * live    shimmer of what runs, sway of palms and loads, drift of clouds, cloud shadows
 * wide    widths of the files, the part of the photograph in the cut, the point to keep in view
 */
export const film = [
  {
    id: 'aerial',
    place: 'H.M. Steel, Juldha, Karnaphuli',
    path: 'industries/hm-steel/',
    alt: 'The H.M. Steel mill from the air: a long blue hall with HM Steel painted on the roof, among fields and trees',
    size: [2500, 1406],
    camera: [0.035, 0.006, 0.12, 0.35],
    live: [0, 0, 0, 0.3],
    push: 0.07,
    wide: { widths: [2000, 1400], rect: [0, 0.0284, 1, 0.9716], focus: [0.44, 0.52] },
    tall: { widths: [1000, 760], rect: [0.244, 0, 0.478, 1], focus: [0.5, 0.5] },
  },
  {
    id: 'line',
    place: 'The rolling line at H.M. Steel',
    path: 'industries/hm-steel/',
    alt: 'Glowing steel runs through the blue rolling stands at H.M. Steel',
    size: [1200, 819],
    camera: [0.018, 0.004, 0.05, 0.5],
    flow: [0.42, 0.05, 0.62, -0.57],
    live: [0.9, 0, 0, 0],
    push: 0.03,
    wide: { widths: [1200], rect: [0, 0.0733, 1, 0.8913], focus: [0.5, 0.5] },
    tall: { widths: [696], rect: [0.1, 0, 0.58, 1], focus: [0.5, 0.55] },
  },
  {
    id: 'hall',
    place: 'The finishing hall at H.M. Steel',
    path: 'industries/hm-steel/',
    alt: 'A yellow overhead crane above stacks of finished steel bar in the H.M. Steel mill',
    size: [1700, 1135],
    camera: [0.02, 0.004, 0.08, 0.35],
    live: [0, 0.0035, 0, 0],
    push: 0.05,
    wide: { widths: [1700], rect: [0, 0.0617, 1, 0.8899], focus: [0.55, 0.5] },
    tall: { widths: [900], rect: [0.4324, 0, 0.5676, 1], focus: [0.5, 0.5] },
  },
  {
    id: 'drill',
    place: 'Fire drill at a ship recycling yard',
    path: 'sustainability/',
    alt: 'Workers in helmets and orange suits train with a fire hose at one of the family’s ship recycling yards',
    size: [1600, 1200],
    camera: [0.02, 0.004, 0.06, 0.3],
    flow: [2.2, 0.05, -0.745, 0],
    live: [0.5, 0.0045, 0.03, 0],
    push: 0.05,
    wide: { widths: [1600], rect: [0, 0.1792, 1, 0.7792], focus: [0.55, 0.6] },
    tall: { widths: [765], rect: [0.205, 0.25, 0.4781, 0.75], focus: [0.5, 0.5] },
  },
  {
    id: 'college',
    place: 'Al-Haj Mostafa Hakim Degree College',
    path: 'community/#college',
    alt: 'The five-storey buildings of Al-Haj Mostafa Hakim Degree College around a paved court',
    size: [2000, 1278],
    camera: [0.016, 0.01, 0.12, 0.3],
    live: [0, 0, 0, 0.18],
    push: 0.06,
    wide: { widths: [1800], rect: [0, 0, 1, 0.9311], focus: [0.6, 0.4] },
    tall: { widths: [950], rect: [0.425, 0, 0.543, 1], focus: [0.55, 0.35] },
  },
];
