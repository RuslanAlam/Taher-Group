/*
 * The years of Our Story on one long ribbed steel bar, drawn with WebGL. It comes glowing out of the mill
 * on the right, turns as the page scrolls, and has cooled by the time it leaves on the left.
 * The dates themselves are ordinary text. Without 3D graphics a line joins the years instead.
 */
(() => {
  const section = document.querySelector('[data-rolled]');
  const gl = section?.gl; // made in the page itself, so that its layout is right from the first moment
  if (!gl) return;
  const { canvas } = gl;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const stage = section.querySelector('.rolled-stage');
  const items = [...section.querySelectorAll('[data-year]')];
  const years = items.map((item) => item.dataset.year);
  canvas.setAttribute('aria-hidden', 'true');
  stage.append(canvas);

  const COLUMNS = 2, WIDE = 1.86, HIGH = 0.62; // the years on their sheet; half the width and half the height of one on the bar
  const GAP = 5.7, TWIST = 1.95; // from one year to the next: along the bar, and round it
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
      const radius = Math.min(height * 0.31, width * 0.225), density = Math.min(devicePixelRatio || 1, 2);
      const [x, y] = [width, height].map((size) => Math.max(2, Math.round(size * density)));
      if (canvas.width !== x || canvas.height !== y) {
        canvas.width = x;
        canvas.height = y;
      }
      gl.viewport(0, 0, x, y);
      gl.uniform2f(at.view, width / 2 / radius, height / 2 / radius);
      gl.uniform4f(at.state, shown * GAP, shown * TWIST, 1 / (radius * density), time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  };

  let bar = null, wanted = 0, shown = null, clock = 0;

  /** The year whose text stands just under the bar. */
  const read = () => {
    const line = stage.getBoundingClientRect().bottom + innerHeight * 0.12;
    const tops = items.map((item) => item.getBoundingClientRect().top);
    const next = tops.findIndex((top) => top > line);
    if (next === 0) wanted = Math.max(-0.5, -(tops[0] - line) / innerHeight);
    else if (next < 0) {
      const last = items.at(-1).getBoundingClientRect();
      wanted = items.length - 1 + clamp((line - last.top) / last.height) * 0.9;
    } else {
      // rest at each year, then travel on
      const s = clamp(((line - tops[next - 1]) / (tops[next] - tops[next - 1]) - 0.42) / 0.58);
      wanted = next - 1 + s * s * (3 - 2 * s);
    }
  };

  // it is drawn while it is on the screen, also when nobody scrolls: hot steel is never quite still
  let frame = 0, seen = false, last = 0;
  const draw = (stamp) => {
    frame = 0;
    if (!bar || !seen || document.hidden) return;
    const seconds = last ? Math.min(60, stamp - last) / 1000 : 0.016;
    last = stamp;
    clock += seconds;
    shown ??= wanted;
    shown += (wanted - shown) * (1 - Math.exp(-seconds / 0.12));
    bar(shown, clock);
    if (!calm.matches || Math.abs(wanted - shown) > 0.0004) wake();
    else last = 0;
  };
  const wake = () => {
    if (!frame && bar && seen && !document.hidden) frame = requestAnimationFrame(draw);
  };

  const plain = () => {
    if (!section.classList.contains('live')) return;
    bar = null;
    const change = () => {
      canvas.remove();
      section.classList.remove('live');
    };
    window.graphics.steady(section, change, items[clamp(Math.round(shown ?? 0), 0, items.length - 1)]);
  };
  const start = async () => {
    await (document.fonts?.load('700 40px "Mona Sans"').catch(() => {}) ?? null);
    bar = await makeBar();
    read();
    wake();
  };
  window.graphics.lasting(canvas, { stop: () => (bar = null), again: start, plain });
  start().catch(plain);

  new IntersectionObserver((entries) => {
    seen = entries.at(-1).isIntersecting;
    last = 0;
    wake();
  }, { rootMargin: '10% 0px' }).observe(section);
  document.addEventListener('visibilitychange', wake);
  const moved = () => {
    read();
    wake();
  };
  addEventListener('scroll', moved, { passive: true });
  addEventListener('resize', moved);
  section.addEventListener('bar:still', ({ detail }) => { // for the checks: one year at a time
    shown = wanted = detail.at;
    bar?.(shown, clock);
  });
})();
