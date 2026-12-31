/*
 * For the pictures drawn in 3D (film.js, chain.js, bar.js). The generator puts this into the head
 * of the pages that need it, so that their layout is right from the first moment.
 *
 * graphics(canvas, kind, options)   a drawing context, where the device has a graphics chip;
 *                                   without one the pages keep their still pictures
 * graphics.built(gl, programs)      waits until the device has built the drawing programs,
 *                                   while the page can be used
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
