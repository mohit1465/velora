(function (global) {
  const esc = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const ICONS = {
    play: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>`,
    playSm: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>`,
    pause: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
    pauseSm: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
    rew10: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
    fwd10: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`,
    volOn: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    volOff: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>`,
    cc: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="14" x="3" y="5" rx="2"/><path d="M7 15h4M15 15h2M7 11h2M13 11h4"/></svg>`,
    zoom: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/></svg>`,
    settings: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
    fullscreen: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`,
  };

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function parseEstimatedDuration(movie) {
    const mins = parseInt(String(movie?.Runtime || ''), 10);
    if (Number.isFinite(mins) && mins > 0) return mins * 60;
    return movie?.Type === 'series' ? 45 * 60 : 120 * 60;
  }

  const PICTURE_MODES = [
    { label: 'Fit', transform: 'scale(1)' },
    { label: 'Fill', transform: 'scale(1.14)' },
    { label: 'Stretch', transform: 'scale(1.18, 1.04)' },
    { label: 'Cinema', transform: 'scale(1.28)' },
  ];

  const SUBTITLE_LANGS = [
    { code: '', label: 'Auto / Default' },
    { code: 'en', label: 'English (en)' },
    { code: 'hi', label: 'Hindi (hi)' },
    { code: 'ta', label: 'Tamil (ta)' },
    { code: 'te', label: 'Telugu (te)' },
    { code: 'es', label: 'Spanish (es)' },
    { code: 'fr', label: 'French (fr)' },
    { code: 'de', label: 'German (de)' },
  ];

  const pState = {
    mode: 'vidsrc',
    movie: null,
    customHudEnabled: true,
    embedActivated: false,
    playing: false,
    muted: false,
    volume: 90,
    currentTime: 0,
    duration: 5400,
    showRemaining: false,
    speed: 1,
    pictureIndex: 0,
    brightness: 100,
    contrast: 100,
    popoverTab: null,
    idleTimer: null,
    tickTimer: null,
    singleClickTimer: null,
    rippleTimer: null,
    isDragging: false,
    dragStartX: 0,
    dragBaseTime: 0,
    dragTargetTime: 0,
    lastTapAt: 0,
    onReloadWithParams: null,
    dynamicQualities: [],
    dynamicSubtitles: [],
    dynamicAudioTracks: [],
    selectedQuality: 'Auto',
    selectedSubtitle: '',
    selectedAudio: '',
  };

  function sendCommand(action, value) {
    const stage = document.getElementById('vp-stage');
    if (!stage) return;

    const video = stage.querySelector('video');
    if (video) {
      if (action === 'play') video.play().catch(() => {});
      else if (action === 'pause') video.pause();
      else if (action === 'seek') video.currentTime = value;
      else if (action === 'seekDelta') video.currentTime = Math.max(0, video.currentTime + value);
      else if (action === 'volume') video.volume = Math.max(0, Math.min(1, value / 100));
      else if (action === 'mute') video.muted = Boolean(value);
      else if (action === 'rate') video.playbackRate = value;
      return;
    }

    const iframe = stage.querySelector('iframe');
    if (!iframe || !iframe.contentWindow) return;

    if (pState.mode === 'vidsrc') {
      let payload = null;
      if (action === 'play') payload = { player: true, action: 'play' };
      else if (action === 'pause') payload = { player: true, action: 'pause' };
      else if (action === 'mute') payload = { player: true, action: value ? 'mute' : 'unmute' };
      else if (action === 'seek') payload = { player: true, action: `seek${Math.floor(value)}` };
      else if (action === 'seekDelta') {
        const sign = value >= 0 ? `+${Math.floor(value)}` : `${Math.floor(value)}`;
        payload = { player: true, action: `seek${sign}` };
      } else if (action === 'rate') {
        payload = { player: true, action: 'rate', value };
      }
      if (payload) iframe.contentWindow.postMessage(payload, '*');
      return;
    }

    if (pState.mode === 'trailer') {
      const ytCmd =
        action === 'listening'
          ? { event: 'listening', id: 1 }
          : action === 'play'
            ? { event: 'command', func: 'playVideo', args: [] }
            : action === 'pause'
              ? { event: 'command', func: 'pauseVideo', args: [] }
              : action === 'seek'
                ? { event: 'command', func: 'seekTo', args: [value, true] }
                : action === 'seekDelta'
                  ? { event: 'command', func: 'seekTo', args: [Math.max(0, pState.currentTime + value), true] }
                  : action === 'volume'
                    ? { event: 'command', func: 'setVolume', args: [value] }
                    : action === 'mute'
                      ? { event: 'command', func: value ? 'mute' : 'unMute', args: [] }
                      : action === 'rate'
                        ? { event: 'command', func: 'setPlaybackRate', args: [value] }
                        : null;
      if (ytCmd) iframe.contentWindow.postMessage(JSON.stringify(ytCmd), '*');
      return;
    }

    const vbMsg =
      action === 'seek'
        ? { action: 'seek', time: value, currentTime: value }
        : action === 'seekDelta'
          ? { action: 'seek', time: Math.max(0, pState.currentTime + value) }
          : action === 'mute'
            ? { action: value ? 'mute' : 'unmute', muted: Boolean(value) }
            : action === 'rate'
              ? { action: 'playbackRate', rate: value }
              : action === 'setQuality'
                ? { action: 'quality', quality: value }
                : action === 'setSubtitle'
                  ? { action: 'subtitle', subtitle: value }
                  : action === 'setAudio'
                    ? { action: 'audio', audio: value }
                    : { action };
    iframe.contentWindow.postMessage(vbMsg, '*');
  }

  function resetIdleTimer() {
    const hud = document.getElementById('vp-hud');
    if (hud) hud.classList.remove('idle');
    window.clearTimeout(pState.idleTimer);
    if (pState.playing && !pState.popoverTab && !pState.isDragging && pState.customHudEnabled) {
      pState.idleTimer = window.setTimeout(() => {
        const el = document.getElementById('vp-hud');
        if (el) el.classList.add('idle');
      }, 3200);
    }
  }

  function showSkipRipple(delta) {
    const el = document.getElementById(delta < 0 ? 'vp-ripple-left' : 'vp-ripple-right');
    if (!el) return;
    el.textContent = delta < 0 ? `${delta}s` : `+${delta}s`;
    el.classList.add('visible');
    window.clearTimeout(pState.rippleTimer);
    pState.rippleTimer = window.setTimeout(() => {
      el.classList.remove('visible');
    }, 520);
  }

  function updateHudVisuals() {
    const mediaLayer = document.getElementById('vp-media-layer');
    if (mediaLayer) {
      const pic = PICTURE_MODES[pState.pictureIndex] || PICTURE_MODES[0];
      mediaLayer.style.transform = pic.transform;
      mediaLayer.style.filter = `brightness(${pState.brightness}%) contrast(${pState.contrast}%)`;
    }

    const hud = document.getElementById('vp-hud');
    const gestureLayer = document.getElementById('vp-gesture-layer');
    const centerControls = document.getElementById('vp-center-controls');
    const popoverSlot = document.getElementById('vp-popover-slot');

    if (hud) hud.classList.toggle('hidden-controls', !pState.customHudEnabled);
    if (!pState.customHudEnabled) {
      if (gestureLayer) gestureLayer.classList.add('hidden-controls');
      if (popoverSlot) popoverSlot.innerHTML = '';
      pState.popoverTab = null;
      return;
    }

    if (gestureLayer) {
      gestureLayer.classList.toggle('hidden-controls', !pState.embedActivated);
    }
    if (centerControls) {
      centerControls.classList.toggle('hidden-controls', !pState.embedActivated);
    }

    const playCenterBtn = document.getElementById('vp-play-center');
    const playBottomBtn = document.getElementById('vp-play-bottom');
    const volBtn = document.getElementById('vp-vol-btn');
    const volSlider = document.getElementById('vp-vol-slider');
    const timeBtn = document.getElementById('vp-time-btn');
    const fill = document.getElementById('vp-progress-fill');
    const thumb = document.getElementById('vp-progress-thumb');

    if (playCenterBtn) playCenterBtn.innerHTML = pState.playing ? ICONS.pause : ICONS.play;
    if (playBottomBtn) playBottomBtn.innerHTML = pState.playing ? ICONS.pauseSm : ICONS.playSm;
    if (volBtn) volBtn.innerHTML = pState.muted ? ICONS.volOff : ICONS.volOn;
    if (volSlider) {
      volSlider.style.display = pState.mode === 'trailer' ? 'block' : 'none';
      volSlider.value = String(pState.muted ? 0 : pState.volume);
    }

    const dur = Math.max(pState.duration, 1);
    const cur = Math.max(0, Math.min(pState.currentTime, dur));
    const pct = (cur / dur) * 100;
    if (fill) fill.style.width = `${pct}%`;
    if (thumb) thumb.style.left = `${pct}%`;

    if (timeBtn) {
      timeBtn.textContent = pState.showRemaining
        ? `-${formatTime(dur - cur)} / ${formatTime(dur)}`
        : `${formatTime(cur)} / ${formatTime(dur)}`;
    }
  }

  function renderPopover() {
    const slot = document.getElementById('vp-popover-slot');
    if (!slot) return;
    if (!pState.popoverTab || !pState.customHudEnabled) {
      slot.innerHTML = '';
      return;
    }

    const prefs = global.VELORA.Storage.getPrefs();
    const tabs = [
      { id: 'playback', label: 'Playback' },
      { id: 'captions', label: 'Captions' },
      { id: 'picture', label: 'Picture' },
      { id: 'stream', label: 'Stream' },
    ];

    let bodyHtml = '';
    if (pState.popoverTab === 'playback') {
      const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
      bodyHtml = `
        <div style="font-size:11px;color:rgba(255,255,255,0.52);font-weight:600;">Playback speed</div>
        <div class="vp-pill-row">
          ${speeds
            .map(
              (sp) =>
                `<button type="button" data-vp-speed="${sp}" class="vp-mini-pill snappy ${pState.speed === sp ? 'selected' : ''}">${sp}x</button>`
            )
            .join('')}
        </div>
        ${
          pState.movie?.Type === 'series' && pState.mode === 'vidsrc'
            ? `<button type="button" id="vp-toggle-autonext" class="vp-option-row ${prefs.autonext ? 'selected' : ''}">
                <span>Auto-play next episode</span>
                <span>${prefs.autonext ? 'ON' : 'OFF'}</span>
              </button>`
            : ''
        }
        <button type="button" id="vp-quick-mute-row" class="vp-option-row">
          <span>Audio</span>
          <span>${pState.muted ? 'Muted' : 'Active'}</span>
        </button>
      `;
    } else if (pState.popoverTab === 'captions') {
      if (pState.dynamicSubtitles.length > 0) {
        bodyHtml = pState.dynamicSubtitles
          .map(
            (sub) =>
              `<button type="button" data-vp-dyn-sub="${esc(sub)}" class="vp-option-row ${pState.selectedSubtitle === sub ? 'selected' : ''}"><span>${esc(sub)}</span><span>${pState.selectedSubtitle === sub ? '✓' : ''}</span></button>`
          )
          .join('');
      } else if (pState.mode === 'vidsrc') {
        bodyHtml = `
          <div style="font-size:11px;color:rgba(255,255,255,0.52);font-weight:600;">Subtitle language</div>
          <div class="vp-pill-row">
            ${SUBTITLE_LANGS.map(
              (lang) =>
                `<button type="button" data-vp-dslang="${esc(lang.code)}" class="vp-mini-pill snappy ${(prefs.dsLang || '') === lang.code ? 'selected' : ''}">${esc(lang.label)}</button>`
            ).join('')}
          </div>
          <form id="vp-custom-sub-form" style="display:flex;gap:6px;margin-top:4px;">
            <input id="vp-sub-url-input" type="text" value="${esc(prefs.subUrl || '')}" placeholder="Custom .vtt / .srt URL" style="flex:1;height:30px;padding:0 10px;border-radius:8px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:#fff;font-size:11px;outline:none;" />
            <button type="submit" class="vp-mini-pill selected">Load</button>
          </form>
        `;
      } else {
        bodyHtml = `<p style="margin:0;font-size:12px;color:rgba(255,255,255,0.68);line-height:1.5;">Toggle <strong>Custom Menu: OFF</strong> (left of My List) without pausing to switch internal subtitles &amp; multi-audio tracks.</p>`;
      }
    } else if (pState.popoverTab === 'picture') {
      bodyHtml = `
        <div style="font-size:11px;color:rgba(255,255,255,0.52);font-weight:600;">Picture fit</div>
        <div class="vp-pill-row">
          ${PICTURE_MODES.map(
            (pm, idx) =>
              `<button type="button" data-vp-pic="${idx}" class="vp-mini-pill snappy ${pState.pictureIndex === idx ? 'selected' : ''}">${pm.label}</button>`
          ).join('')}
        </div>
        <label class="vp-slider-row">
          <div style="display:flex;justify-content:space-between;"><span>Brightness</span><span id="vp-bright-val" class="font-mono-tech">${pState.brightness}%</span></div>
          <input id="vp-bright-slider" type="range" min="60" max="150" value="${pState.brightness}" />
        </label>
        <label class="vp-slider-row">
          <div style="display:flex;justify-content:space-between;"><span>Contrast</span><span id="vp-contrast-val" class="font-mono-tech">${pState.contrast}%</span></div>
          <input id="vp-contrast-slider" type="range" min="75" max="135" value="${pState.contrast}" />
        </label>
      `;
    } else if (pState.popoverTab === 'stream') {
      const detectedQ = pState.movie?.vidsrcQuality;
      bodyHtml = `
        <div class="vp-option-row selected">
          <span>Quality</span>
          <span class="font-mono-tech">${esc(detectedQ || (pState.mode === 'trailer' ? 'YouTube HD' : 'Auto'))}</span>
        </div>
        ${
          pState.dynamicQualities.length > 0
            ? `<div class="vp-pill-row">${pState.dynamicQualities
                .map(
                  (q) =>
                    `<button type="button" data-vp-dyn-quality="${esc(q)}" class="vp-mini-pill ${pState.selectedQuality === q ? 'selected' : ''}">${esc(q)}</button>`
                )
                .join('')}</div>`
            : ''
        }
        ${
          pState.dynamicAudioTracks.length > 0
            ? `<div style="font-size:11px;color:rgba(255,255,255,0.52);font-weight:600;">Audio tracks</div>
               <div class="vp-pill-row">${pState.dynamicAudioTracks
                 .map(
                   (a) =>
                     `<button type="button" data-vp-dyn-audio="${esc(a)}" class="vp-mini-pill ${pState.selectedAudio === a ? 'selected' : ''}">${esc(a)}</button>`
                 )
                 .join('')}</div>`
            : `<p style="margin:2px 0 0;font-size:11px;color:rgba(255,255,255,0.55);line-height:1.45;">Need internal server, Hindi/multi-audio, or manual bitrate? Click <strong>Custom Menu: OFF</strong> (left of My List) — your video stays playing smoothly while you switch.</p>`
        }
      `;
    }

    slot.innerHTML = `
      <div class="vp-popover" id="vp-popover">
        <div class="vp-popover-layout">
          <div class="vp-popover-nav">
            ${tabs
              .map(
                (t) =>
                  `<button type="button" data-vp-tab="${t.id}" class="vp-popover-tab snappy ${pState.popoverTab === t.id ? 'active' : ''}">${t.label}</button>`
              )
              .join('')}
          </div>
          <div class="vp-popover-body">${bodyHtml}</div>
        </div>
      </div>
    `;
  }

  function seekTo(seconds, shouldResume = true) {
    const dur = Math.max(pState.duration, 1);
    pState.currentTime = Math.max(0, Math.min(seconds, dur));
    sendCommand('seek', pState.currentTime);
    if (shouldResume && !pState.playing) {
      pState.playing = true;
      sendCommand('play');
    }
    updateHudVisuals();
    resetIdleTimer();
  }

  function skipBy(deltaSeconds) {
    pState.currentTime = Math.max(0, Math.min(pState.duration, pState.currentTime + deltaSeconds));
    sendCommand('seekDelta', deltaSeconds);
    showSkipRipple(deltaSeconds);
    updateHudVisuals();
    resetIdleTimer();
  }

  function togglePlay() {
    pState.playing = !pState.playing;
    sendCommand(pState.playing ? 'play' : 'pause');
    updateHudVisuals();
    resetIdleTimer();
  }

  function setCustomHud(enabled) {
    pState.customHudEnabled = Boolean(enabled);
    updateHudVisuals();
    renderPopover();
    resetIdleTimer();
  }

  function mount(container, opts) {
    if (!container) return;
    window.clearInterval(pState.tickTimer);
    window.clearTimeout(pState.singleClickTimer);

    const prefs = global.VELORA.Storage.getPrefs();
    pState.mode = opts.mode || 'vidsrc';
    pState.movie = opts.movie || null;
    pState.customHudEnabled = opts.customHudEnabled !== false;
    pState.onReloadWithParams = opts.onReloadWithParams || null;
    pState.duration = parseEstimatedDuration(opts.movie);
    pState.currentTime = opts.initialProgress || 0;
    pState.brightness = prefs.brightness || 100;
    pState.contrast = prefs.contrast || 100;
    pState.playing = false;
    pState.popoverTab = null;
    pState.dynamicQualities = [];
    pState.dynamicSubtitles = [];
    pState.dynamicAudioTracks = [];
    pState.embedActivated = pState.mode === 'trailer';

    const qualityBadge = opts.movie?.vidsrcQuality
      ? `<span class="vp-quality-badge">${esc(opts.movie.vidsrcQuality)}</span>`
      : '';

    container.innerHTML = `
      <div id="vp-stage" class="vp-stage">
        <div id="vp-media-layer" class="vp-media-layer">
          ${opts.mediaHtml}
        </div>

        <div id="vp-gesture-layer" class="vp-gesture-layer"></div>

        <div id="vp-ripple-left" class="vp-skip-ripple left">-10s</div>
        <div id="vp-ripple-right" class="vp-skip-ripple right">+10s</div>

        <div id="vp-seek-preview" class="vp-seek-preview">
          <div id="vp-seek-time" class="font-mono-tech" style="font-size:20px;font-weight:700;color:#fff;">0:00</div>
          <div id="vp-seek-delta" class="font-mono-tech" style="font-size:12px;color:#ff4d6d;margin-top:2px;">+0s</div>
        </div>

        <div id="vp-hud" class="vp-hud">
          <div class="vp-hud-top">
            <div style="min-width:0;display:flex;align-items:center;gap:8px;">
              <p class="font-display" style="margin:0;font-size:13px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${esc(opts.movie?.Title || '')}
              </p>
              ${qualityBadge}
            </div>
            <div class="vp-top-skip-group">
              <button type="button" data-vp-skip="-10" class="vp-pill-btn snappy" title="Rewind 10 seconds">
                ${ICONS.rew10}<span>-10s</span>
              </button>
              <button type="button" data-vp-skip="10" class="vp-pill-btn snappy" title="Forward 10 seconds">
                <span>+10s</span>${ICONS.fwd10}
              </button>
            </div>
          </div>

          <div id="vp-center-controls" class="vp-center-controls">
            <button type="button" data-vp-skip="-10" class="vp-skip-circle snappy" aria-label="Rewind 10 seconds">
              ${ICONS.rew10}<span>10</span>
            </button>
            <button type="button" id="vp-play-center" class="vp-play-main snappy" aria-label="Play or Pause">
              ${ICONS.play}
            </button>
            <button type="button" data-vp-skip="10" class="vp-skip-circle snappy" aria-label="Forward 10 seconds">
              ${ICONS.fwd10}<span>10</span>
            </button>
          </div>

          <div class="vp-hud-bottom">
            <div id="vp-progress-wrap" class="vp-progress-wrap">
              <div class="vp-progress-track">
                <div id="vp-progress-fill" class="vp-progress-fill" style="width:0%;"></div>
                <div id="vp-progress-thumb" class="vp-progress-thumb" style="left:0%;"></div>
              </div>
            </div>

            <div class="vp-bottom-row">
              <div class="vp-bottom-left">
                <button type="button" id="vp-play-bottom" class="vp-ctrl-btn snappy" aria-label="Play or Pause">
                  ${ICONS.playSm}
                </button>
                <div class="vp-volume-wrap">
                  <button type="button" id="vp-vol-btn" class="vp-ctrl-btn snappy" aria-label="Mute or Unmute">
                    ${ICONS.volOn}
                  </button>
                  <input id="vp-vol-slider" type="range" min="0" max="100" value="90" class="vp-volume-slider" aria-label="Volume" />
                </div>
                <button type="button" id="vp-time-btn" class="vp-time-btn snappy" title="Click to toggle Elapsed / Remaining time">
                  0:00 / ${formatTime(pState.duration)}
                </button>
              </div>

              <div class="vp-bottom-right">
                <button type="button" data-vp-open-tab="captions" class="vp-ctrl-btn snappy" title="Captions">
                  ${ICONS.cc}<span class="vp-ctrl-label">Captions</span>
                </button>
                <button type="button" id="vp-zoom-btn" class="vp-ctrl-btn snappy" title="Picture Fit">
                  ${ICONS.zoom}<span class="vp-ctrl-label">Picture</span>
                </button>
                <button type="button" data-vp-open-tab="playback" class="vp-ctrl-btn snappy" title="Settings">
                  ${ICONS.settings}
                </button>
                <button type="button" id="vp-fs-btn" class="vp-ctrl-btn snappy" title="Fullscreen">
                  ${ICONS.fullscreen}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div id="vp-popover-slot"></div>
      </div>
    `;

    bindPlayerEvents();
    updateHudVisuals();
    resetIdleTimer();

    const iframe = document.querySelector('#vp-stage iframe');
    if (iframe && pState.mode === 'trailer') {
      iframe.addEventListener('load', () => sendCommand('listening'));
    }

    pState.tickTimer = window.setInterval(() => {
      if (pState.playing && !pState.isDragging) {
        pState.currentTime = Math.min(pState.duration, pState.currentTime + pState.speed);
        updateHudVisuals();
      }
    }, 1000);
  }

  function bindPlayerEvents() {
    const stage = document.getElementById('vp-stage');
    const gestureLayer = document.getElementById('vp-gesture-layer');
    const seekPreview = document.getElementById('vp-seek-preview');
    const seekTimeEl = document.getElementById('vp-seek-time');
    const seekDeltaEl = document.getElementById('vp-seek-delta');
    const progressWrap = document.getElementById('vp-progress-wrap');

    if (!stage || !gestureLayer) return;
    stage.addEventListener('mousemove', resetIdleTimer);

    gestureLayer.addEventListener('pointerdown', (e) => {
      pState.isDragging = true;
      pState.dragStartX = e.clientX;
      pState.dragBaseTime = pState.currentTime;
      pState.dragTargetTime = pState.currentTime;
      gestureLayer.setPointerCapture(e.pointerId);
      resetIdleTimer();
    });

    gestureLayer.addEventListener('pointermove', (e) => {
      if (!pState.isDragging) return;
      const dx = e.clientX - pState.dragStartX;
      if (Math.abs(dx) < 8) return;

      const rect = stage.getBoundingClientRect();
      const span = Math.min(Math.max(pState.duration * 0.15, 120), 300);
      const deltaSec = Math.round((dx / Math.max(rect.width, 300)) * span);
      const target = Math.max(0, Math.min(pState.duration, pState.dragBaseTime + deltaSec));
      pState.dragTargetTime = target;
      pState.currentTime = target;
      updateHudVisuals();

      if (seekPreview && seekTimeEl && seekDeltaEl) {
        seekPreview.classList.add('visible');
        seekTimeEl.textContent = formatTime(target);
        const diff = target - pState.dragBaseTime;
        seekDeltaEl.textContent = `${diff >= 0 ? '+' : ''}${diff}s`;
      }
    });

    const finishDrag = (e) => {
      if (!pState.isDragging) return;
      const dx = e.clientX - pState.dragStartX;
      pState.isDragging = false;
      if (seekPreview) seekPreview.classList.remove('visible');

      if (Math.abs(dx) >= 8) {
        window.clearTimeout(pState.singleClickTimer);
        seekTo(pState.dragTargetTime, true);
        return;
      }

      if (pState.popoverTab) {
        pState.popoverTab = null;
        renderPopover();
        return;
      }

      const now = Date.now();
      const rect = stage.getBoundingClientRect();
      const isLeft = e.clientX - rect.left < rect.width / 2;

      if (now - pState.lastTapAt < 250) {
        // Double click: cancel pending single-click Play/Pause so playback NEVER stutters/pauses!
        window.clearTimeout(pState.singleClickTimer);
        pState.lastTapAt = 0;
        skipBy(isLeft ? -10 : 10);
      } else {
        pState.lastTapAt = now;
        window.clearTimeout(pState.singleClickTimer);
        pState.singleClickTimer = window.setTimeout(() => {
          togglePlay();
        }, 235);
      }
    };

    gestureLayer.addEventListener('pointerup', finishDrag);
    gestureLayer.addEventListener('pointercancel', finishDrag);

    progressWrap?.addEventListener('click', (e) => {
      const rect = progressWrap.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      seekTo(Math.round(ratio * pState.duration), true);
    });

    document.getElementById('vp-play-center')?.addEventListener('click', togglePlay);
    document.getElementById('vp-play-bottom')?.addEventListener('click', () => {
      if (!pState.embedActivated) pState.embedActivated = true;
      togglePlay();
    });

    document.getElementById('vp-time-btn')?.addEventListener('click', () => {
      pState.showRemaining = !pState.showRemaining;
      updateHudVisuals();
    });

    document.getElementById('vp-vol-btn')?.addEventListener('click', () => {
      pState.muted = !pState.muted;
      sendCommand('mute', pState.muted);
      updateHudVisuals();
    });

    document.getElementById('vp-vol-slider')?.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      pState.volume = val;
      pState.muted = val === 0;
      sendCommand('volume', val);
      sendCommand('mute', pState.muted);
      updateHudVisuals();
    });

    document.getElementById('vp-zoom-btn')?.addEventListener('click', cycleZoom);
    document.getElementById('vp-fs-btn')?.addEventListener('click', toggleFullscreen);

    stage.addEventListener('input', (e) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (target.id === 'vp-bright-slider') {
        pState.brightness = Number(target.value);
        global.VELORA.Storage.updatePrefs({ brightness: pState.brightness });
        const lbl = document.getElementById('vp-bright-val');
        if (lbl) lbl.textContent = `${pState.brightness}%`;
        updateHudVisuals();
      } else if (target.id === 'vp-contrast-slider') {
        pState.contrast = Number(target.value);
        global.VELORA.Storage.updatePrefs({ contrast: pState.contrast });
        const lbl = document.getElementById('vp-contrast-val');
        if (lbl) lbl.textContent = `${pState.contrast}%`;
        updateHudVisuals();
      }
    });

    stage.addEventListener('click', (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const skipBtn = target.closest('[data-vp-skip]');
      if (skipBtn) {
        skipBy(Number(skipBtn.getAttribute('data-vp-skip')));
        return;
      }

      const openTabBtn = target.closest('[data-vp-open-tab]');
      if (openTabBtn) {
        const tab = openTabBtn.getAttribute('data-vp-open-tab');
        pState.popoverTab = pState.popoverTab === tab ? null : tab;
        renderPopover();
        resetIdleTimer();
        return;
      }

      const tabBtn = target.closest('[data-vp-tab]');
      if (tabBtn) {
        pState.popoverTab = tabBtn.getAttribute('data-vp-tab');
        renderPopover();
        return;
      }

      const speedBtn = target.closest('[data-vp-speed]');
      if (speedBtn) {
        pState.speed = Number(speedBtn.getAttribute('data-vp-speed'));
        sendCommand('rate', pState.speed);
        renderPopover();
        return;
      }

      const dsLangBtn = target.closest('[data-vp-dslang]');
      if (dsLangBtn) {
        const code = dsLangBtn.getAttribute('data-vp-dslang') || '';
        global.VELORA.Storage.updatePrefs({ dsLang: code });
        pState.popoverTab = null;
        pState.onReloadWithParams?.(Math.floor(pState.currentTime));
        return;
      }

      const dynSub = target.closest('[data-vp-dyn-sub]');
      if (dynSub) {
        pState.selectedSubtitle = dynSub.getAttribute('data-vp-dyn-sub') || '';
        sendCommand('setSubtitle', pState.selectedSubtitle);
        renderPopover();
        return;
      }

      const dynAudio = target.closest('[data-vp-dyn-audio]');
      if (dynAudio) {
        pState.selectedAudio = dynAudio.getAttribute('data-vp-dyn-audio') || '';
        sendCommand('setAudio', pState.selectedAudio);
        renderPopover();
        return;
      }

      const dynQual = target.closest('[data-vp-dyn-quality]');
      if (dynQual) {
        pState.selectedQuality = dynQual.getAttribute('data-vp-dyn-quality') || 'Auto';
        sendCommand('setQuality', pState.selectedQuality);
        renderPopover();
        return;
      }

      if (target.closest('#vp-quick-mute-row')) {
        pState.muted = !pState.muted;
        sendCommand('mute', pState.muted);
        updateHudVisuals();
        renderPopover();
        return;
      }

      if (target.closest('#vp-toggle-autonext')) {
        const prefs = global.VELORA.Storage.getPrefs();
        global.VELORA.Storage.updatePrefs({ autonext: !prefs.autonext });
        renderPopover();
        return;
      }

      const picBtn = target.closest('[data-vp-pic]');
      if (picBtn) {
        pState.pictureIndex = Number(picBtn.getAttribute('data-vp-pic'));
        updateHudVisuals();
        renderPopover();
      }
    });

    stage.addEventListener('submit', (e) => {
      if (e.target?.id === 'vp-custom-sub-form') {
        e.preventDefault();
        const url = (document.getElementById('vp-sub-url-input')?.value || '').trim();
        global.VELORA.Storage.updatePrefs({ subUrl: url });
        pState.popoverTab = null;
        pState.onReloadWithParams?.(Math.floor(pState.currentTime));
      }
    });
  }

  function cycleZoom() {
    pState.pictureIndex = (pState.pictureIndex + 1) % PICTURE_MODES.length;
    updateHudVisuals();
    return PICTURE_MODES[pState.pictureIndex];
  }

  function toggleFullscreen() {
    const stage = document.getElementById('vp-stage');
    if (!stage) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else stage.requestFullscreen?.().catch(() => {});
  }

  function syncExternalTelemetry(data) {
    if (!data || typeof data !== 'object') return;

    if (data.type === 'PLAYER_EVENT' && data.data) {
      const { player_status, player_progress, player_duration } = data.data;
      pState.embedActivated = true;
      if (typeof player_progress === 'number' && !pState.isDragging) {
        pState.currentTime = player_progress;
      }
      if (typeof player_duration === 'number' && player_duration > 0) {
        pState.duration = player_duration;
      }
      if (player_status === 'playing') pState.playing = true;
      else if (player_status === 'paused' || player_status === 'completed') pState.playing = false;
      updateHudVisuals();
      resetIdleTimer();
      return;
    }

    if (data.event === 'infoDelivery' && data.info) {
      pState.embedActivated = true;
      if (typeof data.info.currentTime === 'number' && !pState.isDragging) {
        pState.currentTime = data.info.currentTime;
      }
      if (typeof data.info.duration === 'number' && data.info.duration > 0) {
        pState.duration = data.info.duration;
      }
      if (typeof data.info.playerState === 'number') {
        pState.playing = data.info.playerState === 1;
      }
      updateHudVisuals();
      return;
    }

    if (Array.isArray(data.qualities)) pState.dynamicQualities = data.qualities.map(String);
    if (Array.isArray(data.levels)) pState.dynamicQualities = data.levels.map((l) => String(l.height ? `${l.height}p` : l));
    if (Array.isArray(data.subtitles)) pState.dynamicSubtitles = data.subtitles.map((s) => String(s.label || s.lang || s));
    if (Array.isArray(data.audioTracks)) pState.dynamicAudioTracks = data.audioTracks.map((a) => String(a.label || a.name || a));

    pState.embedActivated = true;
    if (typeof data.currentTime === 'number' && !pState.isDragging) {
      pState.currentTime = data.currentTime;
    }
    if (typeof data.duration === 'number' && data.duration > 0) {
      pState.duration = data.duration;
    }
    const evt = data.event || data.type || data.status;
    if (evt === 'play' || evt === 'playing') pState.playing = true;
    else if (evt === 'pause' || evt === 'paused' || evt === 'ended') pState.playing = false;
    updateHudVisuals();
  }

  global.VELORA = global.VELORA || {};
  global.VELORA.Player = {
    mount,
    setCustomHud,
    cycleZoom,
    toggleFullscreen,
    syncExternalTelemetry,
  };
})(window);
