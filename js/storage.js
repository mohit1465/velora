(function (global) {
  const WATCHLIST_KEY = 'velora.watchlist.v1';
  const HISTORY_KEY = 'velora.history.v1';
  const PREFS_KEY = 'velora.prefs.v1';

  const LEGACY_KEYS = {
    [WATCHLIST_KEY]: 'cinebolt.watchlist.v1',
    [HISTORY_KEY]: 'cinebolt.history.v1',
    [PREFS_KEY]: 'cinebolt.prefs.v1',
  };

  const DEFAULT_PREFS = {
    autoplay: true,
    autonext: true,
    customHudEnabled: true,
    dsLang: '',
    subUrl: '',
    brightness: 100,
    contrast: 100,
    accentHex: 'e50914',
    defaultMode: 'vidsrc',
    vidsrcDomain: 'https://vidsrc.sh',
    tmdbOverrides: {},
  };

  function readStorage(key, fallback) {
    try {
      const raw =
        window.localStorage.getItem(key) ||
        (LEGACY_KEYS[key] ? window.localStorage.getItem(LEGACY_KEYS[key]) : null);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota errors
    }
  }

  let watchlist = readStorage(WATCHLIST_KEY, []);
  let history = readStorage(HISTORY_KEY, []);
  let prefs = { ...DEFAULT_PREFS, ...readStorage(PREFS_KEY, {}) };

  const Storage = {
    getWatchlist() {
      return watchlist;
    },
    isInWatchlist(imdbID) {
      return watchlist.some((m) => m.imdbID === imdbID);
    },
    toggleWatchlist(movie) {
      const exists = watchlist.some((m) => m.imdbID === movie.imdbID);
      if (exists) {
        watchlist = watchlist.filter((m) => m.imdbID !== movie.imdbID);
      } else {
        watchlist = [
          {
            imdbID: movie.imdbID,
            Title: movie.Title,
            Year: movie.Year,
            Type: movie.Type,
            Poster: movie.Poster,
            Backdrop: movie.Backdrop,
            Logo: movie.Logo,
            tmdbId: movie.tmdbId,
            ytTrailerId: movie.ytTrailerId,
            imdbRating: movie.imdbRating,
            Runtime: movie.Runtime,
            Genre: movie.Genre,
            Plot: movie.Plot,
            accent: movie.accent,
          },
          ...watchlist,
        ];
      }
      writeStorage(WATCHLIST_KEY, watchlist);
      return !exists;
    },
    getHistory() {
      return history;
    },
    recordProgress(entry) {
      const filtered = history.filter((item) => item.imdbID !== entry.imdbID);
      history = [{ ...entry, updatedAt: Date.now() }, ...filtered].slice(0, 18);
      writeStorage(HISTORY_KEY, history);
    },
    removeHistoryItem(imdbID) {
      history = history.filter((item) => item.imdbID !== imdbID);
      writeStorage(HISTORY_KEY, history);
    },
    getPrefs() {
      return prefs;
    },
    updatePrefs(patch) {
      prefs = { ...prefs, ...patch };
      writeStorage(PREFS_KEY, prefs);
      return prefs;
    },
    setManualTmdbId(imdbID, tmdbId) {
      prefs = {
        ...prefs,
        tmdbOverrides: { ...prefs.tmdbOverrides, [imdbID]: tmdbId },
      };
      writeStorage(PREFS_KEY, prefs);
      return prefs;
    },
  };

  global.VELORA = global.VELORA || {};
  global.VELORA.Storage = Storage;
})(window);
