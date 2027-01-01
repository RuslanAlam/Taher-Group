/*
 * A ribbed steel bar with marks rolled into it, drawn with WebGL.
 *
 * [data-rolled]  the history: the years stand on one long bar that turns and cools
 *                as the page scrolls. The dates themselves are ordinary text.
 * [data-sizes]   the products: a bar in the chosen size that can be turned.
 *
 * Without WebGL, or without this file, the text and the tables are all there.
 */
(() => {
  const rolled = document.querySelectorAll('[data-rolled]');
  const sizes = document.querySelectorAll('[data-sizes]');
  if (!rolled.length && !sizes.length) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  const vertex =
    'precision highp float;attribute vec2 p;uniform vec2 view;varying vec2 v;void main(){v=p*view;gl_Position=vec4(p,0.,1.);}';
  const fragment = `
precision highp float;
varying vec2 v;                  // from the middle of the picture, in half thicknesses of the bar
uniform vec2 view;               // half the picture, in the same measure
uniform vec4 cell;               // columns and rows of marks, half width and half height of one
uniform vec4 marks_;             // distance, turn and number of the marks, how hot
uniform vec4 state;              // place along the bar, turn, one pixel, time
uniform vec2 look;               // 1 on a light page; size of the bar against the largest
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
  float k = clamp(floor(x / marks_.x + .5), 0., marks_.z - 1.);
  vec2 q = vec2(x - k * marks_.x, turned(a - k * marks_.y));
  float mark = 0.;
  if (abs(q.x) < cell.z && abs(q.y) < cell.w) {
    vec2 uv = q / cell.zw * .5 + .5;
    uv.y = 1. - uv.y;
    mark = texture2D(marks, (vec2(mod(k, cell.x), floor(k / cell.x)) + uv) / cell.xy).r;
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
  return marks_.w * (smoothstep(-2.6, 3.6, x) * .62 + smoothstep(1.5, 9., x) * .22);
}
void main() {
  float x = v.x + state.x, y = v.y;
  float inside = 1. - smoothstep(1. - state.z, 1. + state.z, abs(y));
  float h = warmth(v.x);
  // round the bar: the light it gives, or the shadow it throws; nothing at the picture's edge
  float gap = max(0., abs(y) - 1.), fade = smoothstep(view.y, 1. + (view.y - 1.) * .25, abs(y));
  vec3 halo = vec3(1., .42, .16) * h * h * .5 * exp(-gap * 2.6) * fade;
  float shadow = look.x * exp(-pow(max(0., -y - .98) * 1.9, 1.3) * 1.4) * step(y, 0.) * .34 * fade;
  if (inside <= 0.) {
    gl_FragColor = vec4(halo, shadow);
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
  if (look.x > .5) { steel *= 1.25; room *= 1.15; }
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
  gl_FragColor = vec4(c * inside + halo * (1. - inside), inside + (1. - inside) * shadow);
}`;

  /** A canvas in the given place, or nothing where 3D graphics are missing or slow. */
  const makeCanvas = (section, stage) => {
    const options = { alpha: true, antialias: false, depth: false };
    const gl = section.gl ?? window.graphics?.(document.createElement('canvas'), 'webgl', options);
    if (!gl) return null;
    gl.canvas.setAttribute('aria-hidden', 'true');
    stage.append(gl.canvas);
    return gl;
  };

  /** Prepares one bar. words: the marks; wide: half the width of a mark. */
  const makeBar = async (gl, words, { columns = 2, wide = 1.86, high = 0.62 } = {}) => {
    const { canvas } = gl;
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
    const at = Object.fromEntries(
      ['view', 'cell', 'marks_', 'state', 'look'].map((name) => [name, gl.getUniformLocation(program, name)]),
    );

    // the marks: only the shadow of each word lands on the sheet; its soft edge becomes the slope of the letters
    const w = columns === 1 ? 2048 : 1024, h = Math.round((w * high) / wide);
    const rows = Math.ceil(words.length / columns);
    const sheet = document.createElement('canvas');
    sheet.width = w * columns;
    sheet.height = h * rows;
    const pen = sheet.getContext('2d');
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, sheet.width, sheet.height);
    pen.fillStyle = pen.shadowColor = '#fff';
    pen.shadowBlur = h * 0.0192;
    pen.shadowOffsetX = sheet.width * 2;
    pen.textAlign = 'center';
    pen.textBaseline = 'alphabetic';
    words.forEach((word, i) => {
      const size = h * 1.02;
      pen.font = `expanded 700 ${size}px "Mona Sans", sans-serif`;
      const box = pen.measureText(word);
      const tall = box.actualBoundingBoxAscent || size * 0.72;
      const stretch = Math.min((w * 0.93) / box.width, 1.5);
      pen.save();
      pen.translate(((i % columns) + 0.5) * w - sheet.width * 2, (Math.floor(i / columns) + 0.5) * h + tall / 2);
      pen.scale(stretch, Math.min(1, (h * 0.84) / tall));
      pen.fillText(word, 0, 0);
      pen.restore();
    });
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, sheet);
    for (const [name, value] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.uniform4f(at.cell, columns, rows, wide, high);

    /** radius in CSS pixels; place along the bar and turn as multiples of the half thickness. */
    return ({ radius, place, turn, gap, twist, hot, time, light = 0, share = 1 }) => {
      const box = canvas.getBoundingClientRect();
      const density = Math.min(devicePixelRatio || 1, 2);
      const width = Math.max(2, Math.round(box.width * density)), height = Math.max(2, Math.round(box.height * density));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(at.view, box.width / 2 / radius, box.height / 2 / radius);
      gl.uniform4f(at.marks_, gap, twist, words.length, hot);
      gl.uniform4f(at.state, place, turn, 1 / (radius * density), time);
      gl.uniform2f(at.look, light, share);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  };

  /** Calls draw on every frame while the element is on the screen and draw wants more. */
  const whileSeen = (element, draw) => {
    let frame = 0, seen = false, last = 0;
    const loop = (stamp) => {
      frame = 0;
      if (!seen || document.hidden) return;
      const passed = last ? Math.min(60, stamp - last) : 16;
      last = stamp;
      if (draw(passed / 1000)) wake();
      else last = 0;
    };
    const wake = () => {
      if (!frame && seen && !document.hidden) frame = requestAnimationFrame(loop);
    };
    new IntersectionObserver((entries) => {
      seen = entries.at(-1).isIntersecting;
      last = 0;
      wake();
    }, { rootMargin: '10% 0px' }).observe(element);
    document.addEventListener('visibilitychange', wake);
    return wake;
  };
  /** Waits until the element is a screen away or nearer. */
  const near = (element) =>
    new Promise((go) => {
      const watch = new IntersectionObserver((entries) => {
        if (!entries.at(-1).isIntersecting) return;
        watch.disconnect();
        go();
      }, { rootMargin: '100% 0px' });
      watch.observe(element);
    });
  const fonts = document.fonts?.load('700 40px "Mona Sans"').catch(() => {}) ?? Promise.resolve();

  /* ---------- the history ---------- */

  const GAP = 5.7, TWIST = 1.95;
  rolled.forEach(async (section) => {
    const pass = section.hasAttribute('data-pass');
    if (calm.matches && !pass) return;
    const stage = section.querySelector('.rolled-stage');
    const items = [...section.querySelectorAll('[data-year]')];
    const gl = makeCanvas(section, stage);
    section.classList.toggle('live', Boolean(gl)); // at once, so that nothing moves later
    if (!gl) return;
    let bar = null, wake = null, wanted = 0, shown = null, clock = 0;
    const make = async () => (bar = await makeBar(gl, items.map((item) => item.dataset.year)));
    const plain = () => {
      if (!section.classList.contains('live')) return;
      bar = null;
      const change = () => {
        gl.canvas.remove();
        section.classList.remove('live');
      };
      window.graphics.steady(section, change, items[clamp(Math.round(shown ?? 0), 0, items.length - 1)]);
    };
    window.graphics.lasting(gl.canvas, { stop: () => (bar = null), again: async () => wake && (await make()) && wake(), plain });
    await near(section);
    await fonts;
    if (!(await make().catch(() => null))) return plain();
    const read = () => {
      if (pass) {
        const box = stage.getBoundingClientRect();
        const t = clamp((innerHeight - box.top) / (innerHeight + box.height));
        wanted = (t * 1.3 - 0.15) * (items.length - 0.4) - 0.3;
        return;
      }
      // the year whose text stands just under the bar
      const line = stage.getBoundingClientRect().bottom + innerHeight * 0.12;
      const tops = items.map((item) => item.getBoundingClientRect().top);
      let i = tops.findIndex((top) => top > line);
      if (i === 0) wanted = Math.max(-0.5, -(tops[0] - line) / innerHeight);
      else if (i < 0) {
        const box = items.at(-1).getBoundingClientRect();
        wanted = items.length - 1 + clamp((line - box.top) / box.height) * 0.9;
      } else {
        const t = (line - tops[i - 1]) / (tops[i] - tops[i - 1]);
        // rest at each year, then travel on
        const s = clamp((t - 0.42) / 0.58);
        wanted = i - 1 + s * s * (3 - 2 * s);
      }
    };
    const draw = (seconds) => {
      if (!bar) return false;
      clock += seconds;
      shown ??= wanted;
      shown += (wanted - shown) * (1 - Math.exp(-seconds / 0.12));
      if (Math.abs(wanted - shown) < 0.0004) shown = wanted;
      const box = stage.getBoundingClientRect();
      const radius = Math.min(box.height * (pass ? 0.34 : 0.31), box.width * 0.225);
      bar({ radius, place: shown * GAP, turn: shown * TWIST, gap: GAP, twist: TWIST, hot: 1, time: clock });
      items.forEach((item, i) => item.classList.toggle('on', Math.abs(shown - i) < 0.5));
      return !calm.matches;
    };
    wake = whileSeen(section, draw);
    read();
    addEventListener('scroll', () => { read(); wake(); }, { passive: true });
    addEventListener('resize', () => { read(); wake(); });
    section.addEventListener('bar:still', ({ detail }) => {
      shown = wanted = detail.at;
      draw(0);
    });
  });

  /* ---------- the sizes ---------- */

  sizes.forEach(async (section) => {
    const stage = section.querySelector('.sizes-stage');
    const inputs = [...section.querySelectorAll('input[type="radio"]')];
    const outputs = Object.fromEntries([...section.querySelectorAll('[data-out]')].map((o) => [o.dataset.out, o]));
    const table = section.querySelector('.sizes-table');
    const size = () => Number(inputs.find((input) => input.checked)?.value ?? 16);
    const number = (value, digits) => value.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    const write = () => {
      const d = size();
      const weight = (Math.PI / 4) * d * d * 0.00785;
      outputs.weight.textContent = number(weight, 3);
      outputs.metres.textContent = number(Math.round(1000 / weight), 0);
      outputs.area.textContent = number((Math.PI / 4) * d * d, 1);
      for (const row of table?.querySelectorAll('tr[data-size]') ?? []) row.classList.toggle('on', Number(row.dataset.size) === d);
    };
    write();
    const gl = makeCanvas(section, stage);
    let bar = null;
    const make = async () => (bar = await makeBar(gl, [section.dataset.mark], { columns: 1, wide: 4.1, high: 0.5 }));
    const plain = () => {
      // a drawing stands in for the bar that turns
      bar = null;
      gl?.canvas.remove();
      section.classList.remove('live');
      section.classList.add('still');
      stage.innerHTML = stage.querySelector('noscript')?.textContent ?? '';
    };
    if (gl) await near(section);
    await fonts;
    if (gl) await make().catch(() => null);
    let grown = size(), turn = 0.12, speed = 0, held = false, x = 0, y = 0, place = 0, clock = 0;
    const draw = (seconds) => {
      if (!bar) return false;
      const before = grown;
      clock += seconds;
      grown += (size() - grown) * (1 - Math.exp(-seconds / 0.1));
      if (Math.abs(size() - grown) < 0.01) grown = size();
      if (!held) {
        turn += speed;
        speed *= 0.94;
        // comes to rest with the mark in front
        const rest = Math.round((turn - 0.12) / (2 * Math.PI)) * 2 * Math.PI + 0.12;
        turn += (rest - turn) * 0.03;
        place *= 0.95;
      }
      const box = stage.getBoundingClientRect();
      const radius = Math.min(box.height * 0.36, box.width * 0.16) * (grown / 32);
      bar({ radius, place, turn, gap: 1000, twist: 0, hot: 0, time: clock, light: 1, share: grown / 32 });
      return held || Math.abs(speed) > 0.0005 || before !== grown || Math.abs(place) > 0.01 || Math.abs(Math.sin((turn - 0.12) / 2)) > 0.004;
    };
    const wake = bar ? whileSeen(stage, draw) : () => {};
    if (!bar) plain();
    else {
      section.classList.add('live');
      window.graphics.lasting(gl.canvas, { stop: () => (bar = null), again: async () => (await make()) && wake(), plain });
      addEventListener('resize', wake);
      stage.addEventListener('pointerdown', (event) => {
        held = true;
        x = event.clientX;
        y = event.clientY;
        stage.setPointerCapture?.(event.pointerId);
        wake();
      });
      stage.addEventListener('pointermove', (event) => {
        if (!held) return;
        speed = (event.clientY - y) * 0.012 + (event.clientX - x) * 0.012;
        turn += speed;
        x = event.clientX;
        y = event.clientY;
      });
      for (const name of ['pointerup', 'pointercancel']) stage.addEventListener(name, () => (held = false));
      section.addEventListener('bar:still', () => {
        grown = size();
        draw(0);
      });
    }
    section.addEventListener('change', () => {
      write();
      wake();
    });
  });
})();
