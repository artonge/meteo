# meteo

A fast, installable weather forecast app for any place in the world, with
hourly charts for temperature, precipitation, wind, cloud cover and pressure.

**Try it at [meteo.chmn.me](https://meteo.chmn.me).**

<p align="center">
  <img src="docs/screenshot.png" alt="Hourly temperature and precipitation forecast for Paris" width="320">
</p>

Forecast and geocoding data come from [Open-Meteo](https://open-meteo.com/). No
API key or backend is needed: the app is a static site that runs entirely in
the browser.

## Features

- **City search**, or use your current location through the browser's
  geolocation API.
- **Hourly charts** for temperature, precipitation, cloud cover, wind and
  pressure, with zoom and pan.
- **Forecast length** from 1 to 16 days.
- **Installable PWA** that works on mobile and desktop.
- Settings are stored in `localStorage`. There are no accounts and no tracking.

## Tech stack

[Vue 3](https://vuejs.org/) · [Vite](https://vite.dev/) · TypeScript ·
[Pinia](https://pinia.vuejs.org/) · [Chart.js](https://www.chartjs.org/) ·
[vite-plugin-pwa](https://vite-pwa-org.netlify.app/)

## Getting started

You need a recent Node.js (20+).

```sh
npm install
npm run dev        # dev server with hot reload at http://localhost:5173
```

## Scripts

| Command                   | What it does                                        |
| ------------------------- | --------------------------------------------------- |
| `npm run dev`             | Start the Vite dev server                           |
| `npm run build`           | Type-check and build for production to `dist/`      |
| `npm run build-only`      | Build without type-checking                         |
| `npm run preview`         | Serve the production build locally                  |
| `npm run type-check`      | Run `vue-tsc` (app, unit and e2e tests)             |
| `npm run lint`            | Lint with ESLint (`lint:fix` to auto-fix)           |
| `npm run test:unit`       | Run unit tests with Vitest                          |
| `npm run test:e2e`        | Run Playwright visual tests on the host             |
| `npm run test:e2e:docker` | Run Playwright visual tests in the CI container     |

CI runs all of these on every pull request
([`.github/workflows/checks.yml`](.github/workflows/checks.yml)).

### Visual tests

`e2e/visual.spec.ts` screenshots the app in Chromium, Firefox and a mobile
viewport, with mocked Open-Meteo responses and a fixed clock, and compares the
result with `e2e/__screenshots__/`. Rendering differs between OSes, so run them
in the official Playwright container (needs Docker), as CI does:

```sh
npm run test:e2e:docker                         # compare
npm run test:e2e:docker -- --update-snapshots   # accept intentional changes
```

When bumping `@playwright/test`, update the image tag in `package.json` and
`checks.yml` too.

## Project layout

```
src/
├── components/
│   ├── Header/           # City search, geolocation
│   └── ForecastViews/    # One chart per metric (temperature, wind, …)
├── lib/open-meteo/       # API client and response models
├── stores/               # Pinia stores: enabled models, forecast length
├── plugins/              # Chart.js plugins (weather icons, ticker)
└── views/                # Home (forecasts) and About (settings)
public/weather-icons/     # Weather symbols from MET Norway
```

## Deployment

Every push to `master` builds the app and publishes it to GitHub Pages at
[meteo.chmn.me](https://meteo.chmn.me) through
[`.github/workflows/build.yml`](.github/workflows/build.yml).

## Credits

- Weather data: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0)
- Weather icons: [MET Norway weathericons](https://github.com/metno/weathericons)
- UI icons: [Material Design Icons](https://pictogrammers.com/library/mdi/)
