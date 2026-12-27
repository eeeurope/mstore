# mStore
Apps and games of the moon ecosystem and Moston. A static site for GitHub Pages: no server, no build step, no dependencies.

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
- `screens`: list of pictures. `donate`: link; when empty, the author's one is used, and without both the button is hidden.

## Comments
Set `site.giscus` to `{"repo":"","repoId":"","category":"","categoryId":""}` with the values from giscus.app.

## Motion
`swap()` in `app.js` moves screens, filtered lists and search results: the old content slides away and blurs, the new one arrives out of a blur. Toast, back button and tab lens do the same in CSS. "Reduce motion" turns it off.

## Glass
Chromium browsers bend the live page through an SVG displacement filter. Firefox, Safari and phones with under 3 GB of memory get frosted glass; "reduce transparency" gets a solid surface.
The code is original. The bevel profile and highlight follow ideas from Kyant0/AndroidLiquidGlass, iyinchao/liquid-glass-studio, naughtyduk/liquidGL, shayann07/liquidglass, itshedimisawi/vitro, QWEA0/Liquid-Glass-Android and styropyr0/Prismal.
