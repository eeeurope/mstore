# mStore
Apps and games of the moon ecosystem and micronational games. A static site for GitHub Pages: no server, no build step, no dependencies.

## Files
- `catalog.json` is the only data source: `collections`, `authors`, `apps`, `site`. The site is drawn from it in the browser.
- `files/` APKs, `icons/` 192x192 PNG, `games/<id>/` for browser games hosted here, `screens/` screenshots.
- `app.js` screens and navigation, `glass.js` liquid glass, `style.css` everything visual, `fonts/` Nimbus Sans and Geist Mono with their licences.

## Publish
Settings → Pages → Deploy from a branch → `main`, `/ (root)`.
Local check: `python3 -m http.server` (`catalog.json` does not load from `file://`).

## Add a project
Add an object to `apps`. Without `apk` and `play` it is shown as "Coming soon", or with its date if `release` (`YYYY-MM-DD`) is set and still ahead.
- `apk`: path in `files/`, or a full link to a GitHub Releases file (use it for anything over 25 MB).
- `play`: `games/<id>/` or the full address of a game already deployed elsewhere.
- `collection`: `moon` or `mostonian`; `kind`: `app` or `game`; `author`: an id from `authors`.
- `notice`: key of a warning in the top-level `notices` (collections take it too).
- `screens`: list of pictures. `video`: an MP4 shown first in the same row. `donate`: link; when empty, the author's one is used, and without both the button is hidden.

## Moon account in the browser
- `moon/` is a hidden page that explains the account in Russian, Ukrainian or English, by the language of the device. Every app and game that works with the account has a «?» that leads there. It is not linked from the store.
- `moon/cloud.js` sign-in and documents in Firebase, one sign-in for the whole site. `moon/moon.js` syncs the save of a web game and draws the panel.
- To connect a game: put it in `games/<id>/`, add `cloud.js`, `moon.js` and a `moon-link.js` with `Moon.start({...})`; the options are described at the top of `moon.js`. Add its save to `hub/games.js`.
- A game or an app deletes only its own copy in the cloud, and only from hub. The account is deleted in hub.
- `hub/` is hub for the browser: the same screens as in the app. What is different: it manages the games that live in this browser, not the apps on the phone.

## Comments
Set `site.giscus` to `{"repo":"","repoId":"","category":"","categoryId":""}` with the values from giscus.app.

## Motion
All movement runs on springs: `spring(stiffness, damping)` in `app.js` turns one into a CSS easing.
- `travel()` changes screens. A row grows into its page and lands back on it, a collection card becomes the cover; when there is nothing to fly from, `slide()` moves the screens sideways through a blur.
- `flow()` filters lists in place: rows that stay travel to their new positions.
- `press()` squeezes an element towards the finger and runs a circle of light from it; rows next to a pressed one round their corners.
"Reduce motion" turns it off.

## Light and glass
Light falls straight from above: the rim is bright on the top and bottom edges, dies out around the corners and nearly vanishes on the sides. Its strength is `--rim-a`, `--rim-b`, `--rim-s` in `style.css`; `--ra` and `--rb` must match the corner radii. `.haze` melts the page at the screen edges.
Chromium browsers bend the live page through an SVG displacement filter. Firefox, Safari and phones with under 3 GB of memory get frosted glass; "reduce transparency" gets a solid surface.
The code is original. The bevel profile and highlight follow ideas from Kyant0/AndroidLiquidGlass, iyinchao/liquid-glass-studio, naughtyduk/liquidGL, shayann07/liquidglass, itshedimisawi/vitro, QWEA0/Liquid-Glass-Android and styropyr0/Prismal.
