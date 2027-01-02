/*
 * "Our story" on the front page: the years on one long ribbed steel bar, drawn with WebGL. It comes glowing out of
 * the mill on the right, rolls on by itself from year to year, and has cooled by the time it leaves on the left.
 * What the family founded in each year pops up below it. After the last year the bar begins again with the first.
 *
 * It rolls while it is on the screen. A year can be chosen, and a button stops it. The words are ordinary text:
 * without this file, without 3D graphics, or for readers who have asked for less movement, they stand there as a list.
 */
(() => {
  const section = document.querySelector('[data-rolled]');
  const gl = section?.gl; // made in the page itself, so that its layout is right from the first moment
  if (!gl) return;
  const { canvas } = gl;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const stage = section.querySelector('.rolled-stage');
  const items = [...section.querySelectorAll('[data-year]')];
  const years = items.map((item) => item.dataset.year), ALL = years.length;
  canvas.setAttribute('aria-hidden', 'true');
  stage.append(canvas);

  const COLUMNS = 2, WIDE = 1.86, HIGH = 0.62; // the years on their sheet; half the width and half the height of one on the bar
  // from one year to the next: along the bar, and round it. After all of them the bar has turned once, so that it can go on for ever
  const GAP = 4.5, TWIST = (2 * Math.PI) / ALL;
  const vertex =
    'precision highp float;attribute vec2 p;uniform vec2 view;varying vec2 v;void main(){v=p*view;gl_Position=vec4(p,0.,1.);}';
  const fragment = `
precision highp float;
varying vec2 v;                  // from the middle of the picture, in half thicknesses of the bar
uniform vec2 view;               // half the picture, in the same measure
uniform vec4 cell;               // columns and rows of marks, half width and half height of one
uniform vec3 marks_;             // distance, turn and number of the marks
uniform vec4 state;              // place along the bar, turn, one pixel, time
uniform sampler2D marks;
const float PI = 3.14159265;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float turned(float a) { return mod(a + PI, 2. * PI) - PI; }

// height of the surface: marks in x, everything in y
vec2 relief(float x, float a) {
  float k = max(floor(x / marks_.x + .5), 0.), n = k - marks_.z * floor((k + .5) / marks_.z); // the years again and again
  vec2 q = vec2(x - k * marks_.x, turned(a - k * marks_.y));
  float mark = 0.;
  if (abs(q.x) < cell.z && abs(q.y) < cell.w) {
    vec2 uv = q / cell.zw * .5 + .5;
    uv.y = 1. - uv.y;
    mark = texture2D(marks, (vec2(mod(n, cell.x), floor(n / cell.x)) + uv) / cell.xy).r;
  }
  float clear = max(smoothstep(cell.z - .1, cell.z + .18, abs(q.x)), smoothstep(cell.w, cell.w + .3, abs(q.y)));
  float side = cos(a) > 0. ? 1. : -1.;
  float b = atan(sin(a), abs(cos(a)));
  float u = x / .5 + b * .62 * side;
  float rib = smoothstep(.36, .16, abs(fract(u) - .5)) * smoothstep(1.36, .9, abs(b)) * clear;
  float spine = smoothstep(.13, .05, abs(abs(b) - PI * .5));
  return vec2(mark, max(rib, spine * .9) * .075 + mark * .06);
}
vec3 glow(float h) {
  return vec3(smoothstep(0., .64, h), pow(smoothstep(.14, 1.3, h), 1.85) * .82, pow(smoothstep(.5, 1.45, h), 2.3) * .6);
}
float warmth(float x) {
  // hot where the bar leaves the mill, on the right; cold on the left
  return smoothstep(-2.6, 3.6, x) * .62 + smoothstep(1.5, 9., x) * .22;
}
void main() {
  float x = v.x + state.x, y = v.y;
  float inside = 1. - smoothstep(1. - state.z, 1. + state.z, abs(y));
  float h = warmth(v.x);
  // round the bar: the light it gives; nothing at the picture's edge
  float gap = max(0., abs(y) - 1.), fade = smoothstep(view.y, 1. + (view.y - 1.) * .25, abs(y));
  vec3 halo = vec3(1., .42, .16) * h * h * .5 * exp(-gap * 2.6) * fade;
  if (inside <= 0.) {
    gl_FragColor = vec4(halo, 0.);
    return;
  }
  y = clamp(y, -.9995, .9995);
  float t = asin(y), a = t + state.y;
  float e = max(state.z * 1.1, .006);
  vec2 here = relief(x, a);
  float hx = relief(x + e, a).y - relief(x - e, a).y;
  float ha = relief(x, a + e).y - relief(x, a - e).y;
  vec3 n = normalize(vec3(0., sin(t), cos(t)) - (vec3(1., 0., 0.) * hx + vec3(0., cos(t), -sin(t)) * ha) / (2. * e) * 1.15);
  float scale_ = noise(vec2(x * 1.6, a * 9.)) * .5 + noise(vec2(x * 7., a * 34.)) * .5;
  // a long soft light above, a weaker one below, as in a photographer's studio
  vec3 r = reflect(vec3(0., 0., -1.), normalize(n + vec3(0., (scale_ - .5) * .16, 0.)));
  float up = r.y + r.x * .12;
  vec3 room = mix(vec3(.018, .03, .055), vec3(.09, .135, .2), smoothstep(-1., .9, up));
  room += vec3(.86, .95, 1.05) * smoothstep(.36, .72, up) * smoothstep(1.03, .84, up);
  room += vec3(.2, .3, .43) * smoothstep(-.35, -.75, up) * smoothstep(-1.02, -.86, up);
  float open = .55 + .45 * smoothstep(.0, .05, here.y);
  float light = max(dot(n, normalize(vec3(-.25, .8, .6))), 0.);
  vec3 steel = mix(vec3(.105, .15, .215), vec3(.17, .215, .28), scale_);
  vec3 c = steel * (.32 + light * 1.25) * open + room * (.42 + .2 * scale_) * open;
  c += steel * here.x * .5;
  // hot steel gives its own light; what stands out is hottest
  float own = h * (.86 + .22 * noise(vec2(x * 1.3 - state.w * .3, a * 3. + state.w * .2)));
  float raised = own + here.x * smoothstep(.06, .4, h) * .36 + (here.y - .03) * h * 1.1;
  float hotness = smoothstep(.05, .34, raised);
  float edge = .72 + .28 * cos(t);
  c = c * (1. - hotness * .92) + glow(raised) * smoothstep(.02, .22, raised) * edge * (.8 + .32 * light);
  c = 1. - exp(-c * 1.35);
  c = pow(c, vec3(1. / 2.2));
  gl_FragColor = vec4(c * inside + halo * (1. - inside), inside);
}`;

  /** Prepares the bar. Everything is measured in half thicknesses of it. */
  const makeBar = async () => {
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    await window.graphics.built(gl, [program]);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const at = Object.fromEntries(['view', 'cell', 'marks_', 'state'].map((name) => [name, gl.getUniformLocation(program, name)]));

    // the years: only the shadow of each one lands on the sheet; its soft edge becomes the slope of the figures
    const w = 1024, h = Math.round((w * HIGH) / WIDE), rows = Math.ceil(years.length / COLUMNS);
    const sheet = document.createElement('canvas');
    sheet.width = w * COLUMNS;
    sheet.height = h * rows;
    const pen = sheet.getContext('2d');
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, sheet.width, sheet.height);
    pen.fillStyle = pen.shadowColor = '#fff';
    pen.shadowBlur = h * 0.0192;
    pen.shadowOffsetX = sheet.width * 2;
    pen.textAlign = 'center';
    years.forEach((year, i) => {
      const size = h * 1.02;
      pen.font = `expanded 700 ${size}px "Mona Sans", sans-serif`;
      const box = pen.measureText(year), tall = box.actualBoundingBoxAscent || size * 0.72;
      pen.save();
      pen.translate(((i % COLUMNS) + 0.5) * w - sheet.width * 2, (Math.floor(i / COLUMNS) + 0.5) * h + tall / 2);
      pen.scale(Math.min((w * 0.93) / box.width, 1.5), Math.min(1, (h * 0.84) / tall));
      pen.fillText(year, 0, 0);
      pen.restore();
    });
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, sheet);
    for (const [name, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.uniform4f(at.cell, COLUMNS, rows, WIDE, HIGH);
    gl.uniform3f(at.marks_, GAP, TWIST, years.length);

    /** Draws the bar with year number `shown` in the middle. */
    return (shown, time) => {
      const { width, height } = stage.getBoundingClientRect();
      const radius = Math.min(height * 0.33, width * 0.225), fine = Math.min(devicePixelRatio || 1, density);
      const [x, y] = [width, height].map((size) => Math.max(2, Math.round(size * fine)));
      if (canvas.width !== x || canvas.height !== y) {
        canvas.width = x;
        canvas.height = y;
      }
      gl.viewport(0, 0, x, y);
      gl.uniform2f(at.view, width / 2 / radius, height / 2 / radius);
      gl.uniform4f(at.state, shown * GAP, shown * TWIST, 1 / (radius * fine), time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  };

  /* ---------- the way from year to year ----------
   * `place` is the year in the middle of the picture, counted from 0, and goes on past the last one. At a year the bar
   * only creeps, as long as the words below need to be read; then it rolls on to the next. */

  const CREEP = 0.055; // how far it creeps before and after the middle of a year
  const WAY = 1.5; // seconds to the next year
  const RESTS = items.map((item) => 1.7 + 0.17 * item.textContent.trim().split(/\s+/).length); // seconds at each year
  const row = section.querySelector('.rolled-row ol'), stops = [...row.querySelectorAll('button')], button = section.querySelector('.rolled-stop');
  const which = (n) => ((n % ALL) + ALL) % ALL;
  let bar = null, place = -0.9, goal = 0, move = null, rest = 0, longer = 0, clock = 0, on = -1;
  let playing = true, reading = false, frame = 0, seen = 0, last = 0, density = 2, paces = [];

  /** Rolls on, or back, to year number n. */
  const go = (n, seconds = WAY) => {
    const pace = move || !playing ? 0 : (2 * CREEP) / RESTS[which(goal)];
    goal = n;
    move = { from: place, to: n - CREEP, a: pace * seconds, b: ((2 * CREEP) / RESTS[which(n)]) * seconds, seconds, t: 0 };
    rest = 0;
  };
  const step = (seconds) => {
    clock += seconds;
    if (move) {
      const t = (move.t = Math.min(1, move.t + seconds / move.seconds)), { from, to, a, b } = move, u = 1 - t;
      place = from * u * u * (1 + 2 * t) + a * t * u * u + to * t * t * (3 - 2 * t) - b * t * t * u;
      if (t === 1) move = null;
    } else if (playing && !reading) {
      const whole = RESTS[which(goal)];
      rest += seconds;
      place = Math.min(goal + CREEP, place + ((2 * CREEP) / whole) * seconds);
      if (rest > whole + longer) {
        longer = 0;
        go(goal + 1);
      }
    }
  };
  /** Shows the words of the year in the middle, and where it stands among the others. */
  const say = () => {
    const now = which(Math.max(0, Math.round(place)));
    stops[now].style.setProperty('--done', (move ? 0 : clamp(rest / (RESTS[now] + longer))).toFixed(3));
    if (now === on) return;
    on = now;
    items.forEach((item, i) => item.classList.toggle('on', i === on));
    stops.forEach((stop, i) => {
      i === on ? stop.setAttribute('aria-current', 'true') : stop.removeAttribute('aria-current');
      if (i !== on) stop.style.setProperty('--done', i < on ? 1 : 0);
    });
    // on a phone the row is wider than the screen: this brings the year to its middle
    const cell = stops[on].parentElement;
    if (!row.matches(':active')) row.scrollTo({ left: cell.offsetLeft - (row.clientWidth - cell.offsetWidth) / 2, behavior: 'smooth' });
  };

  const draw = (stamp) => {
    frame = 0;
    if (!bar || !seen || document.hidden) return (last = 0);
    const passed = last ? stamp - last : 16;
    last = stamp;
    if (seen > 0.4) step(Math.min(passed, 60) / 1000);
    say();
    bar(place, clock);
    // a device that is too slow gets a coarser picture
    if (passed < 400) paces.push(passed);
    if (paces.length > 20) {
      if (paces.sort((a, b) => a - b)[10] > 40) density = Math.max(0.6, Math.min(density, devicePixelRatio || 1) * 0.75);
      paces = [];
    }
    if (playing || move) wake();
    else last = 0;
  };
  const wake = () => {
    if (!frame && bar && seen && !document.hidden) frame = requestAnimationFrame(draw);
  };

  const SIGNS = { Pause: 'M6 4h4v16H6zM14 4h4v16h-4z', Play: 'M7 4v16l13-8z' };
  button.addEventListener('click', () => {
    playing = !playing;
    const word = playing ? 'Pause' : 'Play';
    button.querySelector('span').textContent = word;
    button.querySelector('path').setAttribute('d', SIGNS[word]);
    wake();
  });
  /** Goes to a year that somebody has chosen, and stays there longer. */
  const choose = (i) => {
    const n = Math.floor(Math.max(0, goal) / ALL) * ALL + i;
    if (n === goal) return;
    longer = 5;
    go(n, clamp(0.9 + 0.22 * Math.abs(n - place), 1.1, 2.4));
    wake();
  };
  stops.forEach((stop, i) => stop.addEventListener('click', () => choose(i)));
  // a link that gets the keyboard's focus brings its year, and the bar waits
  items.forEach((item, i) => {
    item.addEventListener('focusin', ({ target }) => {
      reading = target.matches(':focus-visible');
      if (reading) choose(i);
    });
    item.addEventListener('focusout', () => (reading = false));
  });

  /* ---------- begin, and what to do when it does not work ---------- */

  const plain = () => {
    if (!section.classList.contains('live')) return;
    bar = null;
    const change = () => {
      canvas.remove();
      section.classList.remove('live');
    };
    window.graphics.steady(section, change, items[Math.max(0, on)]);
  };
  const start = async () => {
    await (document.fonts?.load('700 40px "Mona Sans"').catch(() => {}) ?? null);
    bar = await makeBar();
    wake();
  };
  window.graphics.lasting(canvas, { stop: () => (bar = null), again: start, plain });
  go(0, 2.2); // the first year rolls in as soon as the bar is seen
  say();
  start().catch(plain);

  new IntersectionObserver((entries) => {
    seen = entries.at(-1).isIntersecting ? Math.max(0.01, entries.at(-1).intersectionRatio) : 0;
    if (!seen && place > ALL) (place -= ALL * Math.floor(goal / ALL)), (goal = which(goal)), (move = null); // the numbers stay small
    wake();
  }, { threshold: [0, 0.2, 0.41, 0.6, 1] }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  addEventListener('resize', () => {
    if (bar && seen) bar(place, clock);
  });
  section.addEventListener('bar:still', ({ detail }) => { // for the checks and for pictures: one place, standing still
    playing = false;
    move = null;
    place = detail.at;
    goal = Math.round(place);
    say();
    bar?.(place, clock);
  });
})();
