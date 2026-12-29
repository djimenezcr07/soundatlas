# SoundAtlas

[Explore the live demo](https://djimenezcr07.github.io/soundatlas/) · [Español](README.es.md) · [Danny Jiménez Palma](https://github.com/djimenezcr07)

A bilingual record explorer built with **React, TypeScript and Vite**. Search an artist, follow their releases over time, and compare their catalog with someone else's. Start without an account.

[![SoundAtlas featuring Currents, with artists and album covers](docs/discover.webp)](https://djimenezcr07.github.io/soundatlas/)

## Try a comparison

1. Search for **Coldplay**. Select **Albums**, open **Release timeline** and choose a year. Select the same year again to clear it.
2. Open a record to inspect its date, track lengths, credits when available, and links to Deezer and Spotify search.
3. Choose **Compare**, then add **The Weeknd**. Both series use one scale, so identical bar lengths mean identical release counts.
4. Save a record or artist with the heart. Reload and visit **Library**. Favorites, language, comparison and recent artists are local to this browser. You can clear recent artists separately.

## Design and data

The featured record changes its sleeve, color palette and metadata together. On small screens it moves above the title. The site respects reduced motion, supports keyboard navigation and uses locally bundled fonts.

[Catalog adapter](src/api.ts) · [Filtering and aggregation](src/model.ts) · [Tests](tests/model.test.mjs)

Search and discographies use public Deezer metadata via JSONP from a fixed origin. The app debounces input, ignores stale searches and caches successful requests in memory. The [editorial selection](src/catalog.json) keeps a small set of artist names, record metadata and remote artwork URLs for browsing during outages. Images require access to the provider. Search terms go to Deezer.

Counts refer to indexed releases, including separate editions with different IDs. The browser loads up to 2,000 records per artist. Dates, track availability and credits can vary by market. Spotify links open a search for the artist or album. Playback takes place on the external platform.

## Local development

Use Node.js 24 and npm. No API keys are required.

```sh
npm ci
npm run dev
npm test
npm run build
npx vite preview
```

[GitHub Actions](.github/workflows/pages.yml) runs the tests and TypeScript build before publishing `dist/` to GitHub Pages on pushes to `main`.

Artist imagery and release covers are provided by [Deezer](https://www.deezer.com/) and belong to their respective owners. Typography by Manrope and Space Grotesk. Icons by Lucide.
