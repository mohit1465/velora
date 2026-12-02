# VELORA — Immersive Cinema & Streaming

A zero-dependency, pure **HTML + CSS + Vanilla JavaScript** streaming showcase powered by **OMDb**, **Cinemeta**, **Wikidata**, **Vidbolt**, and **YouTube** trailers. No Node.js, `npm`, or build step required.

## Features
- **Zero Manual IDs**: Search any movie or series by name (`⌘K`); IMDb IDs automatically resolve to TMDB IDs and official YouTube trailers.
- **Vidbolt Stream + Season/Episode Picker**: Full `<iframe id="vidbolt-player">` support for movies and multi-season TV shows, plus `postMessage` Continue Watching progress tracking.
- **Automatic YouTube Trailer Fallback**: Instantly switches to official trailers whenever a direct stream is unavailable or toggled.
- **Glassmorphism UI**: Responsive desktop & mobile layout with floating glass navigation, bottom mobile dock, fixed-height Cinema Deck, and `localStorage` watchlist.

## Deploy on GitHub Pages
1. Push this repository to GitHub.
2. Go to **Settings → Pages → Deploy from a branch** (`main` / `/ (root)`).
3. Your live site will be available immediately at `https://<username>.github.io/<repo>/`.
