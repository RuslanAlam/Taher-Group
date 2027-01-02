/*
 * "From our ship to our skyline": how the companies work together, shown with their own photographs.
 * The photograph of the Atban comes apart into steel plates, a DAB truck takes them to the mill, they
 * melt at H.M. Steel, come back as Golden Ispat bar and become a building of Mostafa-Hakim Housing.
 *
 * It is drawn live with WebGL 2, without a library. Each plate carries its own piece of the photograph,
 * laid on a model of the ship in her true size (340 metres) that was fitted to the picture; the bars and
 * the walls are pieces of their photographs in the same way.
 *
 * The reader chooses: a button plays it like a film, and scrolling moves it on step by step. It also follows
 * the names of the steps and the keyboard. Without this file, without 3D graphics, or for readers who have asked for less movement, the same steps
 * stand on the page as text with still pictures.
 */
(() => {
  const chain = document.querySelector('[data-chain]');
  if (!chain || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stage = chain.querySelector('.chain-stage');
  const head = chain.querySelector('.chain-head');
  const steps = [...chain.querySelectorAll('.chain-step')];
  const ways = chain.querySelector('.chain-ways'), [watch, scroll] = ways.querySelectorAll('button');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const gl = window.graphics?.(canvas, 'webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
  if (!gl) return;
  const LIMIT = 40; // milliseconds: a device that needs longer for one frame gets a smaller picture
  const small = Math.min(screen.width, screen.height) < 700;

  /* ---------- small helpers ---------- */

  const { PI, sin, cos, min, max, abs, hypot, floor, round } = Math;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
  const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const span = (x, a, b) => ease((x - a) / (b - a));
  const add = (a, b, t = 1) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
  const sub = (a, b) => add(a, b, -1);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => {
    const l = hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  let state = 11;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const spread = (a) => (random() - 0.5) * 2 * a;
  /** A value between the points [x, y] of a line. */
  const along = (points, x) => {
    const i = clamp(points.findIndex(([at]) => at > x), 1, points.length - 1) || points.length - 1;
    const k = x > points.at(-1)[0] ? points.length - 1 : i, [x0, y0] = points[k - 1], [x1, y1] = points[k];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  };
  /** The turn that puts the axes x, y, z on the three given directions. */
  const turnTo = (x, y, z) => {
    const t = x[0] + y[1] + z[2];
    if (t > 0) {
      const s = Math.sqrt(t + 1) * 2;
      return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4];
    }
    if (x[0] > y[1] && x[0] > z[2]) {
      const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
      return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s];
    }
    if (y[1] > z[2]) {
      const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
      return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s];
    }
    const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
    return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
  };
  const about = (axis, angle) => [...axis.map((c) => c * sin(angle / 2)), cos(angle / 2)];
  const both = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
  const spin = (q, v) => {
    const t = cross(q, cross(q, v).map((c, i) => c + q[3] * v[i]));
    return [v[0] + 2 * t[0], v[1] + 2 * t[1], v[2] + 2 * t[2]];
  };
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], STILL = [0, 0, 0, 1], HERE = { q: STILL, t: [0, 0, 0] };

  /* ---------- the ship in her true size ----------
   * Metres: x runs from the stern (-336) to the stem (0), y upwards from the sand, z to starboard.
   * The curves of her deck, of the line where blue meets grey, and of her bottom were fitted to the photograph,
   * together with the place of the camera: 204 metres in front of her, 5.5 metres above the sand. */

  const SHIP = { f: 6532, u: 1200, v: 1136.8, turn: 0.189, at: [204, 5.49, -54.09] };
  const HALF = 28, LENGTH = 336, TOP = 32.42, LINE = 21.52;
  const curve = (run, n, m, from) => (t) => {
    const s = clamp(t);
    return [from - run * s - max(t - 1, 0) * (LENGTH - run + from), HALF * (1 - (1 - s) ** n) ** (1 / m)];
  };
  const deckLine = curve(140, 3.019, 1.632, 0), paintLine = curve(138.6, 5, 1, -6.5), keelLine = curve(174.5, 2.13, 2.23, 4);
  /** A point of the hull: t from the stem (0) round the bow (1) to the stern (2), height y, side -1 is port. */
  const hull = (t, y, side = -1) => {
    const [xp, bp] = paintLine(t);
    let x, b;
    if (y >= LINE) {
      const u = (y - LINE) / (TOP - LINE);
      const [xd, bd] = deckLine(t);
      x = mix(xp, xd, min(u, 1));
      b = mix(bp, bd, min(u, 1) ** 0.9);
    } else {
      const v = 1 - (1 - max(y, 0) / LINE) ** 2.2;
      const [xk, bk] = keelLine(t);
      x = mix(xk, xp, v);
      b = mix(bk * 0.93, bp, v);
    }
    return [x, y, side * b * (side > 0 ? 1.07 : 1)];
  };
  const lookX = -cos(SHIP.turn), lookZ = sin(SHIP.turn);
  const SCALE = 0.05; // one metre on the beach
  /** From the beach into the space of the camera. */
  const seen = ([x, y, z]) => {
    const dx = x - SHIP.at[0], dz = z - SHIP.at[2];
    return [(-lookZ * dx + lookX * dz) * SCALE, (y - SHIP.at[1]) * SCALE, -(lookX * dx + lookZ * dz) * SCALE];
  };
  const seenTurn = turnTo([-lookZ, 0, -lookX], Y, [lookX, 0, -lookZ]);
  /** Where a point of the beach is in the picture of the ship, 0 to 1. */
  const onShip = (point) => {
    const [x, y, z] = seen(point);
    const u = SHIP.u - (SHIP.f * x) / z, v = SHIP.v + (SHIP.f * y) / z;
    return [(u / 3.26087 - 108) / 560, (v / 3.26087 - 10) / 400];
  };

  /* ---------- the pieces ----------
   * A place is { p: centre, s: half its size, q: its turn, round, heat } with the way there: start and length as shares
   * of the change before it, and the height of the arc. `at` says where it is: HOME on the ship, THERE on the beach,
   * ON the truck, SEEN in the space of the camera, or HUNG on the hook of the crane. A piece has one place for each
   * step that it is part of. */

  const RUST = 0, PAINT = 1, BAR = 2, WALL = 3;
  const HOME = -1, THERE = 0, ON = 1, SEEN = 2, HUNG = 3;
  const NEVER = 9; // a start that is not reached: the piece stays
  const place = (p, s, more = {}) => ({ p, s, q: STILL, round: 0, heat: 0, start: 0, length: 1, arc: 0, at: THERE, ...more });
  /** Halves of the two sides of a surface between four corners (lower left, lower right, upper left, upper right), and how it is twisted. */
  const surface = (a, b, c, d) => [(i) => b[i] - a[i] + d[i] - c[i], (i) => c[i] - a[i] + d[i] - b[i], (i) => a[i] - b[i] - c[i] + d[i]].map((f) => a.map((_, i) => f(i) / 4));
  const middle = (...points) => points[0].map((_, i) => points.reduce((sum, p) => sum + p[i], 0) / points.length);
  /** A plate between four corners: along x, up y, outside z. `bend` fits it to its neighbours as long as it is in its place. */
  const plate = (corners, thick) => {
    const [right, up, twist] = surface(...corners), x = unit(right), z = unit(cross(right, up)), y = cross(z, x);
    return place(middle(...corners), [hypot(...right), dot(up, y), thick], { q: turnTo(x, y, z), bend: [dot(up, x), dot(twist, x), dot(twist, y), dot(twist, z)] });
  };

  const CUTS = [-36, -80, -132, -188, -250]; // where the torches cut her into sections
  const SLIDES = [20, 5, -10, -25, -40, -56]; // how far the sections are drawn apart, in metres
  const ROWS = 12, HIGH = 2.66; // the plates: one row of them holds her name, and it stays on the bow
  /** The hull as one line of columns: below 0 on the starboard bow, above 0 on the port side. */
  const skinAt = (t, y, inside = 0) => {
    const side = t < 0 ? 1 : -1, [x, , z] = hull(abs(t), y, side);
    if (!inside) return [x, y, z];
    const way = unit(sub(hull(abs(t) + 0.004, y, side), hull(max(abs(t) - 0.004, 0.0005), y, side)));
    const square = [-way[2], 0, way[0]];
    return add([x, y, z], square, dot(square, [min(x - 8, -70) - x, 0, -z]) > 0 ? inside : -inside);
  };
  const columnsOf = (width) => {
    const walk = (side, most) => {
      const at = [];
      let before = hull(0, 15, side), gone = 0, next = width(0) / 2;
      for (let t = 0.0002; t <= most; t += t < 0.02 ? 0.0002 : t < 1 ? 0.0008 : 0.002) {
        const here = hull(t, 15, side);
        gone += hypot(...sub(here, before));
        before = here;
        if (gone < next) continue;
        at.push(side > 0 ? -t : t);
        next += width(here[0]);
      }
      return at;
    };
    return [...walk(1, 0.32).reverse(), ...walk(-1, 2), 2];
  };
  const sectionOf = (t) => (t < 0 ? 0 : CUTS.filter((x) => hull(t, 15)[0] < x).length);
  const cutAt = [...CUTS, 0].map(() => 1); // the column where each cut runs, and the one behind the block that the crane takes

  const buildShip = (covered) => {
    const pieces = [];
    const columns = columnsOf((x) => (x > -80 ? 2.9 : mix(3, 7.5, clamp((-80 - x) / 150))));
    for (let i = 0; i + 1 < columns.length; i++) {
      const t0 = columns[i], t1 = columns[i + 1], section = sectionOf((t0 + t1) / 2);
      const before = i ? sectionOf((columns[i - 1] + t0) / 2) : section, after = i + 2 < columns.length ? sectionOf((t1 + columns[i + 2]) / 2) : section;
      if (before !== section) cutAt[before] = t0;
      for (let j = 0; j < ROWS + 6; j++) {
        // above the deck the pieces carry what stands at its edge; the mask of the photograph cuts them out
        const y0 = j * HIGH, y1 = y0 + HIGH;
        const corners = [skinAt(t0, y0), skinAt(t1, y0), skinAt(t0, y1), skinAt(t1, y1)];
        if (i + 2 === columns.length) for (const k of [1, 3]) corners[k] = add(corners[k], sub(corners[k], corners[k - 1]));
        const at = plate(corners, 0.1), seenAt = corners.map(onShip), skin = [...middle(...seenAt), ...surface(...seenAt).flat()];
        if (!covered(skin)) continue;
        // the torch goes down along the edge where a section ends
        const cut = before !== section ? [-1, before] : after !== section ? [1, section] : [0, 0];
        pieces.push({ kind: PAINT, skin, ship: { ...at, at: HOME }, section, cut, i, j, from: t0, to: t1, low: y0 / TOP, high: y1 / TOP });
      }
    }
    // her second hull, two metres inside the first, bare and rusty; its skin is measured in metres
    const inner = columnsOf((x) => (x > -80 ? 5.8 : 11));
    let run = 0;
    for (let i = 0; i + 1 < inner.length; i++) {
      const t0 = inner[i], t1 = inner[i + 1], wide = hypot(...sub(skinAt(t1, 15, 2.4), skinAt(t0, 15, 2.4)));
      for (let j = 0; j < 6; j++) {
        const y0 = j * 5 + 1.2, y1 = y0 + 5, corners = [skinAt(t0, y0, 2.4), skinAt(t1, y0, 2.4), skinAt(t0, y1, 2.4), skinAt(t1, y1, 2.4)];
        if (!corners.every((corner) => covered([...onShip(corner), 0, 0, 0, 0]))) continue; // it would look out from behind the first
        const at = plate(corners, 0.1);
        pieces.push({ kind: RUST, skin: [run + wide / 2, y0 + 2.5, wide / 2, 0, 0, 2.5], ship: { ...at, at: HOME }, section: sectionOf((t0 + t1) / 2), low: y0 / TOP, high: y1 / TOP });
      }
      run += wide;
    }
    // the walls across her, seen where she is cut open
    const half = (x, y) => {
      let a = 0, b = 2;
      for (let k = 0; k < 24; k++) hull((a + b) / 2, y)[0] > x ? (a = (a + b) / 2) : (b = (a + b) / 2);
      return max(1, abs(hull(a, y)[2]) - 2.6);
    };
    CUTS.forEach((x, k) => {
      for (const [from, section] of [[x - 1.4, k + 1], [x + 1.4, k]])
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 6; j++) {
            const y0 = j * 5.1 + 0.6, [w0, w1] = [y0, y0 + 5.1].map((y) => half(from, y) / 4);
            const at = plate([[from, y0, (i - 3) * w0], [from, y0, (i - 4) * w0], [from, y0 + 5.1, (i - 3) * w1], [from, y0 + 5.1, (i - 4) * w1]], 0.1);
            pieces.push({ kind: RUST, skin: [(i - 3.5) * w0, y0 + 2.55, w0 / 2, 0, 0, 2.55], ship: { ...at, at: HOME }, section, low: y0 / TOP, high: (y0 + 5.1) / TOP });
          }
    });
    return pieces;
  };

  /* ---------- the crane ----------
   * A crawler crane in the green of the Japanese maker that the yard works with. The tracks and the upper part that turns on
   * them are one shape (chain/crane.json); the light of the day and of the evening was worked out for it beforehand and lies
   * on it as a picture. What is thin, such as the boom, the ropes and the rails, is made of straight parts between two points.
   * Each point belongs to the tracks, the house, the boom, the hook or the load, and moves with it. The measures are metres;
   * the house and the boom look along x. */

  const CRANE = { at: [-16, 0, -50], road: 0.628, size: 1.3, high: 0.42, foot: [2.02, 4.51], long: 59.8 }; // road: the way it comes, from x towards z; high: how far the house is lifted onto the tracks
  const LAMP = [0.855, 0.415, 0.311]; // where the lamp of the yard stands that lights it in the evening
  const BLOCK = { wide: 6, row: 8, deep: 3.4, slings: 4.6, hook: null }; // the plates beside the first cut, from this row upwards
  const TRACKS = 0, HOUSING = 1, BOOM = 2, HOOK = 3, LOAD = 4;

  /** The frames and the decks behind the plates of the block; they are seen when it hangs in the air. */
  const frameBlock = (columns) => {
    const pieces = [], low = BLOCK.row * HIGH, steel = (corners, u, v, wide, high) => pieces.push({
      kind: RUST, skin: [u, v, wide, 0, 0, high], ship: { ...plate(corners, 0.05), at: HOME }, section: 1, block: true, low: 0.66, high: 1,
    });
    const between = (t0, t1, y0, y1, in0, in1, ...skin) => steel([skinAt(t0, y0, in0), skinAt(t1, y0, y0 === y1 ? in0 : in1), skinAt(t0, y1, y0 === y1 ? in1 : in0), skinAt(t1, y1, in1)], ...skin);
    columns.forEach((t, i) => {
      for (const y of [low, low + 2 * HIGH]) between(t, t, y, y + 2 * HIGH, 0.15, BLOCK.deep, i * 2.3, y, BLOCK.deep / 2, HIGH);
      if (i % 2 || i + 2 >= columns.length) return;
      for (const y of [low + 0.1, low + 3.6, low + 7.1, TOP - 0.2]) between(t, columns[i + 2], y, y, 0.1, BLOCK.deep, i * 2.9, 14, 2.9, BLOCK.deep / 2);
      for (const y of [low, low + 2 * HIGH]) between(t, columns[i + 2], y, y + 2 * HIGH, BLOCK.deep, BLOCK.deep, i * 2.9, y, 2.9, HIGH);
    });
    return pieces;
  };

  const buildCrane = () => {
    const parts = [], GREEN = [0.006, 0.3, 0.27], YELLOW = [0.5, 0.31, 0.06], DARK = [0.032, 0.032, 0.036], PALE = [0.38, 0.41, 0.4], BELT = [0.3, 0.45, 0.45];
    const sized = ([x, y, z, on]) => (on < HOOK ? [x * CRANE.size, y * CRANE.size, z * CRANE.size, on] : [x, y, z, on]);
    const part = (from, to, wide, high, colour, round_ = 0, lamp = 0) => {
      const size = from[3] < HOOK ? CRANE.size : 1;
      parts.push({ from: sized(from), to: sized(to), wide: wide * size, high: high * size, colour, round_, lamp });
    };
    const box = (on, [x0, x1], [y0, y1], [z0, z1], colour, lamp) => part([x0, (y0 + y1) / 2, (z0 + z1) / 2, on], [x1, (y0 + y1) / 2, (z0 + z1) / 2, on], (z1 - z0) / 2, (y1 - y0) / 2, colour, 0, lamp);
    const line = (from, to, thick, colour) => part(from, to, thick, thick, colour, 1);
    const onHouse = (a, b, thick, colour) => line([a[0], a[1] + CRANE.high, a[2], HOUSING], [b[0], b[1] + CRANE.high, b[2], HOUSING], thick, colour);
    // the rails round the walkway, the ladder, and what is fixed to the cab
    for (const z of [-2.76, -1.3]) {
      for (const y of [4.84, 5.38]) onHouse([-4.7, y, z], [0.6, y, z], 0.026, PALE);
      for (let k = 0; k < 7; k++) onHouse([-4.7 + k * 0.883, 4.3, z], [-4.7 + k * 0.883, 5.38, z], 0.026, PALE);
    }
    for (const x of [-4.7, 0.6]) for (const y of [4.84, 5.38]) onHouse([x, y, -2.76], [x, y, -1.3], 0.026, PALE);
    for (const x of [-4.34, -3.82]) onHouse([x, 1.95, -2.98], [x, 5.35, -2.98], 0.028, PALE);
    for (let k = 0; k < 10; k++) onHouse([-4.34, 2.15 + k * 0.3, -2.98], [-3.82, 2.15 + k * 0.3, -2.98], 0.02, PALE);
    for (const z of [-2.7, -1.66]) onHouse([1.3, 4.95, z], [3.1, 4.95, z], 0.02, PALE);
    onHouse([3.5, 3.9, -2.84], [3.75, 3.75, -3.01], 0.02, PALE);
    onHouse([3.62, 1.9, -2.9], [3.48, 3.4, -2.9], 0.022, PALE);
    for (const z of [-2.62, -1.74]) box(HOUSING, [3.3, 3.42], [5.04, 5.2], [z - 0.1, z + 0.1], [1, 0.9, 0.7], 1);
    // the ropes that hang from the head of the leaning frame
    for (const s of [-1, 1]) {
      for (let k = 0; k < 5; k++) onHouse([-6.35 + 0.05 * k, 13.3, s * (0.18 + 0.11 * k)], [-6.45 + 0.13 * k, 2.5, s * (0.16 + 0.13 * k)], 0.016, DARK);
      onHouse([-5.9, 12.4, 0.5 * s], [-4.2, 4.2, 0.62 * s], 0.016, DARK);
    }
    // the boom: four tubes, a zigzag on each side, double frames where two lengths meet, and the long belt of the walkway
    const LONG = CRANE.long / CRANE.size, half = (x) => (x < 7.5 ? mix(0.32, 1.38, x / 7.5) : x > LONG - 7 ? mix(1.38, 0.6, (x - LONG + 7) / 7) : 1.38);
    const corner = (x, i) => [x, half(x) * (i & 1 ? 1 : -1), half(x) * (i & 2 ? 1 : -1), BOOM], SIDES = [[0, 1], [1, 3], [3, 2], [2, 0]], JOINTS = [7.5, 16.5, 25.5, 34.5, LONG - 7];
    const shade = (i, j) => GREEN.map((c) => c * (i & j & 2 ? 0.6 : (i | j) & 2 ? 0.8 : 1)); // the side behind gets less of the sky
    for (let i = 0; i < 4; i++) for (const [a, b] of [[0, 7.5], [7.5, LONG - 7], [LONG - 7, LONG]]) line(corner(a, i), corner(b, i), 0.125, shade(i, i));
    const cells = [0, 2.2, 4.3, 6, 7.1];
    for (let j = 0; j < 4; j++) for (let n = 0; n < 7; n++) cells.push(mix(JOINTS[j] + 0.35, JOINTS[j + 1] - 0.35, n / 6));
    cells.push(LONG - 6.6, LONG - 4.6, LONG - 2.6, LONG - 0.9);
    for (let n = 0; n + 1 < cells.length; n++) for (const [i, j] of SIDES) line(corner(cells[n], n % 2 ? i : j), corner(cells[n + 1], n % 2 ? j : i), 0.05, shade(i, j));
    for (const [i, j] of SIDES) {
      for (const x of JOINTS) for (const e of [-0.35, 0.35]) line(corner(x + e, i), corner(x + e, j), 0.066, shade(i, j));
      for (const x of [0.15, LONG]) line(corner(x, i), corner(x, j), 0.09, shade(i, j));
    }
    part([3, 1.47, -0.78, BOOM], [LONG - 4, 1.47, -0.78, BOOM], 0.27, 0.03, BELT, 0, -1);
    part([LONG + 0.2, 0, -0.55, BOOM], [LONG + 0.2, 0, 0.55, BOOM], 0.62, 0.62, DARK, 1);
    box(BOOM, [LONG + 0.5, LONG + 0.9], [0.5, 0.9], [-0.2, 0.2], [1, 0.1, 0.04], 1);
    for (const s of [-1, 1]) {
      // the struts that keep it from falling back, and the ropes that hold it, with the links between their lengths
      line([7.2, 1.3, 1.25 * s, BOOM], [-3.3, 4.5 + CRANE.high, 1.1 * s, HOUSING], 0.15, GREEN);
      for (const z of [0.55, 0.75]) {
        const ends = [[-6.25, 13.95 + CRANE.high, z * s, HOUSING], [LONG - 0.6, 0.6, z * s * 0.8, BOOM]];
        line(...ends, 0.034, DARK);
        for (let k = 0; k < 6; k++) for (const e of [0, 0.014]) part(...ends, 0.085, 0.085, DARK, 1, -2.07 - k * 0.165 - e);
      }
      for (const x of [-0.3, 0.3]) {
        line([LONG + 0.2 + x, 0, 0.3 * s, BOOM], [x * 1.3, 2.2, 0.35 * s, HOOK], 0.028, DARK);
        line([0, 0, 0, HOOK], [x * 21, -BLOCK.slings - 0.5, 0.9 * s, LOAD], 0.05, DARK);
      }
    }
    line([-2.5, 3.5 + CRANE.high, 0.3, HOUSING], [LONG, 0.9, 0.2, BOOM], 0.022, DARK);
    // the hook block: two long cheeks with the wheels of the ropes between them, and the neck that the hook turns in
    for (const z of [-0.4, 0.2]) part([0, 1.66, z, HOOK], [0, 1.66, z + 0.2, HOOK], 0.62, 1.02, YELLOW, 1);
    for (const [y, r] of [[2.08, 0.56], [1.3, 0.5]]) part([0, y, -0.2, HOOK], [0, y, 0.2, HOOK], r, r, DARK, 1);
    for (const y of [2.08, 1.3]) part([0, y, -0.47, HOOK], [0, y, 0.47, HOOK], 0.15, 0.15, DARK, 1);
    part([0, 0.35, 0, HOOK], [0, 0.95, 0, HOOK], 0.24, 0.24, DARK, 1);
    for (const [a, b] of [[[0, 0.6], [0, 0.1]], [[0, 0.1], [0.3, -0.15]], [[0.3, -0.15], [0.05, -0.4]], [[0.05, -0.4], [-0.3, -0.15]]]) line([...a, 0, HOOK], [...b, 0, HOOK], 0.12, DARK);
    return parts;
  };

  /** How the crane stands at a moment: a turn and a point in metres for each of its parts, how far the slings are
   * open, and how far the block has come from its place on the ship. */
  const craneAt = (k, go, time) => {
    const come = k ? 1 : span(go, 0, 0.34), free = k ? 1 - span(go, 0.3, 0.44) : span(go, 0.66, 1); // free: it can swing
    const road = [cos(CRANE.road), 0, sin(CRANE.road)], left = -46 * (1 - come), base = add(CRANE.at, road, left);
    const air = [SLIDES[1] + 2.5, 9.6, -6], ground = [16.6, BLOCK.row * -HIGH + 1.4, -8];
    let way, yaw;
    if (!k) {
      way = [SLIDES[1] * ease((go - 0.6) / 0.36) + 2.5 * span(go, 0.66, 1), 9.6 * span(go, 0.62, 1), -6 * span(go, 0.64, 1)];
      yaw = -0.2 * span(go, 0.66, 1);
    } else if (k === 1 && go < 0.46) {
      const out = span(go, 0, 0.34), down = span(go, 0.08, 0.46);
      way = [mix(air[0], ground[0], out), mix(air[1], ground[1], down), mix(air[2], ground[2], out)];
      yaw = mix(-0.2, -0.9, out);
    } else {
      way = ground;
      yaw = -0.9;
    }
    yaw += 0.05 * sin(time * 0.55) * free;
    const swing = [0.35 * sin(time * 0.8) * free, 0, 0.35 * sin(time * 0.63 + 1) * free], hang = add(way, swing);
    // before it takes the block and after it has laid it down, the hook has its own way
    const up = k ? (k === 1 ? span(go, 0.5, 0.95) : 1) : 0, hook = add(add(BLOCK.hook, hang), k ? [-7 * up, 27 * up, 2 * up] : add([0, 7 * (1 - span(go, 0.32, 0.48)), 0], road, left));
    const to = sub(hook, base), round_ = about(Y, Math.atan2(-to[2], to[0])), lean = Math.acos(clamp((hypot(to[0], to[2]) - CRANE.foot[0]) / CRANE.long, 0.05, 0.95));
    const sway = both(about(Y, yaw), about(Z, 0.025 * sin(time * 0.7 + 2) * free));
    return {
      turns: [about(Y, -CRANE.road), round_, both(round_, about(Z, lean)), round_, sway],
      spots: [base, base, add(base, spin(round_, [...CRANE.foot, 0])), hook, hook],
      open: k ? 1 - 0.93 * (k === 1 ? span(go, 0.46, 0.54) : 1) : mix(0.07, 1, span(go, 0.46, 0.54)), sway, hang, show: k ? 1 : span(go, 0, 0.05),
    };
  };

  /* ---------- the truck: its photograph, standing 30 metres in front of the camera ---------- */

  const TRUCK = { deep: 30, x: 2.1, low: 2, metre: 228, foot: 885, middle: 600 };
  /** From the picture of the truck (1200 x 900) into the space of the camera, `behind` metres further away. */
  const onTruck = (px, py, behind = 0) => [TRUCK.x + (px - TRUCK.middle) / TRUCK.metre, -TRUCK.low + (TRUCK.foot - py) / TRUCK.metre, -TRUCK.deep - behind].map((c) => c * SCALE);

  /* ---------- the photographs of the mill, the bars and the homes ----------
   * f: how far the camera looks, u and v: the middle, w and h: the size, all in points of the photograph. */

  const DEEP = 14;
  const MILL = { f: 3000, u: 600, v: 409.5, w: 1200, h: 819 };
  const BARS = { f: 3000, u: 578, v: 346.5, w: 1156, h: 693 };
  const HOMES = { f: 902, u: 701, v: 561, w: 1402, h: 1122 };
  const flat = (camera, u, v, deep = DEEP) => [((u - camera.u) / camera.f) * deep, (-(v - camera.v) / camera.f) * deep, -deep];
  // the line of glowing steel in the photograph of the mill
  const STRAND = [[-400, 88], [0, 278], [200, 390], [400, 472], [600, 546], [800, 576], [1000, 596], [1200, 606], [1600, 618]];

  const build = (covered) => {
    const pieces = buildShip(covered);
    const named = ({ kind, skin, j }) => kind === PAINT && j === 10 && skin[0] > 0.48 && skin[0] < 0.595;
    // at dusk: plates come off in steps beside each cut and are stored on the sand
    const edges = CUTS.map((x, k) => pieces.find((piece) => piece.kind === PAINT && piece.cut[0] === -1 && piece.cut[1] === k)?.i ?? 0);
    const lifted = [];
    for (const piece of pieces) {
      if (piece.kind !== PAINT) continue;
      const k = piece.section, row = floor(piece.j / 2);
      const after = k > 0 ? floor((piece.i - edges[k - 1]) / 2) : 99, before = k < edges.length ? floor((edges[k] - 1 - piece.i) / 2) : 99;
      piece.gone = (after < 3.4 - (5 - row) * 1.1 || before < 2 - (5 - row)) && !named(piece);
      piece.block = k === 1 && piece.j >= BLOCK.row && piece.i - edges[0] < BLOCK.wide;
      if (piece.gone && !piece.block) lifted.push(piece);
      // a torch goes down behind the block as well
      if (k === 1 && piece.j >= BLOCK.row && abs(piece.i - edges[0] - BLOCK.wide + 0.5) < 1) piece.cut = [piece.block ? 1 : -1, CUTS.length];
    }
    // the crane takes one block as a whole
    const block = pieces.filter((piece) => piece.block), ends = block.filter((piece) => piece.j === BLOCK.row).map((piece) => piece.from);
    cutAt[CUTS.length] = block.at(-1).to;
    block.push(...frameBlock([...ends, block.at(-1).to]));
    pieces.push(...block.filter((piece) => piece.kind === RUST));
    const middleOf = (i) => (min(...block.map(({ ship }) => ship.p[i])) + max(...block.map(({ ship }) => ship.p[i]))) / 2;
    BLOCK.hook = [middleOf(0), TOP + BLOCK.slings, middleOf(2)];
    lifted.sort((a, b) => b.j - a.j || a.i - b.i);
    const lying = (yaw) => both(about(Y, yaw), about(X, -PI / 2));
    lifted.forEach((piece, n) => {
      const pile = n % 16, level = floor(n / 16);
      const x = -49 - pile * 6.4 + spread(0.5), z = -44 - ((pile * 5) % 4) * 4.5;
      piece.stack = place([x, 0.3 + level * 0.3, z + spread(0.4)], [1.45, 1.3, 0.16], {
        q: lying(spread(0.16) + 0.1), start: 0.5 + (0.3 * n) / lifted.length, length: 0.2, arc: 0.22 + 0.3 * random(),
      });
    });
    // by day: the side of the ship follows, row by row, and everything goes onto the trucks
    const side = pieces.filter((piece) => piece.kind === PAINT && !piece.gone && !named(piece) && piece.section > 0 && piece.section < 5 && piece.j > 2);
    side.sort((a, b) => b.j - a.j + (b.section - a.section) * 0.9 + spread(1.2));
    const half = floor(side.length * 0.42), load = [...lifted, ...side.slice(0, half), ...block, ...side.slice(half)];
    const TOPS = 130; // so many stay in sight, heaped above the edge of the body
    load.forEach((piece, n) => {
      const visible = n % floor(load.length / TOPS) === 0;
      const share = n / load.length, f = random(), px = mix(185, 420, f), edge = mix(276, 138, f), hump = sin(PI * clamp(f * 0.86 + 0.12)) * 112;
      const py = visible ? edge + 26 - (hump + 26) * share ** 0.8 : edge + mix(60, 150, random());
      const size = [mix(0.4, 0.62, random()), mix(0.3, 0.46, random()), 0.03].map((c) => c * SCALE * (visible ? mix(0.66, 1, clamp(f * 2)) : 0.6)); // smaller at the tail, so that nothing hangs over
      piece.truck = place(onTruck(px, py, 0.9 + random() * 1.5), size, {
        q: both(both(about(Z, 0.42 + spread(0.5)), about(Y, spread(0.7))), about(X, -0.9 + spread(0.75))), at: ON, start: piece.block ? 0.47 + 0.14 * random() : 0.2 + 0.5 * share, length: 0.24, arc: 0.12 + 0.16 * random(),
      });
      piece.share = share;
    });
    for (const piece of pieces) {
      const { ship } = piece;
      const apart = piece.block ? { ...ship, at: HUNG, start: 0.5, length: 0.04 } : piece.stack ?? { ...ship, p: add(ship.p, [SLIDES[piece.section], 0, 0]), start: 0.6, length: 0.36 };
      const truck = piece.truck ?? { ...apart, start: NEVER };
      let steel = { ...truck, start: NEVER };
      if (piece.truck) {
        // into the line of glowing steel, and along with it
        const u = mix(-60, 1180, piece.share * 0.8 + 0.2 * random()), v = along(STRAND, u) + spread(20), slope = along(STRAND, u + 40) - along(STRAND, u - 40);
        steel = place(flat(MILL, u, v, DEEP - 0.1), [0.16, 0.05, 0.02], { q: about(Z, -Math.atan2(slope, 80)), at: SEEN, heat: 1.15, start: 0.44 + 0.26 * piece.share, length: 0.22, arc: 0.12 + 0.3 * random() });
      }
      piece.places = [ship, apart, truck, steel];
    }
    return pieces;
  };

  /* ---------- the bars, and the house they are built into ---------- */

  // where one bar ends and the next begins in the photograph: height at its left and at its right edge
  const EDGES = [[54, 13], [73, 53], [104, 70], [141, 88], [180, 117], [193, 161], [208, 177], [250, 212], [271, 222], [274, 266], [312, 303], [347, 307], [377, 323], [413, 336], [453, 365], [493, 402], [508, 437], [554, 491], [574, 528], [598, 546], [617, 566], [639, 588], [685, 635]];

  // the house in metres: along its long side, along its short side, and upwards from the corner that faces the camera
  const HOUSE = { long: [0.71185, -0.15709, -0.68453], short: [-0.70269, -0.15914, -0.69347], up: [0, 0.97466, -0.22368], corner: [-10.298, -9.317, -40.211], scale: 0.2, length: 52.8, top: 31.6 };
  const inHouse = (s, h, b = 0) => [0, 1, 2].map((i) => (HOUSE.corner[i] + HOUSE.long[i] * s + HOUSE.up[i] * h + HOUSE.short[i] * b) * HOUSE.scale);
  const roof = (s) => along([[0, 28.4], [7.6, 28.4], [10, 31.3], [15.7, 31.3], [15.8, 28.2], [31.6, 28.2], [37.4, 31.2], [42.9, 31.2], [43, 27.9], [60, 27.9]], s);

  const buildBars = () => {
    // the steel inside the house: columns and floors, from the ground upwards
    const cage = [];
    const member = (from, to, thick = 0.15) => cage.push({ from: inHouse(...from), to: inHouse(...to), low: min(from[1], to[1]), thick });
    for (let k = 0; k < 5; k++) {
      for (let s = 0; s <= 52.8; s += 5.28) member([s, k * 5.64, 0], [s, k * 5.64 + 5.64, 0], 0.2);
      for (let s = 2.64; s <= 52.8; s += 5.28) member([s, k * 5.64, 0], [s, k * 5.64 + 5.64, 0], 0.09);
      for (let b = 5; b <= 15; b += 5) member([0, k * 5.64, b], [0, k * 5.64 + 5.64, b], 0.2);
      for (let s = 10.56; s <= 52.8; s += 10.56) member([s, k * 5.64, 14], [s, k * 5.64 + 5.64, 14], 0.16);
    }
    for (let k = 1; k <= 10; k++) {
      const h = k * 2.82;
      for (let s = 0; s < 52; s += 10.56) member([s, h, 0], [s + 10.56, h, 0], 0.12);
      for (let b = 0; b < 15; b += 7.5) member([0, h, b], [0, h, b + 7.5], 0.12);
      if (k % 2) for (let s = 0; s < 52; s += 17.6) member([s, h, 14], [s + 17.6, h, 14], 0.1);
    }
    for (const s of [10, 15.7, 37.4, 42.9]) member([s, 28.2, 0], [s, 31.2, 0], 0.16);
    for (const s of [10, 37.4]) member([s, 31.2, 0], [s + 5.7, 31.2, 0], 0.16);
    cage.sort((a, b) => a.low - b.low + spread(1.5));

    const strips = EDGES.slice(1).map((low, i) => ({ up: EDGES[i], low, far: abs((EDGES[i][0] + low[0]) / 2 - 292) }));
    strips.sort((a, b) => a.far - b.far); // the bar with the name comes first
    const LONG = 12, pieces = [];
    /** A piece of round steel between two points of a photograph. */
    const rod = (camera, [u0, v0], [u1, v1], half, deep, more) => {
      const unitOf = deep / camera.f;
      return place(flat(camera, (u0 + u1) / 2, (v0 + v1) / 2, deep), [(hypot(u1 - u0, v1 - v0) / 2) * 1.01 * unitOf, half * unitOf, half * unitOf], { q: about(Z, -Math.atan2(v1 - v0, u1 - u0)), round: 1, at: SEEN, ...more });
    };
    strips.forEach(({ up, low }, n) => {
      const order = n / (strips.length - 1), shift = spread(13), deep = DEEP - 0.3 - 0.4 * random();
      const middleOf = (u) => [u, (mix(...up, u / BARS.w) + mix(...low, u / BARS.w)) / 2], onStrand = (u) => [u, along(STRAND, u) + shift];
      for (let j = 0; j < LONG; j++) {
        const [a, b] = [j, j + 1].map((k) => middleOf((k / LONG) * BARS.w)), at = (a[0] + b[0]) / 2 / BARS.w, half = (mix(...low, at) - mix(...up, at)) / 2;
        pieces.push({
          kind: BAR, skin: [at, (a[1] + b[1]) / 2 / BARS.h, 0.5 / LONG, (b[1] - a[1]) / 2 / BARS.h, 0, -half / BARS.h],
          strand: rod(MILL, onStrand(40 + (j / LONG) * 1190), onStrand(40 + ((j + 1) / LONG) * 1190), 10, deep, { heat: 1.15 }),
          bar: rod(BARS, a, b, half, DEEP, { start: 0.12 + 0.46 * order, length: 0.28 }),
        });
      }
    });
    // the bars that come out first go to the ground floor
    const queue = pieces.map((piece, i) => [piece, i + spread(60)]).sort((a, b) => a[1] - b[1]);
    queue.forEach(([piece], n) => {
      const m = cage[n % cage.length], way = sub(m.to, m.from), x = unit(way), y = unit(cross(Z, x)), thick = m.thick * HOUSE.scale * (n < cage.length ? 1 : 0.6);
      const home = place(add(m.from, way, 0.5), [hypot(...way) / 2, thick, thick], { q: turnTo(x, y, cross(x, y)), round: 1, at: SEEN, start: 0.04 + 0.36 * (n / queue.length), length: 0.26, arc: 0.5 + 0.8 * random() });
      piece.places = [piece.strand, piece.bar, home];
    });
    return pieces;
  };

  const buildWalls = () => {
    const pieces = [], wide = 2.64, tall = 1.436, half = [wide / 2, tall / 2, 0.16].map((c) => c * HOUSE.scale);
    const wall = (centre, x, skin, low) => {
      // each part of the wall grows out of its place, from the ground upwards
      const z = cross(x, HOUSE.up), q = turnTo(x, HOUSE.up, z);
      pieces.push({ kind: WALL, skin, places: [
        place(add(centre, z, 1.6 * HOUSE.scale), half.map((c) => c * 0.02), { q, at: SEEN }),
        place(centre, half.map((c, i) => c * (i < 2 ? 1.012 : 1)), { q, at: SEEN, start: 0.34 + 0.4 * (low / 31) + 0.07 * random(), length: 0.16 }),
      ] });
    };
    for (let j = 0; j < 22; j++) {
      const h = (j + 0.5) * tall, v = (HOUSE.top - h) / HOUSE.top, up = -tall / 2 / HOUSE.top;
      for (let i = 0; i < 20; i++) {
        const s = (i + 0.5) * wide;
        if (h - tall / 2 < max(roof(s - 1), roof(s + 1))) wall(inHouse(s, h), HOUSE.long, [s / HOUSE.length, v, wide / 2 / HOUSE.length, 0, 0, up], h);
      }
      for (let i = 0; i < 6; i++) {
        const b = (i + 0.5) * wide;
        if (h < (b < 6 ? 28 : 26)) wall(inHouse(0, h, b), HOUSE.short.map((c) => -c), [b / HOUSE.length, v, -wide / 2 / HOUSE.length, 0, 0, up], h);
      }
    }
    return pieces;
  };

  /* ---------- the drawing programs ---------- */

  const NEAR = 0.25, FAR = 60, TORCHES = cutAt.length;
  const common = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 both(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
float ease(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
float rise(float a, float b, float x) { x = clamp((x - a) / (b - a), 0., 1.); return x * x * (3. - 2. * x); }
float hash(vec2 p) { vec3 a = fract(vec3(p.xyx) * .1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
vec3 glow(float h) {
  // dark red, orange, yellow, nearly white
  return vec3(rise(.0, .6, h), pow(rise(.1, 1.26, h), 1.4) * .82, pow(rise(.5, 1.45, h), 2.3) * .6);
}
`;
  // where the picture runs out into the colour of the page: under the words, and at the top and the bottom
  const framed = `
uniform vec2 size;
uniform vec4 sides, ends;
uniform vec3 page;
float frame() {
  vec2 at = gl_FragCoord.xy / size;
  return rise(sides.x, sides.y, at.x) * rise(ends.x, ends.y, at.y) * rise(ends.w, ends.z, at.y);
}
`;
  const lights = `
uniform sampler2DShadow shade;
uniform mat4 sun;
uniform float shaded;
uniform vec4 torch[${TORCHES}];
uniform vec4 flood; // the foot of the crane, and how bright the lamp of the yard is there
uniform vec3 toLamp;
vec3 yard(vec3 p, vec3 n) {
  if (flood.w <= 0.) return vec3(0.);
  vec3 d = (p - flood.xyz) / ${SCALE.toFixed(3)};
  return vec3(1., .9, .72) * flood.w * (.45 + .55 * max(dot(n, toLamp), 0.)) * exp(-dot(d.xz, d.xz) / 1100.) * exp(-max(d.y, 0.) / 11.);
}
float lit(vec3 p, float wide, float bias) {
  if (shaded < .5) return 1.;
  vec3 c = (sun * vec4(p, 1.)).xyz * .5 + .5;
  if (min(c.x, c.y) < 0. || max(c.x, c.y) > 1.) return 1.;
  float sum = 0.;
  vec2 px = wide / vec2(textureSize(shade, 0));
  for (int i = 0; i < 9; i++) sum += texture(shade, vec3(c.xy + (vec2(i % 3, i / 3) - 1.) * px, c.z - bias));
  return sum / 9.;
}
vec3 torches(vec3 p, vec3 n) {
  vec3 sum = vec3(0.);
  for (int i = 0; i < ${TORCHES}; i++) {
    vec3 d = torch[i].xyz - p;
    sum += torch[i].w * vec3(1., .46, .15) * (.3 + .7 * max(dot(n, normalize(d)), 0.)) / (1. + dot(d, d) * 46.);
  }
  return sum;
}
`;
  const move = `
layout(location=0) in vec3 box;
layout(location=1) in vec2 ring;
layout(location=2) in vec4 a0; layout(location=3) in vec4 a1; layout(location=4) in vec4 a2; layout(location=5) in vec4 a3;
layout(location=6) in vec4 b0; layout(location=7) in vec4 b1; layout(location=8) in vec4 b2; layout(location=9) in vec4 b3;
layout(location=10) in vec4 c0; layout(location=11) in vec4 c1; layout(location=12) in vec4 c2; layout(location=13) in vec4 c3; layout(location=14) in vec4 c4;
uniform float go, grown;
uniform vec2 heating; // when the heat changes, as shares of the way
uniform vec4 shot; // the turn of the camera round the beach
uniform vec3 back, ride;
uniform vec4 sway; // how the block turns on the hook,
uniform vec3 pin, hang; // where the hook took it, and how far it has come from there
vec4 q;
vec3 size_, from, to;
float round_, own, e, fly, home_;
vec3 here(vec3 p, float at) {
  if (at > .5 && at < 2.5) return at > 1.5 ? p : p + ride;
  return turn(shot, at > 2.5 ? turn(sway, p - pin) + pin + hang : p) + back;
}
vec4 facing(vec4 q, float at) { return at > .5 && at < 2.5 ? q : both(shot, at > 2.5 ? both(sway, q) : q); }
float whole(float at) { return at < -.5 || at > 2.5 ? 1. : 0.; }
void whereIs() {
  float t = (go - b3.x) / max(b3.y, .001);
  e = ease(t);
  fly = sin(3.14159 * e) * b3.z;
  from = here(a0.xyz, a3.w) + vec3(0., fly, fly * .35);
  to = here(b0.xyz, b3.w) + vec3(0., fly, fly * .35);
  vec4 u = facing(a2, a3.w), v = facing(b2, b3.w);
  q = normalize(mix(u, dot(u, v) < 0. ? -v : v, b3.z > 0. ? ease(e * 1.25) : e));
  size_ = mix(a1.xyz, b1.xyz, e) * vec3(1., grown, grown);
  round_ = mix(a0.w, b0.w, e);
  own = mix(a1.w, b1.w, ease((t - heating.x) / heating.y));
  home_ = mix(whole(a3.w), whole(b3.w), e);
}
vec3 shapeOf() {
  vec3 at = vec3(box.x, mix(box.yz, ring, round_));
  at.xy *= 1. + .006 * home_; // no light between two plates
  return at;
}
/** In its place on the ship each plate is bent so that it meets its neighbours, and its outside is the outside of the ship. */
vec3 bodyOf(vec3 at) { return at * size_ + home_ * (vec3(at.y * c3.x, 0., -size_.z) + at.x * at.y * c3.yzw); }
`;
  const shadowVertex = `${common}${move}
uniform mat4 sun;
void main() { whereIs(); gl_Position = sun * vec4(mix(from, to, e) + turn(q, bodyOf(shapeOf())), 1.); }`;
  const shadowFragment = `${common}
void main() {}`;

  const project = `
vec4 through(vec4 lens, vec3 p) {
  return vec4(lens.x * p.x - lens.y * p.z, lens.z * p.y - lens.w * p.z, ${((FAR + NEAR) / (NEAR - FAR)).toFixed(6)} * p.z + ${((2 * FAR * NEAR) / (NEAR - FAR)).toFixed(6)}, -p.z);
}`;
  const pieceVertex = `${common}${move}${project}
uniform vec4 lensFrom, lensRide, lensTo;
out vec3 at, local, off;
out vec2 skin;
out float hot, home;
flat out vec4 about, cut;
flat out vec3 half_;
void main() {
  whereIs();
  local = shapeOf();
  off = turn(q, bodyOf(local));
  at = mix(from, to, e) + off;
  skin = c0.xy + local.x * c0.zw + local.y * c1.xy + local.x * local.y * c4.xy;
  half_ = size_;
  hot = own;
  home = home_;
  about = vec4(c1.zw, e, round_);
  cut = c2;
  // each place is seen through the lens of its own photograph
  gl_Position = mix(through(a3.w > .5 && a3.w < 1.5 ? lensRide : lensFrom, from + off), through(b3.w > .5 && b3.w < 1.5 ? lensRide : lensTo, to + off), e);
}`;
  const pieceFragment = `${common}${framed}${lights}
in vec3 at, local, off;
in vec2 skin;
in float hot, home;
flat in vec4 about, cut; // kind, seed, how far on its way, round; side of the cut, which one, lower and upper end
flat in vec3 half_;
uniform sampler2D photo, mask;
uniform vec3 toSun;
uniform float night, onlyGlow, low[${TORCHES}], cutting;
out vec4 result;
float bands(float x, float w) { return rise(1. - w, 1., abs(fract(x) * 2. - 1.)); }
void main() {
  int kind = int(about.x + .5);
  float pictured = kind == ${PAINT} || kind == ${WALL} ? rise(.3, .7, texture(mask, skin).r) : 1.;
  // a plate that has left the ship is a whole one, even if the photograph shows only a part of it
  float cover = kind == ${PAINT} ? max(pictured, 1. - home) : pictured;
  if (cover < .02) discard;
  float heat = hot;
  if (cut.x != 0. && cutting > 0. && home > .5) {
    // the line the torch has cut: brightest at the flame, cooling above it
    float edge = (1. - local.x * cut.x) * half_.x / ${SCALE.toFixed(3)}, above = mix(cut.z, cut.w, local.y * .5 + .5) - low[int(cut.y + .5)];
    heat = max(heat, rise(.8, .1, edge) * (above > 0. ? 1.35 * exp(-above * 2.6) : 1.35 * exp(above * 70.)) * cutting);
  }
  vec3 n = normalize(cross(dFdx(off), dFdy(off)));
  if (dot(n, at) > 0.) n = -n;
  if (heat > .05) {
    // a round bar is cooler at its edges, and never hot in the same way all along
    vec2 along_ = vec2(local.x * half_.x * 3. + about.y * 40., local.y * 2.);
    heat *= mix(1., .58 + .42 * sqrt(max(1. - local.y * local.y, 0.)), about.w) * (.92 + .16 * noise(along_ * 5.));
  }
  vec3 fire = glow(heat) * rise(.0, .12, heat);
  float shown = frame();
  if (onlyGlow > .5) { result = vec4(fire * rise(.1, .5, heat) * shown, cover); return; }
  bool outside = kind == ${BAR} || (kind != ${RUST} && pictured > .5 && local.z > (home > .5 ? -.5 : .99));
  float seed = about.y, direct = max(dot(n, toSun), 0.);
  if (direct > 0.) direct *= lit(at + n * .02, 1.2, .0006);
  vec3 day = mix(vec3(.5, .46, .4), vec3(.78, .84, .92), n.y * .5 + .5) * .62 + vec3(.82, .78, .7) * direct, albedo;
  if (outside) {
    albedo = pow(texture(photo, skin).rgb, vec3(2.2));
    if (kind == ${WALL}) {
      // brick and cement until it is in its place
      vec3 raw = seed < .62 ? mix(vec3(.36, .115, .06), vec3(.5, .2, .11), fract(seed * 47.)) : vec3(.42, .41, .39);
      raw *= .8 + .4 * noise(skin * 900.);
      albedo = mix(raw, albedo, rise(.6, .97, about.z));
      day = mix(day, vec3(1.), rise(.7, 1., about.z));
    } else day = mix(day * 1.05, vec3(1.), home);
  } else if (kind == ${WALL}) albedo = seed < .62 ? vec3(.34, .11, .06) : vec3(.38, .37, .35);
  else {
    vec2 m = kind == ${RUST} ? skin : local.xy * half_.xy / ${SCALE.toFixed(3)} + seed * 90.;
    // bare steel: old red primer, grey scale, and rust that has run down
    float old = noise(m * .22) * .6 + noise(m * 1.1) * .4, run = noise(m * vec2(1.7, .12)) * .65 + noise(m * vec2(6., .5)) * .35;
    albedo = mix(vec3(.135, .05, .034), vec3(.1, .088, .078), rise(.35, .7, old));
    albedo = mix(albedo, vec3(.3, .125, .045), rise(.5, .85, run) * .75) * (.72 + .5 * noise(m * 5.));
    if (kind == ${RUST}) {
      // the frames and the long ribs that stiffen her, lit from above and from the left
      float rib = fract(m.y / .92), frame_ = abs(fract(m.x / 4.6) - .5) * 4.6;
      albedo *= 1. + .55 * rise(.86, .93, rib) * rise(1., .95, rib) - .62 * rise(.62, .84, rib) * rise(.9, .86, rib);
      albedo *= 1. - .5 * rise(.62, .2, frame_);
      albedo = mix(albedo, albedo * 2.1 + .006, rise(.24, .18, frame_));
      albedo *= .6 + .5 * rise(0., 22., m.y);
    }
  }
  vec3 c = albedo * (day * mix(vec3(1.), vec3(.1, .165, .27), night) + torches(at, n) * 6. + yard(at, n) * .5);
  c = pow(c, vec3(1. / 2.2));
  c = c * (1. - .94 * rise(.03, .5, heat)) + fire * (.72 + .5 * dot(c, vec3(.3, .6, .1)));
  result = vec4(mix(page, c, shown), cover);
}`;

  // the crane: each part lies between two points that move with their own part of it
  const craneLie = `
layout(location=0) in vec3 box;
layout(location=1) in vec2 ring;
layout(location=2) in vec4 a0; layout(location=3) in vec4 a1; layout(location=4) in vec4 a2; layout(location=5) in vec4 a3;
uniform vec4 turns[5];
uniform vec3 spots[5];
uniform float open;
out vec3 off, side;
vec3 pointOf(vec4 p) {
  int i = int(p.w + .5);
  if (i == ${LOAD}) p.xz *= open;
  return turn(turns[i], p.xyz) + spots[i];
}
float across;
vec3 lie(float least) {
  vec3 from = pointOf(a0), to = pointOf(a1), x = normalize(to - from);
  if (a3.w < -1.5) { from = mix(from, to, -a3.w - 2.) - x * a2.y * 1.7; to = from + x * a2.y * 3.4; } // a link somewhere on the way
  vec4 own = turns[int(a0.w + .5)];
  vec3 up = turn(own, vec3(0., 1., 0.));
  if (abs(dot(up, x)) > .9) up = turn(own, vec3(1., 0., 0.));
  vec3 z = normalize(cross(x, up)), y = cross(z, x);
  vec2 wide = max(a2.xy, least), at = mix(box.yz, ring, a2.z);
  across = at.x * wide.y + at.y * wide.x;
  side = y * at.x + z * at.y;
  off = x * box.x * length(to - from) * .5 + y * at.x * wide.y + z * at.y * wide.x;
  return (from + to) * .5 + off;
}
`;
  const craneShadowVertex = `${common}${craneLie}
uniform mat4 sun;
void main() { gl_Position = sun * vec4(lie(0.), 1.); }`;
  const craneVertex = `${common}${craneLie}${project}
uniform vec4 lens;
uniform vec2 size;
out vec3 at;
out vec2 skin;
out float thin;
flat out float bent;
flat out vec4 tint;
void main() {
  // nothing gets thinner than a point of the screen: what should be thinner gets fainter
  float least = -1.1 * spots[0].z / (lens.x * size.x);
  at = lie(least);
  thin = min(a2.x / least, 1.);
  skin = vec2(box.x * length(pointOf(a1) - pointOf(a0)) * .5, across) / ${SCALE} + a2.w * 60.;
  tint = a3;
  bent = a2.z;
  gl_Position = through(lens, at);
}`;
  const craneFragment = `${common}${framed}${lights}
in vec3 at, off, side;
in vec2 skin;
in float thin;
flat in float bent; // whether it is round
flat in vec4 tint; // colour, and how much of it is a lamp; -1 is a grating, and below that a link of a rope
uniform vec3 toSun;
uniform float night, show, onlyGlow;
out vec4 result;
void main() {
  float shown = frame(), cover = thin * show, lamp = max(tint.w, 0.) * night * (.72 + .28 * noise(skin * 2.2));
  if (onlyGlow > .5) { result = vec4(tint.rgb * lamp * shown, cover); return; }
  vec3 n = normalize(cross(dFdx(off), dFdy(off)));
  if (dot(n, at) > 0.) n = -n;
  vec3 curved = normalize(side);
  n = normalize(mix(n, curved, bent * step(.5, dot(n, curved)))); // round along its length, flat at its ends
  float direct = max(dot(n, toSun), 0.), shine = pow(max(dot(n, normalize(toSun - normalize(at))), 0.), 24.);
  if (direct > 0.) { float free = lit(at + n * .02, 1.2, .0006); direct *= free; shine *= free; }
  vec3 day = mix(vec3(.42, .38, .32), vec3(.72, .8, .9), n.y * .5 + .5) * .52 + vec3(1.02, .97, .87) * direct;
  float gap = abs(fract(skin.x * 1.7) - .5) * 2., soft = clamp(fwidth(skin.x) * 3.4, .02, 1.);
  vec3 paint = tint.w > 0. ? vec3(.02, .03, .04) : mix(tint.rgb, vec3(.11, .05, .03), rise(.62, .9, noise(skin * .8)) * .5) * (.75 + .5 * noise(skin * vec2(1., 3.)));
  if (tint.w < 0. && tint.w > -1.5) paint *= mix(.45, 1., rise(.3 - soft, .3 + soft, gap)); // the walkway is a grating
  // the lamp of the yard reaches the lower part of the boom
  vec3 near = vec3(.82, .75, .63) * (max(dot(n, toLamp), 0.) * night * rise(34., 9., (at.y - flood.y) / ${SCALE}));
  vec3 c = paint * (day * mix(vec3(1.), vec3(.3, .37, .48), night) + near + torches(at, n) * 6.);
  c += vec3(1., .96, .88) * shine * .16 * bent * (1. - night);
  c = mix(pow(c, vec3(1. / 2.2)), vec3(.85, .88, .89), .05 * (1. - night)); // the air before it, by day
  c = mix(c, min(tint.rgb * 1.25, 1.), lamp);
  result = vec4(mix(page, c, shown), cover);
}`;

  // the tracks and the upper part of the crane, with the light that was worked out for them
  const bodyLie = `
layout(location=0) in vec4 point;
layout(location=1) in vec2 skin;
uniform vec4 turns[5];
uniform vec3 spots[5];
out vec3 at;
out vec2 uv;
void lie() {
  int i = int(point.w + .5);
  at = turn(turns[i], point.xyz * ${(0.001 * CRANE.size * SCALE).toFixed(8)}) + spots[i];
  uv = skin;
}
`;
  const bodyShadowVertex = `${common}${bodyLie}
uniform mat4 sun;
void main() { lie(); gl_Position = sun * vec4(at, 1.); }`;
  const bodyVertex = `${common}${bodyLie}${project}
uniform vec4 lens;
void main() { lie(); gl_Position = through(lens, at); }`;
  const bodyFragment = `${common}${framed}${lights}
in vec3 at;
in vec2 uv;
uniform sampler2D photo, mask; // by day, and in the light of the lamps
uniform float night, show, onlyGlow;
out vec4 result;
void main() {
  float shown = frame();
  vec3 day = pow(texture(photo, uv).rgb, vec3(2.2)), dusk = pow(texture(mask, uv).rgb, vec3(2.2));
  if (onlyGlow > .5) { result = vec4(vec3(0.), show); return; }
  vec3 n = normalize(cross(dFdx(at), dFdy(at)));
  if (dot(n, at) > 0.) n = -n;
  vec3 c = mix(day, dusk, night) + day * torches(at, n) * 4.;
  c = mix(pow(c, vec3(1. / 2.2)), vec3(.85, .88, .89), .04 * (1. - night)); // the air before it, by day
  result = vec4(mix(page, c, shown), show);
}`;

  const screenVertex = `${common}
out vec2 uv;
void main() { uv = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;

  // the beach: each point of the screen looks along its own line to the sand or the sky of the photograph
  const beachFragment = `${common}${framed}${lights}
in vec2 uv;
uniform vec4 lens, shot;
uniform vec3 back;
uniform sampler2D photo, mask; // mask: the light on the sand round the crane, of the lamp and of the open sky
uniform vec3 stand; // where the crane stands on it, and whether it is there
uniform float night, show, end;
out vec4 result;
void main() {
  vec3 way = vec3((uv * 2. - 1. - lens.yw) / lens.xz, -1.);
  vec4 undo = vec4(-shot.xyz, shot.w);
  vec3 o = turn(undo, -back), d = turn(undo, way);
  float far = d.y < 0. ? (-${(SHIP.at[1] * SCALE).toFixed(4)} - o.y) / d.y : -1.;
  bool ground = far > 0. && far < 400.;
  vec3 p = ground ? o + d * far : d;
  vec2 px = vec2(${SHIP.u.toFixed(1)}, ${SHIP.v.toFixed(1)}) + ${SHIP.f.toFixed(1)} * vec2(p.x, -p.y) / max(-p.z, .01);
  vec2 at = vec2((px.x / 3.26087 + 252.) / 1000., (px.y / 3.26087 + 66.) / 550.);
  // to the right the photograph goes on as its own mirror image, until the way to the mill begins
  float over = rise(end, end - .12, at.x);
  at.x = .9 - abs(at.x - .9);
  vec3 c = texture(photo, clamp(at, .002, .998)).rgb, bright = c;
  float lift = normalize(d).y, lamp = 0.;
  if (ground) {
    // nearer than the photograph reaches, the sand goes on
    float near = rise(.86, .99, at.y), away = length(way) * far;
    vec2 m = p.xz / ${SCALE.toFixed(3)};
    float grain = noise(m * .3) * .3 + noise(m * 1.3) * .25 + noise(m * 4.1) * .25 * rise(7., 2., away) + noise(m * 13.) * .2 * rise(3.4, 1., away) + .1;
    vec3 sand = textureLod(photo, vec2(clamp(at.x, .1, .9), .93), 5.).rgb * (.8 + .36 * grain);
    // wet places hold a little of the sky
    sand = mix(sand, vec3(.72, .77, .8), rise(.56, .8, noise(m * vec2(.09, .16) + 5.)) * .3);
    c = mix(c, sand, near);
    bright = c;
    vec2 own = texture(mask, clamp((p.xz - stand.xy) / ${(56 * CRANE.size * SCALE).toFixed(4)} + .5, 0., 1.)).rg;
    lamp = own.r * own.r * stand.z;
    c *= mix(1., own.g, stand.z);
    c *= 1. - (1. - lit(turn(shot, p) + back + vec3(0., .01, 0.), 2.5, .0008)) * .55;
  }
  if (night > 0.) {
    float l = dot(c, vec3(.3, .59, .11));
    vec3 dusk = mix(c, vec3(l), .45) * vec3(.11, .205, .335);
    if (ground) dusk = dusk * .9 + pow(c, vec3(1.6)) * torches(turn(shot, p) + back, turn(shot, vec3(0., 1., 0.))) * 2.6;
    if (ground) dusk = mix(dusk, bright * vec3(.96, .86, .7), lamp * .85);
    else dusk += vec3(.42, .2, .06) * exp(-abs(lift) * 17.) * rise(-.02, .01, lift);
    c = mix(c, dusk, night);
  }
  result = vec4(mix(page, c, frame() * show * over), 1.);
}`;

  // a photograph as it is: the mill, the bars, the homes
  const sheetFragment = `${common}${framed}
in vec2 uv;
uniform vec4 lens, rect; // rect: the part of the photograph that this file holds
uniform vec3 camera; // f, u, v of the photograph
uniform vec2 whole;
uniform sampler2D photo, mask;
uniform int what;
uniform float show, lead, strand, time, onlyGlow, soft, right; // right: how soft the right edge is, where it stands inside the screen
out vec4 result;
void main() {
  vec2 px = camera.yz + camera.x * vec2(1., -1.) * (uv * 2. - 1. - lens.yw) / lens.xz;
  vec2 share = px / whole, at = (px - rect.xy) / (rect.zw - rect.xy);
  float inside = step(0., min(at.x, at.y)) * step(max(at.x, at.y), 1.), a = show;
  // soft edges where the photograph ends inside the screen
  float shown = frame();
  if (soft > 0.) shown *= rise(0., soft, share.x) * rise(0., soft, share.y) * rise(1., 1. - soft, share.y);
  if (right > 0.) shown *= rise(1., 1. - right, share.x);
  vec3 c;
  if (what == 3) {
    // the place before the house was there: one part of the photograph is another picture
    c = mix(texture(photo, share).rgb, texture(mask, at).rgb, inside);
    a *= step(0., min(share.x, share.y)) * step(max(share.x, share.y), 1.);
  } else {
    c = texture(photo, at).rgb;
    a *= inside;
  }
  if (what == 1) {
    float up = mix(${EDGES[0][0].toFixed(1)}, ${EDGES[0][1].toFixed(1)}, share.x), down = mix(${EDGES.at(-1)[0].toFixed(1)}, ${EDGES.at(-1)[1].toFixed(1)}, share.x), w = fwidth(px.y);
    a *= rise(up - w, up + w, px.y) * rise(down + w, down - w, px.y);
  }
  if (what == 4) {
    // lies exactly on the pieces, and runs out into the page as they do
    result = vec4(mix(page, c, shown), a * texture(mask, at).r);
    return;
  }
  a *= shown;
  if (what == 0) {
    // the steel glows as far as it has come; before that the machines stand in the dark
    float steel = texture(mask, at).r, l = dot(c, vec3(.3, .6, .1)), least = min(c.r, min(c.g, c.b));
    float warm = clamp((c.r - c.b - .04) * 1.9, 0., 1.), on = rise(lead + .03, lead - .03, share.x), near = rise(lead + .16, lead - .14, share.x);
    vec3 cold = mix(c, vec3(least * 1.02 + .012, least * 1.06 + .014, least * 1.16 + .02), warm) * .74;
    float flow = noise(vec2(share.x * 16. - time * 1.5, share.y * 26.)) - .5, beat = .94 + .06 * noise(vec2(time * 5., 3.));
    vec3 hot = c + steel * flow * vec3(.1, .2, .16);
    if (onlyGlow > .5) { result = vec4(vec3(1., .55, .2) * steel * on * a * strand * .8, 1.); return; }
    c = mix(mix(cold, vec3(.13, .125, .135) * (.4 + .6 * l), steel), hot, steel > .5 ? on : near * beat);
  }
  if (what == 1) c *= 1. + .2 * exp(-pow((share.x + share.y * .25 - fract(time * .11) * 2.4 + .5) / .13, 2.));
  result = vec4(c, a);
}`;

  const truckVertex = `${common}${project}
uniform vec4 lens;
uniform vec3 ride;
uniform vec4 stand; // left, right, lower and upper edge
uniform float deep;
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = through(lens, vec3(mix(stand.x, stand.y, uv.x), mix(stand.w, stand.z, uv.y), deep) + ride);
}`;
  const truckFragment = `${common}${framed}
in vec2 uv;
uniform sampler2D photo;
uniform float night, rolled, blurred, show, onlyGlow;
out vec4 result;
// centre and size of the wheels' rims in the picture of the truck (1200 x 900)
const vec4 wheels[3] = vec4[3](vec4(531., 764., 56., 66.), vec4(208., 735., 25., 54.), vec4(139., 731., 21., 52.));
void main() {
  vec2 px = uv * vec2(1200., 900.);
  vec4 c = texture(photo, uv);
  if (onlyGlow > .5) { result = vec4(0., 0., 0., c.a * show); return; } // hides what glows behind it
  for (int i = 0; i < 3; i++) {
    vec2 d = (px - wheels[i].xy) / wheels[i].zw;
    float r = length(d);
    if (r > 1.) continue;
    // the rims turn with the way the truck has gone
    vec4 sum = vec4(0.);
    for (int k = 0; k < 5; k++) {
      float a = rolled + float(k - 2) * .09 * blurred;
      sum += texture(photo, (wheels[i].xy + mat2(cos(a), sin(a), -sin(a), cos(a)) * d * wheels[i].zw) / vec2(1200., 900.)) / 5.;
    }
    c = mix(sum, c, rise(.86, 1., r));
  }
  vec3 k = c.rgb;
  if (night > 0.) {
    vec3 dusk = k * vec3(.24, .3, .44);
    // its lamps are on
    vec2 left = (px - vec2(716., 636.)) / vec2(64., 42.), right = (px - vec2(1050., 622.)) / vec2(44., 38.);
    float lamp = exp(-dot(left, left) * 1.6) + exp(-dot(right, right) * 1.6);
    k = mix(k, dusk + vec3(1., .88, .62) * lamp * c.a * .9, night);
  }
  result = vec4(k, c.a) * frame() * show;
}`;

  const sparkVertex = `${common}${project}
uniform vec4 lens, source[6]; // where they start, and how many
uniform vec2 size;
uniform float time, spread_, fall, big;
uniform int flames;
out vec2 uv;
out vec3 tint;
void main() {
  vec2 side = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  uv = side;
  tint = vec3(0.);
  gl_Position = vec4(2., 2., 2., 1.);
  int i = gl_InstanceID;
  if (i < flames) {
    // the flame itself, with its light
    vec4 s = source[i];
    if (s.w <= 0.) return;
    vec4 c = through(lens, s.xyz);
    float w = big * (.8 + .4 * noise(vec2(time * 11., float(i) * 7.)));
    gl_Position = vec4(c.xy + side * w * vec2(size.y / size.x, 1.) * c.w, c.zw);
    tint = vec3(-1., s.w, 0.);
    return;
  }
  int k = i % 6;
  vec4 s = source[k];
  float seed = float(i), life = .5 + .7 * hash(vec2(seed, 3.)), run = time / life + hash(vec2(seed, 9.)), t = fract(run), n = floor(run);
  if (s.w <= hash(vec2(seed, n + 2.))) return;
  float a = hash(vec2(seed, n)) * 6.2832, r = .25 + .75 * hash(vec2(n, seed + 5.));
  vec3 v = vec3(cos(a) * r, .35 + .9 * hash(vec2(seed + 1., n)), sin(a) * r * .5) * spread_, g = vec3(0., -fall, 0.);
  float now = t * life, then = max(now - .035, 0.);
  vec4 p0 = through(lens, s.xyz + v * then + g * then * then), p1 = through(lens, s.xyz + v * now + g * now * now);
  vec2 a0 = p0.xy / p0.w, a1 = p1.xy / p1.w, way = (a1 - a0) * size, across = normalize(vec2(-way.y, way.x) + 1e-4) * max(1.1, size.y * .0011) / size;
  gl_Position = vec4(mix(a0, a1, side.y * .5 + .5) + across * side.x * 1.4, p1.z / p1.w, 1.);
  tint = glow(1.35 - 1.05 * t) * (1. - t * t) * 1.2;
}`;
  const sparkFragment = `${common}${framed}
in vec2 uv;
in vec3 tint;
out vec4 result;
void main() {
  float shown = frame();
  if (tint.x < 0.) {
    float r = length(uv), ray = pow(max(0., 1. - abs(uv.x * uv.y) * 90.), 3.) * max(0., 1. - r);
    result = vec4((vec3(1., .93, .8) * exp(-r * r * 260.) * 1.6 + vec3(1., .5, .18) * (exp(-r * 7.) * .55 * max(0., 1. - r) + ray * .25)) * tint.y * shown, 0.);
    return;
  }
  result = vec4(tint * (1. - abs(uv.x)) * shown, 0.);
}`;
  const blurFragment = `${common}
in vec2 uv;
uniform sampler2D photo;
uniform vec2 step_;
out vec4 result;
void main() {
  vec3 sum = texture(photo, uv).rgb * .1964;
  for (int i = 1; i < 5; i++) {
    float w = i == 1 ? .1746 : i == 2 ? .1210 : i == 3 ? .0655 : .0407;
    sum += (texture(photo, uv + step_ * (float(i) * 1.5)).rgb + texture(photo, uv - step_ * (float(i) * 1.5)).rgb) * w;
  }
  result = vec4(sum, 1.);
}`;
  const addFragment = `${common}${framed}
in vec2 uv;
uniform sampler2D photo, mask;
uniform float strength;
out vec4 result;
void main() { result = vec4((texture(photo, uv).rgb * .55 + texture(mask, uv).rgb * .75) * strength * frame(), 0.); }`;

  const program = (vertexText, fragmentText) => {
    const made = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, vertexText], [gl.FRAGMENT_SHADER, fragmentText]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    return { made, at: {} };
  };
  /** Notes where each input of a program is. */
  const lookUp = ({ made, at }) => {
    for (let i = 0; i < gl.getProgramParameter(made, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(made, i);
      at[name.replace('[0]', '')] = gl.getUniformLocation(made, name);
    }
  };
  /** Lets the page do something else for a moment. */
  const breath = () => new Promise((go) => setTimeout(go));

  /* ---------- pictures ---------- */

  const folder = new URL('../img/', document.currentScript.src).href;
  const load = async (name) => {
    const picture = new Image();
    picture.src = `${folder}${name}.webp`;
    await picture.decode();
    return picture;
  };
  const sharper = gl.getExtension('EXT_texture_filter_anisotropic');
  const textureOf = (picture, clear = false) => {
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, clear);
    gl.texImage2D(gl.TEXTURE_2D, 0, clear ? gl.RGBA8 : gl.RGB8, clear ? gl.RGBA : gl.RGB, gl.UNSIGNED_BYTE, picture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (sharper) gl.texParameteri(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return made;
  };
  const size = (wide, narrow) => (small ? narrow : wide);
  const PICTURES = {
    ship: `chain/ship-${size(1960, 1120)}`, shipMask: 'chain/ship-mask', beach: `chain/beach-${size(1600, 900)}`, truck: 'cut-truck-1200',
    mill: `chain/mill-${size(1800, 1000)}`, millMask: 'chain/mill-mask', bars: `chain/bars-${size(1800, 1000)}`,
    homes: `chain/homes-${size(1800, 1000)}`, plot: `chain/plot-${size(1200, 600)}`, plotMask: 'chain/plot-mask', front: 'chain/front', frontMask: 'chain/front-mask',
    craneDay: `chain/crane-day-${size(1024, 512)}`, craneNight: `chain/crane-night-${size(1024, 512)}`, craneSand: 'chain/crane-sand',
  };

  /* ---------- set up ---------- */

  const SHADOW = 2048;
  let pics, ship, bars, walls, crane, body; // the pictures, the three groups of pieces, and the crane: its thin parts and its body
  let passes, mesh, faces, empty, shadowMap, shadowFrame;

  /** Puts a group of pieces into the memory of the graphics chip. `first` is the step of its first place. */
  const cast = (pieces, first) => {
    const count = pieces.length, states = pieces[0].places.length;
    const moving = new Float32Array(count * states * 16), fixed = new Float32Array(count * 20);
    pieces.forEach((piece, i) => {
      piece.places.forEach((at, k) => {
        const own = at.at === ON || at.at === SEEN; // already in the space of the camera
        moving.set([...(own ? at.p : seen(at.p)), at.round, ...at.s.map((c) => c * (own ? 1 : SCALE)), at.heat, ...(own ? at.q : both(seenTurn, at.q)), at.start, at.length, at.arc, at.at], (k * count + i) * 16);
      });
      const [side = 0, which = 0] = piece.cut ?? [], [u = 0, v = 0, ru = 0, rv = 0, uu = 0, uv = 0, tu = 0, tv = 0] = piece.skin ?? [];
      fixed.set([u, v, ru, rv, uu, uv, piece.kind, random(), side, which, piece.low ?? 0, piece.high ?? 0, ...(piece.ship?.bend ?? [0, 0, 0, 0]).map((c) => c * SCALE), tu, tv], i * 20);
    });
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.points);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.faces);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, fixed, gl.STATIC_DRAW);
    for (let k = 0; k < 5; k++) gl.vertexAttribPointer(10 + k, 4, gl.FLOAT, false, 80, k * 16);
    const places = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, places);
    gl.bufferData(gl.ARRAY_BUFFER, moving, gl.STATIC_DRAW);
    for (let i = 0; i < 15; i++) {
      gl.enableVertexAttribArray(i);
      if (i > 1) gl.vertexAttribDivisor(i, 1);
    }
    return { pieces, count, first, array, places };
  };
  const castCrane = (parts) => {
    const values = parts.flatMap(({ from, to, wide, high, colour, round_, lamp }) => [from, to].flatMap(([x, y, z, on]) => [x * SCALE, y * SCALE, z * SCALE, on]).concat([wide * SCALE, high * SCALE, round_, random(), ...colour, lamp]));
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.points);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.faces);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
    for (let i = 0; i < 6; i++) {
      gl.enableVertexAttribArray(i);
      if (i < 2) continue;
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, (i - 2) * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    return { count: parts.length, array };
  };
  const castBody = ({ points, faces: sides }) => {
    const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0)), corners = bytes(sides), array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, bytes(points), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.SHORT, false, 12, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, 12, 8);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW);
    return { count: corners.length / 2, array };
  };
  /** Chooses the change from step `from` to the next for the following drawings of a group. */
  const choose = ({ count, first, array, places }, from) => {
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, places);
    for (let k = 0; k < 8; k++) gl.vertexAttribPointer(2 + k, 4, gl.FLOAT, false, 64, ((from - first + (k >> 2)) * count * 4 + (k & 3)) * 16);
  };
  const target = (texture, depth) => {
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (depth) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    return frame;
  };

  const prepare = async () => {
    state = 11;
    passes = {
      shadow: program(shadowVertex, shadowFragment), piece: program(pieceVertex, pieceFragment), beach: program(screenVertex, beachFragment),
      craneShadow: program(craneShadowVertex, shadowFragment), crane: program(craneVertex, craneFragment),
      bodyShadow: program(bodyShadowVertex, shadowFragment), body: program(bodyVertex, bodyFragment),
      sheet: program(screenVertex, sheetFragment), truck: program(truckVertex, truckFragment), spark: program(sparkVertex, sparkFragment),
      blur: program(screenVertex, blurFragment), add: program(screenVertex, addFragment),
    };
    const names = Object.keys(PICTURES), shapeOf = async (name) => (await fetch(`${folder}${name}.json`)).json();
    const [shape, ...pictures] = await Promise.all([shapeOf('chain/crane'), ...names.map((name) => load(PICTURES[name]))]);
    pics = {};
    for (const [i, name] of names.entries()) {
      pics[name] = textureOf(pictures[i], name === 'truck');
      await breath();
    }
    // one eight-sided piece: a box, a round bar, or anything between
    const points = [], sides = [];
    for (const end of [-1, 1])
      [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].forEach(([y, z], i) => points.push(end, y, z, cos((i * PI) / 4), sin((i * PI) / 4)));
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      sides.push(i, j, 8 + i, j, 8 + j, 8 + i);
      if (i > 0 && i < 7) sides.push(0, i + 1, i, 8, 8 + i, 8 + i + 1);
    }
    faces = sides.length;
    mesh = { points: gl.createBuffer(), faces: gl.createBuffer() };
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.points);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.faces);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(sides), gl.STATIC_DRAW);
    empty = gl.createVertexArray();

    // where the picture of the ship has something to show
    const paper = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    paper.canvas.width = 280;
    paper.canvas.height = 200;
    paper.drawImage(pictures[names.indexOf('shipMask')], 0, 0, 280, 200);
    const dots = paper.getImageData(0, 0, 280, 200).data;
    const covered = ([u, v, ru, rv, uu, uv]) => {
      for (let a = -2; a < 3; a++)
        for (let b = -2; b < 3; b++) {
          const x = round((u + (ru * a + uu * b) / 2.2) * 280), y = round((v + (rv * a + uv * b) / 2.2) * 200);
          if (x >= 0 && y >= 0 && x < 280 && y < 200 && dots[(y * 280 + x) * 4] > 110) return true;
        }
      return false;
    };
    ship = cast(build(covered), 0);
    await breath();
    crane = castCrane(buildCrane());
    body = castBody(shape);
    bars = cast(buildBars(), 3);
    walls = cast(buildWalls(), 4);
    await breath();

    shadowMap = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, shadowMap);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
    for (const [name, value] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    shadowFrame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    await window.graphics.built(gl, Object.values(passes).map(({ made }) => made));
    Object.values(passes).forEach(lookUp);
  };

  /* ---------- the size of the picture, and the room it has at each step ---------- */

  let width = 0, height = 0, quality = 1, halo;
  const fit = () => {
    const density = min(devicePixelRatio || 1, 2) * quality;
    const w = max(2, round(stage.clientWidth * density)), h = max(2, round(stage.clientHeight * density));
    if (w === width && h === height) return;
    canvas.width = width = w;
    canvas.height = height = h;
    if (halo) {
      for (const { texture, frame } of halo.steps) gl.deleteTexture(texture), gl.deleteFramebuffer(frame);
      gl.deleteRenderbuffer(halo.depth);
    }
    // what glows is drawn a second time, smaller, and made soft
    const depth = gl.createRenderbuffer(), near = [max(2, w >> 2), max(2, h >> 2)], wide = [max(2, w >> 4), max(2, h >> 4)];
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, ...near);
    halo = {
      depth,
      steps: [near, near, wide, wide].map(([x, y], i) => {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, x, y);
        for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
          gl.texParameteri(gl.TEXTURE_2D, name, value);
        return { texture, w: x, h: y, frame: target(texture, i ? null : depth) };
      }),
    };
  };

  // the camera at the first three steps: it turns round a point of the beach and goes back
  const PIVOT = seen([-70, 5, 0]);
  const VIEWS = [{}, { turn: -0.2, back: 4 }, { turn: 0 }];
  const shotOf = ({ turn = 0, rise = 0, back = 0, lift = 0 }) => {
    const q = both(about(X, rise), about(Y, turn));
    return { q, t: add(sub(PIVOT, spin(q, PIVOT)), [0, lift * SCALE, -back * SCALE]) };
  };
  const between = (a, b, t) => Object.fromEntries(['turn', 'rise', 'back', 'lift'].map((k) => [k, mix(a[k] ?? 0, b[k] ?? 0, t)]));
  const through = ({ q, t }, p) => add(spin(q, p), t);
  const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));

  let lenses, frames, way, tall; // way: how far the mill is from the beach, for the drive of the truck
  /** Where the photographs stand at each step: beside the words on a wide screen, above them on a tall one. */
  const measure = () => {
    const w = stage.clientWidth, h = stage.clientHeight, left = stage.getBoundingClientRect().left;
    tall = w < h;
    // where the widest line of the words ends, and a little air: no picture comes nearer
    const words = steps.map((step) => max(...[...step.querySelectorAll('h3, p, .chain-ways')].map((part) => part.getBoundingClientRect().right)) - left + w * 0.01 + 6);
    const top = head.offsetHeight, below = head.querySelector('nav').getBoundingClientRect().bottom - head.getBoundingClientRect().top;
    const rooms = steps.map((step, k) => (tall ? [0, w, top, h - step.offsetHeight] : [words[k] + w * 0.04, w, max(h * 0.1, below + 8), h - 84]));
    const lens = ({ f, u, v }, s, x, y) => [(2 * s * f) / w, (2 * (x + s * u)) / w - 1, (2 * s * f) / h, 1 - (2 * (y + s * v)) / h];
    /** Puts the box [left, top, right, bottom] of a photograph into a room. */
    const inside = (camera, [x0, y0, x1, y1], [left, right, top, bottom]) => {
      const s = min((right - left) / (x1 - x0), (bottom - top) / (y1 - y0));
      return lens(camera, s, (left + right - s * (x0 + x1)) / 2, (top + bottom - s * (y0 + y1)) / 2);
    };
    const boxOf = (k) => {
      const shot = shotOf(VIEWS[k]), box = [1e9, 1e9, -1e9, -1e9];
      for (const { places, section } of ship.pieces) {
        if (k && section > 2) continue; // her stern may run out of the picture
        const at = places[k], [x, y, z] = through(shot, seen(at.p)), s = SHIP.f / -z, r = s * max(at.s[0], at.s[1]) * 0.5 * SCALE;
        const px = SHIP.u + s * x, py = SHIP.v - s * y;
        box[0] = min(box[0], px - r);
        box[1] = min(box[1], py - r);
        box[2] = max(box[2], px + r);
        box[3] = max(box[3], py + r);
      }
      return box;
    };
    /** A photograph that fills the side beside the words, or the width of a tall screen. */
    const filling = (camera, room, share = 1) => {
      const s = tall ? min(w / camera.w, (room[3] - room[2]) / camera.h) : max(h / camera.h, (w * 0.62) / camera.w);
      return tall ? lens(camera, s, (w - s * camera.w) / 2, (room[2] + room[3] - s * camera.h) / 2) : lens(camera, s, w - s * camera.w, (h - s * camera.h) * share);
    };
    /** The bars: from the words to the edge of the screen, so large that the name can be read. */
    const named = ([x0, x1, y0, y1]) => {
      const s = max(min((y1 - y0) / 640, (x1 - x0) / (tall ? 560 : 1075)), (x1 - x0) / BARS.w);
      return lens(BARS, s, x0, (y0 + y1) / 2 - s * 347);
    };
    lenses = [
      inside(SHIP, boxOf(0), rooms[0]), inside(SHIP, boxOf(1), rooms[1]), inside(SHIP, [tall ? 290 : 352, -70, 2670, 1600], rooms[2]),
      filling(MILL, rooms[3], 0.5), named(rooms[4]), filling(HOMES, rooms[5], 0.5),
    ];
    // the right end of the beach, behind the crane, meets the left end of the mill
    const endOf = ([x, offset], u, camera) => offset + (x * (u - camera.u)) / camera.f;
    way = endOf(lenses[2], 2830, SHIP) - endOf(lenses[3], 40, MILL);
    const start = (room) => max(room[2] - h * 0.03, below + 6); // the picture begins clear of the names of the steps
    frames = rooms.map((room, k) => tall
      ? [-0.3, -0.2, 1 - room[3] / h, 1 - room[3] / h + 0.09, 1 - (room[2] + 46) / h, 1 - (room[2] - 4) / h]
      : [(words[k] + 4) / w, (words[k] + 4) / w + (k === 4 ? 0.06 : 0.13), -0.3, -0.2, 1 - max(room[2] + h * 0.07, start(room) + 40) / h, 1 - start(room) / h]);
  };

  /** For still pictures: no words, and the given box of the ship's photograph fills the stage. */
  const bare = (box) => {
    const w = stage.clientWidth, h = stage.clientHeight, s = max(w / (box[2] - box[0]), h / (box[3] - box[1]));
    const own = [(2 * s * SHIP.f) / w, (2 * ((w - s * (box[0] + box[2])) / 2 + s * SHIP.u)) / w - 1, (2 * s * SHIP.f) / h, 1 - (2 * ((h - s * (box[1] + box[3])) / 2 + s * SHIP.v)) / h];
    lenses = lenses.map((lens, k) => (k < 3 ? own : lens));
    frames = frames.map(() => [-0.3, -0.2, -0.3, -0.2, 1.2, 1.3]);
  };

  /* ---------- one moment of the story ---------- */

  const PAPER = [245, 243, 236], NAVY = [18, 39, 64];
  const nightAt = (k, go) => [span(go, 0.2, 0.5), 1 - span(go, 0.02, 0.36), span(go, 0.06, 0.4), 1, 1 - span(go, 0.14, 0.44)][k];
  const AHEAD = [0.5, 0, 0.866]; // the truck comes towards the reader and to the right
  /** How far the truck is from its place, in metres, how far its wheels have rolled and how fast. */
  const truckAt = (k, go) => {
    if (k === 1) {
      const left = 1 - clamp(go / 0.46);
      return { by: AHEAD.map((c) => -c * 24 * left ** 2), way: -24 * left ** 2, speed: left, show: span(go, 0.01, 0.1) };
    }
    const pan = span(go, 0.02, 0.6), off = clamp((go - 0.74) / 0.26) ** 2;
    return { by: [-1.3 * pan + 13 * off, 0, 15 * off], way: 70 * pan + 20 * off, speed: max(1 - abs(pan * 2 - 1), off * 2), show: 1 - span(go, 0.97, 1) };
  };

  let dragged = 0;
  const render = (position, time) => {
    fit();
    const k = clamp(floor(position), 0, 4), go = position - k, night = nightAt(k, go), onBeach = k < 2 || (k === 2 && go < 0.66);
    const page = PAPER.map((c, i) => mix(c, NAVY[i], night) / 255);
    // where the next words need more room, the picture makes way before they come, and otherwise once the last ones have gone
    const edges = frames[k].map((from, i) => mix(from, frames[k + 1][i], frames[k + 1][i] > from ? span(go, 0, WORDS[k]) : span(go, WORDS[k] + 0.06, 0.8)));
    const pan = k === 2 ? span(go, 0.02, 0.6) : 0;

    // the camera on the beach
    const turning = k === 0 ? span(go, 0.08, 0.72) : k === 1 ? span(go, 0, 0.5) : 1;
    const view = between(VIEWS[min(k, 2)], VIEWS[min(k + 1, 2)], k < 2 ? turning : 1);
    view.turn += dragged;
    const shot = shotOf(view), toSun = unit(spin(k < 3 ? shot.q : STILL, unit(k < 3 ? [-0.45, 0.8, 0.42] : [0.3, 0.75, 0.6])));
    const beachLens = k < 2 ? blend(lenses[k], lenses[k + 1], turning) : lenses[2].map((x, i) => x - (i === 1 ? way * pan : 0));
    const millLens = lenses[3].map((x, i) => x + (k === 2 && i === 1 ? way * (1 - pan) : 0));

    // the torches: one goes down each cut; later they work on here and there
    const torch = [], low = [];
    let cutting = 0;
    if (k < 2) {
      const resting = k === 0 ? span(go, 0.9, 1) : 1 - span(go, 0, 0.14);
      cutting = k === 0 && go < 0.89 ? 1 - span(go, 0.8, 0.89) : resting;
      cutAt.forEach((column, i) => {
        const behind = i === CUTS.length, start = behind ? 0.24 : 0.14 + 0.045 * i, down = 1.05 - ((go - start) / 0.36) * 1.1, first = k === 0 && go < 0.89;
        const at = first ? down : (behind ? 0.34 : 0.5) + 0.3 * sin(time * 0.23 + i * 2.3), slide = first ? 0 : SLIDES[behind ? 1 : i + 1];
        const on = first ? (go > start && down > (behind ? (BLOCK.row * HIGH) / TOP : 0) ? 1 : 0) : resting * (sin(time * 0.9 + i * 1.9) > -0.72 ? 1 : 0);
        low.push(first && go < start ? 9 : at);
        torch.push(...through(shot, seen(add(skinAt(column, clamp(at) * TOP), [slide, 0, 0]))), on * (0.85 + 0.15 * sin(time * 31 + i * 5)));
      });
    } else {
      // at the mill the line of steel lights what comes near it
      const on = k === 2 ? 7 * span(go, 0.5, 0.8) : 0;
      for (const u of [40, 250, 460, 700, 840, 980]) low.push(9) && torch.push(...flat(MILL, u, along(STRAND, u), DEEP - 0.5), on);
    }

    const { turns, spots, open, sway, hang, show: machine } = craneAt(k, go, time);
    const truck = k === 1 || k === 2 ? truckAt(k, go) : null, ride = (truck?.by ?? [0, 0, 0]).map((c) => c * SCALE);
    const sunView = (() => {
      const centre = through(shot, seen([-150, 8, 0])), z = toSun, x = unit(cross(Y, z)), y = cross(z, x);
      const row = (a, s) => [a[0] * s, a[1] * s, a[2] * s, -dot(a, centre) * s], r = [row(x, 1 / 10), row(y, 1 / 10), row(z, -1 / 16)];
      return [0, 1, 2, 3].flatMap((c) => [r[0][c], r[1][c], r[2][c], c === 3 ? 1 : 0]);
    })();

    const bind = (unit_, texture) => {
      gl.activeTexture(gl.TEXTURE0 + unit_);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    };
    /** Starts a program; `values` holds its inputs by name. */
    const use = ({ made, at }, values) => {
      gl.useProgram(made);
      for (const [name, value] of Object.entries(values)) {
        const where = at[name];
        if (where === undefined) continue;
        if (['torch', 'source', 'turns'].includes(name)) gl.uniform4fv(where, value);
        else if (name === 'spots') gl.uniform3fv(where, value);
        else if (name === 'low') gl.uniform1fv(where, value);
        else if (name === 'sun') gl.uniformMatrix4fv(where, false, value);
        else if (value.length) gl[`uniform${value.length}fv`](where, value);
        else if (['shade', 'photo', 'mask', 'what', 'flames'].includes(name)) gl.uniform1i(where, value);
        else gl.uniform1f(where, value);
      }
    };
    const sharp = k < 2 || k === 3 ? 1 : k === 2 ? 1 - span(go, 0, 0.16) + span(go, 0.84, 1) : 1 - span(go, 0, 0.2);
    const screen_ = (w, h, near = 0) => ({ size: [w, h], sides: [edges[0], mix(edges[1], min(edges[1], edges[0] + 0.03), near), 0, 0], ends: [edges[2], edges[3], edges[4], edges[5]], page });
    const shared = { shade: 0, photo: 1, mask: 2, sun: sunView, torch, low, cutting, shot: shot.q, back: shot.t, ride, go, toSun, night, grown: 1, heating: [0.35, 0.6], shaded: onBeach ? 1 : 0,
      stand: [seen(spots[0])[0], seen(spots[0])[2], machine], toLamp: unit(spin(shot.q, sub(seen(LAMP), seen([0, 0, 0])))), flood: [...through(shot, seen(spots[0])), machine * night],
      pin: seen(BLOCK.hook), hang: sub(seen(hang), seen([0, 0, 0])), sway: both(both(seenTurn, sway), [-seenTurn[0], -seenTurn[1], -seenTurn[2], seenTurn[3]]) };
    const pieces = (group, from, pass, values) => {
      choose(group, from);
      use(passes[pass], { ...shared, ...values });
      gl.drawElementsInstanced(gl.TRIANGLES, faces, gl.UNSIGNED_BYTE, 0, group.count);
    };
    const drawCrane = (shadow, values) => {
      const standing = { ...shared, open, show: machine, turns: turns.flatMap((q) => both(shot.q, both(seenTurn, q))), spots: spots.flatMap((p) => through(shot, seen(p))), ...values };
      gl.bindVertexArray(crane.array);
      use(passes[shadow ? 'craneShadow' : 'crane'], standing);
      gl.drawElementsInstanced(gl.TRIANGLES, faces, gl.UNSIGNED_BYTE, 0, crane.count);
      bind(1, pics.craneDay);
      bind(2, pics.craneNight);
      gl.bindVertexArray(body.array);
      use(passes[shadow ? 'bodyShadow' : 'body'], standing);
      gl.drawElements(gl.TRIANGLES, body.count, gl.UNSIGNED_SHORT, 0);
    };
    const whole = (pass, values) => {
      gl.bindVertexArray(empty);
      use(passes[pass], values);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    /** Everything that is made of pieces, once as it is and once only what glows. */
    const drawPieces = (size_, onlyGlow) => {
      const look = { ...screen_(...size_, sharp), onlyGlow };
      if (k < 3) {
        bind(1, pics.ship);
        bind(2, pics.shipMask);
        pieces(ship, k, 'piece', { ...look, lensFrom: beachLens, lensRide: lenses[2], lensTo: k === 2 ? millLens : beachLens });
        if (onBeach && machine > 0) drawCrane(false, { ...look, lens: beachLens });
      }
      if (k > 2) {
        bind(1, pics.bars);
        bind(2, pics.shipMask);
        pieces(bars, k, 'piece', { ...look, shaded: 0, night: 0, grown: k === 3 ? span(go, 0.02, 0.13) : 1, heating: k === 3 ? [0.5, 1.1] : [0, 1], lensFrom: lenses[k], lensTo: lenses[k + 1] });
      }
      if (k === 4 && !onlyGlow && go > 0.3) {
        bind(1, pics.front);
        bind(2, pics.frontMask);
        pieces(walls, 4, 'piece', { ...look, shaded: 0, night: 0, lensFrom: lenses[5], lensTo: lenses[5] });
      }
    };
    const lead = k === 2 ? mix(-0.1, 1.2, clamp((go - 0.62) / 0.34)) : 1.2, strand = k === 3 ? 1 - span(go, 0.05, 0.2) : 1;
    const millShow = k === 2 ? span(go, 0.06, 0.2) : k === 3 ? 1 - span(go, 0.03, 0.22) : 0;
    const sheet = (size_, name, mask, camera, lens, show, values) => {
      if (show <= 0) return;
      bind(1, pics[name]);
      bind(2, pics[mask]);
      whole('sheet', { ...screen_(...size_), photo: 1, mask: 2, camera: [camera.f, camera.u, camera.v], whole: [camera.w, camera.h], rect: [0, 0, camera.w, camera.h], lens, show, time, lead, strand, onlyGlow: 0, soft: 0.06, right: tall && camera !== BARS && camera !== SHIP ? 0.06 : 0, ...values });
    };
    const sparks = (size_) => {
      const mill = k > 1, count = mill ? (millShow > 0 && lead > 0.5 ? 130 : 0) : cutting > 0 ? 520 : 0;
      if (!count) return;
      const source = mill ? [[640, 560], [700, 566], [760, 570], [560, 540], [1090, 606], [1140, 606]].flatMap(([u, v]) => [...flat(MILL, u, v, DEEP - 0.4), 0.75 * strand * millShow * (u / 1200 < lead ? 1 : 0)])
        : torch.map((c, i) => ((i & 3) === 3 ? c : c * 0.97)); // a little before the plates; what stands further in front hides them
      if (!mill) gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.bindVertexArray(empty);
      use(passes.spark, { ...screen_(...size_), lens: mill ? millLens : beachLens, source, time, flames: mill ? 0 : TORCHES, spread_: mill ? 0.5 : 0.34, fall: mill ? 1.5 : 0.55, big: 0.2 });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      gl.depthMask(true);
      gl.disable(gl.DEPTH_TEST);
    };

    const drawTruck = (size_, onlyGlow) => {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      const [x0, y0, deep] = onTruck(0, 900), [x1, y1] = onTruck(1200, 0);
      bind(1, pics.truck);
      gl.bindVertexArray(empty);
      use(passes.truck, { ...screen_(...size_), photo: 1, lens: lenses[2], ride, stand: [x0, x1, y0, y1], deep, night, rolled: truck.way / 0.52, blurred: truck.speed, show: truck.show, onlyGlow });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.depthMask(true);
    };

    /* shadows on the beach */
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    bind(0, null);
    if (onBeach) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame);
      gl.viewport(0, 0, SHADOW, SHADOW);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      pieces(ship, k, 'shadow', {});
      if (machine > 0) drawCrane(true, {});
    }
    bind(0, shadowMap);

    /* what glows, small and soft */
    const glowing = (k < 2 && cutting > 0) || (k === 2 && go > 0.4) || k === 3;
    if (glowing) {
      const [a, b, c, d] = halo.steps, near = [a.w, a.h];
      gl.bindFramebuffer(gl.FRAMEBUFFER, a.frame);
      gl.viewport(0, 0, a.w, a.h);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      if (millShow > 0) sheet(near, 'mill', 'millMask', MILL, millLens, millShow, { what: 0, onlyGlow: 1 });
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      drawPieces(near, 1);
      if (truck) drawTruck(near, 1);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      for (const [from, to, step_] of [[a, b, [1 / a.w, 0]], [b, a, [0, 1 / a.h]], [a, c, [1 / a.w, 0]], [c, d, [1 / c.w, 0]], [d, c, [0, 1 / c.h]]]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, to.frame);
        gl.viewport(0, 0, to.w, to.h);
        bind(1, from.texture);
        whole('blur', { photo: 1, step_ });
      }
    }

    /* the picture itself */
    const full = [width, height];
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.clearColor(...page, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    if (onBeach) {
      bind(1, pics.beach);
      bind(2, pics.craneSand);
      whole('beach', { ...shared, ...screen_(...full), lens: beachLens, end: k === 2 ? mix(1.6, 1.2, span(go, 0, 0.16)) : 9, show: k === 2 ? 1 - span(go, 0.5, 0.66) : 1 });
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    sheet(full, 'mill', 'millMask', MILL, millLens, millShow, { what: 0 });
    const coming = k === 4 ? span(go, 0.16, 0.46) : 0, plot = { rect: [300, 180, 1060, 830] };
    if (k === 4 && go < 0.3) sheet(full, 'bars', 'millMask', BARS, lenses[4], 1 - span(go, 0.02, 0.16), { what: 1, soft: 0 });
    sheet(full, 'homes', 'plot', HOMES, lenses[5], coming, { what: 3, ...plot });
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    drawPieces(full, 0);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.enable(gl.BLEND);
    if (truck) drawTruck(full, 0);
    gl.disable(gl.DEPTH_TEST);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    // at rest the photograph itself lies on top
    if (k === 0 && !dragged) sheet(full, 'ship', 'shipMask', { ...SHIP, w: 2400, h: 1350 }, beachLens, 1 - span(go, 0.02, 0.08), { what: 4, soft: 0, rect: [352.2, 32.6, 2178.3, 1337] });
    if (k === 3) sheet(full, 'bars', 'millMask', BARS, lenses[4], span(go, 0.93, 1), { what: 1, soft: 0 });
    if (k === 4) {
      sheet(full, 'plot', 'plotMask', HOMES, lenses[5], coming, { what: 4, ...plot });
      sheet(full, 'homes', 'millMask', HOMES, lenses[5], span(go, 0.95, 1), { what: 2 });
    }
    gl.blendFunc(gl.ONE_MINUS_DST_COLOR, gl.ONE); // light on light never gets brighter than white
    sparks(full);
    if (glowing) {
      bind(1, halo.steps[0].texture);
      bind(2, halo.steps[2].texture);
      whole('add', { ...screen_(...full), photo: 1, mask: 2, strength: 1 });
    }
    gl.disable(gl.BLEND);
    chain.style.setProperty('--night', night.toFixed(3));
    chain.classList.toggle('dark', night > 0.5);
  };

  /* ---------- the film ----------
   * `now` is its time in seconds. At the beginning it waits, with two ways to follow it under its first words: a button
   * that plays it, while it is on the screen, and scrolling, which moves it on or back at any time.
   * There is room to choose between the two: before 0 the first picture stands still. The scrolling that brings the reader
   * here ends there, however fast it is, and only the next one moves on, after a short way.
   * The page is longer than the screen by as much as the film still has to go: who scrolls through sees all of it,
   * and who has watched it goes straight on to the rest of the page. Nothing scrolls the page but the reader. */

  const REST = [2.6, 2.4, 2.4, 2.8, 3, 4], WAY = [5.8, 5, 5.6, 4.8, 5.8]; // seconds at each step, and on the way to the next
  const WORDS = [0.16, 0.12, 0.34, 0.22, 0.3]; // where in each change the words of the next step come in
  const SCREENS = 5; // how far one scrolls from the beginning to the end: about one screen for each step
  const ROOM = 21, CALM = 2.6; // the seconds before the beginning: for the scrolling that arrives, and for the next one
  const RESTS = REST.map((_, k) => WAY.slice(0, k).reduce((sum, way_, i) => sum + REST[i] + way_, 0));
  const WHOLE = RESTS.at(-1) + REST.at(-1), LAST = steps.length - 1;
  const soft = (x) => mix(x, ease(x), 0.55);
  const BEGINS = REST.map((_, k) => {
    if (!k) return 0;
    let a = 0, b = 1;
    for (let i = 0; i < 20; i++) soft((a + b) / 2) < WORDS[k - 1] ? (a = (a + b) / 2) : (b = (a + b) / 2);
    return RESTS[k - 1] + REST[k - 1] + a * WAY[k - 1];
  });
  const positionAt = (time) => {
    const k = max(RESTS.filter((at) => at <= time).length - 1, 0), gone = time - RESTS[k] - REST[k];
    return k === LAST || gone <= 0 ? k : k + soft(min(gone / WAY[k], 1));
  };

  const root = document.documentElement;
  const names = [...head.querySelectorAll('.chain-nav a')];
  let playing = location.hash === '#chain', now = playing ? 0 : -ROOM, wanted = now, share = 0, offset = 0, quiet = 0, scrolled = 0, fitted = 0;
  let gliding = 0; // the slow scrolling that shows the way to the next step
  let clock = 2, last = 0, frame = 0, drawn = -1, paces = [], finest = 1, ready = false, held = false, over = false, reading = false, begun = null;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chain-play';
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg><span></span>';
  const SIGNS = { Pause: 'M6 4h4v16H6zM14 4h4v16h-4z', Play: 'M7 4v16l13-8z', 'Play again': 'M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z' };
  const stepNow = () => max(BEGINS.filter((at) => at <= now).length - 1, 0);
  const ended = () => wanted > WHOLE - 0.1; // a page that is scrolled to its end can stop between two pixels
  const label = () => {
    const word = ended() ? 'Play again' : playing ? 'Pause' : 'Play';
    if (button.lastChild.textContent === word) return;
    button.lastChild.textContent = word;
    button.querySelector('path').setAttribute('d', SIGNS[word]);
  };
  /** Starts it, wherever it stands. */
  const play = () => {
    playing = true;
    if (ended()) return seek(0);
    now = max(now, 0);
    wanted = max(wanted, 0);
    quiet = 0;
    say();
    wake();
  };

  const say = () => {
    const k = stepNow();
    steps.forEach((step, i) => step.classList.toggle('on', i === k));
    names.forEach((name, i) => {
      const begins = i || playing ? BEGINS[i] : -CALM;
      name.style.setProperty('--done', clamp((now - begins) / ((BEGINS[i + 1] ?? WHOLE) - begins)).toFixed(3));
      i === k ? name.setAttribute('aria-current', 'step') : name.removeAttribute('aria-current');
    });
    // the two ways stand there until it has begun
    const waits = !ready || (!playing && wanted < 0.3);
    chain.classList.toggle('begin', waits);
    ways.classList.toggle('coming', waits && playing);
    label();
  };

  const perSecond = () => (SCREENS * stage.clientHeight) / WHOLE;
  const offsetOf = (box) => clamp(-box.top, 0, max(0, box.height - stage.clientHeight));
  /** Makes the page as long as the film still has to go, as long as nobody can see where it ends. */
  const fitPage = (asked = false) => {
    const box = chain.getBoundingClientRect();
    if (over || (!asked && box.bottom < innerHeight - 1)) return;
    chain.style.height = `${Math.ceil(stage.clientHeight + max(0, -box.top) + (WHOLE - wanted) * perSecond())}px`;
    offset = offsetOf(chain.getBoundingClientRect());
  };
  const follow = () => {
    const box = chain.getBoundingClientRect(), at = offsetOf(box), moved = at - offset, stamp = performance.now(), free = !playing && !gliding;
    offset = at;
    if (moved) {
      const by = moved / perSecond(), before = wanted;
      const rested = at !== moved && stamp > scrolled + 220; // the reader had come to rest here, and scrolls again
      const next = (free && rested ? max(before, -CALM) : before) + by;
      wanted = free && !at && next < 0 ? -ROOM : clamp(next, free ? -ROOM : 0, WHOLE);
      if (min(before, wanted) < 0 && abs(wanted - before - by) > 0.001) fitPage();
      scrolled = stamp;
      quiet = stamp + 1000;
    } else if (box.top > innerHeight && wanted > WHOLE - 2) {
      // the reader is above it again: it can begin anew
      now = wanted = -ROOM;
      playing = false;
      fitPage();
    }
    wake();
  };

  const loop = (stamp) => {
    frame = 0;
    if (!ready || held || !share || document.hidden) return (last = 0);
    const passed = last ? stamp - last : 16, seconds = min(passed, 100) / 1000;
    const running = playing && share > 0.6 && stamp > quiet && !pull.on && !reading && wanted < WHOLE;
    last = stamp;
    if (running) {
      wanted = min(wanted + seconds, WHOLE);
      if (stamp > fitted + 250) {
        fitted = stamp;
        fitPage();
        if (scrollY > 90 && share > 0.95) root.classList.add('away');
      }
    }
    now += (wanted - now) * (1 - Math.exp(-seconds * 9));
    if (abs(wanted - now) < 0.004) now = wanted;
    if (!pull.on) dragged = abs(dragged) < 0.0004 ? 0 : dragged * Math.exp(-seconds * 3.2);
    // while it waits at a step, sparks and glowing steel stay alive; without the film they come to rest soon
    const life = playing ? 1 : clamp((quiet + 3000 - stamp) / 1500);
    const position = positionAt(now), alive = life > 0 && [1, 3, 4].includes(position);
    clock += seconds * life;
    if (position !== drawn || alive || dragged) {
      // a device that is too slow gets a smaller picture, one that is fast enough a finer one
      if (drawn >= 0 && passed < 400) paces.push(passed);
      if (paces.length > 14) {
        const usual = paces.sort((a, b) => a - b)[7];
        if (usual > LIMIT) quality = finest = max(0.4, quality * Math.sqrt((LIMIT * 0.75) / usual));
        else if (usual < LIMIT / 2) quality = min(finest, quality * 1.25);
        paces = [];
      }
      render(position, clock);
      drawn = dragged ? -1 : position;
    } else paces = [];
    say();
    if ((playing && wanted < WHOLE) || now !== wanted || dragged || pull.on || alive) wake();
    else last = 0;
  };
  const wake = () => {
    if (ready && !frame && share && !document.hidden) frame = requestAnimationFrame(loop);
  };

  /** Goes to another time of the film: runs there if it is near, or fades over. */
  let turning_ = 0;
  const seek = (time) => {
    wanted = time;
    clearTimeout(turning_);
    const arrive = () => {
      fitPage(true);
      quiet = 0;
      wake();
    };
    if (abs(max(time, 0) - max(now, 0)) < 2.2) return arrive();
    chain.classList.add('turning');
    turning_ = setTimeout(() => {
      now = wanted;
      arrive();
      requestAnimationFrame(() => requestAnimationFrame(() => chain.classList.remove('turning')));
    }, 200);
  };
  /** Brings the film onto the whole screen. */
  const fill = (behavior) => scrollTo({ top: scrollY + chain.getBoundingClientRect().top + 1, behavior });
  const open = (k) => {
    if (chain.getBoundingClientRect().top > 4) fill('instant');
    seek(playing ? BEGINS[k] : k ? RESTS[k] : -CALM);
  };
  button.addEventListener('click', () => {
    if (!playing || ended()) return play();
    playing = false;
    label();
    wake();
  });
  watch.addEventListener('click', (event) => {
    if (chain.getBoundingClientRect().top > 4) fill('smooth');
    play();
    begin();
    if (!event.detail && ready) button.focus({ preventScroll: true }); // with the keyboard: on to the button for a pause
  });
  /* shows the other way: the page scrolls slowly to the next step, until the reader takes over */
  scroll.addEventListener('click', () => {
    wanted = max(wanted, 0);
    fitPage();
    const from = scrollY, way_ = max(0, chain.getBoundingClientRect().top) + (RESTS[1] - wanted) * perSecond(), began = performance.now();
    const glide = (stamp) => {
      const t = clamp((stamp - began) / 6000);
      scrollTo({ top: from + way_ * ease(t), behavior: 'instant' });
      gliding = t < 1 && requestAnimationFrame(glide);
    };
    gliding = requestAnimationFrame(glide);
  });
  for (const name of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(name, () => (gliding = cancelAnimationFrame(gliding)), { passive: true });
  head.addEventListener('click', (event) => {
    const k = names.indexOf(event.target.closest('a'));
    if (k < 0 || over) return;
    event.preventDefault();
    open(k);
  });
  // links to the film from elsewhere on the page start it
  document.addEventListener('click', (event) => !over && event.target.closest?.('a[href$="#chain"]') && play());
  // a link that gets the keyboard's focus brings its step, and the film waits
  steps.forEach((step, k) => {
    step.addEventListener('focusin', (event) => {
      if (over) return;
      reading = event.target.matches(':focus-visible') && !ways.contains(event.target);
      if (reading && !step.classList.contains('on')) seek(RESTS[k]);
    });
    step.addEventListener('focusout', () => {
      reading = false;
      wake();
    });
  });

  /* the ship can be turned a little by hand */
  const pull = { on: false, x: 0 };
  stage.addEventListener('pointerdown', (event) => {
    if (!ready || positionAt(now) > 1.3 || event.button || event.target.closest('a, button')) return;
    pull.on = true;
    pull.x = event.clientX;
  });
  addEventListener('pointermove', (event) => {
    if (!pull.on) return;
    dragged = clamp(dragged + ((event.clientX - pull.x) / stage.clientWidth) * 0.9, -0.34, 0.1);
    pull.x = event.clientX;
    wake();
  });
  for (const name of ['pointerup', 'pointercancel']) addEventListener(name, () => (pull.on = false));

  /* ---------- begin, and what to do when it does not work ---------- */

  /** How long this device needs for one frame, in milliseconds. */
  const trial = () => {
    const pixel = new Uint8Array(4);
    const one = () => {
      render(1.5, 0);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); // waits until it is drawn
    };
    one();
    const from = performance.now();
    one();
    return performance.now() - from;
  };
  const plain = () => {
    if (over) return;
    over = true;
    ready = false;
    const change = () => {
      canvas.remove();
      button.remove();
      ways.hidden = true;
      chain.classList.remove('live', 'ready', 'dark', 'turning', 'begin');
      root.classList.remove('filled');
      for (const element of [chain, ...steps, ...names]) element.removeAttribute('style');
    };
    window.graphics.steady(chain, change, steps[stepNow()]);
  };
  const start = async () => {
    try {
      await prepare();
      if (over) return;
      measure();
      quality = 0.4;
      const each = trial();
      // too slow even for a small picture: the still pictures come instead, unless the reader is there already
      if (each > LIMIT && chain.getBoundingClientRect().top > innerHeight / 2) return plain();
      quality = each < LIMIT / 3 ? 1 : each < LIMIT / 1.5 ? 0.7 : 0.4;
      render(positionAt(now), clock);
    } catch (error) {
      console.warn(error.message);
      return plain();
    }
    stage.prepend(canvas);
    head.after(button);
    chain.classList.add('ready');
    ready = true;
    addEventListener('scroll', follow, { passive: true });
    let broad = innerWidth;
    addEventListener('resize', () => {
      const turned = share > 0.95 && innerWidth !== broad; // a phone that is turned keeps the film on its screen
      broad = innerWidth;
      if (turned) scrollTo({ top: scrollY + chain.getBoundingClientRect().top, behavior: 'instant' });
      measure();
      fitPage(turned);
      drawn = -1;
      wake();
    });
    document.fonts?.ready.then(() => {
      measure();
      drawn = -1;
      wake();
    });
    offset = offsetOf(chain.getBoundingClientRect());
    wanted = now = min(now + offset / perSecond(), WHOLE);
    const named = names.findIndex((name) => name.hash === location.hash);
    if (named > 0) open(named);
    say();
    wake();
  };
  const begin = () => (begun ??= start());
  window.graphics.lasting(canvas, {
    stop: () => (ready = false),
    again: async () => {
      if (over || !canvas.isConnected) return;
      halo = null;
      width = last = 0;
      drawn = -1;
      await prepare();
      ready = true;
      wake();
    },
    plain,
  });
  chain.classList.add('live');
  ways.hidden = false;
  fitPage();
  say();
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver((entries) => {
    share = entries.at(-1).intersectionRatio; // the newest: several can arrive at once
    root.classList.toggle('filled', share > 0.95 && !over);
    if (ready) follow();
  }, { threshold: [0, 0.2, 0.4, 0.61, 0.8, 0.96, 1] }).observe(stage);
  // the pictures come once the page itself is there
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(begin, { timeout: 1500 }) : setTimeout(begin, 200));
  document.readyState === 'complete' ? idle() : addEventListener('load', idle, { once: true });

  // for making still pictures and the film as a file
  chain.addEventListener('chain:still', async ({ detail }) => {
    held = true;
    await begin();
    dragged = detail.turn ?? 0;
    if (detail.views) Object.assign(VIEWS, detail.views), measure();
    if (detail.bare) bare(detail.bare);
    const position = detail.at === undefined ? detail.position : positionAt((now = wanted = detail.at));
    if (detail.at === undefined) now = wanted = RESTS[floor(position)] + (position % 1 ? REST[floor(position)] + (position % 1) * WAY[floor(position)] : 0);
    say();
    render(position, detail.time ?? 2);
    chain.dispatchEvent(new Event('chain:drawn'));
  });
})();
