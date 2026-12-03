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
    audio: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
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

  const ZOOM_LEVELS = [
    { label: 'Fit (1.0x)', scale: 1 },
    { label: 'Fill (1.14x)', scale: 1.14 },
    { label: 'Cinema (1.28x)', scale: 1.28 },
  ];

  const pState = {
    supportsCustomHud: false,
    playing: false,
    muted: false,
    volume: 90,
    currentTime: 0,
    duration: 0,
    showRemaining: false,
    speed: 1,
    zoomIndex: 0,
    popoverTab: null,
    idleTimer: null,
    isDragging: false,
    dragStartX: 0,
    dragBaseTime: 0,
    dragTargetTime: 0,
    lastTapAt: 0,
    availableCaptions: [],
    availableAudios: [],
    activeCaptionIdx: -1,
    activeAudioIdx: 0,
  };

  function detectAvailableTracks() {
    const stage = document.getElementById('vp-stage');
    if (!stage) return;
    const video = stage.querySelector('video');
    pState.availableCaptions = [];
    pState.availableAudios = [];

    if (video) {
      if (video.textTracks && video.textTracks.length > 0) {
        pState.availableCaptions = Array.from(video.textTracks).map((t, i) => ({
          idx: i,
          label: t.label || t.language || `Track ${i + 1}`,
          mode: t.mode,
        }));
      }
      if (video.audioTracks && video.audioTracks.length > 0) {
        pState.availableAudios = Array.from(video.audioTracks).map((a, i) => ({
          idx: i,
          label: a.label || a.language || `Audio ${i + 1}`,
          enabled: a.enabled,
        }));
      }
    }
  }

  function sendBridgeCommand(action, value) {
    const stage = document.getElementById('vp-stage');
    if (!stage) return;
    const video = stage.querySelector('video');
    if (video) {
      if (action === 'play') video.play().catch(() => {});
      else if (action === 'pause') video.pause();
      else if (action === 'seek') video.currentTime = value;
      else if (action === 'volume') video.volume = Math.max(0, Math.min(1, value / 100));
      else if (action === 'mute') video.muted = Boolean(value);
      else if (action === 'speed') video.playbackRate = value;
      return;
    }

    const iframe = stage.querySelector('iframe');
    if (!iframe || !iframe.contentWindow) return;
    const src = iframe.getAttribute('src') || '';

    if (src.includes('youtube')) {
      const ytCmd =
        action === 'listening'
          ? { event: 'listening', id: 1 }
          : action === 'play'
            ? { event: 'command', func: 'playVideo', args: [] }
            : action === 'pause'
              ? { event: 'command', func: 'pauseVideo', args: [] }
              : action === 'seek'
                ? { event: 'command', func: 'seekTo', args: [value, true] }
                : action === 'volume'
                  ? { event: 'command', func: 'setVolume', args: [value] }
                  : action === 'mute'
                    ? { event: 'command', func: value ? 'mute' : 'unMute', args: [] }
                    : action === 'speed'
                      ? { event: 'command', func: 'setPlaybackRate', args: [value] }
                      : null;
      if (ytCmd) iframe.contentWindow.postMessage(JSON.stringify(ytCmd), '*');
    }
  }

  function resetIdleTimer() {
    const hud = document.getElementById('vp-hud');
    if (hud) hud.classList.remove('idle');
    window.clearTimeout(pState.idleTimer);
    if (pState.playing && !pState.popoverTab && !pState.isDragging) {
      pState.idleTimer = window.setTimeout(() => {
        const el = document.getElementById('vp-hud');
        if (el) el.classList.add('idle');
      }, 3200);
    }
  }

  function updateHudVisuals() {
    const mediaLayer = document.getElementById('vp-media-layer');
    if (mediaLayer) {
      const z = ZOOM_LEVELS[pState.zoomIndex] || ZOOM_LEVELS[0];
      mediaLayer.style.transform = `scale(${z.scale})`;
    }

    if (!pState.supportsCustomHud) return;

    const playCenterBtn = document.getElementById('vp-play-center');
    const playBottomBtn = document.getElementById('vp-play-bottom');
    const volBtn = document.getElementById('vp-vol-btn');
    const volSlider = document.getElementById('vp-vol-slider');
    const timeBtn = document.getElementById('vp-time-btn');
    const fill = document.getElementById('vp-progress-fill');
    const thumb = document.getElementById('vp-progress-thumb');

    if (playCenterBtn) playCenterBtn.innerHTML = pState.playing ? ICONS.pause : ICONS.play;
    if (playBottomBtn) playBottomBtn.innerHTML = pState.playing ? ICONS.pauseSm : ICONS.playSm;
    if (volBtn) volBtn.innerHTML = pState.muted || pState.volume === 0 ? ICONS.volOff : ICONS.volOn;
    if (volSlider) volSlider.value = String(pState.muted ? 0 : pState.volume);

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
    if (!pState.popoverTab) {
      slot.innerHTML = '';
      return;
    }

    const tabs = [{ id: 'playback', label: 'Playback' }];
    if (pState.availableCaptions.length > 0 || pState.availableAudios.length > 0) {
      tabs.push({ id: 'tracks', label: 'Tracks' });
    }
    tabs.push({ id: 'display', label: 'Display' });

    let bodyHtml = '';
    if (pState.popoverTab === 'playback') {
      const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
      bodyHtml = `
        <div style="font-size:11px;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:0.08em;">Playback Speed</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
          ${speeds
            .map(
              (sp) =>
                `<button type="button" data-vp-speed="${sp}" class="vp-option-row ${pState.speed === sp ? 'selected' : ''}" style="justify-content:center;">${sp}x</button>`
            )
            .join('')}
        </div>
      `;
    } else if (pState.popoverTab === 'tracks') {
      bodyHtml = `
        ${
          pState.availableCaptions.length > 0
            ? `<div style="font-size:11px;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:0.08em;">Available Captions</div>
               <button type="button" data-vp-cc="-1" class="vp-option-row ${pState.activeCaptionIdx === -1 ? 'selected' : ''}"><span>Off</span><span>${pState.activeCaptionIdx === -1 ? '✓' : ''}</span></button>
               ${pState.availableCaptions
                 .map(
                   (c) =>
                     `<button type="button" data-vp-cc="${c.idx}" class="vp-option-row ${pState.activeCaptionIdx === c.idx ? 'selected' : ''}"><span>${esc(c.label)}</span><span>${pState.activeCaptionIdx === c.idx ? '✓' : ''}</span></button>`
                 )
                 .join('')}`
            : ''
        }
        ${
          pState.availableAudios.length > 0
            ? `<div style="font-size:11px;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:0.08em;margin-top:6px;">Available Audio</div>
               ${pState.availableAudios
                 .map(
                   (a) =>
                     `<button type="button" data-vp-audio="${a.idx}" class="vp-option-row ${pState.activeAudioIdx === a.idx ? 'selected' : ''}"><span>${esc(a.label)}</span><span>${pState.activeAudioIdx === a.idx ? '✓' : ''}</span></button>`
                 )
                 .join('')}`
            : ''
        }
      `;
    } else if (pState.popoverTab === 'display') {
      bodyHtml = `
        <div style="font-size:11px;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:0.08em;">Zoom &amp; Aspect</div>
        ${ZOOM_LEVELS.map(
          (z, idx) =>
            `<button type="button" data-vp-zoom="${idx}" class="vp-option-row ${pState.zoomIndex === idx ? 'selected' : ''}"><span>${z.label}</span><span>${pState.zoomIndex === idx ? '✓' : ''}</span></button>`
        ).join('')}
      `;
    }

    slot.innerHTML = `
      <div class="vp-popover" id="vp-popover" style="pointer-events:auto;">
        <div class="vp-popover-tabs" style="grid-template-columns:repeat(${tabs.length},1fr);">
          ${tabs
            .map(
              (t) =>
                `<button type="button" data-vp-tab="${t.id}" class="vp-popover-tab ${pState.popoverTab === t.id ? 'active' : ''}">${t.label}</button>`
            )
            .join('')}
        </div>
        <div class="vp-popover-body">${bodyHtml}</div>
      </div>
    `;
  }

  function seekTo(seconds, shouldResume = true) {
    const dur = Math.max(pState.duration, 1);
    pState.currentTime = Math.max(0, Math.min(seconds, dur));
    sendBridgeCommand('seek', pState.currentTime);
    if (shouldResume && !pState.playing) {
      pState.playing = true;
      sendBridgeCommand('play');
    }
    updateHudVisuals();
    resetIdleTimer();
  }

  function togglePlay() {
    pState.playing = !pState.playing;
    sendBridgeCommand(pState.playing ? 'play' : 'pause');
    updateHudVisuals();
    resetIdleTimer();
  }

  function mount(container, opts) {
    if (!container) return;

    pState.supportsCustomHud = Boolean(opts.supportsCustomControls);
    pState.duration = parseEstimatedDuration(opts.movie);
    pState.currentTime = 0;
    pState.playing = false;
    pState.popoverTab = null;

    if (!pState.supportsCustomHud) {
      // For third-party embed iframes (VidSrc / Vidbolt): keep native iframe unobstructed so Play, Captions, Audio, Quality work directly inside the embed!
      container.innerHTML = `
        <div id="vp-stage" class="vp-stage">
          <div id="vp-media-layer" class="vp-media-layer">
            ${opts.mediaHtml}
          </div>
        </div>
      `;
      updateHudVisuals();
      return;
    }

    container.innerHTML = `
      <div id="vp-stage" class="vp-stage">
        <div id="vp-media-layer" class="vp-media-layer">
          ${opts.mediaHtml}
        </div>

        <div id="vp-gesture-layer" class="vp-gesture-layer" title="Click to play/pause or drag horizontally to seek"></div>

        <div id="vp-seek-preview" class="vp-seek-preview">
          <div id="vp-seek-time" class="font-mono-tech" style="font-size:20px;font-weight:700;color:#fff;">0:00</div>
          <div id="vp-seek-delta" class="font-mono-tech" style="font-size:12px;color:#ff4d6d;margin-top:2px;">+0s</div>
        </div>

        <div id="vp-hud" class="vp-hud">
          <div class="vp-hud-top">
            <div style="min-width:0;">
              <p class="font-display" style="margin:0;font-size:14px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${esc(opts.movie?.Title || '')}
              </p>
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

          <div class="vp-center-controls">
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
                ${
                  pState.availableCaptions.length > 0
                    ? `<button type="button" data-vp-open-tab="tracks" class="vp-ctrl-btn snappy" title="Captions">${ICONS.cc}<span class="vp-ctrl-label">Captions</span></button>`
                    : ''
                }
                ${
                  pState.availableAudios.length > 0
                    ? `<button type="button" data-vp-open-tab="tracks" class="vp-ctrl-btn snappy" title="Audio">${ICONS.audio}<span class="vp-ctrl-label">Audio</span></button>`
                    : ''
                }
                <button type="button" id="vp-zoom-btn" class="vp-ctrl-btn snappy" title="Cycle Zoom">
                  ${ICONS.zoom}<span class="vp-ctrl-label">Zoom</span>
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

    detectAvailableTracks();
    bindPlayerEvents();
    updateHudVisuals();
    resetIdleTimer();

    // Ask YouTube iframe to send real playback updates
    const iframe = document.querySelector('#vp-stage iframe');
    if (iframe && (iframe.getAttribute('src') || '').includes('youtube')) {
      iframe.addEventListener('load', () => {
        sendBridgeCommand('listening');
      });
    }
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
      const span = Math.min(Math.max(pState.duration * 0.25, 60), 240);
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
        seekTo(pState.dragTargetTime, true);
      } else {
        const now = Date.now();
        if (now - pState.lastTapAt < 260) {
          const rect = stage.getBoundingClientRect();
          const isLeft = e.clientX - rect.left < rect.width / 2;
          seekTo(pState.currentTime + (isLeft ? -10 : 10), true);
        } else if (pState.popoverTab) {
          pState.popoverTab = null;
          renderPopover();
        } else {
          togglePlay();
        }
        pState.lastTapAt = now;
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
    document.getElementById('vp-play-bottom')?.addEventListener('click', togglePlay);

    document.getElementById('vp-time-btn')?.addEventListener('click', () => {
      pState.showRemaining = !pState.showRemaining;
      updateHudVisuals();
    });

    document.getElementById('vp-vol-btn')?.addEventListener('click', () => {
      pState.muted = !pState.muted;
      sendBridgeCommand('mute', pState.muted);
      updateHudVisuals();
    });

    document.getElementById('vp-vol-slider')?.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      pState.volume = val;
      pState.muted = val === 0;
      sendBridgeCommand('volume', val);
      sendBridgeCommand('mute', pState.muted);
      updateHudVisuals();
    });

    document.getElementById('vp-zoom-btn')?.addEventListener('click', () => {
      pState.zoomIndex = (pState.zoomIndex + 1) % ZOOM_LEVELS.length;
      updateHudVisuals();
    });

    document.getElementById('vp-fs-btn')?.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else stage.requestFullscreen?.().catch(() => {});
    });

    stage.addEventListener('click', (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const skipBtn = target.closest('[data-vp-skip]');
      if (skipBtn) {
        seekTo(pState.currentTime + Number(skipBtn.getAttribute('data-vp-skip')), true);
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
        sendBridgeCommand('speed', pState.speed);
        renderPopover();
        return;
      }

      const zoomBtn = target.closest('[data-vp-zoom]');
      if (zoomBtn) {
        pState.zoomIndex = Number(zoomBtn.getAttribute('data-vp-zoom'));
        updateHudVisuals();
        renderPopover();
      }
    });
  }

  function cycleZoom() {
    pState.zoomIndex = (pState.zoomIndex + 1) % ZOOM_LEVELS.length;
    updateHudVisuals();
    return ZOOM_LEVELS[pState.zoomIndex];
  }

  function toggleFullscreen() {
    const stage = document.getElementById('vp-stage');
    if (!stage) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else stage.requestFullscreen?.().catch(() => {});
  }

  function syncExternalTelemetry(data) {
    if (!data || typeof data !== 'object') return;
    // YouTube infoDelivery event
    if (data.event === 'infoDelivery' && data.info) {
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
    cycleZoom,
    toggleFullscreen,
    syncExternalTelemetry,
  };
})(window);
