/*
 * From ship to skyline: one model of several thousand steel pieces that is a ship,
 * is cut apart, melted, rolled into bars and built into a city as the page scrolls.
 * It is drawn live with WebGL 2.
 *
 * Without this file, or without WebGL, the same five steps stand on the page as
 * text with still pictures of the model.
 */
(() => {
  const chain = document.querySelector('[data-chain]');
  if (!chain || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stage = chain.querySelector('.chain-stage');
  const steps = [...chain.querySelectorAll('.chain-step')];
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const gl = window.graphics?.(canvas, 'webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' });
  if (!gl) return;
  const LIMIT = 40; // milliseconds: a device that needs longer for one frame gets a smaller picture

  /* ---------- small helpers ---------- */

  const { PI, sin, cos, min, max, abs, hypot, floor } = Math;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
  const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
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
  /** The turn that puts the axes x, y, z on the three given directions. */
  const turnTo = (x, y, z) => {
    const t = x[0] + y[1] + z[2];
    let q;
    if (t > 0) {
      const s = Math.sqrt(t + 1) * 2;
      q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4];
    } else if (x[0] > y[1] && x[0] > z[2]) {
      const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
      q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s];
    } else if (y[1] > z[2]) {
      const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
      q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s];
    } else {
      const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
      q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
    }
    return q;
  };
  const about = (axis, angle) => {
    const s = sin(angle / 2);
    return [axis[0] * s, axis[1] * s, axis[2] * s, cos(angle / 2)];
  };
  const both = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
  const spin = (q, v) => {
    const t = cross(q, [
      ...cross(q, v).map((c, i) => c + q[3] * v[i]),
    ]);
    return [v[0] + 2 * t[0], v[1] + 2 * t[1], v[2] + 2 * t[2]];
  };
  const X = [1, 0, 0];
  const Y = [0, 1, 0];
  const Z = [0, 0, 1];
  const still = [0, 0, 0, 1];

  /* ---------- the five shapes ----------
   * A piece is { p: centre, s: half its size, q: its turn, round, heat, tone, late }.
   * tone picks a colour from the list in the shader; late says when it arrives. */

  const NAVY = 0, KEEL = 1, IVORY = 2, STEEL = 3, DECK = 4, GLASS = 5, BRICK = 6, GREEN = 7, SIGNAL = 8, DARK = 9, HULL = 10, WORN = 11, RUST = 12, HOME = 13, RED = 14, OCHRE = 15, STAIN = 16, WHITE = 17;
  const piece = (p, s, more = {}) => ({ p, s, q: still, round: 0, heat: 0, tone: STEEL, late: random(), ...more });

  /** A plate between four corners. */
  const plate = (a, b, c, d, thick, more, gap = 0.985) => {
    const along = [0, 1, 2].map((i) => (b[i] - a[i] + d[i] - c[i]) / 2);
    const up = [0, 1, 2].map((i) => (c[i] - a[i] + d[i] - b[i]) / 2);
    const x = unit(along);
    const z = unit(cross(along, up));
    const y = cross(z, x);
    return piece(
      [0, 1, 2].map((i) => (a[i] + b[i] + c[i] + d[i]) / 4),
      [(hypot(...along) / 2) * gap, (abs(dot(up, y)) / 2) * gap, thick],
      { q: turnTo(x, y, z), ...more },
    );
  };

  // the Atban, 340 metres long: a tanker with a full round bow, deep blue above and pale grey below
  const LENGTH = 22, BREADTH = 1.95, DEPTH = 2.72;
  const SHOULDER = 0.86; // from here on the sides close to the bow
  const sheer = (u) => 0.1 * clamp((u - 0.88) / 0.12) ** 2;
  const sternAt = (v) => mix(0.1, 0, ease(v * 1.75));
  const bowAt = (v) => mix(0.962, 1, v ** 1.25);
  const halfBreadth = (u, v) => {
    const from = mix(0.77, SHOULDER, v);
    const t = clamp((u - from) / (bowAt(v) - from));
    let w = (1 - t ** mix(1.9, 2.15, v)) ** mix(0.84, 0.52, v);
    const start = mix(0.36, 0.1, v);
    const s = clamp((start - u) / (start - sternAt(v)));
    w *= 1 - s ** 1.7 * mix(1, 0.14, ease(v * 1.6 - 0.2));
    return w * mix(0.8, 1, Math.sqrt(1 - (1 - clamp(v / 0.17)) ** 2));
  };
  /** A point of the hull: i runs from the stern to the bow, v from the keel to the deck. */
  const hullPoint = (i, v, side) => {
    const a = i < 0.84 ? (i / 0.84) * SHOULDER : mix(SHOULDER, 1, sin(((min(i, 1) - 0.84) / 0.16) * (PI / 2)));
    const u = mix(sternAt(v), bowAt(v), a);
    return [(u - 0.5) * LENGTH, v * (DEPTH + sheer(u)), side * halfBreadth(u, v) * BREADTH];
  };
  /** The same point with the directions along the hull (as one reads there), up it and out of it. */
  const onHull = (i, v, side) => {
    const x = unit(sub(hullPoint(i + 0.002, v, side), hullPoint(i - 0.002, v, side))).map((c) => c * side);
    const out = unit(cross(x, sub(hullPoint(i, v + 0.01, side), hullPoint(i, v - 0.01, side))));
    return { p: hullPoint(i, v, side), x, y: cross(out, x), out };
  };
  const cuts = [-6.35, -3.1, 0.15, 3.4, 6.9];

  // how worn the paint is: streaks under the anchors, a patch by the shoulder, a line along the water
  const grain = (x, y) => {
    const at = (a, b) => (((sin(a * 127.1 + b * 311.7) * 43758.5453) % 1) + 1) % 1;
    const [a, b] = [floor(x), floor(y)], [f, g] = [ease(x - a), ease(y - b)];
    return mix(mix(at(a, b), at(a + 1, b), f), mix(at(a, b + 1), at(a + 1, b + 1), f), g);
  };
  const paint = (x, v, side) => {
    const spot = (cx, cv, rx, rv) => max(0, 1 - ((x - cx) / rx) ** 2 - ((v - cv) / rv) ** 2);
    const rust =
      0.95 * spot(4.6, 0.63, 1.6, 0.15) + 0.9 * spot(4.0, 0.37, 2.1, 0.1) + 0.72 * spot(-0.8, 0.4, 2.8, 0.08) + 0.66 * spot(-4.9, 0.6, 1.7, 0.12) +
      0.7 * spot(9.95, 0.66, 0.4, 0.13) + 0.92 * spot(9.72, 0.4, 0.4, 0.3) + 0.5 * spot(-7.8, 0.4, 1.9, 0.11) +
      0.62 * (grain(x * 1.3 + side * 9, v * 9) - 0.5) + 0.34 * (grain(x * 3.1, v * 17 + side * 5) - 0.5) + 0.14 * (random() - 0.5);
    if (rust > 0.74) return RUST;
    if (v > 0.59) return rust > 0.5 ? STAIN : NAVY;
    return rust > 0.5 ? OCHRE : rust > 0.22 || v < 0.1 ? WORN : HULL;
  };

  const ship = () => {
    const parts = [];
    const strakes = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.59, 0.675, 0.76, 0.845, 0.925, 1];
    const n = 74;
    for (const side of [-1, 1])
      for (let j = 0; j < strakes.length - 1; j++)
        for (let i = 0; i < n + (j % 2); i++) {
          const [v, w] = [strakes[j], strakes[j + 1]];
          const shift = j % 2 ? 0.5 / n : 0;
          const a = clamp(i / n - shift), b = clamp((i + 1) / n - shift);
          const corners = [hullPoint(a, v, side), hullPoint(b, v, side), hullPoint(a, w, side), hullPoint(b, w, side)];
          parts.push(plate(...corners, 0.03, { tone: paint((corners[0][0] + corners[1][0]) / 2, (v + w) / 2, side), side, strake: j }));
        }
    // the raised forecastle
    for (const side of [-1, 1])
      for (let i = 65; i < n; i++) {
        const [a, b] = [i / n, (i + 1) / n].map((t) => hullPoint(t, 1, side));
        const up = ([x, y, z]) => [x + 0.02, y + 0.3, z * 1.01];
        parts.push(plate(a, b, up(a), up(b), 0.03, { tone: NAVY }));
      }
    // the flat transom at the stern
    for (let j = 4; j < strakes.length - 1; j++)
      for (let i = 0; i < 4; i++) {
        const at = (k, v) => {
          const [x, y, z] = hullPoint(0, v, 1);
          return [x - 0.02, y, mix(-z, z, k / 4)];
        };
        parts.push(plate(at(i, strakes[j]), at(i + 1, strakes[j]), at(i, strakes[j + 1]), at(i + 1, strakes[j + 1]), 0.03, { tone: j < 6 ? WORN : NAVY }));
      }
    const level = (count, across, v, y, tone, top, share = 1) => {
      for (let i = 0; i < count; i++)
        for (let k = 0; k < across; k++) {
          const at = (ii, kk) => {
            const [x, h, z] = hullPoint(ii / count, v, 1);
            return [x, top ? h + y : y, mix(-z, z, kk / across) * share];
          };
          parts.push(plate(at(i, k), at(i + 1, k), at(i, k + 1), at(i + 1, k + 1), 0.03, { tone }));
        }
    };
    level(58, 6, 0.95, 0.076, KEEL, true, 0.965); // as broad as the hull a little lower down, so that it stays inside the bow
    level(46, 5, 0.012, 0.02, WORN, false);
    level(40, 4, 0.12, 0.5, STEEL, false, 0.93); // the floor of the tanks
    for (const x of cuts)
      for (const d of [-0.42, 0.42]) {
        const wide = (v) => halfBreadth((x + d) / LENGTH + 0.5, v) * BREADTH * 0.95;
        for (let j = 0; j < 5; j++) {
          const [v, w] = [0.05 + j * 0.186, 0.236 + j * 0.186];
          for (let k = 0; k < 7; k++) {
            const at = (t, kk) => [x + d, t * DEPTH, mix(-1, 1, kk / 7) * wide(t)];
            parts.push(plate(at(v, k), at(v, k + 1), at(w, k), at(w, k + 1), 0.03, { tone: STEEL, wall: true }));
          }
          // walls lengthwise part the cargo tanks
          if (j)
            for (const s of [-0.34, 0.34])
              parts.push(plate([x, v * DEPTH, s * BREADTH], [x + d, v * DEPTH, s * BREADTH], [x, w * DEPTH, s * BREADTH], [x + d, w * DEPTH, s * BREADTH], 0.03, { tone: STEEL, wall: true }));
        }
      }
    // bulb under the bow
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 14; k++) {
        const at = (ii, kk) => {
          const t = (ii / 6) * 0.985 * (PI / 2), g = (kk / 14) * 2 * PI;
          return [9.5 + 1.45 * sin(t), 0.72 + 0.6 * cos(t) * sin(g), 0.46 * cos(t) * cos(g)];
        };
        parts.push(plate(at(i, k), at(i + 1, k), at(i, k + 1), at(i + 1, k + 1), 0.03, { tone: i > 1 && i < 4 && sin((k / 7) * PI) > -0.2 ? (k % 3 ? RUST : OCHRE) : WORN }));
      }

    // her name on both sides of the bow, in white
    const letters = {
      A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.34, 0.8, 0.34]],
      T: [[0, 1, 1, 1], [0.5, 0, 0.5, 1]],
      B: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0, 0.53, 0.9, 0.53], [0, 0, 0.9, 0], [0.84, 0.96, 0.84, 0.57], [1, 0.48, 1, 0.05]],
      N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
    };
    const tall = 0.48, broad = 0.33, step = 0.5;
    for (const side of [-1, 1]) {
      // the place on the hull so many units further along
      const walk = (way) => {
        let i = 0.9, gone = 0;
        const d = 0.001 * (way < 0 ? -1 : 1) * side;
        while (gone < abs(way)) {
          gone += hypot(...sub(hullPoint(i + d, 0.83, side), hullPoint(i, 0.83, side)));
          i += d;
        }
        return i;
      };
      [...'ATBAN'].forEach((letter, k) => {
        const { p, x, y, out } = onHull(walk((k - 2.6) * step + broad / 2), 0.75 + tall / 2 / DEPTH, side);
        for (const [x0, y0, x1, y1] of letters[letter]) {
          const dx = (x1 - x0) * broad, dy = (y1 - y0) * tall, l = hypot(dx, dy);
          const on = ((x0 + x1 - 1) / 2) * broad, up = ((y0 + y1 - 1) / 2) * tall;
          const way = [0, 1, 2].map((i) => (x[i] * dx + y[i] * dy) / l);
          parts.push(piece([0, 1, 2].map((i) => p[i] + x[i] * on + y[i] * up + out[i] * 0.05), [l / 2 + 0.04, 0.042, 0.016], { q: turnTo(way, cross(out, way), out), tone: WHITE }));
        }
      });
      // anchor chain, from the hawse pipe down to the beach
      const { p, y, out } = onHull(0.958, 0.8, side);
      parts.push(piece([0, 1, 2].map((i) => p[i] + out[i] * 0.05), [0.07, 0.15, 0.15], { round: 1, q: turnTo(out, y, cross(out, y)), tone: DARK }));
      const [x0, y0, z0] = [0, 1, 2].map((i) => p[i] + out[i] * 0.16);
      for (let k = 0; k < 19; k++) parts.push(piece([x0, y0 - 0.06 - k * 0.113, z0], [0.072, 0.034, 0.014], { q: both(about(Y, (k % 2) * (PI / 2) + 0.5), about(Z, PI / 2)), tone: k % 5 === 2 ? RUST : DARK }));
      // fairleads along the rail
      for (let k = 0; k < 6; k++) {
        const { p: r, y: up, out: o } = onHull(0.885 + k * 0.021, 0.975, side);
        parts.push(piece([0, 1, 2].map((i) => r[i] + o[i] * 0.04 + up[i] * 0.16), [0.02, 0.062, 0.062], { round: 1, q: turnTo(o, up, cross(o, up)), tone: IVORY }));
      }
    }

    // the house: walls with windows, a wide bridge, funnel, mast and boats
    const deck = DEPTH;
    const house = (x0, x1, z, y0, y1, columns, rows, tone = IVORY) => {
      for (let r = 0; r < rows; r++) {
        const a = mix(y0, y1, r / rows), b = mix(y0, y1, (r + 1) / rows);
        for (const [x, s] of [[x1, 1], [x0, -1]])
          for (let c = 0; c < columns; c++) {
            const z0 = mix(-z, z, c / columns), z1 = mix(-z, z, (c + 1) / columns), m = (z0 + z1) / 2;
            parts.push(piece([x, (a + b) / 2, m], [0.03, (b - a) / 2 - 0.012, (z1 - z0) / 2 - 0.004], { tone, house: true }));
            parts.push(piece([x + s * 0.035, (a + b) / 2 + 0.05, m], [0.012, 0.11, (z1 - z0) / 2 - 0.09], { tone: GLASS, house: true }));
          }
        for (const s of [-1, 1])
          for (let c = 0; c < 4; c++) {
            const p = mix(x0, x1, (c + 0.5) / 4), w = (x1 - x0) / 8;
            parts.push(piece([p, (a + b) / 2, s * z], [w - 0.004, (b - a) / 2 - 0.012, 0.03], { tone, house: true }));
            parts.push(piece([p, (a + b) / 2 + 0.05, s * (z + 0.035)], [w - 0.13, 0.1, 0.012], { tone: GLASS, house: true }));
          }
        parts.push(piece([(x0 + x1) / 2, b, 0], [(x1 - x0) / 2 + 0.14, 0.022, z + 0.14], { tone, house: true }));
      }
    };
    house(-9.6, -7.5, 1.36, deck, deck + 2.7, 8, 5);
    house(-9.2, -7.35, 1.95, deck + 2.7, deck + 3.22, 11, 1);
    for (let k = 0; k < 14; k++)
      for (let r = 0; r < 3; r++) {
        const g = ((k + 0.5) / 14) * 2 * PI;
        const c = [-10.05 + 0.4 * cos(g), deck + 1.5 + r * 0.72, 0.54 * sin(g)];
        const out = unit([cos(g) / 0.4, 0, sin(g) / 0.54]);
        parts.push(piece(c, [0.11, 0.35, 0.03], { q: turnTo(cross(Y, out), Y, out), tone: r === 1 ? GREEN : NAVY, house: true }));
      }
    const post = (x, z, h, r = 0.05, more = {}) => parts.push(piece([x, deck + h / 2, z], [h / 2, r, r], { q: about(Z, PI / 2), round: 1, tone: IVORY, ...more }));
    parts.push(piece([-8.3, deck + 4.05, 0], [0.85, 0.05, 0.05], { q: about(Z, PI / 2), round: 1, tone: IVORY, house: true }));
    parts.push(piece([-8.3, deck + 4.15, 0], [0.03, 0.03, 0.7], { tone: IVORY, house: true }));
    parts.push(piece([-8.3, deck + 4.55, 0], [0.03, 0.03, 0.42], { tone: IVORY, house: true }));
    for (const s of [-1, 1]) parts.push(piece([-9.0, deck + 1.35, s * 1.66], [0.58, 0.19, 0.19], { round: 1, tone: SIGNAL, house: true }));

    // on deck: pipes along the middle and across, hatches of the tanks, two cranes for the hoses, a walkway
    for (let i = 0; i < 20; i++) {
      const x = -6.95 + i * 0.77;
      for (let k = 0; k < 4; k++) parts.push(piece([x, deck + 0.17, -0.1 + k * 0.17], [0.386, 0.055, 0.055], { round: 1, tone: k === 2 ? WORN : STEEL }));
      parts.push(piece([x, deck + 0.34, -0.46], [0.38, 0.018, 0.13], { tone: IVORY }));
      if (i % 2) parts.push(piece([x, deck + 0.08, 0], [0.03, 0.07, 0.62], { tone: DARK }));
    }
    for (let k = 0; k < 4; k++)
      for (const s of [-1, 1]) {
        const x = 1.15 + k * 0.26;
        parts.push(piece([x, deck + 0.3, s * 0.87], [0.8, 0.05, 0.05], { q: about(Y, PI / 2), round: 1, tone: STEEL }));
        parts.push(piece([x, deck + 0.3, s * 1.68], [0.03, 0.09, 0.09], { q: about(Y, PI / 2), round: 1, tone: SIGNAL }));
      }
    for (const s of [-1, 1]) {
      parts.push(piece([1.54, deck + 0.07, s * 1.66], [0.62, 0.06, 0.15], { tone: DARK }));
      post(2.5, s * 1.1, 1.05, 0.11);
      parts.push(piece([2.5, deck + 1.12, s * 1.1], [0.17, 0.15, 0.15], { tone: IVORY }));
      parts.push(piece([1.35, deck + 1.2, s * 1.1], [1.2, 0.045, 0.055], { q: about(Z, 0.05), tone: IVORY }));
      for (let i = 0; i < 9; i++) {
        const x = -6.2 + i * 1.72;
        if (abs(x - 1.6) < 1) continue;
        post(x, s * 1.2, 0.16, 0.14, { tone: WORN });
        post(x + 0.5, s * 1.42, 0.42, 0.028);
      }
      for (const x of [8.35, -7.05]) parts.push(piece([x, deck + 0.2, s * 0.85], [0.3, 0.14, 0.14], { round: 1, tone: DARK, q: about(Y, PI / 2) }));
    }
    // the mast on the forecastle, with its platform
    post(9.35, 0, 1.75, 0.075);
    parts.push(piece([9.35, deck + 1.28, 0], [0.16, 0.03, 0.34], { tone: IVORY }));
    parts.push(piece([9.35, deck + 1.98, 0], [0.24, 0.035, 0.035], { q: about(Z, PI / 2), round: 1, tone: DARK }));
    parts.push(piece([-10.35, 0.75, 0], [0.05, 0.66, 0.1], { tone: SIGNAL }), piece([-10.35, 0.75, 0], [0.05, 0.1, 0.66], { tone: SIGNAL }));
    parts.push(piece([-10.75, 1.0, 0], [0.26, 0.9, 0.05], { tone: WORN }));
    return parts.sort((a, b) => a.p[0] - b.p[0]);
  };

  /** The same ship in sections, with some of its plates already stacked on the ground. */
  const apart = (parts) => {
    const piles = [];
    for (let i = 0; i < 8; i++) piles.push({ x: -5.6 + i * 1.72, z: 4.9 + (i % 2) * 1.5, plates: [] });
    let turn = 0;
    const all = parts.map((c) => {
      const x = c.p[0];
      const block = cuts.filter((cut) => x > cut).length;
      const near = min(...cuts.map((cut) => abs(x - cut)));
      const shift = (block - 2.5) * 1.12;
      const late = 0.1 + abs(block - 2.5) * 0.16;
      const heat = c.house ? 0 : near < 0.17 ? 1 : near < 0.3 ? 0.42 : 0;
      if (c.house) return { ...c, p: [x + shift - 0.5, c.p[1] + 1.15, c.p[2]], late: 0 };
      if (c.side === 1 && block > 0 && block < 5 && c.strake > 2 && (block === 2 || block === 3 ? near > 0.3 : c.strake > 7 && near > 0.5)) {
        const pile = piles[turn++ % piles.length];
        const flat = { ...c, p: [pile.x + (random() - 0.5) * 0.35, 0, pile.z + (random() - 0.5) * 0.3], q: both(about(Y, (random() - 0.5) * 0.35), about(X, PI / 2)), s: [0.42, 0.3, 0.03], heat: 0 };
        pile.plates.unshift(flat);
        return flat;
      }
      const tilt = block === 5 ? -0.09 : block === 0 ? 0.05 : 0;
      const yaw = [0.05, -0.04, 0.03, -0.03, 0.05, -0.07][block];
      const centre = [mix(cuts[block - 1] ?? -11, cuts[block] ?? 11, 0.5), 0, 0];
      const q = both(about(Y, yaw), about(Z, tilt));
      const r = spin(q, sub(c.p, centre));
      return { ...c, p: [r[0] + centre[0] + shift, max(0.03, r[1] + (tilt ? 0.22 : 0)), r[2]], q: both(q, c.q), heat, late };
    });
    // the stacks grow from the ground, and the plate on top is the first to leave
    for (const { plates } of piles)
      plates.forEach((c, n) => {
        c.p[1] = 0.05 + n * 0.066;
        c.late = 0.35 + (0.6 * n) / plates.length;
      });
    return all;
  };

  // the way of the steel through the casting machine: down out of the moulds, round a bend, along the bed
  const LEFT = -7.4, TOP = 8.7, BEND = 4.7, BED = 1.15;
  const STRAIGHT = TOP - BEND - BED, ARC = (BEND * PI) / 2, RUN = STRAIGHT + ARC + 13.6;
  // when the first steel comes out of the moulds and when the last does, and how long a plate travels to them
  const FIRST = 0.3, LAST = 0.97, TRIP = 0.24;

  /** Steel cast in strands that bend out of the mould and are cut into billets.
   * run is the place of a piece on its way through the machine; the machine itself has -1. */
  const casting = (count) => {
    const parts = [];
    const strands = 5, gap = 1.36, bendX = LEFT + BEND;
    // a roller rises shortly before the steel comes
    const before = (d) => FIRST + (LAST - FIRST) * (d / RUN) - 0.14;
    // the trough above, and rollers beneath
    for (let i = 0; i < 16; i++)
      for (const s of [-1, 1])
        for (let j = 0; j < 3; j++)
          parts.push(piece([LEFT + s * (0.62 + j * 0.13), TOP + 0.35 + j * 0.44, -3.15 + i * 0.42], [0.03, 0.23, 0.2], { q: about(Z, -s * 0.28), tone: DARK, late: 0.02 + j * 0.03, run: -1 }));
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) parts.push(piece([LEFT - 0.75 + i * 0.3, TOP + 0.8, s * 3.42], [0.14, 0.62, 0.03], { tone: DARK, late: 0.05, run: -1 }));
    for (let i = 0; i < 40; i++) parts.push(piece([LEFT + (i % 2 ? 0.28 : -0.28), TOP + 1.1, -3.1 + i * 0.16], [0.3, 0.05, 0.085], { heat: 0.95, late: 0.18, run: -1 }));
    for (let i = 0; i < 13; i++) {
      const g = PI + (i / 13) * (PI / 2);
      for (const r of [BEND - 0.42, BEND + 0.42])
        parts.push(piece([bendX + r * cos(g), BEND + BED + r * sin(g), 0], [3.25, 0.15, 0.15], { q: about(Y, PI / 2), round: 1, tone: STEEL, late: before(STRAIGHT + (g - PI) * BEND), run: -1 }));
    }
    for (let i = 0; i < 17; i++) parts.push(piece([bendX + 0.3 + i * 0.78, BED - 0.4, 0], [3.35, 0.19, 0.19], { q: about(Y, PI / 2), round: 1, tone: STEEL, late: before(STRAIGHT + ARC + 0.3 + i * 0.78), run: -1 }));
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) parts.push(piece([bendX + 0.3 + i * 1.56, 0.42, s * 3.42], [0.1, 0.42, 0.1], { tone: DARK, late: 0.1, run: -1 }));
      parts.push(piece([bendX + 6.5, 0.8, s * 3.42], [6.9, 0.08, 0.13], { tone: DARK, late: 0.12, run: -1 }));
      for (let i = 0; i < 4; i++) parts.push(piece([LEFT - 0.7 + (i % 2) * 1.4, 4.6, s * 3.55], [0.12, 4.6, 0.12], { tone: DARK, late: 0, run: -1 }));
    }
    const each = floor((count - parts.length) / strands);
    for (let k = 0; k < strands; k++) {
      const lag = ((k * 7) % 5) * 0.34;
      for (let i = 0; i < each; i++) {
        const t = (i + 0.5) / each;
        const run = t * RUN;
        let d = run, p, g = 0;
        const z = (k - (strands - 1) / 2) * gap;
        if (d < STRAIGHT) {
          p = [LEFT, TOP - d, z];
          g = -PI / 2;
        } else if (d < STRAIGHT + ARC) {
          const a = PI + (d - STRAIGHT) / BEND;
          p = [bendX + BEND * cos(a), BEND + BED + BEND * sin(a), z];
          g = a - (3 * PI) / 2;
        } else {
          d -= STRAIGHT + ARC;
          const cut = 2.6 + lag;
          const billet = max(0, floor((d - cut) / 2.15) + 1);
          p = [bendX + d + billet * 0.16, BED, z];
        }
        const cooled = clamp((t - 0.42) / 0.58);
        parts.push(piece(p, [(RUN / each) * 0.62, 0.23, 0.23], { q: about(Z, g), heat: 0.98 - 0.1 * t - 0.52 * cooled ** 1.2, tone: STEEL, run }));
      }
    }
    while (parts.length < count) parts.push(piece([LEFT, TOP, 0], [0, 0, 0], { run: -1 }));
    return parts.sort((a, b) => a.p[0] - b.p[0]);
  };

  /** Finished bars in a stack, hot at the far end where they leave the mill. */
  const bars = (count) => {
    const parts = [];
    const r = 0.175, pieces = 9, long = 27;
    const rows = [31, 32, 31, 32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17];
    let made = 0;
    rows.forEach((n, row) => {
      for (let k = 0; k < n && made < floor(count / pieces); k++, made++) {
        const z = (k - (n - 1) / 2) * r * 2.02 + (random() - 0.5) * 0.02;
        const y = r + row * r * 1.75;
        const end = 8.4 + (random() - 0.5) * 1.1 - (row % 5 === 0 ? 0.35 : 0);
        for (let i = 0; i < pieces; i++) {
          const x = end - (i + 0.5) * (long / pieces);
          parts.push(piece([x, y, z], [(long / pieces) * 0.503, r * 0.97, r * 0.97], { round: 1, tone: STEEL, heat: 0.86 * clamp((-x - 2.5) / 15) ** 0.9, late: 0.74 * clamp((8.4 - x) / 27) + random() * 0.2 }));
        }
      }
    });
    while (parts.length < count) parts.push(piece([-6 + random() * 10, 0.4, 0], [0, 0, 0]));
    return parts.sort((a, b) => a.p[0] - b.p[0]);
  };

  /** Houses, towers, a school and a bridge made of the same pieces. */
  const city = (count) => {
    const parts = [];
    const put = (p, s, more) => parts.push(piece(p, s, more));
    const tower = ({ x, z, w, d, floors, tall = 0.62, bays = [3, 3], skin = 'glass', open = 0, turn = 0, rail = false }) => {
      const [bx, bz] = bays;
      const q = about(Y, turn);
      const set = (px, py, pz, s, more = {}) => {
        const r = spin(q, [px, 0, pz]);
        put([x + r[0], py, z + r[2]], s, { ...more, q: more.q ? both(q, more.q) : q });
      };
      for (let f = 0; f <= floors; f++) {
        const y = f * tall;
        if (f < floors) {
          for (let i = 0; i <= bx; i++)
            for (let k = 0; k <= bz; k++)
              if (i === 0 || k === 0 || i === bx || k === bz)
                set(mix(-w, w, i / bx) * 0.94, y + tall / 2, mix(-d, d, k / bz) * 0.94, [tall / 2, 0.055, 0.055], { q: about(Z, PI / 2), round: 1, tone: rail ? IVORY : STEEL });
        }
        set(0, y, 0, [w + 0.05, 0.045, d + 0.05], { tone: IVORY });
        if (rail && f) for (const s of [-1, 1]) for (let i = 0; i < bx; i++) set(mix(-w, w, (i + 0.5) / bx), y + 0.1, s * (d + 0.03), [w / bx - 0.006, 0.085, 0.02], { tone: i % 2 ? IVORY : NAVY });
        if (rail || f >= floors - open || f === floors) continue;
        const wall = (n, at) => {
          for (let i = 0; i < n; i++) {
            const mid = -1 + (2 * i + 1) / n;
            for (const s of [-1, 1]) {
              const glass = skin === 'glass' ? true : (i + f) % 2 === 0;
              at(mid, s, glass);
            }
          }
        };
        const h = tall / 2 - 0.05;
        const tone = (glass) => (glass ? GLASS : skin === 'brick' ? BRICK : IVORY);
        wall(bx * 2, (m, s, g) => set(m * w, y + tall / 2, s * d, [w / (bx * 2) - 0.02, h, 0.025], { tone: tone(g) }));
        wall(bz * 2, (m, s, g) => set(s * w, y + tall / 2, m * d, [0.025, h, d / (bz * 2) - 0.02], { tone: tone(g) }));
      }
      const roof = floors * tall;
      if (open) {
        // bars stand out of the unfinished top, as on any building site
        for (let i = 0; i <= bx; i++)
          for (let k = 0; k <= bz; k++)
            for (const [a, b] of [[-0.05, -0.05], [0.05, 0.05], [-0.05, 0.05], [0.05, -0.05]])
              set(mix(-w, w, i / bx) * 0.94 + a, roof + 0.36, mix(-d, d, k / bz) * 0.94 + b, [0.36, 0.016, 0.016], { q: about(Z, PI / 2), round: 1, tone: SIGNAL });
      } else {
        for (const s of [-1, 1]) {
          set(0, roof + 0.11, s * d, [w, 0.11, 0.03], { tone: IVORY });
          set(s * w, roof + 0.11, 0, [0.03, 0.11, d], { tone: IVORY });
        }
        set(w * 0.25, roof + 0.3, 0, [w * 0.34, 0.26, d * 0.42], { tone: skin === 'brick' ? BRICK : IVORY });
      }
    };
    // Mostafa Hakim Valley, built by Mostafa-Hakim Housing: blue-grey walls, cream strips, a red recess between the balconies
    const valley = (x, z, floors) => {
      const w = 1.42, d = 0.84, tall = 0.58;
      const strips = [[HOME, -0.85, 0.15, 0], [IVORY, -0.6, 0.1, 0.07], [GLASS, -0.32, 0.18, -0.08], [RED, 0, 0.14, -0.1], [GLASS, 0.32, 0.18, -0.08], [IVORY, 0.6, 0.1, 0.07], [HOME, 0.85, 0.15, 0]];
      const set = (px, py, pz, s, tone) => put([x + px, py, z + pz], s, { tone });
      for (let f = 0; f < floors; f++) {
        const y = (f + 0.5) * tall;
        set(0, f * tall, 0, [w, 0.03, d], IVORY);
        for (const s of [-1, 1]) {
          for (const [tone, at, half, out] of strips) {
            set(at * w, y, s * (d + out), [half * w - 0.005, tall / 2 - 0.006, 0.035], tone);
            if (tone === GLASS) set(at * w, y - 0.15, s * (d + 0.06), [half * w, 0.12, 0.015], WHITE);
            if (tone === HOME) set(at * w, y + 0.03, s * (d + 0.04), [0.1, 0.14, 0.012], GLASS);
          }
          for (const k of [-0.5, 0.5]) {
            set(s * w, y, k * d, [0.035, tall / 2 - 0.006, d / 2 - 0.005], HOME);
            set(s * (w + 0.04), y + 0.03, k * d, [0.012, 0.14, 0.11], GLASS);
          }
        }
      }
      const roof = floors * tall;
      set(0, roof, 0, [w + 0.05, 0.05, d + 0.08], IVORY);
      for (const s of [-1, 1]) {
        set(0, roof + 0.13, s * d, [w, 0.09, 0.03], HOME);
        set(s * w, roof + 0.13, 0, [0.03, 0.09, d], HOME);
        set(s * 0.62, roof + 0.34, 0, [0.34, 0.3, 0.36], HOME);
        set(s * 0.62, roof + 0.66, 0, [0.42, 0.03, 0.44], IVORY);
      }
    };
    valley(-1.72, 0.7, 10);
    valley(1.72, 0.7, 10);
    for (let i = 0; i < 10; i++) put([-3.25 + i * 0.72, 0.14, 2.35], [0.345, 0.14, 0.035], { tone: i % 2 ? WHITE : BRICK }); // the garden wall
    tower({ x: 0.1, z: -3.0, w: 1.2, d: 1.1, floors: 15, bays: [3, 3] });
    tower({ x: 5.1, z: 0.1, w: 1.1, d: 1.0, floors: 11, skin: 'brick', open: 3 });
    tower({ x: -4.9, z: -0.9, w: 1.05, d: 0.95, floors: 12, skin: 'ivory' });
    tower({ x: -7.4, z: 0.5, w: 0.95, d: 0.85, floors: 7, skin: 'brick', bays: [3, 2] });
    tower({ x: 7.9, z: -0.9, w: 1.0, d: 0.9, floors: 8, bays: [3, 2] });
    tower({ x: 10.1, z: 0.6, w: 0.75, d: 0.8, floors: 5, skin: 'ivory', bays: [2, 2] });
    tower({ x: 3.5, z: -4.0, w: 1.2, d: 0.8, floors: 9, skin: 'ivory', bays: [3, 2] });
    tower({ x: -9.9, z: -1.1, w: 0.8, d: 0.8, floors: 5, bays: [2, 2] });
    // the school: open galleries round a yard
    const gallery = (x, z, w, turn) => tower({ x, z, w, d: 0.42, floors: 4, tall: 0.46, bays: [9, 1], rail: true, turn });
    gallery(-3.0, 3.1, 2.5, 0);
    gallery(-5.95, 4.75, 1.7, PI / 2);
    // palms, as everywhere round Chattogram
    const palm = (x, z, tall) => {
      put([x, tall / 2, z], [tall / 2, 0.035, 0.035], { q: about(Z, PI / 2), round: 1, tone: DARK });
      for (let i = 0; i < 8; i++) {
        const g = (i / 8) * 2 * PI + x, q = both(about(Y, -g), about(Z, -0.42 - 0.12 * (i % 2)));
        const out = spin(q, [0.36, 0, 0]);
        put([x + out[0], tall + out[1] + 0.03, z + out[2]], [0.36, 0.012, 0.055], { q, tone: GREEN });
      }
    };
    for (const [x, z, h] of [[-4.6, 5.0, 1.2], [-3.4, 5.6, 1.5], [-2.2, 5.1, 1.1], [-1.0, 5.7, 1.35], [-4.3, 6.3, 1.0], [-3.3, 2.0, 1.3], [0, 2.0, 1.45], [3.5, 2.1, 1.3], [7.9, 2.3, 1.15], [8.4, 4.6, 1.3], [-8.2, 1.6, 1.5], [-9.4, 2.6, 1.2], [-8.0, 3.7, 1.05], [9.6, 2.9, 1.0], [-7.5, 6.1, 1.3]]) palm(x, z, h);
    // small houses with brick walls
    for (let i = 0; i < 7; i++) {
      const x = 1.3 + (i % 4) * 1.8 + (i > 3 ? 0.9 : 0), z = i > 3 ? 5.7 : 3.9, h = 0.42 + (i % 3) * 0.1;
      for (const s of [-1, 1]) {
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) put([x - 0.45 + c * 0.3 + (r % 2 ? 0.05 : -0.05), h * ((r + 0.5) / 2), z + s * 0.5], [0.145, h / 4 - 0.006, 0.04], { tone: BRICK });
        for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) put([x + s * 0.62, h * ((r + 0.5) / 2), z - 0.3 + c * 0.3], [0.04, h / 4 - 0.006, 0.145], { tone: BRICK });
        put([x, h * 2 + 0.24, z + s * 0.31], [0.74, 0.03, 0.42], { q: about(X, s * 0.62), tone: i % 2 ? IVORY : KEEL });
      }
    }
    // a bridge with cables
    const far = -7.6;
    for (let i = 0; i < 46; i++) put([-11.6 + i * 0.52, 1.25, far], [0.25, 0.07, 0.62], { tone: IVORY });
    for (const x of [-5.2, 5.2]) {
      for (const s of [-1, 1]) for (let j = 0; j < 9; j++) put([x, 0.35 + j * 0.66, far + s * (0.78 - j * 0.045)], [0.12, 0.33, 0.11], { tone: IVORY });
      put([x, 4.4, far], [0.1, 0.09, 0.6], { tone: IVORY });
      for (const s of [-1, 1])
        for (const side of [-1, 1])
          for (let c = 1; c < 9; c++) {
            const dx = c * 0.6, y1 = 5.9 - c * 0.02, dy = y1 - 1.3, l = hypot(dx, dy);
            put([x + (s * dx) / 2, 1.3 + dy / 2, far + side * 0.55], [l / 2, 0.014, 0.014], { q: about(Z, s * -Math.atan2(dy, dx)), round: 1, tone: STEEL });
          }
    }
    // a site crane over the unfinished tower
    const cx = 6.6, cz = 1.5;
    for (let j = 0; j < 22; j++) put([cx, 0.25 + j * 0.44, cz], [0.075, 0.2, 0.075], { tone: SIGNAL });
    for (let j = 0; j < 16; j++) put([cx - 3.4 + j * 0.34, 9.95, cz], [0.155, 0.045, 0.045], { tone: SIGNAL });
    put([cx + 1.6, 9.7, cz], [0.3, 0.24, 0.16], { tone: DARK });
    put([cx - 2.6, 8.9, cz], [1.05, 0.01, 0.01], { q: about(Z, PI / 2), round: 1, tone: DARK });
    // pavements
    for (let i = 0; i < 12; i++) for (let k = 0; k < 7; k++) if (parts.length < count - 40) put([-10.6 + i * 1.92, -0.03, -5.6 + k * 1.92], [0.94, 0.03, 0.94], { tone: (i > 2 && i < 5 && k > 4) || (i === 0 && k > 3) || (i === 10 && k === 4) ? GREEN : IVORY });
    while (parts.length < count) put([-8 + random() * 16, 0.1, random() * 4], [0, 0, 0], {});
    parts.length = count;
    return parts;
  };

  /** Gives every bar its place in the city. The stack is used up from its near end, from the top down,
   * and there the city grows from the ground up. */
  const pairUp = (stack, parts) => {
    const near = (a, b) => b.p[0] - a.p[0];
    const leave = stack.map((c, i) => ({ p: c.p, i })).sort(near);
    const arrive = [...parts].sort(near);
    const paired = [], group = 200;
    for (let k = 0; k < COUNT; k += group) {
      const to = arrive.slice(k, k + group).sort((a, b) => a.p[1] - b.p[1]);
      leave
        .slice(k, k + group)
        .sort((a, b) => b.p[1] - a.p[1])
        .forEach(({ i }, n) => (paired[i] = { ...to[n], late: (0.8 * k) / COUNT + (0.2 * n) / group }));
    }
    return paired;
  };

  const COUNT = 4600;
  const build = () => {
    const whole = ship(), cutUp = apart(whole);
    const cast = casting(COUNT), rolled = bars(COUNT), built = pairUp(rolled, city(COUNT));
    // The ship leaves plate by plate, from the stern to the bow. What leaves first comes out of the
    // casting machine first and gets furthest. The machine and some of its steel come from nothing.
    const all = cast.map((_, i) => i);
    const machine = all.filter((i) => cast[i].run < 0);
    const steel_ = all.filter((i) => cast[i].run >= 0).sort((a, b) => cast[b].run - cast[a].run);
    const nothing = piece([0, 1, 0], [0, 0, 0]);
    const from = [...machine.map(() => null), ...steel_.map((_, k) => {
      const n = floor(((k + 1) * whole.length) / steel_.length);
      return n > floor((k * whole.length) / steel_.length) ? n - 1 : null;
    })];
    const order = [...machine, ...steel_];
    return [
      ...[whole, cutUp].map((parts) => from.map((n) => (n === null ? nothing : parts[n]))),
      ...[cast, rolled, built].map((parts) => order.map((i) => parts[i])),
    ];
  };
  const ROW = 16;
  const pack = (shapes) => {
    const data = new Float32Array(shapes.length * COUNT * ROW);
    shapes.forEach((parts, s) =>
      parts.forEach((c, i) => {
        const o = (s * COUNT + i) * ROW;
        data.set([...c.p, c.round, ...c.s, c.heat, ...c.q, c.tone, c.late, ((i * 7919) % 1000) / 1000, c.run ?? 0], o);
      }),
    );
    return data;
  };

  /* ---------- shaders ---------- */

  const common = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
