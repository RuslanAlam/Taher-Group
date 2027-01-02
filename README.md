# Taher Group website

The website of the family enterprise: its story since 1960, the industries and companies,
their products, the chairman and directors, the welfare foundation's institutions, and news.

It is a plain website. The finished pages lie in this folder and need no program to
run: GitHub Pages serves the folder as it is.

## Changing something

The finished pages are written from the files in `source/`. Change the text there and
run one command, which needs Node 20 or newer and nothing else:

```
node source/build.mjs
```

| To change | Open |
| --- | --- |
| The order of the front page, and its words | `source/pages/home.mjs` |
| Pictures and place names of the opening | `source/content/film.mjs` |
| The words of the film "From our ship to our skyline" | `source/content/chain.mjs` |
| The years in the steel bar | `source/content/history.mjs` |
| Mission, purpose and vision | `source/content/purpose.mjs` |
| Chairman and directors, what they have said, and the boards | `source/content/leadership.mjs` |
| Companies, grouped by industry | `source/content/companies.mjs` |
| The pages of the industries, from ship recycling to textiles and jute | `source/content/industries.mjs` |
| The buildings of the real estate pages | `source/content/buildings.mjs` |
| The four company pages | `source/content/profiles.mjs` |
| Products and bar sizes | `source/content/products.mjs` |
| The foundation, its areas of work and relief work | `source/content/impact.mjs` |
| Schools, hospitals, places of worship | `source/content/institutions.mjs` |
| News, films and documents | `source/content/news.mjs` |
| Tabs, menu, official websites, web address | `source/content/site.mjs` |
| Any other sentence | the page's file in `source/pages/` |
| Colours, type and layout | `assets/css/site.css` |

Do not edit the `index.html` files by hand: the next build overwrites them.

### Pictures

Save each picture in `assets/img/` as `name-width.webp`, for example
`office-1600.webp` and `office-800.webp`, and add one line for it to
`source/content/images.json`. In that line, `credit` notes whose photograph it is; the website
does not show it. `wide` and `tall` are cuts of the same photograph for laptops.
[PICTURES.md](PICTURES.md) says where every picture comes from.

### The order of the front page

Introduction; our story, with the steel bar that rolls through the years, and the mission, the
purpose and the vision right beneath it; the chairman and directors; the film from our ship to our
skyline; the industries; the products; the community; the news and the contact. Each section in
`source/pages/home.mjs` names the tab it belongs to (`data-tab`). The line above the tabs follows
the part that is being read.

The story has no page of its own. The button under the chairman and directors opens `leadership/`,
where each of them stands with the companies they direct and their own words.

### What a director says

`said` in `source/content/leadership.mjs` holds words that somebody has really said, exactly as they
were published, with the place and the date. Whoever has none there has not been quoted anywhere yet:
add a sentence when that person sends one.

### Phone and laptop

Every page has one text and two layouts. Text sizes stand at the top of `assets/css/site.css`, first
for the phone and then for the laptop: `--text` is the running text, `--small` the captions and second
lines, and `--type` makes every heading smaller on a phone. Give a new style one of these instead of a
fixed size. On a phone a picture stands whole, as wide as the screen. On a tablet pictures stand beside
each other, and on a laptop they fill their frames. In wide windows an industry on the front page
shows its whole photograph, in narrower ones the cut `tall` (`tall` in `source/pages/home.mjs`).

The build keeps names such as Mostafa-Hakim on one line.

### The bar with the parts of a page

Under its title a page names its parts in one bar (`parts` in `opening()`, in the page's file).
The bar stays at the top while the page is read and marks the part one is in. On a phone it
slides sideways.

### A ship on the ship recycling page

`ship: true` in `source/content/industries.mjs` puts a ship on one sheet: her photograph, a few
lines, six facts and the links to articles. Every ship looks the same.

## Putting it online

GitHub Pages serves this repository (Settings, Pages, deploy from the branch `main`,
folder `/`). A change saved in `main` is online a minute or two later.

### Giving the site its own address

1. Buy the name from a domain shop. It is rented by the year.
2. In this repository, open Settings, Pages, and enter the name under "Custom domain".
   GitHub then adds a file called `CNAME` to this folder; leave it there.
3. In the domain shop, open the DNS settings of the name and enter these records:

   | Type | Name | Value |
   | --- | --- | --- |
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | ruslanalam.github.io |

4. Wait until GitHub shows a green tick. This can take up to a day. Then tick
   "Enforce HTTPS" on the same settings page.
5. Change `address` in `source/content/site.mjs` to the new name and build once more.

The old address then leads to the new one by itself. All links inside the site are
relative, so the pages work the same at both.

### Search engines

Every page asks search engines not to list it. When the site may be found through
Google, set `searchEngines` to `true` in `source/content/site.mjs` and build once more.

## How the moving pictures work

* `assets/js/film.js` gives the photographs of the opening depth and movement.
* `assets/js/chain.js` plays the film "From our ship to our skyline": torches cut the Atban
  into parts, a crane lifts a block off her, a DAB truck carries the plates to H.M. Steel, the
  steel becomes Golden Ispat bar, and the bar becomes the apartment buildings at Bagan Bari.
  The photographs are laid over a model of about 4,000 plates; the crane is a model of its own,
  with its light worked out beforehand. There are two ways to follow it: press "Watch the film",
  or scroll slowly. It can be paused, and each of its six steps can be opened by its name.
* `assets/js/bar.js` rolls the glowing steel bar in the story on the front page. It rolls by itself
  while it is on the screen: the years stand in the steel and cool down one after the other, and
  beneath it stands what was founded in each. It can be paused, and any year can be chosen. Without
  it the years stand one below the other.
* `assets/js/site.js` opens the menu and the panels above the tabs, searches the lists, moves
  the line above the tabs, and marks the part one is in on the bar under the title of a page.
* The other small movements need no script.

They are drawn live on the visitor's own phone or computer, without any outside library.
A slow device, a browser without 3D graphics, and anyone who has asked their device for
less motion get still pictures instead. Without JavaScript every page can still be read
and every link works.

## What the site does not do

It sets no cookies, counts no visitors and loads nothing from other websites. The
typeface, Mona Sans, is in `assets/fonts/` with its open licence.
