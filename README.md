# TripMap — 3-day itinerary map

A runnable demo built with Node.js, Express, Leaflet and OpenStreetMap.

## Features
- Three-day sample itinerary with three stops per day.
- Numbered markers, coloured by day, with stop details in popups.
- Side list stays synchronized with map markers; select a stop to focus it.
- Map fits all itinerary pins and supports keyboard navigation (arrow keys and Escape).
- Map library and map initialization are lazy-loaded when the map approaches the viewport.
- Debounced place search using OpenStreetMap Nominatim.
- Driving/walking mode toggle and route lines via the server-side `/api/route` handler.
- Per-leg distance/duration and full-day route totals.
- "Use my location" with denied, unavailable and unsupported-browser fallback to the nearest listed hotel near the first itinerary stop.

## Run locally
1. Install Node.js 18 or later.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Run `npm start`.
6. Open `http://localhost:3000`.

The app works without a Mapbox token for driving routes by using the public OSRM demo endpoint. Walking routes require a Mapbox token. To enable both driving and walking directions, add a website-restricted Mapbox token to `.env`:

```env
MAPBOX_ACCESS_TOKEN=your_restricted_token_here
PORT=3000
```

Restart the server after changing `.env`.

## Keys and tokens

| Key / service | Used for | Public or secret? | Where it belongs | Restrictions / notes |
|---|---|---|---|---|
| `MAPBOX_ACCESS_TOKEN` | Driving and walking directions | Secret to this server app; do not commit or expose it | Server `.env` only | Use a token restricted to the exact website origin and only the required Directions scopes. Never add it to `public/app.js` or HTML. |
| OpenStreetMap tiles | Base map | Public service; no API key in this demo | Browser | Follow tile usage policy; do not bulk-download tiles. |
| Nominatim | Place search/geocoding | Public service; no API key in this demo | Browser | Respect its usage policy, identify the app if deploying, and avoid high-volume/autocomplete abuse. Search is debounced. |
| Overpass API | Nearby hotel fallback | Public service; no API key in this demo | Browser | Public instances can rate-limit or be unavailable. Fallback reports errors rather than inventing a hotel. |
| OSRM demo router | Driving fallback when Mapbox token is absent | Public demo endpoint; no key | Server route handler | Best-effort demo service, not a production SLA. Walking fallback is not provided by OSRM in this app. |

## Project structure

```text
itinerary-map-project/
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Customize the itinerary
Edit the `itinerary` array near the top of `public/app.js`. Each stop requires `name`, `type`, `time`, `lat`, `lng`, and `note`. Coordinates are decimal degrees.

## Notes for presenting
- The sample itinerary uses Bengaluru locations so the map has working example coordinates.
- Browser geolocation generally requires `localhost` or HTTPS and user permission.
- Public map/search/routing services require an internet connection.
- For production, use a provider account with an appropriate plan, secure server-side secrets, rate limiting, and attribution/usage-policy compliance.
