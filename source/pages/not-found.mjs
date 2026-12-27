import { readFileSync } from 'node:fs';
import { site } from '../content/site.mjs';

/**
 * The page for wrong addresses. It can appear at any depth, so it carries its own
 * styles and logo, and works out where the front page is: on github.io a site lives
 * in a folder, on an own domain it does not.
 */
export const notFound = () => {
  const logo = readFileSync(new URL('../../assets/img/logo-wide.svg', import.meta.url), 'utf8').trim();
  const home = site.address?.replace(/\/?$/, '/') ?? '/';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Page not found | ${site.name}</title>
<meta name="robots" content="noindex">
<style>
*{box-sizing:border-box}
body{margin:0;color:#1b2340;font:400 1.0625rem/1.6 'Libre Franklin','Helvetica Neue',Arial,sans-serif}
header{padding:1.1rem max(1.25rem,4.4vw)}
header svg{display:block;width:min(20rem,70vw);height:auto}
main{padding:clamp(3rem,9vw,7rem) max(1.25rem,4.4vw);background:#021258;color:#fff}
h1{margin:0;font:500 clamp(2.125rem,1.45rem + 2.6vw,3.625rem)/1.12 'Frank Ruhl Libre','Times New Roman',serif}
p{max-width:36rem;margin:1.125rem 0 0}
nav{display:flex;flex-wrap:wrap;gap:.875rem;margin-top:2rem}
nav a{display:inline-flex;align-items:center;min-height:3.125rem;padding:.7rem min(1.6rem,7vw);border:1px solid #fff;color:#fff;font-weight:600;text-decoration:none}
nav a:first-child{background:#fff;color:#021258}
a:focus-visible{outline:3px solid #fff;outline-offset:3px}
</style>
</head>
<body>
<header>${logo}</header>
<main>
<h1>Page not found</h1>
<p>The address may be mistyped, or the page may have moved.</p>
<nav aria-label="Main pages">
<a href="${home}" data-to="">Home</a>
<a href="${home}businesses/" data-to="businesses/">Our Businesses</a>
<a href="${home}contact/" data-to="contact/">Contact</a>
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
