(function (global) {
  const { CURATED_CATALOG, CURATED_BY_IMDB, SPOTLIGHT_MOVIES, BROWSE_ROWS } =
    global.VELORA.Catalog;
  const Storage = global.VELORA.Storage;
  const Api = global.VELORA.Api;

  const esc = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const safeUrl = (url) =>
    typeof url === 'string' && /^https?:\/\//i.test(url) ? url : '';

  /* Crisp Inline SVG Icons */
  const ICONS = {
    sparkles: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>`,
    film: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/></svg>`,
    tv: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="15" x="2" y="7" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>`,
    bookmark: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
    check: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    sliders: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg>`,
    play: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>`,
    star: `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    info: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
    chevLeft: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    chevRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
    clock: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    x: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    arrowLeft: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
    share: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>`,
    zap: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>`,
    refresh: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`,
    bulb: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`,
    radio: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>`,
    external: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
    calendar: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>`,
    globe: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
    award: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
    dollar: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    zoom: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/></svg>`,
  };

  const BRAND_SVG = `
    <svg width="30" height="30" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 0 12px rgba(255,46,84,0.55)); flex-shrink:0;">
      <defs>
        <linearGradient id="veloraGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FF2E54" />
          <stop offset="52%" stop-color="#E50914" />
          <stop offset="100%" stop-color="#7C3AED" />
        </linearGradient>
        <linearGradient id="veloraRing" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="rgba(255,255,255,0.65)" />
          <stop offset="100%" stop-color="rgba(255,255,255,0.12)" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="11" fill="url(#veloraGrad)" />
      <rect x="2.5" y="2.5" width="35" height="35" rx="10.5" stroke="url(#veloraRing)" stroke-width="1" />
      <path d="M12.5 13L20 27.5L27.5 13H23.2L20 19.6L16.8 13H12.5Z" fill="white" />
      <circle cx="20" cy="12" r="1.8" fill="white" fill-opacity="0.9" />
    </svg>
  `;

  /* App State */
  const state = {
    activeTab: 'all', // 'all' | 'movie' | 'series' | 'mylist'
    selectedGenre: 'All',
    heroIndex: 0,
    heroPaused: false,
    heroTimer: null,
    deckFocus: 2,
    searchOpen: false,
    searchQuery: '',
    searchType: '',
    searchYear: '',
    searchPage: 1,
    searchTotal: 0,
    searchResults: [],
    searchLoading: false,
    searchLoadingMore: false,
    searchNote: '',
    settingsOpen: false,
    detail: {
      imdbID: '',
      movie: null,
      related: [],
      loading: false,
      mode: 'vidsrc',
      season: 1,
      episode: 1,
      lightsOff: false,
      popupShield: false,
      startAt: 0,
      showOptions: false,
      useCustomParams: false,
      manualYtId: '',
      telemetryStatus: 'Stream Ready',
      expandPlot: false,
      reloadNonce: 0,
    },
  };

  /* Global Image Fallback Handler (prevents broken images everywhere) */
  window.addEventListener(
    'error',
    function (e) {
      const el = e.target;
      if (!(el instanceof HTMLImageElement)) return;
      if (el.dataset.logoFallback === '1') {
        const title = el.dataset.title || el.alt || '';
        const h1 = document.createElement('h1');
        h1.className = 'hero-title-fallback';
        h1.textContent = title;
        el.replaceWith(h1);
        return;
      }
      const fallback = el.dataset.fallback;
      if (fallback && el.src !== fallback && !el.dataset.triedFallback) {
        el.dataset.triedFallback = '1';
        el.src = fallback;
        return;
      }
      if (!el.dataset.replaced) {
        el.dataset.replaced = '1';
        const title = el.dataset.title || el.alt || 'Movie';
        const accent = el.dataset.accent || '#e50914';
        const div = document.createElement('div');
        div.className = 'poster-fallback';
        div.style.backgroundImage = `radial-gradient(circle at 25% 20%, ${accent}44, transparent 58%), radial-gradient(circle at 80% 85%, rgba(99,102,241,0.28), transparent 60%)`;
        div.innerHTML = `<div style="opacity:0.4;margin-bottom:6px;">${ICONS.film}</div><div class="font-display" style="font-weight:600;font-size:13px;">${esc(title)}</div>`;
        el.replaceWith(div);
      }
    },
    true
  );

  /* Routing Helpers (Hash routing for GitHub Pages compatibility) */
  function parseRoute() {
    const hash = window.location.hash || '#/';
    const clean = hash.replace(/^#/, '');
    const [pathPart, queryPart = ''] = clean.split('?');
    const params = new URLSearchParams(queryPart);
    const match = pathPart.match(/^\/movie\/([^/]+)$/);
    if (match) {
      return {
        page: 'detail',
        imdbID: decodeURIComponent(match[1]),
        mode: params.get('mode') === 'trailer' ? 'trailer' : undefined,
        season: Math.max(Number(params.get('s') || 1), 1),
        episode: Math.max(Number(params.get('e') || 1), 1),
      };
    }
    return { page: 'home' };
  }

  function navigateTo(hashUrl) {
    if (window.location.hash === hashUrl) {
      handleRouteChange();
    } else {
      window.location.hash = hashUrl;
    }
  }

  /* ---------------- RENDER NAVBAR ---------------- */
  function renderNavbar() {
    const route = parseRoute();
    const isHome = route.page === 'home';
    const watchlistCount = Storage.getWatchlist().length;

    const tabs = [
      { id: 'all', label: 'For You', icon: ICONS.sparkles },
      { id: 'movie', label: 'Movies', icon: ICONS.film },
      { id: 'series', label: 'Series', icon: ICONS.tv },
      { id: 'mylist', label: 'My List', icon: ICONS.bookmark },
    ];

    document.getElementById('navbar-root').innerHTML = `
      <header class="top-header">
        <div class="container-max top-header-inner">
          <a href="#/" data-nav-tab="all" class="glass-dock brand-btn snappy">
            ${BRAND_SVG}
            <span class="brand-wordmark">VELO<span class="brand-wordmark-accent">RA</span></span>
          </a>

          <nav class="glass-dock desktop-nav" aria-label="Primary Navigation">
            ${tabs
              .map((t) => {
                const active = isHome && state.activeTab === t.id;
                const badge =
                  t.id === 'mylist' && watchlistCount > 0
                    ? `<span class="nav-badge">${watchlistCount}</span>`
                    : '';
                return `<button type="button" data-nav-tab="${t.id}" class="nav-tab-btn snappy ${
                  active ? 'active' : ''
                }">${t.icon}<span>${t.label}</span>${badge}</button>`;
              })
              .join('')}
          </nav>

          <div class="header-actions">
            <button type="button" id="open-search-btn" class="glass-dock search-trigger-btn snappy" aria-label="Search movies and series">
              <span style="color:#ff2e54;display:inline-flex;">${ICONS.search}</span>
              <span class="search-trigger-text">Search any movie or show...</span>
              <kbd class="search-trigger-kbd">⌘K</kbd>
            </button>
            <button type="button" id="open-settings-btn" class="glass-dock icon-circle-btn snappy" title="Player Preferences" aria-label="Player Preferences">
              ${ICONS.sliders}
            </button>
          </div>
        </div>
      </header>

      <nav class="mobile-dock" aria-label="Mobile Navigation">
        <div class="glass-dock mobile-dock-inner">
          ${tabs
            .map((t) => {
              const active = isHome && state.activeTab === t.id;
              const badge =
                t.id === 'mylist' && watchlistCount > 0
                  ? `<span class="mobile-dock-count">${watchlistCount}</span>`
                  : '';
              return `<button type="button" data-nav-tab="${t.id}" class="mobile-dock-btn snappy ${
                active ? 'active' : ''
              }"><span class="mobile-dock-icon-wrap">${t.icon}${badge}</span><span>${t.label}</span></button>`;
            })
            .join('')}
        </div>
      </nav>
    `;
  }

  /* ---------------- HOME PAGE RENDERING ---------------- */
  function getSpotlightMovies() {
    if (state.activeTab === 'series') {
      return CURATED_CATALOG.filter((m) => m.Type === 'series');
    }
    if (state.activeTab === 'movie') {
      return SPOTLIGHT_MOVIES.filter((m) => m.Type === 'movie');
    }
    return SPOTLIGHT_MOVIES;
  }

  function renderMovieCardHtml(movie, opts = {}) {
    const variant = opts.variant || 'default';
    const rank = opts.rank;
    const saved = Storage.isInWatchlist(movie.imdbID);
    const accent = movie.accent || '#e50914';
    const imgSrc =
      variant === 'landscape'
        ? safeUrl(movie.Backdrop) || safeUrl(movie.Poster)
        : safeUrl(movie.Poster);
    const fallbackSrc = safeUrl(movie.Poster);
    const firstGenre = movie.Genre ? movie.Genre.split(',')[0].trim() : '';

    return `
      <div class="card-slot ${variant}">
        ${variant === 'top10' && rank ? `<span class="rank-numeral" aria-hidden="true">${rank}</span>` : ''}
        <a href="#/movie/${encodeURIComponent(movie.imdbID)}" class="movie-card snappy">
          <img
            src="${esc(imgSrc)}"
            data-fallback="${esc(fallbackSrc)}"
            data-title="${esc(movie.Title)}"
            data-accent="${esc(accent)}"
            alt="${esc(movie.Title)}"
            loading="lazy"
            class="movie-card-img"
          />
          <div class="movie-card-tint" style="background:linear-gradient(180deg,transparent 38%,${esc(accent)}36 100%);"></div>
          <div class="card-badges">
            ${
              movie.imdbRating
                ? `<span class="glass-dock card-badge" style="color:#fcd34d;">${ICONS.star}<span>${esc(movie.imdbRating)}</span></span>`
                : ''
            }
            ${
              movie.Type === 'series'
                ? `<span class="glass-dock card-badge" style="color:#67e8f9;text-transform:uppercase;">Series</span>`
                : ''
            }
          </div>
          <button
            type="button"
            data-toggle-watchlist="${esc(movie.imdbID)}"
            class="glass-dock card-bookmark-btn snappy ${saved ? 'saved' : ''}"
            title="${saved ? 'Remove from My List' : 'Add to My List'}"
            aria-label="${saved ? 'Remove from My List' : 'Add to My List'}"
          >
            ${saved ? ICONS.check : ICONS.bookmark}
          </button>
          <div class="card-caption">
            <div class="card-caption-text">
              <h3 class="card-caption-title">${esc(movie.Title)}</h3>
              <p class="card-caption-sub">${esc(movie.Year)}${firstGenre ? ` • ${esc(firstGenre)}` : ''}</p>
            </div>
            <span class="card-play-badge snappy">${ICONS.play}</span>
          </div>
        </a>
      </div>
    `;
  }

  function renderHeroSectionHtml() {
    const movies = getSpotlightMovies();
    if (state.heroIndex >= movies.length) state.heroIndex = 0;
    const current = movies[state.heroIndex] || movies[0];
    if (!current) return '';

    const accent = current.accent || '#e50914';
    const saved = Storage.isInWatchlist(current.imdbID);

    return `
      <section id="hero-spotlight" class="hero-section">
        <div class="hero-aurora" style="background: radial-gradient(ellipse 75% 55% at 72% 28%, ${esc(accent)}38 0%, transparent 65%), radial-gradient(ellipse 60% 50% at 15% 85%, rgba(99, 102, 241, 0.24) 0%, transparent 65%);"></div>
        <div class="hero-backdrop-wrap">
          <img
            src="${esc(safeUrl(current.Backdrop) || safeUrl(current.Poster))}"
            data-fallback="${esc(safeUrl(current.Poster))}"
            data-title="${esc(current.Title)}"
            data-accent="${esc(accent)}"
            alt="${esc(current.Title)}"
            class="hero-backdrop-img"
          />
          <div class="hero-scrim-x"></div>
          <div class="hero-scrim-y"></div>
        </div>

        <div class="container-max hero-content-row">
          <div class="hero-info">
            <div class="hero-chips">
              <span class="glass-pill hero-chip" style="font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">
                <span style="color:#ff2e54;display:inline-flex;">${ICONS.sparkles}</span>
                Featured Premiere
              </span>
              ${
                current.imdbRating
                  ? `<span class="glass-pill hero-chip font-mono-tech" style="color:#fcd34d;">${ICONS.star}<span>${esc(current.imdbRating)} IMDb</span></span>`
                  : ''
              }
              ${
                current.Year
                  ? `<span class="glass-pill hero-chip font-mono-tech" style="color:rgba(255,255,255,0.86);">${esc(current.Year)}</span>`
                  : ''
              }
              ${
                current.Runtime
                  ? `<span class="glass-pill hero-chip font-mono-tech" style="color:rgba(255,255,255,0.86);">${esc(current.Runtime)}</span>`
                  : ''
              }
              ${
                current.Rated
                  ? `<span class="hero-chip-rated">${esc(current.Rated)}</span>`
                  : ''
              }
            </div>

            <div class="hero-logo-box">
              ${
                current.Logo
                  ? `<img src="${esc(safeUrl(current.Logo))}" data-logo-fallback="1" data-title="${esc(current.Title)}" alt="${esc(current.Title)}" class="hero-logo-img" />`
                  : `<h1 class="hero-title-fallback">${esc(current.Title)}</h1>`
              }
            </div>

            ${
              current.Genre
                ? `<div class="hero-genres">${current.Genre.split(',')
                    .map((g) => `<span class="genre-tag">${esc(g.trim())}</span>`)
                    .join('')}</div>`
                : ''
            }

            ${current.Plot ? `<p class="hero-plot">${esc(current.Plot)}</p>` : ''}

            <div class="hero-actions">
              <a href="#/movie/${encodeURIComponent(current.imdbID)}" class="btn-primary-cta snappy">
                ${ICONS.play}
                <span>Watch Now</span>
              </a>
              <a href="#/movie/${encodeURIComponent(current.imdbID)}?mode=trailer" class="glass-dock btn-glass-cta snappy">
                <span style="color:#67e8f9;display:inline-flex;">${ICONS.film}</span>
                <span>Trailer</span>
              </a>
              <button type="button" data-toggle-watchlist="${esc(current.imdbID)}" class="glass-dock btn-glass-cta snappy ${saved ? 'saved' : ''}">
                ${saved ? ICONS.check : ICONS.bookmark}
                <span>${saved ? 'In My List' : 'My List'}</span>
              </button>
              <a href="#/movie/${encodeURIComponent(current.imdbID)}" class="glass-dock btn-glass-icon snappy" aria-label="More details about ${esc(current.Title)}">
                ${ICONS.info}
              </a>
            </div>
          </div>

          <div class="spotlight-rail-wrap">
            <div class="spotlight-rail-head">
              <span style="text-transform:uppercase;letter-spacing:0.12em;font-weight:600;">Spotlight Selection</span>
              <span class="font-mono-tech">${String(state.heroIndex + 1).padStart(2, '0')} / ${String(movies.length).padStart(2, '0')}</span>
            </div>
            <div class="spotlight-rail-scroll no-scrollbar">
              ${movies
                .map((m, idx) => {
                  const active = idx === state.heroIndex;
                  return `
                    <button type="button" data-hero-index="${idx}" class="spotlight-thumb snappy ${active ? 'active' : ''}">
                      <img src="${esc(safeUrl(m.Backdrop) || safeUrl(m.Poster))}" data-fallback="${esc(safeUrl(m.Poster))}" data-title="${esc(m.Title)}" data-accent="${esc(m.accent || '#e50914')}" alt="${esc(m.Title)}" />
                      <div class="spotlight-thumb-scrim"></div>
                      <span class="spotlight-thumb-title">${esc(m.Title)}</span>
                      ${active && !state.heroPaused && movies.length > 1 ? '<span class="spotlight-progress-bar"></span>' : ''}
                    </button>
                  `;
                })
                .join('')}
              <span style="flex-shrink:0;width:16px;" aria-hidden="true"></span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function startHeroCycle() {
    clearHeroCycle();
    const movies = getSpotlightMovies();
    if (state.heroPaused || movies.length <= 1 || parseRoute().page !== 'home' || state.activeTab === 'mylist') {
      return;
    }
    state.heroTimer = window.setInterval(() => {
      const list = getSpotlightMovies();
      state.heroIndex = (state.heroIndex + 1) % list.length;
      updateHeroInPlace();
    }, 8000);
  }

  function clearHeroCycle() {
    if (state.heroTimer) {
      window.clearInterval(state.heroTimer);
      state.heroTimer = null;
    }
  }

  function updateHeroInPlace() {
    const heroEl = document.getElementById('hero-spotlight');
    if (!heroEl) return;
    const temp = document.createElement('div');
    temp.innerHTML = renderHeroSectionHtml();
    const nextHero = temp.firstElementChild;
    if (nextHero) {
      heroEl.replaceWith(nextHero);
      bindHeroEvents();
      startHeroCycle();
    }
  }

  function bindHeroEvents() {
    const heroEl = document.getElementById('hero-spotlight');
    if (!heroEl) return;
    heroEl.addEventListener('mouseenter', () => {
      state.heroPaused = true;
      clearHeroCycle();
    });
    heroEl.addEventListener('mouseleave', () => {
      state.heroPaused = false;
      startHeroCycle();
    });
  }

  function renderHomePage() {
    const root = document.getElementById('app-root');

    if (state.activeTab === 'mylist') {
      clearHeroCycle();
      const watchlist = Storage.getWatchlist();
      root.innerHTML = `
        <main class="container-max page-mylist">
          <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:28px;">
            <div>
              <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#ff2e54;font-weight:600;">Personal Collection</span>
              <h1 class="font-display" style="margin:4px 0 0;font-size:clamp(26px,4vw,38px);font-weight:700;">My Watchlist</h1>
            </div>
            <button type="button" data-open-search="" class="glass-pill btn-compact snappy">
              <span style="color:#ff2e54;display:inline-flex;">${ICONS.search}</span>
              <span>Discover More Movies</span>
            </button>
          </div>
          ${
            watchlist.length === 0
              ? `<div class="glass-panel" style="border-radius:24px;padding:48px 24px;text-align:center;">
                  <div class="glass-pill" style="width:56px;height:56px;border-radius:999px;margin:0 auto 14px;display:flex;align-items:center;justify-content:center;color:#ff2e54;">${ICONS.bookmark}</div>
                  <h2 class="font-display" style="margin:0 0 8px;font-size:20px;">Your Watchlist is empty</h2>
                  <p style="margin:0 auto 20px;max-width:400px;font-size:14px;color:rgba(255,255,255,0.58);">Tap the bookmark icon on any movie or series card to save it here for instant streaming later.</p>
                  <button type="button" data-open-search="" class="btn-primary-cta snappy">Browse &amp; Search Titles</button>
                </div>`
              : `<div class="catalog-grid">${watchlist.map((m) => renderMovieCardHtml(m)).join('')}</div>`
          }
        </main>
      `;
      return;
    }

    const history = Storage.getHistory();
    const genres = ['All', 'Action', 'Sci-Fi', 'Drama', 'Thriller', 'Crime', 'Comedy', 'Animation', 'Biography'];
    const filteredCatalog = CURATED_CATALOG.filter((item) => {
      if (state.activeTab === 'movie' && item.Type !== 'movie') return false;
      if (state.activeTab === 'series' && item.Type !== 'series') return false;
      if (
        state.selectedGenre !== 'All' &&
        !(item.Genre || '').toLowerCase().includes(state.selectedGenre.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    const deckCards = CURATED_CATALOG.slice(0, 5);
    const deckFocusMovie = deckCards[state.deckFocus] || deckCards[0];

    const historyHtml =
      history.length > 0 && state.activeTab === 'all' && state.selectedGenre === 'All'
        ? `<section class="container-max" style="padding-top:16px;padding-bottom:6px;">
            <h2 class="row-title" style="margin-bottom:6px;">
              <span style="color:#ff2e54;display:inline-flex;">${ICONS.clock}</span>
              <span>Continue Watching</span>
            </h2>
            <div class="history-track no-scrollbar">
              ${history
                .map((item) => {
                  const pct =
                    item.currentTime && item.duration && item.duration > 0
                      ? Math.min(Math.round((item.currentTime / item.duration) * 100), 98)
                      : 18;
                  const epQuery =
                    item.type === 'series' && item.season && item.episode
                      ? `?s=${item.season}&e=${item.episode}`
                      : '';
                  return `
                    <div class="glass-panel history-card snappy">
                      <button type="button" data-remove-history="${esc(item.imdbID)}" class="glass-dock history-remove-btn snappy" aria-label="Remove from history">${ICONS.x}</button>
                      <a href="#/movie/${encodeURIComponent(item.imdbID)}${epQuery}" class="history-thumb-wrap">
                        <img src="${esc(safeUrl(item.backdrop) || safeUrl(item.poster))}" data-fallback="${esc(safeUrl(item.poster))}" data-title="${esc(item.title)}" alt="${esc(item.title)}" />
                        <div class="spotlight-thumb-scrim"></div>
                        <span class="glass-dock history-play-center snappy">${ICONS.play}</span>
                        <div style="position:absolute;left:12px;right:12px;bottom:10px;z-index:2;">
                          <p class="card-caption-title">${esc(item.title)}</p>
                          ${
                            item.type === 'series' && item.season && item.episode
                              ? `<p class="font-mono-tech" style="margin:2px 0 0;font-size:11px;color:#67e8f9;">S${String(item.season).padStart(2, '0')} · E${String(item.episode).padStart(2, '0')}</p>`
                              : ''
                          }
                        </div>
                      </a>
                      <div class="history-progress-track"><div class="history-progress-fill" style="width:${pct}%;"></div></div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </section>`
        : '';

    const mainCatalogHtml =
      state.selectedGenre !== 'All' || state.activeTab !== 'all'
        ? `<section class="container-max" style="padding-top:18px;">
            <h2 class="row-title" style="margin-bottom:18px;">
              <span>${
                state.activeTab === 'movie'
                  ? 'Featured Movies'
                  : state.activeTab === 'series'
                    ? 'Featured Series'
                    : `${esc(state.selectedGenre)} Cinema`
              }</span>
              <span class="row-count-badge">${filteredCatalog.length}</span>
            </h2>
            <div class="catalog-grid">
              ${filteredCatalog.map((m) => renderMovieCardHtml(m)).join('')}
            </div>
          </section>`
        : `
          <!-- Fixed-Height Zero-Reflow Immersive Cinema Deck -->
          <section class="container-max cinema-deck-wrap">
            <div class="glass-panel cinema-deck-panel">
              <div id="deck-glow" class="cinema-deck-glow" style="background:radial-gradient(circle at 68% 50%, ${esc(deckFocusMovie.accent || '#7c3aed')}2e, transparent 58%);"></div>
              <div class="cinema-deck-grid">
                <div class="cinema-deck-info">
                  <span class="cinema-deck-eyebrow">${ICONS.sparkles} Immersive Cinema Deck</span>
                  <h2 id="deck-title" class="cinema-deck-title">${esc(deckFocusMovie.Title)}</h2>
                  <div id="deck-meta" class="cinema-deck-meta">
                    <span class="font-mono-tech" style="color:#fcd34d;display:inline-flex;align-items:center;gap:4px;">${ICONS.star}<span>${esc(deckFocusMovie.imdbRating)}</span></span>
                    <span class="font-mono-tech">${esc(deckFocusMovie.Year)}</span>
                    <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:rgba(255,255,255,0.56);">• ${esc(deckFocusMovie.Genre)}</span>
                  </div>
                  <p id="deck-plot" class="cinema-deck-plot">${esc(deckFocusMovie.Plot)}</p>
                  <div style="display:flex;align-items:center;gap:10px;padding-top:4px;">
                    <a id="deck-watch-btn" href="#/movie/${encodeURIComponent(deckFocusMovie.imdbID)}" class="btn-primary-cta snappy" style="height:40px;padding:0 18px;font-size:13px;">
                      ${ICONS.play}<span>Watch Now</span>
                    </a>
                    <a id="deck-trailer-btn" href="#/movie/${encodeURIComponent(deckFocusMovie.imdbID)}?mode=trailer" class="glass-pill btn-glass-cta snappy" style="height:40px;padding:0 16px;font-size:13px;">
                      <span style="color:#67e8f9;display:inline-flex;">${ICONS.film}</span><span>Trailer</span>
                    </a>
                  </div>
                </div>

                <div class="cinema-deck-cards">
                  ${deckCards
                    .map((card, idx) => {
                      const d = Math.abs(idx - state.deckFocus);
                      const cls = d === 0 ? 'dist-0' : d === 1 ? 'dist-1' : 'dist-far';
                      return `
                        <a href="#/movie/${encodeURIComponent(card.imdbID)}" data-deck-index="${idx}" class="deck-card snappy ${cls}">
                          <img src="${esc(safeUrl(card.Poster))}" data-title="${esc(card.Title)}" data-accent="${esc(card.accent || '#e50914')}" alt="${esc(card.Title)}" />
                          <div class="deck-card-caption"><p>${esc(card.Title)}</p></div>
                        </a>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            </div>
          </section>

          <!-- Netflix-style Browse Rows -->
          ${BROWSE_ROWS.map((row) => {
            const list = CURATED_CATALOG.filter((m) => m.categories.includes(row.category));
            return `
              <section class="row-section">
                <div class="container-max row-header">
                  <div>
                    <h2 class="row-title">
                      <span>${esc(row.title)}</span>
                      <span class="row-count-badge">${list.length}</span>
                    </h2>
                    <p class="row-subtitle">${esc(row.subtitle)}</p>
                  </div>
                  <div class="row-arrows">
                    <button type="button" data-scroll-row="${row.id}" data-scroll-dir="left" class="glass-pill row-arrow-btn snappy" aria-label="Scroll left">${ICONS.chevLeft}</button>
                    <button type="button" data-scroll-row="${row.id}" data-scroll-dir="right" class="glass-pill row-arrow-btn snappy" aria-label="Scroll right">${ICONS.chevRight}</button>
                  </div>
                </div>
                <div id="row-track-${row.id}" class="container-max row-track no-scrollbar">
                  ${list
                    .map((m, idx) =>
                      renderMovieCardHtml(m, {
                        variant: row.variant,
                        rank: row.variant === 'top10' ? idx + 1 : undefined,
                      })
                    )
                    .join('')}
                </div>
              </section>
            `;
          }).join('')}
        `;

    root.innerHTML = `
      <main class="page-home">
        ${renderHeroSectionHtml()}
        ${historyHtml}
        <section class="container-max genre-bar-section">
          <div class="genre-bar-inner">
            <div class="genre-pills no-scrollbar">
              ${genres
                .map(
                  (g) =>
                    `<button type="button" data-genre="${esc(g)}" class="glass-pill genre-pill snappy ${
                      state.selectedGenre === g ? 'active' : ''
                    }">${esc(g)}</button>`
                )
                .join('')}
            </div>
            <button type="button" data-open-search="${state.selectedGenre === 'All' ? '' : esc(state.selectedGenre)}" class="global-search-link snappy">
              <span>Search global OMDb catalog</span>
              ${ICONS.chevRight}
            </button>
          </div>
        </section>
        ${mainCatalogHtml}

        <section class="container-max" style="padding-top:24px;">
          <div class="glass-panel cta-banner">
            <div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 85% 30%, rgba(229,9,20,0.22), transparent 55%), radial-gradient(circle at 15% 80%, rgba(99,102,241,0.22), transparent 55%);"></div>
            <div style="position:relative;z-index:2;max-width:560px;">
              <span class="font-mono-tech" style="font-size:11px;text-transform:uppercase;letter-spacing:0.14em;color:#ff4d6d;">Instant Name Lookup</span>
              <h2 class="font-display" style="margin:6px 0 8px;font-size:clamp(20px,3vw,28px);">Looking for a specific movie or series?</h2>
              <p style="margin:0;font-size:14px;line-height:1.6;color:rgba(255,255,255,0.65);">
                Just type any title name — VELORA fetches full OMDb details, posters, ratings, and automatically links the stream or official YouTube trailer with zero manual IDs.
              </p>
            </div>
            <button type="button" data-open-search="" class="btn-primary-cta snappy" style="position:relative;z-index:2;background:#fff;color:#08090f;box-shadow:0 10px 28px rgba(255,255,255,0.2);">
              ${ICONS.search}
              <span>Search Any Movie</span>
            </button>
          </div>
        </section>
      </main>
    `;

    bindHeroEvents();
    startHeroCycle();
    bindCinemaDeckEvents();
  }

  /* In-place Zero-Reflow Deck Hover Updates */
  function bindCinemaDeckEvents() {
    const cards = document.querySelectorAll('[data-deck-index]');
    if (!cards.length) return;
    const deckList = CURATED_CATALOG.slice(0, 5);

    cards.forEach((cardEl) => {
      const updateFocus = () => {
        const idx = Number(cardEl.getAttribute('data-deck-index'));
        if (idx === state.deckFocus) return;
        state.deckFocus = idx;
        const movie = deckList[idx];
        if (!movie) return;

        cards.forEach((el) => {
          const cardIdx = Number(el.getAttribute('data-deck-index'));
          const d = Math.abs(cardIdx - idx);
          el.classList.remove('dist-0', 'dist-1', 'dist-far');
          el.classList.add(d === 0 ? 'dist-0' : d === 1 ? 'dist-1' : 'dist-far');
        });

        const glow = document.getElementById('deck-glow');
        const title = document.getElementById('deck-title');
        const meta = document.getElementById('deck-meta');
        const plot = document.getElementById('deck-plot');
        const watchBtn = document.getElementById('deck-watch-btn');
        const trailerBtn = document.getElementById('deck-trailer-btn');

        if (glow) {
          glow.style.background = `radial-gradient(circle at 68% 50%, ${movie.accent || '#7c3aed'}2e, transparent 58%)`;
        }
        if (title) title.textContent = movie.Title;
        if (meta) {
          meta.innerHTML = `
            <span class="font-mono-tech" style="color:#fcd34d;display:inline-flex;align-items:center;gap:4px;">${ICONS.star}<span>${esc(movie.imdbRating)}</span></span>
            <span class="font-mono-tech">${esc(movie.Year)}</span>
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:rgba(255,255,255,0.56);">• ${esc(movie.Genre)}</span>
          `;
        }
        if (plot) plot.textContent = movie.Plot || '';
        if (watchBtn) watchBtn.setAttribute('href', `#/movie/${encodeURIComponent(movie.imdbID)}`);
        if (trailerBtn) trailerBtn.setAttribute('href', `#/movie/${encodeURIComponent(movie.imdbID)}?mode=trailer`);
      };

      cardEl.addEventListener('mouseenter', updateFocus);
      cardEl.addEventListener('focus', updateFocus);
    });
  }

  /* ---------------- DETAIL PAGE & MULTI-SERVER PLAYER ---------------- */
  function buildVidSrcUrl(movie, season, episode, startAtSec = 0) {
    const id = movie?.imdbID || movie?.tmdbId;
    if (!id) return '';
    const prefs = Storage.getPrefs();
    let domain = (prefs.vidsrcDomain || 'https://vidsrc.sh').trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(domain)) domain = `https://${domain}`;
    const base =
      movie.Type === 'series'
        ? `${domain}/embed/tv/${id}/${season}/${episode}`
        : `${domain}/embed/movie/${id}`;

    const params = new URLSearchParams();
    if (prefs.dsLang) params.set('ds_lang', prefs.dsLang);
    if (prefs.subUrl) params.set('sub_url', prefs.subUrl);
    if (movie.Type === 'series' && prefs.autonext) params.set('autonext', '1');
    if (startAtSec > 5) params.set('startAt', String(Math.floor(startAtSec)));
    const isCustomDomain = !domain.includes('vidsrc');
    if (isCustomDomain && prefs.autoplay) params.set('autoplay', '1');
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }

  function buildVidboltUrl(movie, season, episode, useCustomParams) {
    if (!movie?.tmdbId) return '';
    const base =
      movie.Type === 'series'
        ? `https://vidbolt.st/tv/${movie.tmdbId}/${season}/${episode}`
        : `https://vidbolt.st/movie/${movie.tmdbId}`;
    if (!useCustomParams) return base;

    const prefs = Storage.getPrefs();
    const params = new URLSearchParams();
    if (prefs.accentHex) params.set('color', prefs.accentHex);
    if (prefs.autoplay) params.set('autoplay', 'true');
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }

  function groupEpisodes(movie) {
    const map = new Map();
    if (movie.episodes?.length) {
      for (const ep of movie.episodes) {
        if (!map.has(ep.season)) map.set(ep.season, []);
        map.get(ep.season).push(ep);
      }
      return map;
    }
    if (movie.Type === 'series') {
      const count = Math.min(Math.max(Number(movie.totalSeasons || 1), 1), 15);
      for (let s = 1; s <= count; s++) {
        map.set(
          s,
          Array.from({ length: 10 }, (_, idx) => ({
            id: `${movie.imdbID}:${s}:${idx + 1}`,
            season: s,
            episode: idx + 1,
            title: `Episode ${idx + 1}`,
          }))
        );
      }
    }
    return map;
  }

  function renderDetailPage() {
    clearHeroCycle();
    const root = document.getElementById('app-root');
    const d = state.detail;

    if (d.loading) {
      root.innerHTML = `
        <main class="container-max detail-page">
          <div class="skeleton" style="width:140px;height:36px;border-radius:999px;margin-bottom:18px;"></div>
          <div class="skeleton" style="width:100%;aspect-ratio:16/9;border-radius:24px;margin-bottom:22px;"></div>
          <div class="detail-grid">
            <div class="skeleton" style="height:260px;border-radius:24px;"></div>
            <div class="skeleton" style="height:260px;border-radius:24px;"></div>
          </div>
        </main>
      `;
      return;
    }

    const movie = d.movie;
    if (!movie) {
      root.innerHTML = `
        <main class="container-max detail-page" style="max-width:680px;text-align:center;">
          <div class="glass-panel" style="border-radius:24px;padding:40px 24px;">
            <h1 class="font-display" style="margin:0 0 8px;font-size:24px;">Title Not Found</h1>
            <p style="margin:0 0 22px;font-size:14px;color:rgba(255,255,255,0.62);">
              We couldn't load details for IMDb ID <code class="font-mono-tech">${esc(d.imdbID)}</code>. Try searching by title name instead.
            </p>
            <div style="display:flex;justify-content:center;gap:12px;">
              <a href="#/" class="glass-pill btn-compact snappy">Back Home</a>
              <button type="button" data-open-search="" class="btn-primary-cta snappy">Search Titles</button>
            </div>
          </div>
        </main>
      `;
      return;
    }

    const prefs = Storage.getPrefs();
    const accent = movie.accent || '#e50914';
    const saved = Storage.isInWatchlist(movie.imdbID);
    const hasVidbolt = Boolean(movie.tmdbId);
    const vidsrcSrc = buildVidSrcUrl(movie, d.season, d.episode, d.startAt || 0);
    const vidboltSrc = buildVidboltUrl(movie, d.season, d.episode, d.useCustomParams);
    const activeMode =
      d.mode === 'trailer'
        ? 'trailer'
        : d.mode === 'vidbolt' && hasVidbolt
          ? 'vidbolt'
          : vidsrcSrc
            ? 'vidsrc'
            : hasVidbolt
              ? 'vidbolt'
              : 'trailer';
    const activeYtId = d.manualYtId || movie.ytTrailerId;
    const ytSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
      `${movie.Title} ${(movie.Year || '').slice(0, 4)} official trailer`
    )}`;

    const episodesMap = groupEpisodes(movie);
    const seasonNumbers = Array.from(episodesMap.keys()).sort((a, b) => a - b);
    const currentEpisodes = episodesMap.get(d.season) || [];

    const rotten = movie.Ratings?.find((r) => r.Source.toLowerCase().includes('rotten'))?.Value;
    const metacritic =
      movie.Ratings?.find((r) => r.Source.toLowerCase().includes('metacritic'))?.Value ||
      (movie.Metascore ? `${movie.Metascore}/100` : undefined);

    const imdbNum = Number(movie.imdbRating || 0);
    const filledTicks = Math.round((imdbNum / 10) * 20);
    const actors = (movie.Actors || '')
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);

    const ringGradients = [
      'linear-gradient(135deg,#f43f5e,#f59e0b)',
      'linear-gradient(135deg,#6366f1,#22d3ee)',
      'linear-gradient(135deg,#a855f7,#ec4899)',
      'linear-gradient(135deg,#10b981,#14b8a6)',
    ];

    const sandboxAttr = d.popupShield
      ? 'sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"'
      : '';

    let playerContentHtml = '';
    if (activeMode === 'vidsrc' && vidsrcSrc) {
      playerContentHtml = `
        <iframe
          id="vidsrc-player"
          src="${esc(vidsrcSrc)}"
          title="${esc(movie.Title)} VidSrc Player"
          width="100%"
          height="100%"
          frameborder="0"
          ${sandboxAttr}
          allowfullscreen
          allow="autoplay; encrypted-media; picture-in-picture"
        ></iframe>
      `;
    } else if (activeMode === 'vidbolt' && vidboltSrc) {
      playerContentHtml = `
        <iframe
          id="vidbolt-player"
          src="${esc(vidboltSrc)}"
          title="${esc(movie.Title)} Vidbolt Player"
          width="100%"
          height="100%"
          frameborder="0"
          ${sandboxAttr}
          allowfullscreen
          allow="autoplay; encrypted-media; picture-in-picture"
        ></iframe>
      `;
    } else if (activeYtId) {
      playerContentHtml = `
        <iframe
          src="https://www.youtube-nocookie.com/embed/${esc(activeYtId)}?enablejsapi=1&rel=0&modestbranding=1${prefs.autoplay ? '&autoplay=1' : ''}"
          title="${esc(movie.Title)} Official Trailer"
          width="100%"
          height="100%"
          frameborder="0"
          allowfullscreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        ></iframe>
      `;
    } else {
      playerContentHtml = `
        <div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;background-image:radial-gradient(circle at 30% 25%, ${esc(accent)}33, transparent 58%), radial-gradient(circle at 80% 80%, rgba(99,102,241,0.22), transparent 60%);">
          <div style="max-width:440px;">
            <div class="glass-pill" style="width:52px;height:52px;border-radius:16px;margin:0 auto 12px;display:flex;align-items:center;justify-content:center;color:#ff2e54;">${ICONS.film}</div>
            <h3 class="font-display" style="margin:0 0 6px;font-size:18px;">Stream Unavailable — Watch Official Trailer</h3>
            <p style="margin:0 0 14px;font-size:13px;color:rgba(255,255,255,0.65);">
              This title hasn't linked a direct stream or embedded trailer ID yet. Open its official YouTube trailer or paste a YouTube link below.
            </p>
            <a href="${esc(ytSearchUrl)}" target="_blank" rel="noreferrer" class="btn-primary-cta snappy" style="height:40px;font-size:13px;margin-bottom:12px;">
              ${ICONS.play}<span>Search Trailer on YouTube</span>${ICONS.external}
            </a>
            <input type="text" id="manual-yt-input" placeholder="Paste YouTube trailer URL or ID to embed here" style="width:100%;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.16);color:#fff;font-size:12px;text-align:center;outline:none;" />
          </div>
        </div>
      `;
    }

    root.innerHTML = `
      <div class="detail-page">
        ${d.lightsOff ? '<div id="lights-off-backdrop" class="lights-off-backdrop"></div>' : ''}

        <div class="detail-ambient-bg">
          <img src="${esc(safeUrl(movie.Backdrop) || safeUrl(movie.Poster))}" data-fallback="${esc(safeUrl(movie.Poster))}" alt="" class="detail-ambient-img" />
          <div style="position:absolute;inset:0;background:radial-gradient(ellipse 75% 50% at 65% 15%, ${esc(accent)}38 0%, transparent 60%), radial-gradient(ellipse 55% 45% at 15% 40%, rgba(99,102,241,0.22) 0%, transparent 62%), linear-gradient(180deg, rgba(6,7,11,0.45) 0%, #06070B 72%);"></div>
        </div>

        <main class="container-max">
          <div class="detail-topbar">
            <div class="detail-topbar-left">
              <button type="button" id="detail-back-btn" class="glass-dock btn-compact snappy">
                ${ICONS.arrowLeft}<span>Back</span>
              </button>
              <div class="desktop-only-header" style="font-size:12px;color:rgba(255,255,255,0.58);">
                <span class="glass-pill font-mono-tech" style="padding:4px 10px;border-radius:999px;text-transform:uppercase;color:#fff;margin-right:8px;">${esc(movie.Type)}</span>
                ${movie.Year ? `<span class="font-mono-tech">${esc(movie.Year)}</span>` : ''}
                ${movie.Runtime ? `<span> • </span><span class="font-mono-tech">${esc(movie.Runtime)}</span>` : ''}
                ${movie.Rated ? `<span class="hero-chip-rated" style="margin-left:8px;">${esc(movie.Rated)}</span>` : ''}
              </div>
            </div>
            <div class="detail-topbar-right">
              <button type="button" id="toggle-custom-hud-btn" class="glass-dock btn-compact snappy" style="${
                prefs.customHudEnabled !== false
                  ? 'border-color:rgba(255,46,84,0.5);background:rgba(229,9,20,0.2);color:#fff;'
                  : ''
              }" title="Toggle Velora Custom Player Menu vs Original Player Menu">
                ${ICONS.sliders}<span>Custom Menu: ${prefs.customHudEnabled !== false ? 'ON' : 'OFF'}</span>
              </button>
              <button type="button" data-toggle-watchlist="${esc(movie.imdbID)}" class="glass-dock btn-compact snappy ${saved ? 'saved' : ''}">
                ${saved ? ICONS.check : ICONS.bookmark}<span>${saved ? 'Saved' : 'My List'}</span>
              </button>
              <button type="button" id="detail-share-btn" class="glass-dock btn-compact snappy">
                ${ICONS.share}<span id="share-label">Share</span>
              </button>
            </div>
          </div>

          <!-- Video Player Stage -->
          <div class="glass-panel player-card snappy ${d.lightsOff ? 'lights-on-top' : ''}">
            <div id="vp-mount" class="player-viewport" data-reload="${d.reloadNonce}"></div>

            <div class="player-controls-bar">
              <div class="player-mode-group">
                <button type="button" id="mode-vidsrc-btn" class="glass-pill player-mode-btn snappy ${activeMode === 'vidsrc' ? 'active-stream' : ''}">
                  ${ICONS.zap}
                  <span>${
                    movie.Type === 'series'
                      ? `VidSrc S${String(d.season).padStart(2, '0')}·E${String(d.episode).padStart(2, '0')}`
                      : 'VidSrc (HD)'
                  }</span>
                </button>
                <button type="button" id="mode-vidbolt-btn" ${!hasVidbolt ? 'disabled' : ''} class="glass-pill player-mode-btn snappy ${activeMode === 'vidbolt' ? 'active-stream' : ''}">
                  ${ICONS.radio}
                  <span>Vidbolt</span>
                </button>
                <button type="button" id="mode-trailer-btn" class="glass-pill player-mode-btn snappy ${activeMode === 'trailer' ? 'active-trailer' : ''}">
                  ${ICONS.film}
                  <span>YouTube Trailer</span>
                </button>
              </div>

              <div class="player-tools-group">
                ${
                  activeMode === 'vidsrc'
                    ? `<span class="player-status-pill">${ICONS.radio}<span>VidSrc • ${esc(movie.imdbID)}</span></span>`
                    : activeMode === 'vidbolt' && hasVidbolt
                      ? `<span class="player-status-pill">${ICONS.radio}<span>${esc(d.telemetryStatus)} • #${esc(movie.tmdbId)}</span></span>`
                      : `<span class="player-status-pill warn">Trailer mode</span>`
                }
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <button type="button" id="player-zoom-btn" class="glass-pill player-tool-btn snappy" title="Cycle video zoom">
                    ${ICONS.zoom}<span class="player-tool-label">Zoom</span>
                  </button>
                  <button type="button" id="player-reload-btn" class="glass-pill player-tool-btn snappy" title="Reload player">
                    ${ICONS.refresh}<span class="player-tool-label">Reload</span>
                  </button>
                  <button type="button" id="player-lights-btn" class="glass-pill player-tool-btn snappy ${d.lightsOff ? 'active-amber' : ''}" title="Cinema Dim">
                    ${ICONS.bulb}<span class="player-tool-label">${d.lightsOff ? 'Lights On' : 'Dim'}</span>
                  </button>
                  <button type="button" id="player-options-btn" class="glass-pill player-tool-btn snappy" title="Source Options">
                    ${ICONS.sliders}<span class="player-tool-label">Options</span>
                  </button>
                </div>
              </div>
            </div>

            ${
              d.showOptions
                ? `<div class="options-drawer">
                    <div>
                      <p style="margin:0 0 8px;font-weight:600;display:flex;align-items:center;gap:6px;"><span style="color:#ff2e54;display:inline-flex;">${ICONS.sliders}</span> Stream Customization</p>
                      <label style="display:flex;align-items:center;gap:8px;color:rgba(255,255,255,0.78);cursor:pointer;margin-bottom:6px;">
                        <input type="checkbox" id="toggle-custom-params" ${d.useCustomParams ? 'checked' : ''} style="accent-color:#e50914;" />
                        <span>Append accent &amp; autoplay query params (<code class="font-mono-tech">?color=${esc(prefs.accentHex)}</code>)</span>
                      </label>
                      <label style="display:flex;align-items:center;gap:8px;color:rgba(255,255,255,0.78);cursor:pointer;margin-bottom:6px;">
                        <input type="checkbox" id="toggle-sandbox-shield" ${d.popupShield ? 'checked' : ''} style="accent-color:#e50914;" />
                        <span>Experimental iframe sandbox (most servers block this)</span>
                      </label>
                      <form id="vidsrc-domain-form" style="margin-top:8px;">
                        <span style="display:block;font-size:11px;color:rgba(255,255,255,0.55);margin-bottom:4px;">Custom VidSrc Domain (reduces ads by 50% via Cloudflare CNAME):</span>
                        <div style="display:flex;gap:8px;">
                          <input type="text" id="vidsrc-domain-input" value="${esc(prefs.vidsrcDomain || 'https://vidsrc.sh')}" placeholder="https://player.yoursite.com" style="flex:1;height:34px;padding:0 12px;border-radius:999px;background:rgba(0,0,0,0.45);border:1px solid rgba(255,255,255,0.16);color:#fff;outline:none;font-size:12px;" />
                          <button type="submit" style="height:34px;padding:0 14px;border-radius:999px;border:0;background:#fff;color:#08090f;font-weight:600;cursor:pointer;">Save</button>
                        </div>
                      </form>
                    </div>
                    <form id="manual-tmdb-form">
                      <p style="margin:0 0 8px;font-weight:600;display:flex;align-items:center;gap:6px;"><span style="color:#67e8f9;display:inline-flex;">${ICONS.zap}</span> Manual TMDB ID Override (Optional)</p>
                      <div style="display:flex;gap:8px;">
                        <input type="text" id="manual-tmdb-input" placeholder="${movie.tmdbId ? `Current TMDB ID: ${movie.tmdbId}` : 'Enter TMDB ID (e.g. 1007757)'}" style="flex:1;height:36px;padding:0 12px;border-radius:999px;background:rgba(0,0,0,0.45);border:1px solid rgba(255,255,255,0.16);color:#fff;outline:none;" class="font-mono-tech" />
                        <button type="submit" style="height:36px;padding:0 16px;border-radius:999px;border:0;background:#fff;color:#08090f;font-weight:600;cursor:pointer;">Apply</button>
                      </div>
                    </form>
                  </div>`
                : ''
            }
          </div>

          <!-- Series Season & Episode Picker -->
          ${
            movie.Type === 'series' && seasonNumbers.length > 0
              ? `<div class="glass-panel episodes-panel">
                  <div class="episodes-header">
                    <div style="display:flex;align-items:center;gap:10px;">
                      <span style="width:34px;height:34px;border-radius:999px;background:rgba(6,182,212,0.16);border:1px solid rgba(34,211,238,0.3);display:flex;align-items:center;justify-content:center;color:#67e8f9;">${ICONS.tv}</span>
                      <div>
                        <h3 class="font-display" style="margin:0;font-size:17px;">Seasons &amp; Episodes</h3>
                        <p style="margin:2px 0 0;font-size:12px;color:rgba(255,255,255,0.5);">Select an episode to play immediately</p>
                      </div>
                    </div>
                    <div class="season-pills no-scrollbar">
                      ${seasonNumbers
                        .map(
                          (s) =>
                            `<button type="button" data-select-season="${s}" class="season-pill snappy ${s === d.season ? 'active' : ''}">Season ${s}</button>`
                        )
                        .join('')}
                    </div>
                  </div>
                  <div class="episodes-grid">
                    ${currentEpisodes
                      .map((ep) => {
                        const isPlaying = ep.season === d.season && ep.episode === d.episode;
                        return `
                          <button type="button" data-select-ep="${ep.episode}" data-ep-season="${ep.season}" class="episode-btn snappy ${isPlaying ? 'active' : ''}">
                            <span class="episode-num-box">${isPlaying ? ICONS.play : `E${String(ep.episode).padStart(2, '0')}`}</span>
                            <div style="min-width:0;flex:1;">
                              <p style="margin:0;font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(ep.title)}</p>
                              ${
                                ep.overview
                                  ? `<p style="margin:2px 0 0;font-size:11px;color:rgba(255,255,255,0.46);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(ep.overview)}</p>`
                                  : ''
                              }
                            </div>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                </div>`
              : ''
          }

          <!-- Metadata & Scorecards Bento -->
          <div class="detail-grid">
            <div>
              <div class="glass-panel detail-poster-card">
                <div class="detail-poster-frame">
                  <img src="${esc(safeUrl(movie.Poster))}" data-title="${esc(movie.Title)}" data-accent="${esc(accent)}" alt="${esc(movie.Title)}" />
                </div>
                <div class="mobile-only-header">
                  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:11px;color:rgba(255,255,255,0.7);margin-bottom:6px;" class="font-mono-tech">
                    <span class="glass-pill" style="padding:2px 8px;border-radius:999px;text-transform:uppercase;color:#fff;">${esc(movie.Type)}</span>
                    ${movie.Year ? `<span>${esc(movie.Year)}</span>` : ''}
                    ${movie.Runtime ? `<span>• ${esc(movie.Runtime)}</span>` : ''}
                    ${movie.Rated ? `<span class="hero-chip-rated">${esc(movie.Rated)}</span>` : ''}
                  </div>
                  <h1 class="font-display" style="margin:0 0 4px;font-size:20px;line-height:1.15;">${esc(movie.Title)}</h1>
                  ${movie.Genre ? `<p style="margin:0;font-size:12px;color:rgba(255,255,255,0.6);">${esc(movie.Genre)}</p>` : ''}
                </div>
              </div>

              <div class="glass-panel specs-card">
                <div class="spec-row"><span>IMDb ID</span><span class="font-mono-tech" style="color:#fff;">${esc(movie.imdbID)}</span></div>
                ${
                  movie.tmdbId
                    ? `<div class="spec-row"><span>TMDB ID</span><span class="font-mono-tech" style="color:#67e8f9;">#${esc(movie.tmdbId)}</span></div>`
                    : ''
                }
                ${
                  movie.Language
                    ? `<div class="spec-row"><span>Language</span><span style="color:#fff;text-align:right;">${esc(movie.Language)}</span></div>`
                    : ''
                }
                ${
                  movie.Country
                    ? `<div class="spec-row"><span style="display:inline-flex;align-items:center;gap:5px;">${ICONS.globe} Country</span><span style="color:#fff;text-align:right;">${esc(movie.Country)}</span></div>`
                    : ''
                }
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:20px;">
              <div class="glass-panel detail-main-card">
                <div class="desktop-only-header">
                  ${
                    movie.Logo
                      ? `<img src="${esc(safeUrl(movie.Logo))}" data-logo-fallback="1" data-title="${esc(movie.Title)}" alt="${esc(movie.Title)}" class="hero-logo-img" style="margin-bottom:8px;" /><h2 class="font-display" style="margin:0 0 10px;font-size:28px;">${esc(movie.Title)}</h2>`
                      : `<h1 class="hero-title-fallback" style="font-size:40px;margin-bottom:10px;">${esc(movie.Title)}</h1>`
                  }
                  ${
                    movie.Genre
                      ? `<div class="hero-genres">${movie.Genre.split(',')
                          .map((g) => `<span class="glass-pill genre-tag">${esc(g.trim())}</span>`)
                          .join('')}</div>`
                      : ''
                  }
                </div>

                <!-- 4-Card Numeric Scorecards -->
                <div class="scores-bento">
                  <div class="score-tile">
                    <div style="display:flex;justify-content:space-between;font-size:11px;color:rgba(255,255,255,0.6);">
                      <span>IMDb Score</span><span style="color:#fcd34d;">${ICONS.star}</span>
                    </div>
                    <div style="display:flex;align-items:baseline;gap:6px;">
                      <span class="font-display" style="font-size:28px;font-weight:700;">${esc(movie.imdbRating || '—')}</span>
                      <span class="font-mono-tech" style="font-size:11px;color:rgba(255,255,255,0.45);">/ 10</span>
                    </div>
                    <div class="led-bar">
                      ${Array.from({ length: 20 })
                        .map((_, idx) => {
                          const bg =
                            idx < filledTicks
                              ? idx > 14
                                ? '#34d399'
                                : idx > 9
                                  ? '#fbbf24'
                                  : '#ff2e54'
                              : 'rgba(255,255,255,0.1)';
                          return `<span class="led-tick" style="background:${bg};"></span>`;
                        })
                        .join('')}
                    </div>
                  </div>

                  <div class="score-tile">
                    <div style="display:flex;justify-content:space-between;font-size:11px;color:rgba(255,255,255,0.6);">
                      <span>Rotten Tomatoes</span><span style="color:#fb7185;">${ICONS.sparkles}</span>
                    </div>
                    <div class="font-display" style="font-size:28px;font-weight:700;">${esc(rotten || '—')}</div>
                    <div style="font-size:11px;color:rgba(255,255,255,0.5);">${rotten ? 'Critics score' : 'Not reported'}</div>
                  </div>

                  <div class="score-tile">
                    <div style="display:flex;justify-content:space-between;font-size:11px;color:rgba(255,255,255,0.6);">
                      <span>Metacritic</span><span style="color:#67e8f9;">${ICONS.film}</span>
                    </div>
                    <div class="font-display" style="font-size:28px;font-weight:700;">${esc(metacritic || '—')}</div>
                    <div style="font-size:11px;color:rgba(255,255,255,0.5);">${metacritic ? 'Metascore' : 'Not reported'}</div>
                  </div>

                  <div class="score-tile">
                    <div style="display:flex;justify-content:space-between;font-size:11px;color:rgba(255,255,255,0.6);">
                      <span>${movie.BoxOffice ? 'Box Office' : 'Awards'}</span>
                      <span style="color:${movie.BoxOffice ? '#34d399' : '#fcd34d'};">${movie.BoxOffice ? ICONS.dollar : ICONS.award}</span>
                    </div>
                    <div class="font-display" style="font-size:22px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(movie.BoxOffice || (movie.Awards ? 'Acclaimed' : '—'))}</div>
                    <div style="font-size:11px;color:rgba(255,255,255,0.55);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(movie.Awards || 'Global release')}</div>
                  </div>
                </div>

                ${
                  movie.Plot
                    ? `<div>
                        <h3 style="margin:0 0 8px;font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:rgba(255,255,255,0.5);">Synopsis</h3>
                        <p id="detail-plot-text" style="margin:0;font-size:15px;line-height:1.65;color:rgba(255,255,255,0.86);${
                          !d.expandPlot
                            ? 'display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;'
                            : ''
                        }">${esc(movie.Plot)}</p>
                        ${
                          movie.Plot.length > 220
                            ? `<button type="button" id="toggle-plot-btn" style="margin-top:8px;border:0;background:transparent;padding:0;color:#ff4d6d;font-size:12px;font-weight:600;cursor:pointer;">${
                                d.expandPlot ? 'Show less' : 'Read full plot'
                              }</button>`
                            : ''
                        }
                      </div>`
                    : ''
                }

                ${
                  movie.Director || movie.Writer
                    ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.1);font-size:14px;">
                        ${movie.Director ? `<div><span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:rgba(255,255,255,0.45);margin-bottom:3px;">Director</span><span style="font-weight:500;">${esc(movie.Director)}</span></div>` : ''}
                        ${movie.Writer ? `<div><span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:rgba(255,255,255,0.45);margin-bottom:3px;">Writers</span><span style="color:rgba(255,255,255,0.85);">${esc(movie.Writer)}</span></div>` : ''}
                      </div>`
                    : ''
                }
              </div>

              ${
                actors.length > 0
                  ? `<div class="glass-panel" style="border-radius:22px;padding:20px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
                        <h3 class="font-display" style="margin:0;font-size:18px;">Top Cast</h3>
                        <span style="font-size:11px;color:rgba(255,255,255,0.46);">Tap to search titles</span>
                      </div>
                      <div class="cast-grid">
                        ${actors
                          .map((actor, idx) => {
                            const initials = actor
                              .split(' ')
                              .map((p) => p[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase();
                            return `
                              <button type="button" data-open-search="${esc(actor)}" class="cast-chip snappy">
                                <span class="cast-avatar-ring" style="background:${ringGradients[idx % ringGradients.length]};">
                                  <span class="cast-avatar-inner">${esc(initials || '?')}</span>
                                </span>
                                <span style="font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(actor)}</span>
                              </button>
                            `;
                          })
                          .join('')}
                      </div>
                    </div>`
                  : ''
              }
            </div>
          </div>

          ${
            d.related.length > 0
              ? `<section class="row-section" style="margin-top:22px;">
                  <div class="row-header">
                    <div>
                      <h2 class="row-title"><span>More Like This</span><span class="row-count-badge">${d.related.length}</span></h2>
                      <p class="row-subtitle">Similar ${movie.Type === 'series' ? 'series' : 'movies'} picked for you</p>
                    </div>
                  </div>
                  <div class="row-track no-scrollbar" style="padding-left:0;padding-right:0;">
                    ${d.related.map((m) => renderMovieCardHtml(m)).join('')}
                  </div>
                </section>`
              : ''
          }
        </main>
      </div>
    `;

    bindDetailEvents();
    if (global.VELORA.Player) {
      global.VELORA.Player.mount(document.getElementById('vp-mount'), {
        mode: activeMode,
        movie,
        customHudEnabled: prefs.customHudEnabled !== false,
        mediaHtml: playerContentHtml,
        initialProgress: d.startAt || 0,
        onReloadWithParams: (sec) => {
          state.detail.startAt = sec || 0;
          state.detail.reloadNonce += 1;
          renderDetailPage();
        },
      });
    }
  }

  function bindDetailEvents() {
    const backBtn = document.getElementById('detail-back-btn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        if (window.history.length > 1) window.history.back();
        else navigateTo('#/');
      });
    }

    const customHudBtn = document.getElementById('toggle-custom-hud-btn');
    if (customHudBtn) {
      customHudBtn.addEventListener('click', () => {
        const cur = Storage.getPrefs().customHudEnabled !== false;
        const next = !cur;
        Storage.updatePrefs({ customHudEnabled: next });
        // Update HUD visibility in place so the video iframe NEVER stops or reloads!
        global.VELORA.Player?.setCustomHud(next);
        customHudBtn.innerHTML = `${ICONS.sliders}<span>Custom Menu: ${next ? 'ON' : 'OFF'}</span>`;
        if (next) {
          customHudBtn.style.borderColor = 'rgba(255,46,84,0.5)';
          customHudBtn.style.background = 'rgba(229,9,20,0.2)';
          customHudBtn.style.color = '#fff';
        } else {
          customHudBtn.style.borderColor = '';
          customHudBtn.style.background = '';
          customHudBtn.style.color = '';
        }
      });
    }

    const shareBtn = document.getElementById('detail-share-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          const lbl = document.getElementById('share-label');
          if (lbl) lbl.textContent = 'Copied!';
          window.setTimeout(() => {
            const el = document.getElementById('share-label');
            if (el) el.textContent = 'Share';
          }, 2000);
        } catch {
          // ignore
        }
      });
    }

    const modeVidsrc = document.getElementById('mode-vidsrc-btn');
    if (modeVidsrc) {
      modeVidsrc.addEventListener('click', () => {
        state.detail.mode = 'vidsrc';
        renderDetailPage();
      });
    }

    const modeVidbolt = document.getElementById('mode-vidbolt-btn');
    if (modeVidbolt) {
      modeVidbolt.addEventListener('click', () => {
        if (!state.detail.movie?.tmdbId) return;
        state.detail.mode = 'vidbolt';
        renderDetailPage();
      });
    }

    const modeTrailer = document.getElementById('mode-trailer-btn');
    if (modeTrailer) {
      modeTrailer.addEventListener('click', () => {
        state.detail.mode = 'trailer';
        renderDetailPage();
      });
    }

    const sandboxCheck = document.getElementById('toggle-sandbox-shield');
    if (sandboxCheck) {
      sandboxCheck.addEventListener('change', (e) => {
        state.detail.popupShield = Boolean(e.target.checked);
        renderDetailPage();
      });
    }

    const vidsrcDomainForm = document.getElementById('vidsrc-domain-form');
    if (vidsrcDomainForm) {
      vidsrcDomainForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('vidsrc-domain-input');
        const val = (input?.value || '').trim() || 'https://vidsrc.sh';
        Storage.updatePrefs({ vidsrcDomain: val });
        renderDetailPage();
      });
    }

    const zoomOutBtn = document.getElementById('player-zoom-btn');
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', () => {
        global.VELORA.Player?.cycleZoom();
      });
    }

    const reloadBtn = document.getElementById('player-reload-btn');
    if (reloadBtn) {
      reloadBtn.addEventListener('click', () => {
        state.detail.reloadNonce += 1;
        renderDetailPage();
      });
    }

    const lightsBtn = document.getElementById('player-lights-btn');
    const lightsBg = document.getElementById('lights-off-backdrop');
    if (lightsBtn) {
      lightsBtn.addEventListener('click', () => {
        state.detail.lightsOff = !state.detail.lightsOff;
        renderDetailPage();
      });
    }
    if (lightsBg) {
      lightsBg.addEventListener('click', () => {
        state.detail.lightsOff = false;
        renderDetailPage();
      });
    }

    const optionsBtn = document.getElementById('player-options-btn');
    if (optionsBtn) {
      optionsBtn.addEventListener('click', () => {
        state.detail.showOptions = !state.detail.showOptions;
        renderDetailPage();
      });
    }

    const customParamCheck = document.getElementById('toggle-custom-params');
    if (customParamCheck) {
      customParamCheck.addEventListener('change', (e) => {
        state.detail.useCustomParams = Boolean(e.target.checked);
        renderDetailPage();
      });
    }

    const manualTmdbForm = document.getElementById('manual-tmdb-form');
    if (manualTmdbForm) {
      manualTmdbForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('manual-tmdb-input');
        const val = Number((input?.value || '').trim());
        if (Number.isFinite(val) && val > 0 && state.detail.movie) {
          Storage.setManualTmdbId(state.detail.movie.imdbID, val);
          state.detail.movie.tmdbId = val;
          state.detail.mode = 'vidbolt';
          state.detail.showOptions = false;
          renderDetailPage();
        }
      });
    }

    const manualYtInput = document.getElementById('manual-yt-input');
    if (manualYtInput) {
      manualYtInput.addEventListener('input', (e) => {
        const raw = e.target.value;
        const m = raw.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)?([a-zA-Z0-9_-]{11})/);
        if (m?.[1]) {
          state.detail.manualYtId = m[1];
          renderDetailPage();
        }
      });
    }

    const plotBtn = document.getElementById('toggle-plot-btn');
    if (plotBtn) {
      plotBtn.addEventListener('click', () => {
        state.detail.expandPlot = !state.detail.expandPlot;
        renderDetailPage();
      });
    }
  }

  async function loadMovieDetail(route) {
    state.detail = {
      imdbID: route.imdbID,
      movie: null,
      related: [],
      loading: true,
      mode: route.mode || (Storage.getPrefs().defaultMode === 'trailer' ? 'trailer' : 'vidsrc'),
      season: route.season,
      episode: route.episode,
      lightsOff: false,
      popupShield: false,
      startAt: 0,
      showOptions: false,
      useCustomParams: false,
      manualYtId: '',
      telemetryStatus: 'Stream Ready',
      expandPlot: false,
      reloadNonce: 0,
    };
    renderDetailPage();

    const prefs = Storage.getPrefs();
    const movie = await Api.getMovieFullDetails(route.imdbID, prefs.tmdbOverrides);
    if (parseRoute().imdbID !== route.imdbID) return;

    state.detail.movie = movie;
    state.detail.loading = false;
    renderDetailPage();

    if (movie) {
      Storage.recordProgress({
        imdbID: movie.imdbID,
        title: movie.Title,
        poster: movie.Poster,
        backdrop: movie.Backdrop,
        type: movie.Type,
        season: movie.Type === 'series' ? route.season : undefined,
        episode: movie.Type === 'series' ? route.episode : undefined,
      });

      const rel = await Api.getRelatedMovies(movie);
      if (parseRoute().imdbID === route.imdbID) {
        state.detail.related = rel;
        renderDetailPage();
      }
    }
  }

  /* ---------------- SEARCH & SETTINGS MODALS ---------------- */
  let searchDebounce = null;

  function openSearchModal(prefill = '') {
    state.searchOpen = true;
    state.settingsOpen = false;
    if (typeof prefill === 'string') {
      state.searchQuery = prefill;
    }
    renderModal();
    runSearch(1);
    window.setTimeout(() => {
      document.getElementById('search-modal-input')?.focus();
    }, 40);
  }

  function closeModals() {
    state.searchOpen = false;
    state.settingsOpen = false;
    renderModal();
  }

  async function runSearch(page = 1) {
    const q = state.searchQuery.trim();
    if (page === 1) {
      state.searchLoading = true;
      renderSearchResultsArea();
    } else {
      state.searchLoadingMore = true;
      renderSearchResultsArea();
    }

    const payload = await Api.searchMovies(q, {
      type: state.searchType,
      year: state.searchYear,
      page,
    });

    if (page === 1) {
      state.searchResults = payload.items;
    } else {
      const ids = new Set(state.searchResults.map((m) => m.imdbID));
      for (const item of payload.items) {
        if (!ids.has(item.imdbID)) {
          ids.add(item.imdbID);
          state.searchResults.push(item);
        }
      }
    }
    state.searchTotal = payload.totalResults;
    state.searchPage = page;
    state.searchNote = payload.sourceNote || '';
    state.searchLoading = false;
    state.searchLoadingMore = false;
    renderSearchResultsArea();
  }

  function renderSearchResultsArea() {
    const container = document.getElementById('search-results-body');
    const countBadge = document.getElementById('search-count-badge');
    if (countBadge) {
      countBadge.textContent =
        state.searchQuery.trim() && !state.searchLoading
          ? `${state.searchTotal.toLocaleString()} results`
          : '';
    }
    if (!container) return;

    if (state.searchLoading) {
      container.innerHTML = `<div class="search-results-grid">${Array.from({ length: 6 })
        .map(() => `<div class="skeleton" style="height:96px;border-radius:16px;"></div>`)
        .join('')}</div>`;
      return;
    }

    if (!state.searchResults.length) {
      container.innerHTML = `
        <div style="padding:48px 16px;text-align:center;">
          <p class="font-display" style="margin:0 0 6px;font-size:18px;">No matches found for &ldquo;${esc(state.searchQuery)}&rdquo;</p>
          <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.46);">Try another movie title, remove the year filter, or check spelling.</p>
        </div>
      `;
      return;
    }

    const hasMore =
      state.searchQuery.trim().length > 0 && state.searchResults.length < state.searchTotal;

    container.innerHTML = `
      ${
        state.searchNote
          ? `<div style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#67e8f9;background:rgba(6,182,212,0.1);border:1px solid rgba(34,211,238,0.22);padding:5px 12px;border-radius:12px;margin-bottom:12px;">${ICONS.sparkles}<span>${esc(state.searchNote)}</span></div>`
          : ''
      }
      <div class="search-results-grid">
        ${state.searchResults
          .map(
            (item) => `
            <button type="button" data-search-pick="${esc(item.imdbID)}" class="search-result-item snappy">
              <div class="search-result-poster">
                ${
                  safeUrl(item.Poster)
                    ? `<img src="${esc(safeUrl(item.Poster))}" data-title="${esc(item.Title)}" data-accent="${esc(item.accent || '#e50914')}" alt="${esc(item.Title)}" />`
                    : `<div class="poster-fallback" style="padding:6px;background-image:radial-gradient(circle at 25% 20%, ${esc(item.accent || '#e50914')}44, transparent 58%);"><span class="font-display" style="font-weight:600;font-size:10px;line-height:1.2;">${esc(item.Title)}</span></div>`
                }
              </div>
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                  <span class="font-mono-tech" style="font-size:10px;text-transform:uppercase;padding:2px 6px;border-radius:4px;background:rgba(255,255,255,0.1);color:rgba(255,255,255,0.78);">${esc(item.Type)}</span>
                  ${item.Year ? `<span class="font-mono-tech" style="font-size:11px;color:rgba(255,255,255,0.55);">${esc(item.Year)}</span>` : ''}
                  ${item.imdbRating ? `<span class="font-mono-tech" style="font-size:11px;color:#fcd34d;display:inline-flex;align-items:center;gap:3px;">${ICONS.star}${esc(item.imdbRating)}</span>` : ''}
                </div>
                <p class="font-display" style="margin:0 0 2px;font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.Title)}</p>
                ${item.Genre ? `<p style="margin:0;font-size:12px;color:rgba(255,255,255,0.5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.Genre)}</p>` : ''}
              </div>
              <span style="width:34px;height:34px;border-radius:999px;background:rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;flex-shrink:0;">${ICONS.play}</span>
            </button>
          `
          )
          .join('')}
      </div>
      ${
        hasMore
          ? `<div style="display:flex;justify-content:center;padding-top:16px;">
              <button type="button" id="search-load-more" class="glass-pill btn-compact snappy">
                ${state.searchLoadingMore ? 'Loading...' : `Load More Results (${state.searchResults.length} of ${state.searchTotal})`}
              </button>
            </div>`
          : ''
      }
    `;
  }

  function renderModal() {
    const root = document.getElementById('modal-root');
    if (!state.searchOpen && !state.settingsOpen) {
      root.innerHTML = '';
      return;
    }

    if (state.settingsOpen) {
      const prefs = Storage.getPrefs();
      const swatches = [
        { label: 'Crimson', hex: 'e50914' },
        { label: 'Violet', hex: '7c3aed' },
        { label: 'Cyan', hex: '06b6d4' },
        { label: 'Amber', hex: 'f59e0b' },
        { label: 'Emerald', hex: '10b981' },
      ];
      root.innerHTML = `
        <div id="modal-overlay" class="modal-overlay centered">
          <div class="glass-panel modal-card settings-card">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="width:36px;height:36px;border-radius:999px;background:rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;color:#ff2e54;">${ICONS.sliders}</span>
                <div>
                  <h2 class="font-display" style="margin:0;font-size:18px;">Player Preferences</h2>
                  <p style="margin:2px 0 0;font-size:12px;color:rgba(255,255,255,0.5);">Customize stream &amp; trailer playback behavior</p>
                </div>
              </div>
              <button type="button" id="close-modal-btn" class="glass-pill" style="width:32px;height:32px;border-radius:999px;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.75);cursor:pointer;">${ICONS.x}</button>
            </div>

            <div>
              <label style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.1em;color:rgba(255,255,255,0.55);font-weight:600;margin-bottom:8px;">Default Playback Source</label>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <button type="button" data-pref-mode="vidsrc" style="padding:12px;border-radius:16px;text-align:left;cursor:pointer;color:#fff;border:1px solid ${prefs.defaultMode !== 'trailer' ? '#ff2e54' : 'rgba(255,255,255,0.1)'};background:${prefs.defaultMode !== 'trailer' ? 'rgba(229,9,20,0.2)' : 'rgba(255,255,255,0.04)'};">
                  <div class="font-display" style="font-weight:600;font-size:14px;display:flex;align-items:center;gap:6px;"><span style="color:#ff2e54;">${ICONS.zap}</span>Full Stream</div>
                  <p style="margin:4px 0 0;font-size:11px;color:rgba(255,255,255,0.56);">Auto-resolve movie &amp; episode player</p>
                </button>
                <button type="button" data-pref-mode="trailer" style="padding:12px;border-radius:16px;text-align:left;cursor:pointer;color:#fff;border:1px solid ${prefs.defaultMode === 'trailer' ? '#22d3ee' : 'rgba(255,255,255,0.1)'};background:${prefs.defaultMode === 'trailer' ? 'rgba(6,182,212,0.2)' : 'rgba(255,255,255,0.04)'};">
                  <div class="font-display" style="font-weight:600;font-size:14px;display:flex;align-items:center;gap:6px;"><span style="color:#67e8f9;">${ICONS.film}</span>YouTube Trailer</div>
                  <p style="margin:4px 0 0;font-size:11px;color:rgba(255,255,255,0.56);">Start with official trailer first</p>
                </button>
              </div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);">
              <div>
                <p style="margin:0;font-size:14px;font-weight:500;">Autoplay when opening</p>
                <p style="margin:2px 0 0;font-size:12px;color:rgba(255,255,255,0.5);">Attempt immediate playback inside embed players</p>
              </div>
              <button type="button" id="pref-autoplay-toggle" style="width:46px;height:24px;border-radius:999px;border:0;padding:2px;background:${prefs.autoplay ? '#e50914' : 'rgba(255,255,255,0.2)'};cursor:pointer;display:flex;align-items:center;">
                <span style="width:20px;height:20px;border-radius:999px;background:#fff;transform:translateX(${prefs.autoplay ? '22px' : '0'});transition:transform 150ms ease;"></span>
              </button>
            </div>

            <div>
              <label style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.1em;color:rgba(255,255,255,0.55);font-weight:600;margin-bottom:8px;">Player Query Accent Theme</label>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                ${swatches
                  .map((s) => {
                    const active = prefs.accentHex === s.hex;
                    return `<button type="button" data-pref-hex="${s.hex}" style="padding:6px 12px;border-radius:999px;font-size:12px;display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:${active ? '#fff' : 'rgba(255,255,255,0.72)'};background:${active ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.04)'};border:1px solid ${active ? '#fff' : 'rgba(255,255,255,0.1)'};"><span style="width:10px;height:10px;border-radius:999px;background:#${s.hex};"></span>${s.label}</button>`;
                  })
                  .join('')}
              </div>
            </div>

            <div style="font-size:12px;color:rgba(255,255,255,0.52);background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:16px;padding:12px 14px;line-height:1.55;">
              VELORA resolves metadata from OMDb &amp; Cinemeta and maps IMDb IDs to stream IDs automatically — search by any movie or series name without manual IDs.
            </div>
          </div>
        </div>
      `;
      return;
    }

    const suggestions = ['Inception', 'Dune', 'Interstellar', '3 Idiots', 'Breaking Bad', 'John Wick', 'Avengers', 'Oppenheimer', 'Batman', 'Arcane'];
    root.innerHTML = `
      <div id="modal-overlay" class="modal-overlay">
        <div class="glass-panel modal-card">
          <div class="search-modal-head">
            <div class="search-input-row">
              <span style="color:#ff2e54;display:inline-flex;">${ICONS.search}</span>
              <input id="search-modal-input" type="text" class="search-input" value="${esc(state.searchQuery)}" placeholder="Search any movie, web series, or actor's work by name..." />
              <button type="button" id="close-modal-btn" class="glass-pill" style="padding:5px 12px;border-radius:999px;font-size:11px;color:rgba(255,255,255,0.78);cursor:pointer;">ESC</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
              <div style="display:flex;gap:6px;">
                ${[
                  { id: '', label: 'All Titles', icon: ICONS.sparkles },
                  { id: 'movie', label: 'Movies', icon: ICONS.film },
                  { id: 'series', label: 'TV Series', icon: ICONS.tv },
                ]
                  .map(
                    (t) =>
                      `<button type="button" data-search-type="${t.id}" class="snappy" style="padding:6px 12px;border-radius:999px;border:0;font-size:12px;font-weight:${state.searchType === t.id ? '600' : '500'};display:inline-flex;align-items:center;gap:6px;cursor:pointer;background:${state.searchType === t.id ? '#fff' : 'rgba(255,255,255,0.06)'};color:${state.searchType === t.id ? '#08090f' : 'rgba(255,255,255,0.75)'};">${t.icon}<span>${t.label}</span></button>`
                  )
                  .join('')}
              </div>
              <div style="display:flex;align-items:center;gap:10px;">
                <div style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);">
                  <span style="color:rgba(255,255,255,0.5);display:inline-flex;">${ICONS.calendar}</span>
                  <input id="search-year-input" type="text" maxlength="4" value="${esc(state.searchYear)}" placeholder="Year" class="font-mono-tech" style="width:44px;background:transparent;border:0;color:#fff;font-size:12px;outline:none;" />
                </div>
                <span id="search-count-badge" class="font-mono-tech" style="font-size:12px;color:rgba(255,255,255,0.55);"></span>
              </div>
            </div>
            ${
              !state.searchQuery.trim()
                ? `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
                    <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:rgba(255,255,255,0.4);margin-right:2px;">Try:</span>
                    ${suggestions
                      .map(
                        (s) =>
                          `<button type="button" data-search-suggest="${esc(s)}" class="snappy" style="padding:4px 10px;border-radius:999px;font-size:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:rgba(255,255,255,0.78);cursor:pointer;">${esc(s)}</button>`
                      )
                      .join('')}
                  </div>`
                : ''
            }
          </div>
          <div id="search-results-body" class="search-results-body"></div>
        </div>
      </div>
    `;

    const inputEl = document.getElementById('search-modal-input');
    if (inputEl) {
      inputEl.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        window.clearTimeout(searchDebounce);
        searchDebounce = window.setTimeout(() => runSearch(1), 280);
      });
    }

    const yearEl = document.getElementById('search-year-input');
    if (yearEl) {
      yearEl.addEventListener('input', (e) => {
        state.searchYear = e.target.value.replace(/\D/g, '');
        e.target.value = state.searchYear;
        window.clearTimeout(searchDebounce);
        searchDebounce = window.setTimeout(() => runSearch(1), 280);
      });
    }
  }

  /* ---------------- GLOBAL EVENT DELEGATION ---------------- */
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    // Close modals when clicking backdrop or close btn
    if (target.id === 'modal-overlay' || target.closest('#close-modal-btn')) {
      closeModals();
      return;
    }

    // Open search modal
    const openSearchEl = target.closest('#open-search-btn, [data-open-search]');
    if (openSearchEl) {
      const prefill = openSearchEl.getAttribute('data-open-search') || '';
      openSearchModal(prefill);
      return;
    }

    // Open settings modal
    if (target.closest('#open-settings-btn')) {
      state.settingsOpen = true;
      state.searchOpen = false;
      renderModal();
      return;
    }

    // Nav tabs
    const navTabEl = target.closest('[data-nav-tab]');
    if (navTabEl) {
      e.preventDefault();
      state.activeTab = navTabEl.getAttribute('data-nav-tab') || 'all';
      state.heroIndex = 0;
      if (parseRoute().page !== 'home') {
        navigateTo('#/');
      } else {
        renderNavbar();
        renderHomePage();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Watchlist Toggle (prevents navigating underlying card link)
    const toggleWl = target.closest('[data-toggle-watchlist]');
    if (toggleWl) {
      e.preventDefault();
      e.stopPropagation();
      const id = toggleWl.getAttribute('data-toggle-watchlist');
      const movieObj =
        (state.detail.movie && state.detail.movie.imdbID === id ? state.detail.movie : null) ||
        CURATED_BY_IMDB[id] ||
        Storage.getWatchlist().find((m) => m.imdbID === id) ||
        state.searchResults.find((m) => m.imdbID === id);

      if (movieObj) {
        const nowSaved = Storage.toggleWatchlist(movieObj);
        renderNavbar();
        if (parseRoute().page === 'detail') {
          renderDetailPage();
        } else if (state.activeTab === 'mylist') {
          renderHomePage();
        } else {
          // Update all bookmark buttons for this movie ID in-place without resetting scroll!
          document.querySelectorAll(`[data-toggle-watchlist="${id}"]`).forEach((btn) => {
            btn.classList.toggle('saved', nowSaved);
            if (btn.classList.contains('card-bookmark-btn')) {
              btn.innerHTML = nowSaved ? ICONS.check : ICONS.bookmark;
            } else {
              btn.innerHTML = `${nowSaved ? ICONS.check : ICONS.bookmark}<span>${nowSaved ? 'In My List' : 'My List'}</span>`;
            }
          });
        }
      }
      return;
    }

    // Hero thumbnail click
    const heroBtn = target.closest('[data-hero-index]');
    if (heroBtn) {
      state.heroIndex = Number(heroBtn.getAttribute('data-hero-index'));
      updateHeroInPlace();
      return;
    }

    // Genre pill click
    const genreBtn = target.closest('[data-genre]');
    if (genreBtn) {
      state.selectedGenre = genreBtn.getAttribute('data-genre') || 'All';
      renderHomePage();
      return;
    }

    // Remove Continue Watching item
    const remHistBtn = target.closest('[data-remove-history]');
    if (remHistBtn) {
      e.preventDefault();
      e.stopPropagation();
      Storage.removeHistoryItem(remHistBtn.getAttribute('data-remove-history'));
      renderHomePage();
      return;
    }

    // Row Scroll Arrows
    const scrollBtn = target.closest('[data-scroll-row]');
    if (scrollBtn) {
      const rowId = scrollBtn.getAttribute('data-scroll-row');
      const dir = scrollBtn.getAttribute('data-scroll-dir');
      const track = document.getElementById(`row-track-${rowId}`);
      if (track) {
        const dist = Math.max(track.clientWidth * 0.78, 320);
        track.scrollBy({ left: dir === 'left' ? -dist : dist, behavior: 'smooth' });
      }
      return;
    }

    // Search Modal actions
    const searchTypeBtn = target.closest('[data-search-type]');
    if (searchTypeBtn) {
      state.searchType = searchTypeBtn.getAttribute('data-search-type') || '';
      renderModal();
      runSearch(1);
      return;
    }

    const suggestBtn = target.closest('[data-search-suggest]');
    if (suggestBtn) {
      state.searchQuery = suggestBtn.getAttribute('data-search-suggest') || '';
      renderModal();
      runSearch(1);
      return;
    }

    const pickBtn = target.closest('[data-search-pick]');
    if (pickBtn) {
      const id = pickBtn.getAttribute('data-search-pick');
      closeModals();
      navigateTo(`#/movie/${encodeURIComponent(id)}`);
      return;
    }

    if (target.closest('#search-load-more')) {
      if (!state.searchLoadingMore) runSearch(state.searchPage + 1);
      return;
    }

    // Settings Modal actions
    const prefModeBtn = target.closest('[data-pref-mode]');
    if (prefModeBtn) {
      Storage.updatePrefs({ defaultMode: prefModeBtn.getAttribute('data-pref-mode') });
      renderModal();
      return;
    }
    if (target.closest('#pref-autoplay-toggle')) {
      Storage.updatePrefs({ autoplay: !Storage.getPrefs().autoplay });
      renderModal();
      return;
    }
    const prefHexBtn = target.closest('[data-pref-hex]');
    if (prefHexBtn) {
      Storage.updatePrefs({ accentHex: prefHexBtn.getAttribute('data-pref-hex') });
      renderModal();
      return;
    }

    // Series Season & Episode pickers
    const seasonBtn = target.closest('[data-select-season]');
    if (seasonBtn && state.detail.movie) {
      const nextSeason = Number(seasonBtn.getAttribute('data-select-season'));
      state.detail.season = nextSeason;
      state.detail.episode = 1;
      window.location.hash = `#/movie/${encodeURIComponent(state.detail.movie.imdbID)}?s=${nextSeason}&e=1`;
      return;
    }

    const epBtn = target.closest('[data-select-ep]');
    if (epBtn && state.detail.movie) {
      const nextEp = Number(epBtn.getAttribute('data-select-ep'));
      const nextSeason = Number(epBtn.getAttribute('data-ep-season') || state.detail.season);
      state.detail.season = nextSeason;
      state.detail.episode = nextEp;
      if (state.detail.mode === 'trailer') state.detail.mode = 'vidsrc';
      window.location.hash = `#/movie/${encodeURIComponent(state.detail.movie.imdbID)}?s=${nextSeason}&e=${nextEp}`;
    }
  });

  /* Keyboard shortcuts (Cmd/Ctrl + K and Esc) */
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (state.searchOpen) closeModals();
      else openSearchModal('');
    } else if (e.key === 'Escape' && (state.searchOpen || state.settingsOpen)) {
      closeModals();
    }
  });

  /* VidSrc, Vidbolt & YouTube postMessage Telemetry Listener */
  window.addEventListener('message', (event) => {
    try {
      const raw = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      if (!raw || typeof raw !== 'object') return;

      // Official VidSrc PLAYER_EVENT (works on vidsrc.sh & custom VidSrc domains)
      if (raw.type === 'PLAYER_EVENT' && raw.data) {
        const { player_status, player_progress, player_duration } = raw.data;
        if (player_status === 'playing') state.detail.telemetryStatus = 'Playing';
        else if (player_status === 'paused') state.detail.telemetryStatus = 'Paused';
        else if (player_status === 'seeked') state.detail.telemetryStatus = 'Seeked';
        else if (player_status === 'completed') state.detail.telemetryStatus = 'Completed';

        global.VELORA.Player?.syncExternalTelemetry(raw);

        if (state.detail.movie && (typeof player_progress === 'number' || typeof player_duration === 'number')) {
          Storage.recordProgress({
            imdbID: state.detail.movie.imdbID,
            title: state.detail.movie.Title,
            poster: state.detail.movie.Poster,
            backdrop: state.detail.movie.Backdrop,
            type: state.detail.movie.Type,
            season: state.detail.movie.Type === 'series' ? state.detail.season : undefined,
            episode: state.detail.movie.Type === 'series' ? state.detail.episode : undefined,
            currentTime: player_progress,
            duration: player_duration,
          });
        }

        if (
          player_status === 'completed' &&
          state.detail.movie?.Type === 'series' &&
          Storage.getPrefs().autonext
        ) {
          const nextEp = state.detail.episode + 1;
          window.location.hash = `#/movie/${encodeURIComponent(state.detail.movie.imdbID)}?s=${state.detail.season}&e=${nextEp}`;
        }
        return;
      }

      const isVidbolt = event.origin.includes('vidbolt');
      const isYouTube = event.origin.includes('youtube');
      if (!isVidbolt && !isYouTube) return;

      const evtName = raw.event || raw.type || raw.status;
      if (evtName === 'play' || evtName === 'playing') state.detail.telemetryStatus = 'Playing';
      else if (evtName === 'pause' || evtName === 'paused') state.detail.telemetryStatus = 'Paused';
      else if (evtName === 'ended') state.detail.telemetryStatus = 'Completed';

      global.VELORA.Player?.syncExternalTelemetry(raw);

      if ((typeof raw.currentTime === 'number' || typeof raw.duration === 'number') && state.detail.movie) {
        Storage.recordProgress({
          imdbID: state.detail.movie.imdbID,
          title: state.detail.movie.Title,
          poster: state.detail.movie.Poster,
          backdrop: state.detail.movie.Backdrop,
          type: state.detail.movie.Type,
          season: state.detail.movie.Type === 'series' ? state.detail.season : undefined,
          episode: state.detail.movie.Type === 'series' ? state.detail.episode : undefined,
          currentTime: raw.currentTime,
          duration: raw.duration,
        });
      }
    } catch {
      // ignore
    }
  });

  /* Route Listener */
  function handleRouteChange() {
    if (state.searchOpen || state.settingsOpen) {
      closeModals();
    }
    const route = parseRoute();
    renderNavbar();
    if (route.page === 'detail') {
      // Avoid full reload if only season/episode changed for the same movie
      if (state.detail.movie && state.detail.imdbID === route.imdbID && !state.detail.loading) {
        state.detail.season = route.season;
        state.detail.episode = route.episode;
        if (route.mode) state.detail.mode = route.mode;
        Storage.recordProgress({
          imdbID: state.detail.movie.imdbID,
          title: state.detail.movie.Title,
          poster: state.detail.movie.Poster,
          backdrop: state.detail.movie.Backdrop,
          type: state.detail.movie.Type,
          season: state.detail.movie.Type === 'series' ? route.season : undefined,
          episode: state.detail.movie.Type === 'series' ? route.episode : undefined,
        });
        renderDetailPage();
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        loadMovieDetail(route);
      }
    } else {
      renderHomePage();
    }
  }

  window.addEventListener('hashchange', handleRouteChange);

  /* Boot */
  if (!window.location.hash) {
    window.location.hash = '#/';
  }
  handleRouteChange();
})(window);
