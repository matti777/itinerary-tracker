# Itinerary Tracker

A minimal Progressive Web App (PWA) for following a travel itinerary on a phone.

The app is generated from [`itinerary.yaml`](itinerary.yaml): destinations, dates, sights, and public-transport legs. The result is a static site in `build/`. Destinations show local weather and time; sights open in Google Maps; travel options open the operator booking page.

## Build

1. Edit `itinerary.yaml` with the trip description, destinations, dates, sights, and travel preferences.
2. Ask the coding agent to build the app. It follows [`AGENTS.md`](AGENTS.md), corrects place names, looks up official ticket options, and writes the static PWA into `build/` (`index.html`, CSS, JavaScript, web app manifest, and service worker). Source files go in `src/`.
3. Preview locally:

```bash
make serve
```

Open [http://localhost:8080](http://localhost:8080).

## Deploy

The repository needs a GitHub remote (`origin`) and a built PWA in `build/`.

```bash
make deploy
```

This publishes `build/` to the `gh-pages` branch of the current GitHub repository and prints the Pages URL. If Pages is not enabled yet, set the source to the `gh-pages` branch in the repository **Settings → Pages**.

`make` with no arguments lists every Makefile target.

## Install on a phone

After the app is on GitHub Pages, open the Pages URL in the phone browser (HTTPS is required; GitHub Pages provides it).

**iPhone or iPad (Safari)**

1. Open the GitHub Pages URL in Safari.
2. Tap the Share button.
3. Tap **Add to Home Screen**, then **Add**.

**Android (Chrome)**

1. Open the GitHub Pages URL in Chrome.
2. Tap the menu (⋮).
3. Tap **Install app** or **Add to Home screen**, then confirm.

The itinerary then opens from the home screen like a native app.

## License

MIT. See [LICENSE.md](LICENSE.md).
