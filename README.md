# meteo

A fast, installable weather forecast app for any place in the world. It shows
hourly forecasts from many weather models side by side, so you can see where
they agree and where they don't.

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
- **Compare weather models**: pick from about 40 models (ECMWF, GFS, ICON,
  Météo-France AROME/ARPEGE, UK Met Office, KNMI, DMI, MET Norway…), then
  reorder them by drag-and-drop on the settings page.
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

| Command              | What it does                                   |
| -------------------- | ---------------------------------------------- |
| `npm run dev`        | Start the Vite dev server                      |
| `npm run build`      | Type-check and build for production to `dist/` |
| `npm run build-only` | Build without type-checking                    |
| `npm run preview`    | Serve the production build locally             |
| `npm run type-check` | Run `vue-tsc`                                  |
| `npm run test:unit`  | Run unit tests with Vitest                     |
| `npm run test:e2e`   | Run end-to-end tests with Playwright           |
| `npm run lint`       | Lint and auto-fix with ESLint                  |

Before the first e2e run, install the Playwright browsers with
`npx playwright install`.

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

Every push to `master` builds the app and publishes it to GitHub Pages through
[`.github/workflows/build.yml`](.github/workflows/build.yml).

## Credits

- Weather data: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0)
- Weather icons: [MET Norway weathericons](https://github.com/metno/weathericons)
- UI icons: [Material Design Icons](https://pictogrammers.com/library/mdi/)
