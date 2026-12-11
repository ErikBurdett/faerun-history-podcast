# Tale of the Lich

A modern podcast site for a D&D Forgotten Realms history show, featuring an **Episodes archive** (with Spotify embeds), a **Blog** for show notes and lore resources, and a **Meet The Host** section.

## Tech stack

- React + TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- React Router
- Lucide icons

## Project structure

```
tale-of-the-lich/
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── data/
│   │   └── podcastData.ts
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Episodes.tsx
│   │   ├── Blog.tsx
│   │   ├── BlogPost.tsx
│   │   ├── About.tsx
│   │   └── Contact.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

## Getting started

```bash
cd tale-of-the-lich
npm install
npm run dev
```

## Deploying to AWS Amplify (GitHub)

- **Build settings**: Amplify should run `npm ci` and `npm run build` (already configured in `amplify.yml`).
- **Output directory**: `dist` (already configured in `amplify.yml`).
- **Node version**: `.nvmrc` is set to Node 20.
- **SPA routing (React Router)**: add an Amplify **rewrite rule** so deep links work:
  - source: `</^[^.]+$|.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>`
  - target: `/index.html`
  - type: `200 (Rewrite)`

## Google Analytics

Production builds load the Google tag container `GTM-MH6VR8S3` (destination
`G-P3RVDE21KZ`) from `src/lib/analytics.ts`, not from `index.html`, so the
consent defaults are set before `gtm.js` runs. It runs by default, with a notice
in the footer (`src/components/AnalyticsNotice.tsx`): "OK" and "Turn off
analytics", then an "Analytics preferences" button in the colophon that reopens
the choice. Turning it off sets `ga-disable-G-P3RVDE21KZ`, denies
`analytics_storage` and deletes the `_ga` cookies at once; the choice is saved
under `lichs-tale-analytics`. The container never loads when the browser sends
Global Privacy Control, and browsers set to a European time zone are asked
first ("Allow analytics"). `ad_storage`, `ad_user_data` and `ad_personalization`
are denied, and Google signals and ad personalization are turned off with
`gtag('set')`. Page views come from the container's enhanced measurement (one
on load, one per route change); do not add a route tracker. Vite development
sessions do not load it. Settings inside the container are managed in Google's
admin, not in this repository.

## Customize content

- Edit show info (including the host), episodes, and blog posts in `src/data/podcastData.ts`.



## Theandril atlas

The reader at `/theandril/atlas` uses a local snapshot of the published games. The 4X source is [Theandril at e3f3931](https://github.com/ErikBurdett/Theandril/tree/e3f393177638c13a64b89e5861e976c77f011173). Its journal lore library and compendium supply the chronicle, cultures, city-states, and illustrated register. Its campaign content supplies the paired landmarks and relics and notable people. The tavern material comes from [Hearth & Card at eb3275d](https://github.com/ErikBurdett/theandril-hearth-and-card/tree/eb3275da6ce95954b8fd8b0e9efc73f057a6a1d7), the source of the published Pages build d64b0c3d. Set accounts, card marginalia, named guests, menus and paintings come from that edition.

The search inventory is in `src/data/atlas/index.json`. Reader files alongside it are keyed by stable shelf/entry paths. Card records load by parent volume. Artwork is served locally from `public/assets/atlas`. Keep Ilthen’s testimony, Erilian’s collector interpretations, and possible campaign events distinct when updating from a later published edition.

The character profiles and fieldbook essays draw on the chronicle, culture accounts and tavern guestbook. The Gilded Reach meadow, Erilian’s keep and Wardhall arch studies come from the Theandril fantasy realism concept collection. The keep library is an interior concept painting.