`;
  const move = `
layout(location=0) in vec3 box;
layout(location=1) in vec2 ring;
layout(location=2) in vec4 a0; layout(location=3) in vec4 a1; layout(location=4) in vec4 a2; layout(location=5) in vec4 a3;
layout(location=6) in vec4 b0; layout(location=7) in vec4 b1; layout(location=8) in vec4 b2; layout(location=9) in vec4 b3;
uniform float go, time;
uniform int act; // the change on its way: 0 cutting, 1 casting, 2 rolling, 3 building
const float LEFT = ${LEFT.toFixed(4)}, TOP = ${TOP.toFixed(4)}, BEND = ${BEND.toFixed(4)}, BED = ${BED.toFixed(4)};
const float STRAIGHT = ${STRAIGHT.toFixed(4)}, ARC = ${ARC.toFixed(4)}, RUN = ${RUN.toFixed(4)};
vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 both(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
vec4 between(vec4 a, vec4 b, float t) { return normalize(mix(a, dot(a, b) < 0. ? -b : b, t)); }
vec4 leaning(float g) { return vec4(0., 0., sin(g * .5), cos(g * .5)); }
float ease(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
float rounded, own, tint; // box or bar, its heat, and how far its colour has changed
vec4 q;
vec3 size;

/** From the ship into the trough as a cold plate, and out of the moulds as hot steel. */
vec3 pour(float seed) {
  if (b3.w < 0.) { // the machine itself
    float up = ease((go - b3.y) / .1);
    q = b2; rounded = b0.w; size = b1.xyz * up; own = b1.w * up; tint = 1.;
    return b0.xyz + vec3(0., 1.2 * (1. - up), 0.);
  }
  float out_ = clamp((go - ${FIRST.toFixed(2)}) / ${(LAST - FIRST).toFixed(2)}, 0., 1.) * RUN;
  float d = b3.w - RUN + out_;
  float f = (go - ${FIRST.toFixed(2)} - ${(LAST - FIRST).toFixed(2)} * (1. - b3.w / RUN)) / ${TRIP.toFixed(2)} + 1.;
  if (f < 1.) {
    f = ease(f);
    float r = 1. - f, in_ = smoothstep(.95, 1., f);
    vec3 to = vec3(LEFT, TOP + 1., b0.z), up = a0.xyz + vec3(0., 3.6, 0.), over = to + vec3(4.2, 2.1, 0.);
    vec3 way = r * r * (up - a0.xyz) + 2. * r * f * (over - up) + f * f * (to - over);
    float g = atan(way.y, way.x - .001);
    q = between(a2, both(leaning(g), vec4(.70711, 0., 0., .70711)), smoothstep(.02, .4, f));
    size = mix(mix(a1.xyz, min(a1.xyz, vec3(.42)), smoothstep(.0, .25, f)), b1.xyz, in_);
    rounded = mix(a0.w, b0.w, in_);
    own = a1.w * (1. - smoothstep(0., .16, f)) + .95 * in_;
    tint = in_;
    return r * r * r * a0.xyz + 3. * r * r * f * up + 3. * r * f * f * over + f * f * f * to
      + 4. * r * f * vec3(0., seed - .5, fract(seed * 7.3) - .5);
  }
  float t = d / RUN, g = 0.;
  vec3 p;
  if (d < STRAIGHT) {
    p = vec3(LEFT, TOP - d, b0.z);
    g = -1.570796;
  } else if (d < STRAIGHT + ARC) {
    float a = 3.141593 + (d - STRAIGHT) / BEND;
    p = vec3(LEFT + BEND + BEND * cos(a), BEND + BED + BEND * sin(a), b0.z);
    g = a - 4.712389;
  } else {
    // on the bed the steel is cut, and the billets move apart
    float s = d - STRAIGHT - ARC, end = b3.w - STRAIGHT - ARC;
    p = vec3(LEFT + BEND + s + (b0.x - LEFT - BEND - end) * s / max(end, .001), BED, b0.z);
  }
  q = leaning(g);
  size = b1.xyz;
  rounded = b0.w;
  own = .98 - .1 * t - .52 * pow(clamp((t - .42) / .58, 0., 1.), 1.2);
  tint = 1.;
  return p;
}

vec3 place() {
  // how long one piece travels, as a share of the whole change; the city is ready a little before the text comes
  float seed = b3.z, share = act == 3 ? .24 : .46, now = act == 3 ? min(go * 1.1, 1.) : go;
  float e = ease((now - b3.y * (1. - share)) / share), fly = sin(3.14159 * e);
  vec3 p = mix(a0.xyz, b0.xyz, e);
  q = between(a2, b2, e);
  size = mix(a1.xyz, b1.xyz, e);
  rounded = mix(a0.w, b0.w, e);
  own = mix(a1.w, b1.w, e);
  tint = e;
  if (act == 1) p = pour(seed);
  if (act == 2) {
    p.y += fly * .5 * seed;
    own -= .22 * fly * own; // steel cools while it is rolled
    if (a3.w < 0.) { // the machine sinks away, and its parts come back as bars
      float gone = ease((go - .3) / .25), back = ease((go - .7) / .25);
      p = gone < 1. ? a0.xyz - vec3(0., 1.2 * gone, 0.) : b0.xyz;
      q = gone < 1. ? a2 : b2;
      size = gone < 1. ? a1.xyz * (1. - gone) : b1.xyz * back;
      rounded = gone < 1. ? a0.w : b0.w;
      own = gone < 1. ? a1.w * (1. - gone) : b1.w;
      tint = step(1., gone);
    }
  }
  if (act == 3) {
    p.y += fly * (.7 + .6 * seed);
    q = between(a2, b2, ease(e * 1.7));
    size = mix(a1.xyz, b1.xyz, ease(e * 1.7));
    own = a1.w * (1. - ease(go * 5.)); // the bars cool before they are used
  }
  return p + turn(q, vec3(box.x, mix(box.yz, ring, rounded)) * size);
}`;

  const shadowVertex = `${common}${move}
uniform mat4 sun;
void main() { gl_Position = sun * vec4(place(), 1.); }`;
  const shadowFragment = `${common}
void main() {}`;

  const steelVertex = `${common}${move}
uniform mat4 view;
uniform vec3 tones[18];
out vec3 world, local, radial;
out float hot, bar;
flat out vec3 axis, colour, span;
void main() {
  world = place();
  local = vec3(box.x, mix(box.yz, ring, rounded));
  radial = turn(q, vec3(0., ring));
  axis = turn(q, vec3(1., 0., 0.));
  span = size;
  bar = rounded;
  colour = mix(tones[int(a3.x)], tones[int(b3.x)], tint) * (int(b3.x) == 5 ? .7 + .75 * fract(b3.z * 7.7) : .93 + .14 * fract(b3.z * 7.7));
  hot = own * (1. + .05 * sin(time * (2. + b3.z * 5.) + b3.z * 40.));
  gl_Position = view * vec4(world, 1.);
}`;
  const heat = `
vec3 glow(float h) {
  // dark red, orange, yellow, nearly white
  return vec3(smoothstep(.0, .64, h), pow(smoothstep(.14, 1.3, h), 1.85) * .82, pow(smoothstep(.5, 1.45, h), 2.3) * .6);
}`;
  const steelFragment = `${common}
in vec3 world, local, radial;
in float hot, bar;
flat in vec3 axis, colour, span;
uniform sampler2DShadow shade;
uniform mat4 sun;
uniform vec3 eye, toSun, sunlight, skylight, groundlight, rimlight;
uniform vec4 fire; // where hot steel lights the rest, and how strongly
uniform float night, onlyGlow, time;
out vec4 result;
${heat}
float lit(vec3 p, vec3 n) {
  vec4 s = sun * vec4(p + n * .05, 1.);
  vec3 c = s.xyz / s.w * .5 + .5;
  if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1.) return 1.;
  float sum = 0.;
  vec2 px = 1. / vec2(textureSize(shade, 0));
  for (int i = 0; i < 4; i++) sum += texture(shade, vec3(c.xy + (vec2(i & 1, i >> 1) * 2. - 1.) * px * .9, c.z - .0012));
  return sum * .25;
}
void main() {
  vec3 fire_ = glow(hot);
  float hotness = smoothstep(.02, .24, hot);
  if (onlyGlow > .5) { result = vec4(fire_ * hotness * hotness, 1.); return; }
  vec3 n = normalize(cross(dFdx(world), dFdy(world)));
  vec3 look = normalize(eye - world);
  if (dot(n, look) < 0.) n = -n;
  float cap = step(.8, abs(dot(n, axis))), ribbed = 1.;
  if (bar > .5 && cap < .5) {
    n = normalize(radial);
    // ribs, as on reinforcing bar
    float turned = atan(local.z, local.y) / 6.2832;
    float along = local.x * span.x / max(span.y, .001) * .5 + abs(fract(turned * 2.) - .5) * 1.7;
    float fine = fwidth(along);
    float rib = smoothstep(.34, .16, abs(fract(along) - .5)) * (1. - smoothstep(.25, .7, fine));
    float on = step(.165, span.y) * step(span.y, .175);
    n = normalize(n + axis * (fract(along) - .5) * rib * on * 2.6);
    ribbed = mix(1., mix(.62, 1.16, smoothstep(.36, .2, abs(fract(along) - .5))), on * (1. - smoothstep(.3, .9, fine)));
  }
  // the thin dark line round every plate
  vec3 border = (1. - abs(local)) * span;
  float edge = span.z < .05 || span.y < .05 || span.x < .05 ? min(max(border.x, step(span.x, .05)), max(span.z < span.y ? border.y : border.z, 0.)) : 1.;
  float seam = mix(.72, 1., smoothstep(.0, .035, edge));
  if (bar > .5) seam = cap > .5 ? 1.2 : ribbed;
  float direct = max(dot(n, toSun), 0.);
  if (direct > 0.) direct *= lit(world, n);
  vec3 half_ = normalize(toSun + look);
  float shine = pow(max(dot(n, half_), 0.), 38.) * direct;
  float low = mix(.62, 1., smoothstep(-.1, 2.2, world.y));
  vec3 light = mix(groundlight, skylight, n.y * .5 + .5) * low + sunlight * direct;
  vec3 c = colour * seam * light + sunlight * shine * .22;
  c += rimlight * pow(1. - max(dot(n, look), 0.), 3.) * (.35 + .65 * max(n.y, 0.));
  vec3 way = fire.xyz - world;
  float far = dot(way, way);
  c += (colour + .04) * vec3(1.9, .62, .16) * fire.w * max(dot(n, way) / sqrt(far) * .75 + .25, 0.) * 14. / (6. + far);
  c = 1. - exp(-c * 1.12);
  c = c * (1. - hotness) + fire_ * smoothstep(0., .16, hot);
  result = vec4(pow(c, vec3(1. / 2.2)), 1.);
}`;

  // the ground is only a shadow, and the light of hot steel
  const groundVertex = `${common}
layout(location=0) in vec2 corner;
uniform mat4 view;
out vec3 world;
void main() { world = vec3(corner.x * 46., 0., corner.y * 46.); gl_Position = view * vec4(world, 1.); }`;
  const groundFragment = `${common}
in vec3 world;
uniform sampler2DShadow shade;
uniform mat4 sun;
uniform vec4 fire;
uniform float night;
out vec4 result;
void main() {
  vec4 s = sun * vec4(world, 1.);
  vec3 c = s.xyz / s.w * .5 + .5;
  float dark = 0.;
  vec2 px = 1. / vec2(textureSize(shade, 0));
  if (c.x > 0. && c.x < 1. && c.y > 0. && c.y < 1.)
    for (int i = 0; i < 9; i++) dark += 1. - texture(shade, vec3(c.xy + (vec2(i % 3, i / 3) - 1.) * px * 1.6, c.z - .001));
  float fade = 1. - smoothstep(9., 24., length(world.xz * vec2(.8, 1.)));
  dark = dark / 9. * mix(.24, .5, night) * fade;
  vec3 way = fire.xyz - world;
  float warm = fire.w * 9. / (5. + dot(way, way));
  result = vec4(vec3(.62, .19, .045) * warm * (1. - dark) * .5, dark);
}`;

  const sparkVertex = `${common}
uniform mat4 view;
uniform float time, strength, big;
uniform vec3 from[5];
uniform float places;
out float life;
float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }
void main() {
  float i = float(gl_VertexID);
  float speed = .7 + hash(i) * .8;
  float t = fract(time * speed * .7 + hash(i + 7.));
  float round_ = floor(time * speed * .7 + hash(i + 7.));
  int k = int(mod(i + round_, places));
  vec3 p = from[k];
  p.y *= .15 + .85 * hash(i + round_ * 3.);
  p.z += (hash(i + 3. + round_) - .5) * 3.4;
  float g = hash(i + 1. + round_) * 6.2832;
  vec3 v = vec3(cos(g) * 1.6, 1.4 + hash(i + 2.) * 3., sin(g) * 1.6 + 1.);
  p += v * t - vec3(0., 4.6, 0.) * t * t;
  life = (1. - t) * strength;
  gl_Position = p.y < 0. ? vec4(2., 2., 2., 1.) : view * vec4(p, 1.);
  gl_PointSize = big * (1. + 1.3 * hash(i + 5.)) * (1. - t * .5);
}`;
  const sparkFragment = `${common}
