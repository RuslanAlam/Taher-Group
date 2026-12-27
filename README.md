# Taher Group website

A photograph-led company website and directory: the businesses, their history, the
people who lead them, the welfare foundation's institutions, news, and links to the
official websites.

It is a plain website. The finished pages lie in this folder and need no program to
run: open `index.html` in a browser, or let GitHub Pages serve the folder.

## Changing something

The finished pages are written from the files in `source/`. Change the text there and
run one command, which needs Node 20 or newer and nothing else:

```
node source/build.mjs
```

| To change | Open |
| --- | --- |
| Companies in the directory | `source/content/companies.mjs` |
| The four company pages | `source/content/profiles.mjs` |
| The dates on Our Legacy | `source/content/history.mjs` |
| Names, titles and boards | `source/content/leadership.mjs` |
| Schools, hospitals, places of worship | `source/content/institutions.mjs` |
| The foundation, its areas of work and relief work | `source/content/impact.mjs` |
| News, films and documents | `source/content/news.mjs` |
| Menu, official websites, web address | `source/content/site.mjs` |
| Any other sentence | the page's file in `source/pages/` |
| Colours, type and layout | `assets/css/site.css` |

Do not edit the `index.html` files by hand: the next build overwrites them.

### Pictures

Save each picture in `assets/img/` as `name-width.webp`, for example
`office-1600.webp` and `office-800.webp`, and add one line for it to
`source/content/images.json`. [PICTURES.md](PICTURES.md) says where every picture
comes from.

## Putting it online

1. GitHub Pages serves this repository (Settings, Pages, deploy from the branch `main`,
   folder `/`). A change saved in `main` is online a minute or two later.
2. When the site may be found through search engines, set `searchEngines` to `true` in
   `source/content/site.mjs` and build once more. Until then every page asks them not to
   list it.
3. When the site moves to a domain of its own, change `address` in the same file and
   build once more.

All links inside the site are relative, so it works the same at
`https://name.github.io/repository/` and at a domain of its own.

## What it does not do

It sets no cookies, counts no visitors and loads nothing from other websites. The two
typefaces, Frank Ruhl Libre and Libre Franklin, are in `assets/fonts/` with their open
licences.
