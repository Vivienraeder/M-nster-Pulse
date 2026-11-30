# Münster Puls

Demo analytics dashboard for the City of Münster: **how busy is the city centre** (pedestrian footfall on
Ludgeristraße) compared with **how often Münster is searched for online and mentioned in media**.
This is a student demo and **not an official website of the City of Münster**.

Period: 10 Nov 2025 – 17 Dec 2025, the full range of the footfall dataset. 17 Dec is a partial day.

## Real vs. simulated data

| Data | Status | Source |
|---|---|---|
| Pedestrian footfall | **Real** | Sensor export `20261102_Ludgeristraße.xlsx`, aggregated to hourly/daily counts (`src/data/footfall.json`) |
| Google search interest | **Real** | Google Trends, term "Münster", Germany, daily (`src/data/trends.json`) |
| Weather | **Real** | Open-Meteo Historical Weather API, Münster (`src/data/weather.json`) |
| Events | **Real** | City of Münster, 2. Bundesliga fixtures, ms-aktuell.de, calendar (`src/data/events.js`) |
| News, Instagram, Facebook, X, TikTok, YouTube, Reddit, review portals | **Simulated** | Seeded generator in `src/lib/data.js`, reacting to weekday, real weather, real footfall and real events |

In the app, real data is drawn as solid lines and simulated data as dashed lines. Every card has a "Real data" or "Simulated" badge.

## Pages

Overview · Channels (with a deep dive per channel and for Google Trends) · Insights · Comparison · Forecast ·
Recommendations · Weekly Report (with PDF export) · Data Source & Methodology

## Tech stack

Vite · React 18 · Tailwind CSS 4 · Recharts · React Router (HashRouter, so sub-pages never return 404 on GitHub Pages) · Inter font.
It is a fully static site with no backend.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` builds the app on every push to `main` and deploys it to GitHub Pages.
One-time setup in the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
The site is then available at `https://<user>.github.io/<repository>/`.

## Updating the data

- **Footfall:** `scripts/aggregate-footfall.ps1` reads the unzipped Excel export (one row per pedestrian) and writes daily and hourly totals.
- **Weather:** `scripts/fetch-weather.ps1` downloads daily weather from Open-Meteo for the dataset period.
- **Google Trends:** export the daily CSV for "Münster" (Germany, same period) from trends.google.com and update `src/data/trends.json`.
