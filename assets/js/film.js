/*
 * The opening. The group has no film of its factories, so this gives its photographs
 * depth and movement: a map beside each picture says how near every point is and
 * which parts move (hot steel, water, palms, clouds, a load on a crane).
 *
 * On a slow device, or without 3D graphics, the same photographs take turns plainly.
 *
 * The page is complete without this file: the first photograph is an ordinary <img>
 * and the scenes are ordinary links.
 */
(() => {
  const film = document.querySelector('[data-film]');
  if (!film) return;
  const stage = film.querySelector('.film-stage');
  const still = stage.querySelector('img');
  const list = film.querySelector('.film-scenes');
  const scenes = [...list.querySelectorAll('[data-scene]')].map((link) => ({
    ...JSON.parse(link.dataset.scene),
    link,
    item: link.closest('li'),
  }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('not all and (min-aspect-ratio: 9/10) and (min-height: 32.01rem)'); // shows the photographs whole
  const HOLD = 7200;
  const TURN = 1900;
  const LIMIT = 40; // milliseconds: a device that needs longer for one frame gets less to draw

  /* ---------- buttons for the scenes, and a pause button ---------- */

  const controls = document.createElement('div');
  controls.className = 'film-controls';
  const marks = scenes.map((scene, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'film-mark';
    button.setAttribute('aria-label', `Picture ${i + 1} of ${scenes.length}: ${scene.link.textContent.trim()}`);
    button.append(document.createElement('i'));
    button.addEventListener('click', () => show(i, true));
    controls.append(button);
    return button;
  });
  const pause = document.createElement('button');
  pause.type = 'button';
  pause.className = 'film-pause';
  pause.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="bars" d="M8.5 6v12M15.5 6v12"/><path class="play" d="M8 5.5v13l10.5-6.500z"/></svg>';
  controls.append(pause);

  let now = 0; // the scene on show
  let next = -1; // the scene that is rolling in
  let mix = 0;
  let age = 0; // time since the present scene came in
  let playing = !calm.matches;
  let waiting = -1;
  let lively = false; // drawing with depth
  let simple = false; // the photographs take turns plainly
  let seen = true;

  const mark = () => {
    const at = next >= 0 ? next : now;
    marks.forEach((button, i) => button.setAttribute('aria-current', String(i === at)));
    scenes.forEach((scene, i) => scene.item.classList.toggle('on', i === at));
  };
  const setPlaying = (on) => {
    playing = on;
    pause.setAttribute('aria-label', on ? 'Pause the pictures' : 'Play the pictures');
    film.classList.toggle('paused', !on);
    if (on) drift?.play();
    else drift?.pause();
  };
  pause.addEventListener('click', () => {
    setPlaying(!playing);
    wake();
  });

  const url = (file) => new URL(file, document.baseURI).href;
  const pictureOf = (scene) => (phone.matches ? scene.whole : scene.wide);

  /* ---------- plainly: one photograph fades into the next ---------- */

  let shown = still; // the photograph on the stage
  let drift = null; // its slow approach
  let timer = 0;

  const rest = () => {
    clearTimeout(timer);
    if (playing && seen && !document.hidden) timer = setTimeout(() => swap((now + 1) % scenes.length), HOLD);
  };
  const approach = () => {
    if (calm.matches || phone.matches || !shown.animate) return;
    const steps = [{ transform: 'none' }, { transform: 'scale(1.07)' }];
    drift = shown.animate(steps, { duration: HOLD + TURN, fill: 'forwards' });
    if (!playing) drift.pause();
  };
  async function swap(i) {
    clearTimeout(timer);
    waiting = i;
    const scene = scenes[i];
    const cut = pictureOf(scene);
    const photo = new Image();
    photo.alt = scene.alt;
    photo.src = url(cut.src);
    if (cut.focus) photo.style.objectPosition = cut.focus.map((x) => `${x * 100}%`).join(' ');
    try {
      await photo.decode();
    } catch {
      return rest(); // no connection: the present photograph stays
    }
    if (waiting !== i) return; // another one was chosen meanwhile
    waiting = -1;
    now = i;
    mark();
    const before = shown;
    shown = photo;
    stage.append(photo);
    approach();
    if (calm.matches || !photo.animate) before.remove();
    else photo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1100, easing: 'ease' }).onfinish = () => before.remove();
    rest();
  }

  /* ---------- drawing ---------- */

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const options = { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' };
  const gl = calm.matches ? null : window.graphics?.(canvas, 'webgl', options);

  const vertex = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const fragment = `
precision highp float;
varying vec2 v;
uniform float time, mixed, shape;
uniform sampler2D picA, mapA, picB, mapB;
uniform vec4 fitA, rectA, camA, flowA, liveA, fitB, rectB, camB, flowB, liveB;
uniform vec2 sideA, sideB; // width/height of the whole photograph, time of the scene
uniform vec2 plate; // on a phone: the corner cut off a photograph and the size of a dot, in widths of the stage
const vec3 navy = vec3(18., 39., 64.) / 255.;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float field(sampler2D map, vec2 q, vec2 tile) { return texture2D(map, (clamp(q, .004, .996) + tile) * .5).r; }

vec3 scene(sampler2D pic, sampler2D map, vec4 fit, vec4 rect, vec4 cam, vec4 flow, vec4 live, vec2 side, vec2 bend) {
  vec2 p = fit.xy + v * fit.zw + bend;
  vec2 q = p;
  // look around the near parts of the picture
  for (int i = 0; i < 5; i++) {
    float d = field(map, rect.xy + q * rect.zw, vec2(0)) - cam.w;
    q = p - cam.xy * d - (p - .5) * cam.z * d;
  }
  q = 1. - abs(1. - abs(q)); // what moves in from beyond the edge is a mirror image
  vec2 m = rect.xy + q * rect.zw;
  float run = field(map, m, vec2(1, 0)), sway = field(map, m, vec2(0, 1)), sky = field(map, m, vec2(1, 1));
  vec2 g = vec2(m.x * side.x, m.y);
  // wind
  float gust = noise(vec2(m.x * 3. - time * .5, 3.)) * .7 + .3;
  q += live.y * sway * gust * vec2(sin(time * 1.5 + m.x * 14. + noise(g * 16. - time * .8) * 5.), .4 * sin(time * 2.1 + m.x * 31.)) / rect.zw;
  // things that run along: hot steel, water, clouds
  vec2 way = normalize(vec2(1., flow.z + flow.w * m.x));
  vec2 step_ = (vec2(way.x / side.x, way.y) * flow.y * run + vec2(live.z, 0.) * sky) / rect.zw;
  float rate = sky > run ? .055 : flow.x;
  float k = fract(time * rate), l = fract(time * rate + .5);
  vec3 one = texture2D(pic, q - step_ * (k - .5)).rgb, two = texture2D(pic, q - step_ * (l - .5)).rgb;
  vec3 c = mix(one, two, abs(2. * k - 1.));
  float along = dot(g, way), across = dot(g, vec2(-way.y, way.x));
  float streak = noise(vec2(along * 9. - time * flow.x * 5., across * 90.)) - .5;
  c *= 1. + run * live.x * streak;
  // the glow of the steel breathes
  float red = clamp((c.r - c.b) * 1.6 - .25, 0., 1.);
  c *= 1. + red * flow.y * 2.4 * (noise(vec2(time * 1.7, m.x * 3.)) - .45);
  // shadows of clouds
  c *= 1. - live.w * smoothstep(.5, .85, noise(vec2(g.x * 1.6 - time * .045, g.y * 3.2 + time * .012)));
  c += (hash(gl_FragCoord.xy * .37 + fract(time) * 61.) - .5) * .022;
  if (plate.y > 0.) { // the whole photograph ends with its own corner, and the page goes on in navy
    float low = (1. / fit.w - v.y) / shape;
    c = mix(navy, c, clamp(min(low, (1. - v.x + low - plate.x) * .707) / plate.y + .5, 0., 1.));
  }
  return c;
}

vec3 heat(float h) {
  return vec3(smoothstep(.02, .42, h), smoothstep(.24, .95, h) * .9, smoothstep(.66, 1.12, h) * .82);
}

void main() {
  vec3 c;
  if (mixed <= 0.) c = scene(picA, mapA, fitA, rectA, camA, flowA, liveA, sideA, vec2(0));
  else {
    // the next picture comes in like hot strip from a mill, and cools
    float across = shape > 1. ? v.x + (v.y - .5) * .16 : 1. - v.y + (v.x - .5) * .1;
    float x = across - (mixed * 1.5 - .12) + (noise(vec2((shape > 1. ? v.y : v.x) * 7., time * 1.6)) - .5) * .022;
    float near = exp(-abs(x) * 26.);
    vec2 bend = vec2(noise(v * 26. + time * 3.) - .5, noise(v * 26. - time * 3.) - .5) * near * .02;
    float glow = x < 0. ? exp(x * 6.5) : exp(-x * 60.);
    c = x < 0. ? scene(picB, mapB, fitB, rectB, camB, flowB, liveB, sideB, bend)
               : scene(picA, mapA, fitA, rectA, camA, flowA, liveA, sideA, bend);
    float light = dot(c, vec3(.3, .59, .11));
    float h = glow * (x < 0. ? .62 + .5 * light : .5) + near * .55;
    c = mix(c, heat(h), clamp(glow * 1.25, 0., 1.)) + heat(h * .8) * near * .35;
  }
  gl_FragColor = vec4(c, 1.);
}`;

  let program;
  let at = {};
  const start = async () => {
    program = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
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
    at = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(program, i);
      at[name] = gl.getUniformLocation(program, name);
    }
    ['picA', 'mapA', 'picB', 'mapB'].forEach((name, i) => gl.uniform1i(at[name], i));
  };

  const load = async (source) => {
    const image = source instanceof Image ? source : Object.assign(new Image(), { src: url(source) });
    await image.decode();
    return image;
  };
  const texture = (image) => {
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const [name, value] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    return made;
  };
  /** Loads a scene once for each shape of screen. */
  const ready = (scene, first) => {
    const kind = phone.matches ? 'whole' : 'wide';
    scene.made ??= {};
    scene.made[kind] ??= (async () => {
      const cut = scene[kind];
      const [pic, map] = await Promise.all([load(first ? still : cut.src), load(scene.map)]);
      if (gl.isContextLost()) throw new Error('lost');
      return { cut, pic: texture(pic), map: texture(map), size: [pic.naturalWidth, pic.naturalHeight] };
    })();
    scene.made[kind].then((made) => (scene.now = made)).catch(() => (scene.made[kind] = null));
    return scene.made[kind];
  };

  let width = 0;
  let height = 0;
  let quality = 1;
  let corner = 0; // as cut off the other photographs of the page
  const fit = () => {
    const box = stage.getBoundingClientRect();
    const density = Math.min(devicePixelRatio || 1, 2) * quality;
    width = Math.max(2, Math.round(box.width * density));
    height = Math.max(2, Math.round(box.height * density));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      corner = Math.min(36, Math.max(17.6, innerWidth * 0.024)) * 1.6;
    }
  };

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let scrolled = 0;
  const bind = (letter, unit, scene, seconds) => {
    const { cut, pic, map, size } = scene.now;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, pic);
    gl.activeTexture(gl.TEXTURE0 + unit + 1);
    gl.bindTexture(gl.TEXTURE_2D, map);
    const own = size[0] / size[1];
    const box = width / height;
    const ease = seconds / (HOLD + TURN * 2);
    const [px, py, dolly, middle] = scene.camera;
    const swing = ease * 2 - 1;
    if (phone.matches) gl.uniform4f(at[`fit${letter}`], 0, 0, 1, own / box); // the whole photograph, from the top
    else {
      // cover the stage, with a margin for the camera
      const [fx, fy] = cut.focus ?? [0.5, 0.5];
      const zoom = 0.945 - ease * (scene.push ?? 0.05) - scrolled * 0.05;
      const w = (own > box ? box / own : 1) * zoom;
      const h = (own > box ? 1 : own / box) * zoom;
      const x = Math.min(1 - w - 0.015, Math.max(0.015, fx - w / 2 + pointer.x * 0.006));
      const y = Math.min(1 - h - 0.02, Math.max(0.02, fy - h / 2 + pointer.y * 0.004));
      gl.uniform4f(at[`fit${letter}`], x, y, w, h);
    }
    gl.uniform4fv(at[`rect${letter}`], cut.rect);
    gl.uniform4f(
      at[`cam${letter}`],
      ((px * swing + pointer.x * 0.012) * (scene.size[0] / scene.size[1] > own ? 1.5 : 1)),
      py * swing + pointer.y * 0.008 + scrolled * 0.03,
      dolly * (ease - 0.35) + scrolled * 0.05,
      middle,
    );
    gl.uniform4fv(at[`flow${letter}`], scene.flow ?? [0, 0, 0, 0]);
    gl.uniform4fv(at[`live${letter}`], scene.live ?? [0, 0, 0, 0]);
    gl.uniform2f(at[`side${letter}`], scene.size[0] / scene.size[1], 0);
  };

  let clock = 0;
  const draw = () => {
    fit();
    const a = scenes[now];
    if (!a.now) return;
    bind('A', 0, a, age);
    const b = next >= 0 && scenes[next].now;
    if (b) bind('B', 2, scenes[next], (mix * TURN) | 0);
    const t = mix * mix * (3 - 2 * mix);
    gl.uniform1f(at.mixed, b ? Math.max(t, 0.0001) : 0);
    gl.uniform1f(at.time, clock);
    gl.uniform1f(at.shape, width / height);
    gl.uniform2f(at.plate, corner / stage.clientWidth, phone.matches ? 1 / width : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // a slow device gets a smaller picture, and a very slow one the plain photographs
  let times = [];
  const pace = (passed) => {
    times.push(passed);
    if (times.length < 15) return;
    const usual = times.sort((a, b) => a - b)[7];
    times = [];
    if (usual < LIMIT) return;
    quality *= Math.sqrt((LIMIT * 0.75) / usual);
    if (quality < 0.45) plain();
  };

  let frame = 0;
  let last = 0;
  const loop = (stamp) => {
    frame = 0;
    if (!lively || !seen || document.hidden) return;
    const passed = last ? stamp - last : 16;
    if (last) pace(passed);
    if (!lively) return;
    last = stamp;
    const delta = Math.min(passed, 60);
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    if (playing) clock += delta / 1000;
    if (next >= 0) {
      mix += delta / TURN;
      if (mix >= 1) {
        now = next;
        next = -1;
        age = TURN;
        mix = 0;
        mark();
        ready(scenes[(now + 1) % scenes.length]).catch(() => {});
      }
    } else if (playing) {
      age += delta;
      if (age > HOLD) show((now + 1) % scenes.length);
    }
    film.style.setProperty('--part', playing && next < 0 ? Math.min(1, age / HOLD).toFixed(3) : next >= 0 ? 0 : 1);
    draw();
    if (playing || next >= 0) wake();
  };
  const wake = () => {
    if (simple) return rest();
    if (lively && !frame && seen && !document.hidden) {
      frame = requestAnimationFrame(loop);
    } else if (!frame) last = 0;
  };

  /** Brings a scene in. */
  async function show(i, asked = false) {
    if (i === now && next < 0) return;
    if (simple) return swap(i);
    if (next >= 0 || waiting === i) return;
    waiting = i;
    if (asked) setPlaying(playing);
    try {
      await ready(scenes[i]);
    } catch {
      waiting = -1;
      age = 0;
      return;
    }
    waiting = -1;
    if (next >= 0) return;
    next = i;
    mix = 0;
    mark();
    wake();
  }

  /* ---------- begin ---------- */

  mark();
  setPlaying(playing);
  const plain = () => {
    if (simple) return;
    simple = true;
    lively = false;
    canvas.remove();
    film.classList.remove('live');
    film.style.removeProperty('--part');
    pause.hidden = calm.matches;
    if (next >= 0) now = next;
    next = -1;
    if (now) return swap(now);
    approach();
    rest();
  };

  const begin = async () => {
    list.before(controls);
    film.classList.add('ready');
    if (!gl) return plain();
    try {
      await Promise.all([start(), ready(scenes[0], true)]);
    } catch {
      return plain();
    }
    if (simple) return;
    lively = true;
    stage.append(canvas);
    draw();
    film.classList.add('live');
    wake();
    ready(scenes[1]).catch(() => {});
  };

  if (gl)
    window.graphics.lasting(canvas, {
      stop: () => (lively = false),
      again: async () => {
        if (simple || !canvas.isConnected) return;
        for (const scene of scenes) scene.made = scene.now = null;
        if (next >= 0) now = next;
        next = -1;
        mix = last = 0;
        mark();
        await Promise.all([start(), ready(scenes[now])]);
        lively = true;
        draw();
        wake();
        ready(scenes[(now + 1) % scenes.length]).catch(() => {});
      },
      plain,
    });
  new IntersectionObserver((entries) => {
    seen = entries.at(-1).isIntersecting;
    last = 0;
    wake();
  }).observe(film);
  document.addEventListener('visibilitychange', () => {
    last = 0;
    wake();
  });
  addEventListener('scroll', () => (scrolled = Math.min(1, scrollY / innerHeight)), { passive: true });
  if (matchMedia('(hover: hover)').matches)
    film.addEventListener('pointermove', (event) => {
      pointer.tx = event.clientX / innerWidth - 0.5;
      pointer.ty = event.clientY / innerHeight - 0.5;
    });
  phone.addEventListener('change', () => {
    if (simple && shown !== still) return swap(now);
    if (!lively) return;
    for (const scene of scenes) scene.now = null;
    next = -1;
    ready(scenes[now]).then(draw, plain);
  });
  calm.addEventListener('change', () => {
    if (calm.matches) setPlaying(false);
  });
  film.addEventListener('film:still', ({ detail }) => {
    // for making still pictures: which scene, the time, and how far the next one is in
    const { scene, time = 3, part = 0, into = 0.4 } = detail;
    setPlaying(false);
    Promise.all([ready(scenes[scene]), ready(scenes[(scene + 1) % scenes.length])]).then(() => {
      now = scene;
      next = part ? (scene + 1) % scenes.length : -1;
      mix = part;
      clock = time;
      age = into * HOLD;
      draw();
      film.dispatchEvent(new Event('film:drawn'));
    });
  });

  const go = () => (window.requestIdleCallback ? requestIdleCallback(begin, { timeout: 1500 }) : setTimeout(begin, 200));
  if (document.readyState === 'complete') go();
  else addEventListener('load', go, { once: true });
})();