in float life;
out vec4 result;
${heat}
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  float a = smoothstep(1., .1, d) * life;
  result = vec4(glow(.45 + life * .75) * a, 0.);
}`;

  const screenVertex = `${common}
out vec2 uv;
void main() { uv = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;
  const blurFragment = `${common}
in vec2 uv;
uniform sampler2D from;
uniform vec2 way;
uniform float power;
out vec4 result;
void main() {
  vec3 c = texture(from, uv).rgb * .196;
  c += (texture(from, uv + way * 1.41).rgb + texture(from, uv - way * 1.41).rgb) * .175;
  c += (texture(from, uv + way * 3.29).rgb + texture(from, uv - way * 3.29).rgb) * .121;
  c += (texture(from, uv + way * 5.18).rgb + texture(from, uv - way * 5.18).rgb) * .066;
  c += (texture(from, uv + way * 7.06).rgb + texture(from, uv - way * 7.06).rgb) * .04;
  result = vec4(c * power, 0.);
}`;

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

  /* ---------- light, camera and movement for each shape ---------- */

  const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  const tones = ['#1a2f4e', '#6d382c', '#d8d2c2', '#74859a', '#4b5c70', '#13263f', '#94503a', '#35604a', '#cf6d2c', '#27313d', '#b9bdb9', '#9a9588', '#7c4429', '#7e8ea4', '#a5402f', '#a07f62', '#35323d', '#f6f3ea'].flatMap(linear);
  // per shape: camera [turn, height, distance, centre x y z] for a wide and a tall screen, the share of the free
  // room it may fill (across and up, wide and tall; more than 1 runs out of the picture), and the light
  const views = [
    { wide: [0.84, 0.16, 43, 0.2, 2.2, 0], tall: [1.06, 0.17, 60, 0.7, 2.4, 0], fill: [1.02, 0.86, 0.86, 0.98], sun: 2.05, sky: 0.86, rim: 0, night: 0, fire: [0, 2, 0, 0], sparks: 0 },
    { wide: [0.62, 0.32, 52, 0.4, 1.9, 1.2], tall: [1.0, 0.32, 76, 0.6, 2.4, 1.0], fill: [1.05, 0.9, 0.88, 0.98], sun: 0.95, sky: 0.42, rim: 0.42, night: 1, fire: [0, 1.6, 1.5, 0.7], sparks: 1 },
    { wide: [0.62, 0.42, 45, 0.6, 3.6, 0], tall: [0.98, 0.4, 72, 0.3, 4.2, 0], fill: [1.1, 1.03, 0.92, 1], sun: 0.6, sky: 0.3, rim: 0.36, night: 1, fire: [-3.5, 4.2, 0, 1.1], sparks: 0.35 },
    { wide: [1.2, 0.3, 40, 0.4, 2.2, 0], tall: [0.98, 0.3, 92, 0.4, 2.2, 0], fill: [1, 0.94, 0.9, 0.98], aside: 0.36, sun: 1.35, sky: 0.46, rim: 0.4, night: 1, fire: [-10, 3, 0, 1.0], sparks: 0 },
    { wide: [0.5, 0.26, 46, 0.4, 4.0, 0.6], tall: [0.68, 0.5, 106, 0.4, 3.4, 0], fill: [1.38, 0.99, 0.94, 1], sun: 2.1, sky: 0.88, rim: 0, night: 0, fire: [0, 3, 0, 0], sparks: 0 },
  ];

  const perspective = (angle, ratio, near, far, dx, dy) => {
    const f = 1 / Math.tan(angle / 2);
    return [f / ratio, 0, 0, 0, 0, f, 0, 0, -dx, -dy, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
  };
  const lookAt = (from, to) => {
    const z = unit(sub(from, to)), x = unit(cross(Y, z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, from), -dot(y, from), -dot(z, from), 1];
  };
  const times = (a, b) => {
    const c = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3];
    return c;
  };
  const box = (w, h, near, far) => [1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1];

  /** The room a shape takes seen from its camera: left, right, bottom and top, at the depth of its centre. */
  const roomOf = (parts, [turn, high, distance, ...centre]) => {
    const z = [sin(turn) * cos(high), sin(high), cos(turn) * cos(high)];
    const x = unit(cross(Y, z)), y = cross(z, x);
    const room = [99, -99, 99, -99];
    for (const { p, s, q } of parts) {
      if (max(...s) < 0.01) continue;
      const at = sub(p, centre);
      const near = distance / (distance - dot(at, z));
      const arms = [X, Y, Z].map((axis, i) => spin(q, axis).map((c) => c * s[i]));
      [x, y].forEach((axis, i) => {
        const reach = arms.reduce((sum, arm) => sum + abs(dot(arm, axis)), 0);
        room[i * 2] = min(room[i * 2], (dot(at, axis) - reach) * near);
        room[i * 2 + 1] = max(room[i * 2 + 1], (dot(at, axis) + reach) * near);
      });
    }
    return room;
  };

  /* ---------- set up ---------- */

  let rooms;
  let shadowPass, steel, ground, spark, blur;
  let mesh, square, empty, indices, shadowMap, shadowFrame, pieces;
  let glowing = null;
  const SHADOW = 2048;

  const prepare = async () => {
    shadowPass = program(shadowVertex, shadowFragment);
    steel = program(steelVertex, steelFragment);
    ground = program(groundVertex, groundFragment);
    spark = program(sparkVertex, sparkFragment);
    blur = program(screenVertex, blurFragment);
    await breath();
    const shapes = build();
    await breath();
    rooms = shapes.map((parts, i) => ({ wide: roomOf(parts, views[i].wide), tall: roomOf(parts, views[i].tall) }));
    const rows = pack(shapes);
    const programs = [shadowPass, steel, ground, spark, blur];
    await window.graphics.built(gl, programs.map((p) => p.made));
    programs.forEach(lookUp);

    // one eight-sided piece: a box or a round bar, or anything between
    const boxRing = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const points = [];
    for (const end of [-1, 1])
      boxRing.forEach(([y, z], i) => points.push(end, y, z, cos((i * PI) / 4), sin((i * PI) / 4)));
    const faces = [];
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      faces.push(i, j, 8 + i, j, 8 + j, 8 + i);
      if (i > 0 && i < 7) faces.push(0, i + 1, i, 8, 8 + i, 8 + i + 1);
    }
    indices = faces.length;
    mesh = gl.createVertexArray();
    gl.bindVertexArray(mesh);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(faces), gl.STATIC_DRAW);
    pieces = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pieces);
    gl.bufferData(gl.ARRAY_BUFFER, rows, gl.STATIC_DRAW);
    for (let i = 2; i < 10; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribDivisor(i, 1);
    }
    square = gl.createVertexArray();
    gl.bindVertexArray(square);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    empty = gl.createVertexArray();

    shadowMap = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, shadowMap);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    shadowFrame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  const target = (w, h, depth) => {
    const pic = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, pic);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pic, 0);
    let store = null;
    if (depth) {
      store = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, store);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, store);
    }
    return { pic, frame, store, w, h };
  };

  /* ---------- drawing ---------- */

  let width = 0, height = 0, quality = 1, density = 1;
  const fit = () => {
    const area = stage.getBoundingClientRect();
    density = min(devicePixelRatio || 1, 2) * quality;
    const w = max(2, Math.round(area.width * density)), h = max(2, Math.round(area.height * density));
    if (w === width && h === height) return;
    canvas.width = width = w;
    canvas.height = height = h;
    if (glowing)
      for (const t of glowing) {
        gl.deleteTexture(t.pic);
        gl.deleteFramebuffer(t.frame);
        if (t.store) gl.deleteRenderbuffer(t.store);
      }
    const gw = max(2, w >> 2), gh = max(2, h >> 2);
    glowing = [target(gw, gh, true), target(gw, gh), target(gw, gh)];
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  const point = (from, to) => {
    gl.bindVertexArray(mesh);
    gl.bindBuffer(gl.ARRAY_BUFFER, pieces);
    const stride = ROW * 4;
    for (let k = 0; k < 4; k++) {
      gl.vertexAttribPointer(2 + k, 4, gl.FLOAT, false, stride, from * COUNT * stride + k * 16);
      gl.vertexAttribPointer(6 + k, 4, gl.FLOAT, false, stride, to * COUNT * stride + k * 16);
    }
  };
  const pieceDraw = () => gl.drawElementsInstanced(gl.TRIANGLES, indices, gl.UNSIGNED_BYTE, 0, COUNT);

  /* The free part of the stage at each step: beside the text on a wide screen, above it on a tall one. */
  const head = chain.querySelector('.chain-head');
  let free;
  const measure = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    free = steps.map((step) =>
      w < h
        ? [0, w, head.offsetHeight + 6, h - step.offsetHeight]
        : [step.offsetWidth * 0.97, w, h * 0.05, h - 100],
    );
  };

  /** Where the camera stands so that a shape fills its room: how far away, and how far to the side and up. */
  const placeOf = (i, tallness, angle) => {
    const [l, r, b, t] = rooms[i].wide.map((x, k) => mix(x, rooms[i].tall[k], tallness));
    const [x0, x1, y0, y1] = free[i].map((x) => x * density);
    const [across, up] = views[i].fill.slice(width < height ? 2 : 0);
    const scale = min((across * (x1 - x0)) / (r - l), (up * max(60 * density, y1 - y0)) / (t - b));
    const distance = height / 2 / Math.tan(angle / 2) / scale;
    if (width >= height) return [distance, views[i].aside ?? 0.27, 0.02];
    return [distance, (x0 + x1 - (l + r) * scale) / width - 1, 1 - (y0 + y1 + (b + t) * scale) / height];
  };

  let dragged = 0, framed = null;
  const render = (position, time) => {
    fit();
    const from = min(3, floor(position)), to = from + 1, go = clamp(position - from);
    const a = views[from], b = views[to];
    const g = ease(go);
    const tallness = clamp((1.15 - width / height) / 0.55);
    const eyeOf = (v) => v.wide.map((x, i) => mix(x, v.tall[i], tallness));
    const cam = eyeOf(a).map((x, i) => mix(x, eyeOf(b)[i], g));
    const l = (key) => mix(a[key], b[key], g);
    const night = l('night');
    const turn = cam[0] + dragged + sin(time * 0.16) * 0.05;
    const centre = cam.slice(3);
    const angle = mix(0.42, 0.5, tallness);
    const start = placeOf(from, tallness, angle), end = placeOf(to, tallness, angle);
    const [reach, dx, dy] = framed ? [cam[2] * framed[2], framed[0], framed[1]] : start.map((x, i) => mix(x, end[i], g));
    // further away while the pieces fly
    const distance = reach * (1 + 0.07 * sin(PI * go));
    const eye = [centre[0] + distance * sin(turn) * cos(cam[1]), centre[1] + distance * sin(cam[1]), centre[2] + distance * cos(turn) * cos(cam[1])];
    const view = times(perspective(angle, width / height, max(4, distance - 36), distance + 44, dx, dy), lookAt(eye, centre));
    const toSun = unit([mix(0.5, 0.35, night), 0.86, mix(0.62, -0.25, night)]);
    const sunView = times(box(17, 13.5, 1, 70), lookAt(toSun.map((c, i) => c * 34 + [0, 3, 0][i]), [0, 3, 0]));
    const fire = a.fire.map((x, i) => mix(x, b.fire[i], g));
    fire[3] *= 1 + 0.05 * sin(time * 7) + 0.04 * sin(time * 11.3);
    point(from, to);

    // shadows
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame);
    gl.viewport(0, 0, SHADOW, SHADOW);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(shadowPass.made);
    gl.uniform1f(shadowPass.at.go, go);
    gl.uniform1i(shadowPass.at.act, from);
    gl.uniformMatrix4fv(shadowPass.at.sun, false, sunView);
    pieceDraw();

    // the pieces
    const use = steel.at;
    gl.useProgram(steel.made);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, shadowMap);
    gl.uniform1i(use.shade, 0);
    gl.uniform1f(use.go, go);
    gl.uniform1f(use.time, time);
    gl.uniform1i(use.act, from);
    gl.uniform3fv(use.tones, tones);
    gl.uniformMatrix4fv(use.view, false, view);
    gl.uniformMatrix4fv(use.sun, false, sunView);
    gl.uniform3fv(use.eye, eye);
    gl.uniform3fv(use.toSun, toSun);
    gl.uniform4fv(use.fire, fire);
    const sun = l('sun'), sky = l('sky'), rim = l('rim');
    gl.uniform3f(use.sunlight, sun * mix(1.0, 0.72, night), sun * mix(0.96, 0.86, night), sun * mix(0.88, 1.1, night));
    gl.uniform3f(use.skylight, sky * mix(0.9, 0.62, night), sky * mix(0.97, 0.82, night), sky * mix(1.08, 1.25, night));
    gl.uniform3f(use.groundlight, sky * mix(0.62, 0.3, night), sky * mix(0.58, 0.36, night), sky * mix(0.5, 0.5, night));
    gl.uniform3f(use.rimlight, rim * 0.5, rim * 0.72, rim);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(use.onlyGlow, 0);
    pieceDraw();

    const hotScene = night > 0.02;
    if (hotScene) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, glowing[0].frame);
      gl.viewport(0, 0, glowing[0].w, glowing[0].h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(use.onlyGlow, 1);
      pieceDraw();
    }

    // the ground
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.useProgram(ground.made);
    gl.uniform1i(ground.at.shade, 0);
    gl.uniformMatrix4fv(ground.at.view, false, view);
    gl.uniformMatrix4fv(ground.at.sun, false, sunView);
    gl.uniform4fv(ground.at.fire, fire);
    gl.uniform1f(ground.at.night, night);
    gl.bindVertexArray(square);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (hotScene) {
      gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
      const sparks = l('sparks');
      gl.bindVertexArray(empty);
      if (sparks > 0.02) {
        gl.useProgram(spark.made);
        const places = to === 1 || from === 1 ? cuts.map((x, i) => [x + (i - 2) * 1.12, 3, 0.4]) : [];
        gl.uniform3fv(spark.at.from, places.length ? places.flat() : [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
        gl.uniform1f(spark.at.places, 5);
        gl.uniform1f(spark.at.time, time);
        gl.uniform1f(spark.at.strength, clamp(sparks) * (from === 1 ? 1 - ease(go * 6) : ease(go * 2 - 1)));
        gl.uniform1f(spark.at.big, 2.1 * density);
        gl.uniformMatrix4fv(spark.at.view, false, view);
        gl.drawArrays(gl.POINTS, 0, 240);
      }
      // the halo round hot steel
      gl.useProgram(blur.made);
      gl.uniform1i(blur.at.from, 0);
      gl.disable(gl.DEPTH_TEST);
      const pass = (source, frame, x, y, power, w, h) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
        gl.viewport(0, 0, w, h);
        gl.bindTexture(gl.TEXTURE_2D, source.pic);
        gl.uniform2f(blur.at.way, x / source.w, y / source.h);
        gl.uniform1f(blur.at.power, power);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      gl.disable(gl.BLEND);
      const spread = max(0.8, glowing[0].h / 210);
      pass(glowing[0], glowing[1].frame, spread, 0, 1, glowing[0].w, glowing[0].h);
      pass(glowing[1], glowing[2].frame, 0, spread, 1, glowing[0].w, glowing[0].h);
      gl.enable(gl.BLEND);
      pass(glowing[2], null, 0, 0, 0.34, width, height);
      gl.disable(gl.BLEND);
      pass(glowing[2], glowing[1].frame, spread * 3.2, 0, 1, glowing[0].w, glowing[0].h);
      pass(glowing[1], glowing[2].frame, 0, spread * 3.2, 1, glowing[0].w, glowing[0].h);
      gl.enable(gl.BLEND);
      pass(glowing[2], null, 0, 0, 0.42, width, height);
    }
    gl.depthMask(true);
  };

  /* ---------- scrolling ---------- */

  const STEPS = steps.length;
  let wanted = 0, shown = -1, clock = 0, last = 0, frame = 0, seen = false, ready = false, held = null, over = false, paces = [];

  const read = () => {
    const area = chain.getBoundingClientRect();
    const way = area.height - innerHeight;
    wanted = clamp(-area.top / way) * STEPS;
  };
  /** Each step holds still for a while, then the pieces travel on to the next. */
  const positionAt = (f) => {
    const k = min(STEPS - 1, floor(f));
    return k === STEPS - 1 ? k : k + clamp((f - k - 0.42) / 0.58);
  };
  const say = (f) => {
    steps.forEach((step, k) => {
      const come = k === 0 ? 1 : clamp((f - k + 0.13) / 0.13);
      const leave = k === STEPS - 1 ? 1 : 1 - clamp((f - k - 0.46) / 0.14);
      const o = min(come, leave);
      step.style.opacity = o.toFixed(3);
      step.style.transform = `translateY(${((1 - come) * 26 - (1 - leave) * 26).toFixed(1)}px)`;
      step.classList.toggle('on', o > 0.5);
    });
    const p = positionAt(f);
    const night = p < 1 ? ease((p - 0.08) / 0.4) : p < 3 ? 1 : 1 - ease((p - 3.3) / 0.45);
    chain.style.setProperty('--night', night.toFixed(3));
    chain.style.setProperty('--part', (f / STEPS).toFixed(4));
  };

  const loop = (stamp) => {
    frame = 0;
    if (!ready || !seen || document.hidden || held) return;
    const passed = last ? stamp - last : 16;
    if (last) paces.push(passed);
    last = stamp;
    if (paces.length > 14) {
      const usual = paces.sort((a, b) => a - b)[7];
      if (usual > LIMIT) quality = max(0.4, quality * Math.sqrt((LIMIT * 0.75) / usual));
      paces = [];
    }
    clock += min(passed, 50) / 1000;
    if (shown < 0) shown = wanted;
    shown += (wanted - shown) * (1 - Math.exp(-min(passed, 60) / 110));
    if (abs(wanted - shown) < 0.0005) shown = wanted;
    pull.speed *= pull.on ? 0.8 : 0.95;
    if (!pull.on) {
      dragged += pull.speed;
      dragged *= 0.992;
    }
    say(shown);
    render(positionAt(shown), clock);
    wake();
  };
  const wake = () => {
    if (ready && !frame && seen && !document.hidden) frame = requestAnimationFrame(loop);
  };

  const pull = { on: false, x: 0, speed: 0 };
  stage.addEventListener('pointerdown', (event) => {
    if (event.target.closest('a, button')) return;
    pull.on = true;
    pull.x = event.clientX;
  });
  addEventListener('pointermove', (event) => {
    if (!pull.on) return;
    const move_ = ((pull.x - event.clientX) / innerWidth) * 2.4;
    pull.x = event.clientX;
    dragged += move_;
    pull.speed = move_;
  });
  for (const name of ['pointerup', 'pointercancel']) addEventListener(name, () => (pull.on = false));

  // a link that gets the keyboard's focus brings its step into view
  steps.forEach((step, k) =>
    step.addEventListener('focusin', () => {
      if (over || step.classList.contains('on')) return;
      const area = chain.getBoundingClientRect();
      scrollTo({ top: scrollY + area.top + ((k + 0.2) / STEPS) * (area.height - innerHeight), behavior: 'instant' });
    }),
  );

  /** How long this device needs for one frame, in milliseconds. */
  const trial = () => {
    const pixel = new Uint8Array(4);
    const one = () => {
      render(2.5, 0);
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
      chain.classList.remove('live');
      for (const element of [chain, ...steps]) element.removeAttribute('style');
    };
    window.graphics.steady(chain, change, steps[clamp(floor(shown), 0, STEPS - 1)]);
  };
  chain.classList.add('live');
  let begun = null;
  const start = async () => {
    try {
      await prepare();
    } catch (error) {
      console.warn(error.message);
      return plain();
    }
    if (over) return;
    stage.prepend(canvas);
    measure();
    read();
    quality = 0.4;
    const each = trial();
    // too slow even for a small picture: the still pictures stay, unless the reader is there already
    if (each > LIMIT && chain.getBoundingClientRect().top > innerHeight) return plain();
    if (each < LIMIT / 3) quality = 1;
    render(positionAt(wanted), 0);
    ready = true;
    addEventListener('scroll', read, { passive: true });
    addEventListener('resize', () => {
      measure();
      read();
    });
    document.fonts?.ready.then(measure);
    wake();
  };
  const begin = () => (begun ??= start());
  window.graphics.lasting(canvas, {
    stop: () => (ready = false),
    again: async () => {
      if (over || !canvas.isConnected) return;
      await prepare();
      glowing = null;
      width = last = 0;
      ready = true;
      read();
      wake();
    },
    plain,
  });
  read();
  say(wanted);
  document.addEventListener('visibilitychange', () => {
    last = 0;
    wake();
  });
  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !begun) {
        if (window.requestIdleCallback) requestIdleCallback(begin, { timeout: 800 });
        else setTimeout(begin, 60);
      }
    },
    { rootMargin: '150% 0px' },
  ).observe(chain);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    last = 0;
    if (ready) read();
    wake();
  }).observe(chain);
  chain.addEventListener('chain:still', async ({ detail }) => {
    // for making still pictures of the model
    await begin();
    held = detail;
    dragged = detail.turn ?? 0;
    framed = detail.framed ?? null;
    say(detail.position * 1);
    if (detail.night !== undefined) chain.style.setProperty('--night', detail.night);
    render(detail.position, detail.time ?? 2);
    chain.dispatchEvent(new Event('chain:drawn'));
  });
})();
