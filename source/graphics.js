/*
 * For the moving pictures (film.js, chain.js and bar.js). The generator puts this into the head
 * of the pages that need it, so that their layout is right from the first moment.
 *
 * graphics(canvas, kind, options)   a drawing context, where the device has a graphics chip;
 *                                   without one the pages keep their still pictures
 * graphics.built(gl, programs)      waits until the device has built the drawing programs,
 *                                   while the page can be used
 * graphics.lasting(canvas, actions) when the device takes the drawing memory away, as phones do with pages
 *                                   in the background: stops, asks for it back and draws again, or
 *                                   leaves the still pictures if it does not come back
 * graphics.steady(part, change, at) changes a part of the page while the reader stays in place: at the
 *                                   element `at` if they were reading it, or where they are below the part
 */
window.graphics = (canvas, kind, options) => {
  const gl = canvas.getContext(kind, { ...options, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const more = /^webkit/i.test(gl.getParameter(gl.RENDERER)) && gl.getExtension('WEBGL_debug_renderer_info');
  const chip = gl.getParameter(more ? more.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(chip) ? null : gl;
};
window.graphics.built = async (gl, programs) => {
  const later = gl.getExtension('KHR_parallel_shader_compile');
  const done = (program) => gl.getProgramParameter(program, later.COMPLETION_STATUS_KHR);
  while (later && !gl.isContextLost() && !programs.every(done)) await new Promise((go) => setTimeout(go, 40));
  for (const program of programs)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'No 3D graphics');
};
window.graphics.lasting = (canvas, { stop, again, plain }) => {
  let losses = 0, wait = 0;
  const end = () => {
    clearInterval(wait);
    losses = Infinity;
    plain();
  };
  canvas.addEventListener('webglcontextlost', (event) => {
    stop();
    if (++losses > 3) return end();
    event.preventDefault(); /* asks for it back */
    let seconds = 0; /* on the screen */
    clearInterval(wait);
    wait = setInterval(() => !document.hidden && ++seconds > 4 && end(), 1000);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    clearInterval(wait);
    if (losses < Infinity) again().catch(end);
  });
};
window.graphics.steady = (part, change, at) => {
  const before = part.getBoundingClientRect();
  const seen = () => at.getBoundingClientRect().top < innerHeight && at.getBoundingClientRect().bottom > 0, read = seen();
  change();
  if (before.bottom < innerHeight / 2) scrollBy({ top: part.getBoundingClientRect().bottom - before.bottom, behavior: 'instant' });
  else if (before.top < 0 || (read && !seen())) at.scrollIntoView({ block: 'center', behavior: 'instant' });
};
