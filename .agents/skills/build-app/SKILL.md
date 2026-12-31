---
name: build-app
description: Builds the Itinerary Tracker PWA locally from itinerary.yaml as specified in AGENTS.md. Use when asked to build, rebuild, or generate the itinerary app. Produces a local static PWA only and never deploys it.
---

# Build the Itinerary Tracker PWA

Build the mobile PWA described in `AGENTS.md` from `itinerary.yaml`. Work only in this repository. Serve and verify the result on the local machine.

This skill shall only build the app locally, not deploy it anywhere.

## Scope

- Local files and a local static server only
- No GitHub Pages, Netlify, Vercel, Cloudflare, S3, app stores, or any remote host
- No git push as part of this skill
- Do not add deploy configs or hosting instructions

## Workflow

Copy this checklist and track progress:

```
- [ ] Read AGENTS.md and itinerary.yaml
- [ ] Correct location and sight names
- [ ] Research travel legs
- [ ] Generate the static PWA
- [ ] Serve locally
- [ ] Verify in the browser
```

### 1. Read inputs

Read `AGENTS.md` and `itinerary.yaml`. Treat `AGENTS.md` as the product spec. If they conflict with this skill on product behavior, follow `AGENTS.md`. This skill's rule still holds: the app is built locally and is not deployed.

### 2. Correct names

Resolve official written forms for destinations and sights. Prefer western alphabet spellings. Fix typos from the itinerary. Use the corrected names in the UI.

### 3. Research travel

For each leg from one destination to the next:

- Collect 1–3 best public-transport options (train, bus, flight, or similar)
- Honor `travel-preference` on the origin destination
- Never add taxis or rental cars unless `itinerary.yaml` specifies them
- Take schedules and prices from the official operator ticketing site; if none exists, use a respectable alternative and skip known scam sites
- Record date, times, service number, price in euros (€), and the booking URL

Bake this data into the static app. The app must not fetch itinerary or tickets at runtime.

### 4. Generate the app

If the repo has no app yet, create a minimal static PWA: HTML, CSS, and JavaScript, plus a web app manifest and service worker. Keep it installable and usable on a phone.

UI:

- Vertical list of destinations
- Between destinations, a vertical line with travel options to the right of the line
- Tap a destination: weather and local time, nicely laid out with weather images (sun, clouds, rain, thunderstorm, and similar)
- Weather and time are fetched at runtime and cached in `localStorage`; show cached data while refreshing
- Tap a sight: open the matching Google Maps location
- Tap a travel option: open that option's booking URL

Use a weather API that works from the browser without a secret key (Open-Meteo is suitable).

### 5. Serve locally

From the app root, start a local static server, for example:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`. The deliverable is the local app, not a remote preview URL.

### 6. Verify

In the browser, at a mobile viewport:

- Destinations, sights, and travel legs match the itinerary
- Destination tap shows weather and time (cached data on a second open)
- Sight tap opens Google Maps
- Travel option tap opens the booking URL
- Layout: vertical list, travel options to the right of the line between stops

Fix issues and re-check. When done, report the local URL and that the app was built locally only.

### 7. Clean up

Remove any temporary files created during the process; take down the app serving process so no ports remain in use.