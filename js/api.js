(function (global) {
  const {
    CURATED_BY_IMDB,
    CURATED_CATALOG,
    metahubBackdrop,
    metahubLogo,
    metahubPoster,
  } = global.VELORA.Catalog;

  const OMDB_BASE = 'https://www.omdbapi.com/?apikey=6738272e';
  const CINEMETA_BASE = 'https://v3-cinemeta.strem.io';
  const WIKIDATA_SPARQL = 'https://query.wikidata.org/sparql';

  const detailCache = new Map();
  const searchCache = new Map();

  const isValidPoster = (url) =>
    Boolean(url && url !== 'N/A' && url.startsWith('http'));

  const normalizeType = (raw) => (raw === 'series' ? 'series' : 'movie');

  const extractYouTubeId = (urlOrId) => {
    if (!urlOrId) return undefined;
    if (/^[a-zA-Z0-9_-]{11}$/.test(urlOrId)) return urlOrId;
    const match = urlOrId.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : undefined;
  };

  const pickAccentForGenres = (genreStr) => {
    const g = (genreStr || '').toLowerCase();
    if (g.includes('sci-fi')) return '#38bdf8';
    if (g.includes('action')) return '#ef4444';
    if (g.includes('animation') || g.includes('fantasy')) return '#a855f7';
    if (g.includes('horror') || g.includes('thriller')) return '#f43f5e';
    if (g.includes('comedy')) return '#f59e0b';
    if (g.includes('crime') || g.includes('mystery')) return '#6366f1';
    return '#e50914';
  };

  async function fetchJsonSafe(url, timeoutMs = 7000) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function resolveIdsViaWikidata(imdbID, preferredType) {
    if (!/^tt\d+$/.test(imdbID)) return {};
    const sparql = `
      SELECT ?tmdbMovie ?tmdbTv ?yt WHERE {
        ?item wdt:P345 "${imdbID}" .
        OPTIONAL { ?item wdt:P4947 ?tmdbMovie . }
        OPTIONAL { ?item wdt:P4983 ?tmdbTv . }
        OPTIONAL { ?item wdt:P1651 ?yt . }
      } LIMIT 5
    `.trim();

    const url = `${WIKIDATA_SPARQL}?format=json&query=${encodeURIComponent(sparql)}`;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7500);

    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/sparql-results+json' },
        signal: controller.signal,
      });
      if (!res.ok) return {};
      const json = await res.json();
      const bindings = json.results?.bindings || [];

      let tmdbId;
      let ytTrailerId;

      for (const row of bindings) {
        const movieVal = row.tmdbMovie?.value;
        const tvVal = row.tmdbTv?.value;
        if (!tmdbId) {
          if (preferredType === 'series' && tvVal && /^\d+$/.test(tvVal)) {
            tmdbId = Number(tvVal);
          } else if (preferredType === 'movie' && movieVal && /^\d+$/.test(movieVal)) {
            tmdbId = Number(movieVal);
          } else if (movieVal && /^\d+$/.test(movieVal)) {
            tmdbId = Number(movieVal);
          } else if (tvVal && /^\d+$/.test(tvVal)) {
            tmdbId = Number(tvVal);
          }
        }
        if (!ytTrailerId && row.yt?.value) {
          ytTrailerId = extractYouTubeId(row.yt.value);
        }
      }
      return { tmdbId, ytTrailerId };
    } catch {
      return {};
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function searchMovies(rawQuery, options = {}) {
    const query = (rawQuery || '').trim();
    const type = options.type || '';
    const year = (options.year || '').trim();
    const page = options.page || 1;

    if (!query) {
      const filtered = CURATED_CATALOG.filter((m) => (type ? m.Type === type : true)).slice(0, 12);
      return { items: filtered, totalResults: filtered.length, page: 1 };
    }

    const cacheKey = `${query.toLowerCase()}|${type}|${year}|${page}`;
    if (searchCache.has(cacheKey)) return searchCache.get(cacheKey);

    const params = new URLSearchParams({ s: query, page: String(page) });
    if (type) params.set('type', type);
    if (year) params.set('y', year);

    const omdbPromise = fetchJsonSafe(`${OMDB_BASE}&${params.toString()}`);
    const cinemetaMoviePromise =
      page === 1 && type !== 'series'
        ? fetchJsonSafe(`${CINEMETA_BASE}/catalog/movie/top/search=${encodeURIComponent(query)}.json`)
        : Promise.resolve(null);
    const cinemetaSeriesPromise =
      page === 1 && type !== 'movie'
        ? fetchJsonSafe(`${CINEMETA_BASE}/catalog/series/top/search=${encodeURIComponent(query)}.json`)
        : Promise.resolve(null);

    const [omdbRes, cinemetaMovies, cinemetaSeries] = await Promise.all([
      omdbPromise,
      cinemetaMoviePromise,
      cinemetaSeriesPromise,
    ]);

    const seen = new Map();

    if (page === 1) {
      const qLower = query.toLowerCase();
      for (const item of CURATED_CATALOG) {
        if (type && item.Type !== type) continue;
        if (year && !item.Year.includes(year)) continue;
        if (
          item.Title.toLowerCase().includes(qLower) ||
          (item.Genre || '').toLowerCase().includes(qLower)
        ) {
          seen.set(item.imdbID, item);
        }
      }
    }

    let omdbTotal = 0;
    if (omdbRes?.Response === 'True' && omdbRes.Search) {
      omdbTotal = Number(omdbRes.totalResults || omdbRes.Search.length);
      for (const raw of omdbRes.Search) {
        if (raw.Type !== 'movie' && raw.Type !== 'series') continue;
        const existing = seen.get(raw.imdbID);
        const poster = isValidPoster(raw.Poster)
          ? raw.Poster
          : existing?.Poster || '';
        seen.set(raw.imdbID, {
          ...existing,
          imdbID: raw.imdbID,
          Title: raw.Title,
          Year: raw.Year,
          Type: normalizeType(raw.Type),
          Poster: poster,
          Backdrop: existing?.Backdrop || metahubBackdrop(raw.imdbID),
          Logo: existing?.Logo || metahubLogo(raw.imdbID),
          accent: existing?.accent || '#e50914',
        });
      }
    }

    if (page === 1 && seen.size < 3) {
      const exactParams = new URLSearchParams({ t: query, plot: 'full' });
      if (type) exactParams.set('type', type);
      if (year) exactParams.set('y', year);
      const exact = await fetchJsonSafe(`${OMDB_BASE}&${exactParams.toString()}`);
      if (exact?.Response === 'True' && (exact.Type === 'movie' || exact.Type === 'series')) {
        const existing = seen.get(exact.imdbID);
        seen.set(exact.imdbID, {
          ...existing,
          imdbID: exact.imdbID,
          Title: exact.Title,
          Year: exact.Year,
          Type: normalizeType(exact.Type),
          Poster: isValidPoster(exact.Poster) ? exact.Poster : metahubPoster(exact.imdbID),
          Backdrop: existing?.Backdrop || metahubBackdrop(exact.imdbID),
          Logo: existing?.Logo || metahubLogo(exact.imdbID),
          imdbRating: exact.imdbRating !== 'N/A' ? exact.imdbRating : undefined,
          Runtime: exact.Runtime !== 'N/A' ? exact.Runtime : undefined,
          Genre: exact.Genre !== 'N/A' ? exact.Genre : undefined,
          Plot: exact.Plot !== 'N/A' ? exact.Plot : undefined,
          accent: existing?.accent || pickAccentForGenres(exact.Genre),
        });
      }
    }

    const cinemetaItems = [
      ...(cinemetaMovies?.metas || []),
      ...(cinemetaSeries?.metas || []),
    ];

    for (const meta of cinemetaItems) {
      if (!meta.id?.startsWith('tt')) continue;
      const itemType = normalizeType(meta.type);
      if (type && itemType !== type) continue;
      if (year && meta.releaseInfo && !meta.releaseInfo.includes(year)) continue;
      if (!seen.has(meta.id)) {
        seen.set(meta.id, {
          imdbID: meta.id,
          Title: meta.name,
          Year: meta.releaseInfo || '',
          Type: itemType,
          Poster: isValidPoster(meta.poster) ? meta.poster : metahubPoster(meta.id),
          Backdrop: isValidPoster(meta.background) ? meta.background : metahubBackdrop(meta.id),
          Logo: metahubLogo(meta.id),
          imdbRating: meta.imdbRating,
          Genre: meta.genres?.join(', '),
          Plot: meta.description,
          accent: pickAccentForGenres(meta.genres?.join(', ')),
        });
      }
    }

    const items = Array.from(seen.values());
    const payload = {
      items,
      totalResults: Math.max(omdbTotal, items.length),
      page,
      sourceNote: omdbRes?.Error && items.length > 0 ? 'Matched via Cinemeta & Catalog' : undefined,
    };

    if (items.length > 0) searchCache.set(cacheKey, payload);
    return payload;
  }

  async function getMovieFullDetails(imdbID, tmdbOverrides = {}) {
    const manualOverride = tmdbOverrides[imdbID];
    const cached = detailCache.get(imdbID);
    if (cached && (!manualOverride || cached.tmdbId === manualOverride)) {
      return cached;
    }

    const curated = CURATED_BY_IMDB[imdbID];
    const initialType = curated?.Type || 'movie';

    const omdbPromise = fetchJsonSafe(`${OMDB_BASE}&i=${encodeURIComponent(imdbID)}&plot=full`);
    const cinemetaPrimaryPromise = fetchJsonSafe(
      `${CINEMETA_BASE}/meta/${initialType}/${encodeURIComponent(imdbID)}.json`
    );
    const vidsrcMovieInfoPromise = fetchJsonSafe(
      `https://vidsrc.sh/info/${initialType === 'series' ? 'tv' : 'movie'}/${encodeURIComponent(imdbID)}.json`,
      4500
    );

    const [omdb, cinemetaPrimary, vidsrcPrimaryInfo] = await Promise.all([
      omdbPromise,
      cinemetaPrimaryPromise,
      vidsrcMovieInfoPromise,
    ]);

    const resolvedType =
      omdb?.Response === 'True' ? normalizeType(omdb.Type) : curated?.Type || 'movie';

    let cinemeta = cinemetaPrimary;
    let vidsrcInfo = vidsrcPrimaryInfo;
    if (resolvedType !== initialType) {
      const [alt, altVidsrc] = await Promise.all([
        fetchJsonSafe(`${CINEMETA_BASE}/meta/${resolvedType}/${encodeURIComponent(imdbID)}.json`),
        fetchJsonSafe(
          `https://vidsrc.sh/info/${resolvedType === 'series' ? 'tv' : 'movie'}/${encodeURIComponent(imdbID)}.json`,
          4500
        ),
      ]);
      if (alt?.meta) cinemeta = alt;
      if (altVidsrc?.status_code === 200) vidsrcInfo = altVidsrc;
    }

    const meta = cinemeta?.meta;
    if ((!omdb || omdb.Response !== 'True') && !meta && !curated) {
      return null;
    }

    let ytTrailerId = curated?.ytTrailerId;
    if (!ytTrailerId && meta?.trailerStreams?.length) {
      ytTrailerId = extractYouTubeId(meta.trailerStreams[0]?.ytId);
    }
    if (!ytTrailerId && meta?.trailers?.length) {
      ytTrailerId = extractYouTubeId(meta.trailers[0]?.source);
    }
    if (!ytTrailerId && meta?.links?.length) {
      const trailerLink = meta.links.find((l) => l.category?.toLowerCase() === 'trailer');
      ytTrailerId = extractYouTubeId(trailerLink?.url);
    }

    let tmdbId = manualOverride || curated?.tmdbId;
    let resolutionSource = manualOverride
      ? 'manual'
      : curated?.tmdbId
        ? 'curated'
        : 'none';

    if (!tmdbId && meta?.moviedb_id) {
      const parsed = Number(meta.moviedb_id);
      if (Number.isFinite(parsed) && parsed > 0) {
        tmdbId = parsed;
        resolutionSource = 'cinemeta';
      }
    }

    if (!tmdbId && vidsrcInfo?.tmdb_id && /^\d+$/.test(String(vidsrcInfo.tmdb_id))) {
      tmdbId = Number(vidsrcInfo.tmdb_id);
      resolutionSource = 'vidsrc';
    }

    if (!tmdbId || !ytTrailerId) {
      const wiki = await resolveIdsViaWikidata(imdbID, resolvedType);
      if (!tmdbId && wiki.tmdbId) {
        tmdbId = wiki.tmdbId;
        resolutionSource = 'wikidata';
      }
      if (!ytTrailerId && wiki.ytTrailerId) {
        ytTrailerId = wiki.ytTrailerId;
      }
    }

    const episodes = meta?.videos
      ?.filter((v) => typeof v.season === 'number' && v.season > 0)
      .map((v) => ({
        id: v.id || `${imdbID}:${v.season}:${v.episode ?? v.number ?? 1}`,
        season: v.season || 1,
        episode: v.episode || v.number || 1,
        title: v.name || v.title || `Episode ${v.episode || v.number || 1}`,
        released: v.released,
        overview: v.overview,
        thumbnail: v.thumbnail,
      }))
      .sort((a, b) => (a.season !== b.season ? a.season - b.season : a.episode - b.episode));

    const genre =
      omdb?.Genre && omdb.Genre !== 'N/A'
        ? omdb.Genre
        : meta?.genres?.join(', ') || curated?.Genre;

    const poster = isValidPoster(omdb?.Poster)
      ? omdb.Poster
      : isValidPoster(meta?.poster)
        ? meta.poster
        : curated?.Poster || metahubPoster(imdbID);

    const backdrop = isValidPoster(meta?.background)
      ? meta.background
      : curated?.Backdrop || metahubBackdrop(imdbID);

    const logo = isValidPoster(meta?.logo)
      ? meta.logo
      : curated?.Logo || metahubLogo(imdbID);

    const details = {
      imdbID,
      Title:
        omdb?.Title && omdb.Title !== 'N/A'
          ? omdb.Title
          : meta?.name || curated?.Title || 'Untitled',
      Year:
        omdb?.Year && omdb.Year !== 'N/A'
          ? omdb.Year
          : meta?.releaseInfo || curated?.Year || '',
      Type: resolvedType,
      Poster: poster,
      Backdrop: backdrop,
      Logo: logo,
      Rated: omdb?.Rated && omdb.Rated !== 'N/A' ? omdb.Rated : curated?.Rated,
      Runtime:
        omdb?.Runtime && omdb.Runtime !== 'N/A'
          ? omdb.Runtime
          : meta?.runtime || curated?.Runtime,
      Genre: genre,
      Director:
        omdb?.Director && omdb.Director !== 'N/A'
          ? omdb.Director
          : meta?.director?.join(', '),
      Writer: omdb?.Writer && omdb.Writer !== 'N/A' ? omdb.Writer : undefined,
      Actors:
        omdb?.Actors && omdb.Actors !== 'N/A'
          ? omdb.Actors
          : meta?.cast?.join(', '),
      Plot:
        omdb?.Plot && omdb.Plot !== 'N/A'
          ? omdb.Plot
          : meta?.description || curated?.Plot,
      Language: omdb?.Language && omdb.Language !== 'N/A' ? omdb.Language : undefined,
      Country: omdb?.Country && omdb.Country !== 'N/A' ? omdb.Country : undefined,
      Awards: omdb?.Awards && omdb.Awards !== 'N/A' ? omdb.Awards : undefined,
      BoxOffice: omdb?.BoxOffice && omdb.BoxOffice !== 'N/A' ? omdb.BoxOffice : undefined,
      Metascore: omdb?.Metascore && omdb.Metascore !== 'N/A' ? omdb.Metascore : undefined,
      imdbRating:
        omdb?.imdbRating && omdb.imdbRating !== 'N/A'
          ? omdb.imdbRating
          : meta?.imdbRating || curated?.imdbRating,
      imdbVotes: omdb?.imdbVotes && omdb.imdbVotes !== 'N/A' ? omdb.imdbVotes : undefined,
      Ratings: omdb?.Ratings || [],
      totalSeasons:
        omdb?.totalSeasons && omdb.totalSeasons !== 'N/A'
          ? omdb.totalSeasons
          : episodes?.length
            ? String(Math.max(...episodes.map((e) => e.season)))
            : undefined,
      episodes,
      tmdbId,
      ytTrailerId,
      vidsrcAvailable: vidsrcInfo?.status_code === 200,
      vidsrcQuality: vidsrcInfo?.quality || undefined,
      accent: curated?.accent || pickAccentForGenres(genre),
      resolutionSource,
    };

    detailCache.set(imdbID, details);
    return details;
  }

  async function getRelatedMovies(movie) {
    const genres = (movie.Genre || '')
      .split(',')
      .map((g) => g.trim().toLowerCase())
      .filter(Boolean);

    const localMatches = CURATED_CATALOG.filter((item) => {
      if (item.imdbID === movie.imdbID) return false;
      if (!genres.length) return item.Type === movie.Type;
      const itemGenres = (item.Genre || '').toLowerCase();
      return genres.some((g) => itemGenres.includes(g));
    }).slice(0, 10);

    if (localMatches.length >= 6) return localMatches;

    const keyword = genres[0] || movie.Title.split(' ')[0] || 'action';
    const live = await searchMovies(keyword, { type: movie.Type });
    const combined = [...localMatches];
    const ids = new Set(combined.map((m) => m.imdbID));
    ids.add(movie.imdbID);

    for (const item of live.items) {
      if (!ids.has(item.imdbID)) {
        ids.add(item.imdbID);
        combined.push(item);
        if (combined.length >= 10) break;
      }
    }
    return combined;
  }

  global.VELORA = global.VELORA || {};
  global.VELORA.Api = {
    searchMovies,
    getMovieFullDetails,
    getRelatedMovies,
  };
})(window);
