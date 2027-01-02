import { readFileSync } from 'node:fs';
import { site, tabs } from '../content/site.mjs';

/**
 * The page for wrong addresses. It can appear at any depth, so it carries its own
 * styles and logo, and works out where the front page is: on github.io a site lives
 * in a folder, on an own domain it does not.
 */
export const notFound = () => {
  const logo = readFileSync(new URL('../../assets/img/logo-wide.svg', import.meta.url), 'utf8').trim();
  const home = site.address?.replace(/\/?$/, '/') ?? '/';
  const links = [{ path: '', label: 'Home' }, ...tabs];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Page not found | ${site.name}</title>
<meta name="robots" content="noindex">
<style>
*{box-sizing:border-box}
body{display:flex;flex-direction:column;min-height:100vh;margin:0;background:#122740;color:#f5f3ec;font:400 1rem/1.6 'Mona Sans','Helvetica Neue',Arial,sans-serif}
header{padding:1rem max(1.25rem,4.6vw);background:#f5f3ec}
header svg{display:block;width:min(16rem,60vw);height:auto}
main{flex:1;padding:clamp(4rem,12vw,9rem) max(1.25rem,4.6vw)}
h1{margin:0;font-size:clamp(2.3rem,1rem + 5.7vw,5.5rem);font-weight:640;line-height:1.02;letter-spacing:-.022em}
p{max-width:36rem;margin:1.5rem 0 0}
nav{display:flex;flex-wrap:wrap;gap:.25rem 1.75rem;margin-top:2rem}
nav a{display:inline-flex;align-items:center;min-height:2.75rem;color:inherit;font-size:1.125rem;font-weight:600;text-underline-offset:.25em}
a:focus-visible{outline:3px solid #f5f3ec;outline-offset:3px}
@media(min-width:60rem){body{font-size:1.0625rem}h1{font-size:clamp(2.5rem,1.1rem + 6.2vw,6rem)}nav a{font-size:1.25rem}}
</style>
</head>
<body>
<header>${logo}</header>
<main>
<h1>Page not found</h1>
<p>The address may be mistyped, or the page may have moved.</p>
<nav aria-label="Main pages">
${links.map(({ path, label }) => `<a href="${home}${path}" data-to="${path}">${label}</a>`).join('\n')}
</nav>
</main>
${
  site.address
    ? ''
    : `<script>
(() => {
  const folder = location.pathname.split('/')[1];
  const root = location.hostname.endsWith('.github.io') && folder ? '/' + folder + '/' : '/';
  document.querySelectorAll('a[data-to]').forEach((a) => a.setAttribute('href', root + a.dataset.to));
})();
</script>
`
}</body>
</html>
`;
};
