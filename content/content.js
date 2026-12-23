/*
 * Records Google Snake — content script.
 *
 * Watches the Google Snake widget (https://www.google.com/fbx?fbx=snake_arcade),
 * detects the selected mods/settings and saves the best score for each combination.
 */
(function () {
  'use strict';

  const SR = globalThis.SnakeRecords;
  const CSS = globalThis.SNAKE_RECORDS_CSS;
  if (!SR || !CSS) return;

  let url;
  try {
    url = new URL(window.location.href);
  } catch (_error) {
    return;
  }
  if (url.searchParams.get('fbx') !== 'snake_arcade') return;
  if (globalThis.__snakeRecordsContentLoaded) return;
  globalThis.__snakeRecordsContentLoaded = true;

  const COMBO_MODE = SR.COMBO_MODE;
  const POLL_MS = 120;
  const READY_TIMEOUT_MS = 8000;
  const FEEDBACK_MS = 4200;
  const CELEBRATE_MS = 900;
  const PANEL_WIDTH = 288;
  const PANEL_GAP = 14;
  const VIEWPORT_MARGIN = 10;
  const HOST_ID = 'snake-records-host';

  const ICONS = Object.freeze({
    apple: `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 10.7c-2.3-1.8-6.4-1.5-8.2 1.4-2.2 3.5-1.2 10 1.7 14.3 1.5 2.2 3.6 2.5 5.2 1.4.8-.5 1.9-.5 2.7 0 1.6 1.1 3.7.8 5.2-1.4 2.9-4.3 3.9-10.8 1.7-14.3-1.8-2.9-5.9-3.2-8.2-1.4Z" fill="#ef4b25"/><path d="M16.2 10.6c.1-2.7 1.5-4.9 3.9-6.2 1.2 2.5.3 4.9-2 6.4" fill="#8fdb4c"/><path d="M15.8 10.8c-.4-2.7-.2-4.8.5-6.7" stroke="#6a4a2c" stroke-width="1.8" stroke-linecap="round" fill="none"/><ellipse cx="11.3" cy="15.7" rx="2" ry="3" fill="#ff8b6b" opacity=".62" transform="rotate(24 11.3 15.7)"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/></svg>`,
    collapse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>`,
    mod: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3 4.5 7.5v9L12 21l7.5-4.5v-9L12 3Z"/><path d="M12 12 4.5 7.5M12 12l7.5-4.5M12 12v9"/></svg>`,
  });

  const TEMPLATE = `
    <button class="sr-pill" data-ref="pill" type="button" aria-label="Ouvrir le panneau des records">
      <span class="sr-pill-apple" aria-hidden="true">${ICONS.apple}</span>
      <span class="sr-pill-copy">
        <span class="sr-pill-label" data-ref="pillLabel">Record</span>
        <span class="sr-pill-score" data-ref="pillScore">—</span>
      </span>
    </button>

    <aside class="sr-panel" data-ref="panel" aria-label="Records Google Snake">
      <div class="sr-normal">
        <div class="sr-topbar">
          <div class="sr-brand">
            <span class="sr-brand-badge" aria-hidden="true">${ICONS.apple}</span>
            <span class="sr-brand-text">
              <span class="sr-brand-title">Records Snake</span>
              <span class="sr-brand-sub">Highscores par mods</span>
            </span>
          </div>
          <div class="sr-top-actions">
            <button class="sr-icon-btn sr-collapse" data-ref="collapse" type="button" aria-label="Réduire le panneau" title="Réduire">${ICONS.collapse}</button>
            <button class="sr-icon-btn sr-open-modal" data-ref="openModalTop" type="button" aria-label="Voir tous les records" title="Tous les records">
              ${ICONS.trophy}
              <span class="sr-count-badge" data-ref="countBadge" hidden>0</span>
            </button>
          </div>
        </div>

        <section class="sr-hero" data-ref="hero" aria-label="Meilleur score pour les mods sélectionnés">
          <div class="sr-hero-head">
            <span class="sr-eyebrow">Meilleur score</span>
            <span class="sr-pill-status" data-ref="status" hidden></span>
          </div>
          <div class="sr-score-row">
            <span class="sr-hero-apple" aria-hidden="true">${ICONS.apple}</span>
            <span class="sr-score is-empty" data-ref="score" aria-live="polite">—</span>
            <span class="sr-score-unit">fruits</span>
          </div>
          <div class="sr-hero-sub" data-ref="heroSub">Aucun score enregistré pour ces mods.</div>
          <div class="sr-mod-chip" data-ref="modChip" hidden>${ICONS.mod}<span data-ref="modChipText"></span></div>
        </section>

        <div class="sr-section-head">
          <span class="sr-section-title">Mods sélectionnés</span>
          <span class="sr-section-count" data-ref="sectionCount"></span>
        </div>
        <div class="sr-grid" data-ref="grid" role="list"></div>

        <div class="sr-footer">
          <span class="sr-save-state" data-ref="saveState">
            <span class="sr-dot"></span>
            <span data-ref="saveText">Sauvegarde locale</span>
          </span>
          <button class="sr-link-btn sr-open-modal-bottom" data-ref="openModalBottom" type="button">Tous les records</button>
        </div>
      </div>

      <div class="sr-fatal">
        <div class="sr-brand">
          <span class="sr-brand-badge" aria-hidden="true">${ICONS.apple}</span>
          <span class="sr-brand-text">
            <span class="sr-brand-title">Records Snake</span>
            <span class="sr-brand-sub">Highscores par mods</span>
          </span>
        </div>
        <div class="sr-fatal-icon" aria-hidden="true">🐍</div>
        <h2>Partie introuvable</h2>
        <p>La page Google Snake n'a pas répondu. Rechargez la page pour réessayer.</p>
        <button class="sr-btn sr-btn-primary" data-ref="reloadBtn" type="button">Recharger la page</button>
      </div>
    </aside>

    <div class="sr-modal-backdrop" data-ref="backdrop" hidden>
      <section class="sr-modal" data-ref="modal" role="dialog" aria-modal="true" aria-labelledby="sr-modal-title" tabindex="-1">
        <header class="sr-modal-head">
          <div>
            <h2 class="sr-modal-title" id="sr-modal-title">Tous les records</h2>
            <p class="sr-modal-sub">Un record pour chaque combinaison de mods sélectionnés.</p>
          </div>
          <button class="sr-icon-btn sr-modal-close" data-ref="modalClose" type="button" aria-label="Fermer">${ICONS.close}</button>
        </header>
        <div class="sr-modal-list" data-ref="modalList"></div>
        <footer class="sr-modal-foot">
          <button class="sr-text-danger" data-ref="clearAll" type="button">Effacer tous les records</button>
          <button class="sr-btn sr-btn-primary" data-ref="modalDone" type="button">Fermer</button>
        </footer>
      </section>
    </div>
  `;

  // ---------- Mutable state ----------
  let host = null;
  let shadow = null;
  let refs = {};
  let store = SR.emptyStore();
  let storeLoaded = false;
  let storageError = '';
  let widgetRoot = null;
  let rootObserver = null;
  let observedRoot = null;

  let currentProfile = null;
  let currentKey = '';
  let currentRecord = null;
  let lastProfileSig = '';
  let run = null;
  let feedback = null;
  let celebrateTimer = null;
  let seenHomeScreen = false;

  let lastUi = null;
  let lastPanelSig = '';
  let lastGridSig = '';
  let lastPlacementSig = '';
  let lastModalSig = '';

  let startedAt = Date.now();
  let fatal = false;

  let modalOpen = false;
  let modalReturnFocus = null;
  let clearArmed = false;
  let clearTimer = null;
  let deleting = false;

  let compactOpen = false;
  let saveChain = Promise.resolve();

  // ---------- Small utilities ----------
  function cleanText(element) {
    return element ? String(element.textContent || '').replace(/\s+/g, ' ').trim() : '';
  }

  function parseScore(text) {
    if (typeof text !== 'string') return null;
    const cleaned = text.replace(/[\s\u00A0\u202F\u2009]/g, '');
    if (!/^\d+$/.test(cleaned)) return null;
    const value = Number(cleaned);
    return Number.isSafeInteger(value) ? value : null;
  }

  function hashString(value) {
    let hash = 5381;
    for (let index = 0; index < value.length; index += 1) {
      hash = ((hash << 5) + hash + value.charCodeAt(index)) >>> 0;
    }
    return hash.toString(36);
  }

  function isShown(element) {
    if (!element) return false;
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden';
  }

  function hasBox(element) {
    if (!element) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function isOverlayVisible(overlay) {
    if (!overlay) return false;
    const style = window.getComputedStyle(overlay);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const opacity = Number.parseFloat(style.opacity || '1');
    return (Number.isNaN(opacity) ? 1 : opacity) > 0.85 && hasBox(overlay);
  }

  function safeIconUrl(raw) {
    if (!raw || typeof raw !== 'string') return null;
    if (raw.startsWith('data:') || raw.length > 350) return null;
    try {
      const parsed = new URL(raw, window.location.href);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
    } catch (_error) {
      return null;
    }
  }

  // ---------- Reading the page ----------
  function findRoot() {
    const direct = document.querySelector('[jscontroller="pKhWu"]');
    if (direct && direct.querySelector('[jsname="XRjYde"]')) return direct;
    const overlay = document.querySelector('[jsname="XRjYde"]');
    if (!overlay) return null;
    return (
      overlay.closest('[jscontroller="pKhWu"]') ||
      overlay.closest('.EjCLSb') ||
      overlay.parentElement?.parentElement ||
      document.body
    );
  }

  function selectedIndex(row) {
    const children = Array.from(row.children);
    if (!children.length) return null;
    const marked = children.findIndex((child) => child.classList.contains('tuJOWd'));
    if (marked >= 0) return marked;
    const bright = [];
    children.forEach((child, index) => {
      if (!child.classList.contains('SsAred')) bright.push(index);
    });
    return bright.length === 1 ? bright[0] : null;
  }

  function selectedIconUrl(row) {
    const children = Array.from(row.children);
    const chosen =
      children.find((child) => child.classList.contains('tuJOWd')) ||
      children.find((child) => !child.classList.contains('SsAred'));
    if (!chosen) return null;
    const image = chosen.tagName === 'IMG' ? chosen : chosen.querySelector('img');
    if (!image) return null;
    const raw = image.currentSrc || image.src || image.getAttribute('src') || '';
    return safeIconUrl(raw);
  }

  function readCommunityMod() {
    let id = '';
    try {
      id = String(window.localStorage.getItem('snakeChosenMod') || '').trim();
    } catch (_error) {
      return null;
    }
    if (!id || id === 'none') return null;

    let name = '';
    const indicator = document.getElementById('mod-name-span');
    if (indicator) name = cleanText(indicator);

    if (id === 'customUrl') {
      let advanced = {};
      try {
        advanced = JSON.parse(window.localStorage.getItem('snakeAdvancedSettings') || '{}') || {};
      } catch (_error) {
        advanced = {};
      }
      const customName = String(advanced.customModName || '').trim();
      const customUrl = String(advanced.customUrl || '').trim();
      name = customName || name || 'Mod personnalisé';
      id = `customUrl:${(customName || 'perso').slice(0, 60)}:${hashString(customUrl)}`;
    } else {
      name = SR.MOD_NAMES[id] || name || SR.humanizeId(id) || id;
    }

    return { id: id.slice(0, 180), name: String(name || id).slice(0, 80) };
  }

  function readComboModes(root) {
    const panel = root.querySelector('[jsname="VODc4e"]') || root;
    const picked = [];
    for (const button of panel.querySelectorAll('.vuOknd')) {
      if (!button.classList.contains('lH9Ipd')) continue;
      const image = button.querySelector('img');
      if (!image) continue;
      const source = image.getAttribute('src') || image.src || '';
      const trophyMatch = source.match(/trophy_(\d+)\.png/i);
      if (trophyMatch) {
        const mode = Number(trophyMatch[1]);
        if (Number.isInteger(mode) && mode >= 0 && mode < COMBO_MODE) picked.push(mode);
      } else if (/random\.png/i.test(source)) {
        picked.push(COMBO_MODE);
      }
    }
    const specific = [...new Set(picked.filter((mode) => mode < COMBO_MODE))].sort((a, b) => a - b);
    return specific.length ? specific : [COMBO_MODE];
  }

  function readProfile(root) {
    if (!root) return null;
    const settings = {};
    const icons = {};

    for (const key of SR.SETTING_KEYS) {
      const row = root.querySelector(`#${key}.iLZj5e`);
      if (!row) return null;
      const index = selectedIndex(row);
      if (index === null) return null;
      settings[key] = index;
      const icon = selectedIconUrl(row);
      if (icon) icons[key] = icon;
    }

    const extra = {};
    const known = new Set(SR.SETTING_KEYS);
    for (const row of root.querySelectorAll('.iLZj5e[id]')) {
      const id = row.id;
      if (!id || known.has(id) || !/^[A-Za-z0-9_-]{1,40}$/.test(id)) continue;
      const index = selectedIndex(row);
      if (index === null) continue;
      extra[id] = index;
      const icon = selectedIconUrl(row);
      if (icon) icons[`extra:${id}`] = icon;
    }

    const combo = settings.trophy === COMBO_MODE ? readComboModes(root) : [];
    const mod = readCommunityMod();
    return { settings, combo, extra, mod, icons };
  }

  function readPage(root) {
    if (!root) return { ready: false };
    const byName = (name) => root.querySelector(`[jsname="${name}"]`);
    const overlay = byName('XRjYde');
    const homeCard = byName('Rs1rF');
    const settingsCard = byName('akczce');
    const comboCard = byName('VODc4e');
    const quit = byName('p57eQc');
    const topScore = byName('A0kWCf');
    const homeScore = byName('LOtDEe');

    if (!overlay || !homeCard || !settingsCard || !topScore || !homeScore) {
      return { ready: false };
    }

    const overlayShown = isOverlayVisible(overlay);
    const homeCardShown = isShown(homeCard) && hasBox(homeCard);
    const settingsShown = (isShown(settingsCard) && hasBox(settingsCard)) || (isShown(comboCard) && hasBox(comboCard));
    const quitShown = isShown(quit) && hasBox(quit);
    const inDaily = overlay.classList.contains('SU4xse');
    const onScoreScreen = overlayShown && homeCardShown;
    const homeScoreShown = onScoreScreen && isShown(homeScore);
    const playing = quitShown || (!onScoreScreen && !settingsShown && !inDaily && !homeCardShown);

    return {
      ready: true,
      overlay,
      homeCard,
      homeScore,
      topScore,
      overlayShown,
      homeCardShown,
      homeScoreShown,
      settingsShown,
      quitShown,
      inDaily,
      onScoreScreen,
      playing,
      liveScore: parseScore(cleanText(topScore)),
      finalScore: parseScore(cleanText(homeScore)),
    };
  }

  // ---------- Storage & runs ----------
  function refreshCurrentRecord() {
    currentRecord = currentKey ? store.profiles[currentKey] || null : null;
  }

  function startRun(profile) {
    const snapshot = SR.sanitizeProfile(profile);
    if (!snapshot) return;
    run = {
      key: SR.buildProfileKey(snapshot),
      profile: snapshot,
      liveScore: lastUi && Number.isFinite(lastUi.liveScore) ? lastUi.liveScore : 0,
      demo: !lastUi || lastUi.liveScore === null,
    };
    feedback = null;
    disarmClear();
  }

  function setFeedback(type, score, key) {
    feedback = { type, score, key, until: Date.now() + FEEDBACK_MS };
    updatePanel(lastUi, true);
  }

  function triggerCelebrate() {
    if (refs.score) {
      refs.score.classList.remove('is-pop');
      void refs.score.offsetWidth;
      refs.score.classList.add('is-pop');
    }
    window.clearTimeout(celebrateTimer);
    celebrateTimer = window.setTimeout(() => {
      celebrateTimer = null;
      if (refs.score) refs.score.classList.remove('is-pop');
      updatePanel(lastUi, true);
    }, CELEBRATE_MS);
  }

  function persistRun(snapshot, score) {
    saveChain = saveChain.then(async () => {
      try {
        const fresh = await SR.readStore();
        const result = SR.applyRun(fresh, snapshot.profile, score, Date.now());
        if (result.skipped) return;
        await SR.writeStore(result.store);
        store = result.store;
        storeLoaded = true;
        storageError = '';
        refreshCurrentRecord();
        if (snapshot.key === currentKey) {
          feedback = {
            type: result.isNew ? 'record' : 'saved',
            score,
            key: snapshot.key,
            until: Date.now() + FEEDBACK_MS,
          };
          if (result.isNew) triggerCelebrate();
        }
        if (lastUi) updatePanel(lastUi, true);
        if (modalOpen) renderModal(true);
      } catch (_error) {
        storageError = 'Sauvegarde impossible';
        if (lastUi) updatePanel(lastUi, true);
      }
    });
  }

  function finishRun(finalScore) {
    const snapshot = run;
    run = null;
    if (!snapshot) return;

    if (finalScore === null || finalScore === undefined) {
      // Autoplay ("Regarder l'ordinateur jouer") displays "—" instead of a score.
      if (lastUi) updatePanel(lastUi, true);
      return;
    }
    if (finalScore <= 0) {
      if (snapshot.key === currentKey) setFeedback('zero', 0, snapshot.key);
      return;
    }
    persistRun(snapshot, finalScore);
  }

  function applyRunningState(ui) {
    if (!ui.ready) return;

    if (ui.onScoreScreen) seenHomeScreen = true;

    if (run) {
      if (ui.liveScore !== null) {
        run.liveScore = ui.liveScore;
        run.demo = false;
      }
      if ((ui.inDaily || ui.settingsShown) && !ui.quitShown) {
        // Navigation left the run without a normal score screen.
        run = null;
      } else if (ui.onScoreScreen && ui.homeScoreShown) {
        finishRun(ui.finalScore);
      }
      return;
    }

    if (ui.playing && currentProfile && (seenHomeScreen || ui.quitShown)) {
      startRun(currentProfile);
    }
  }

  // ---------- UI creation ----------
  function createUI() {
    host = document.createElement('div');
    host.id = HOST_ID;
    // Display is controlled by :host rules in the shadow stylesheet (inline display would win).
    host.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483640;';
    shadow = host.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = CSS;
    shadow.appendChild(style);

    const wrapper = document.createElement('div');
    wrapper.innerHTML = TEMPLATE.trim();
    while (wrapper.firstChild) shadow.appendChild(wrapper.firstChild);

    refs = {};
    for (const element of shadow.querySelectorAll('[data-ref]')) {
      refs[element.dataset.ref] = element;
    }
    refs.openModals = Array.from(shadow.querySelectorAll('.sr-open-modal, .sr-open-modal-bottom'));

    (document.documentElement || document.body).appendChild(host);
    bindEvents();
  }

  function bindEvents() {
    refs.pill.addEventListener('click', () => {
      compactOpen = true;
      updatePlacement(lastUi);
    });

    refs.collapse.addEventListener('click', () => {
      compactOpen = false;
      updatePlacement(lastUi);
      refs.pill.focus({ preventScroll: true });
    });

    for (const button of refs.openModals) {
      button.addEventListener('click', openModal);
    }

    refs.modalClose.addEventListener('click', closeModal);
    refs.modalDone.addEventListener('click', closeModal);
    refs.backdrop.addEventListener('mousedown', (event) => {
      if (event.target === refs.backdrop) closeModal();
    });

    refs.clearAll.addEventListener('click', handleClearAll);
    refs.reloadBtn.addEventListener('click', () => window.location.reload());

    document.addEventListener('keydown', onDocumentKeydown, true);

    window.addEventListener('resize', () => {
      lastPlacementSig = '';
      if (lastUi) updatePlacement(lastUi);
    });

    if (globalThis.chrome && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== 'local' || !changes[SR.STORAGE_KEY]) return;
        store = SR.normalizeStore(changes[SR.STORAGE_KEY].newValue);
        storeLoaded = true;
        refreshCurrentRecord();
        if (modalOpen) renderModal(true);
        if (lastUi) updatePanel(lastUi, true);
      });
    }
  }

  function onDocumentKeydown(event) {
    if (!modalOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeModal();
      return;
    }
    if (event.key === 'Tab') trapFocus(event);
    event.stopPropagation();
  }

  function focusableInModal() {
    if (!refs.modal) return [];
    return Array.from(
      refs.modal.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'),
    ).filter((element) => element.getClientRects().length > 0);
  }

  function trapFocus(event) {
    const items = focusableInModal();
    if (!items.length) {
      event.preventDefault();
      refs.modal.focus({ preventScroll: true });
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = shadow.activeElement;
    if (event.shiftKey) {
      if (active === first || !refs.modal.contains(active)) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      }
    } else if (active === last || !refs.modal.contains(active)) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  }

  // ---------- Panel rendering ----------
  function setText(element, text) {
    if (element && element.textContent !== text) element.textContent = text;
  }

  function buildTiles(rows) {
    const signature = rows
      .map((row) => [row.key, row.label, row.value, row.title, row.icon || '', row.glyph].join('~'))
      .join('|');
    if (signature === lastGridSig) return;
    lastGridSig = signature;

    const fragment = document.createDocumentFragment();
    for (const row of rows) {
      const tile = document.createElement('div');
      tile.className = 'sr-tile';
      tile.setAttribute('role', 'listitem');
      tile.title = row.title;

      const icon = document.createElement('span');
      icon.className = 'sr-tile-icon';
      const glyph = document.createElement('span');
      glyph.className = 'sr-glyph';
      glyph.textContent = row.glyph;
      icon.appendChild(glyph);
      if (row.icon) {
        const image = document.createElement('img');
        image.alt = '';
        image.decoding = 'async';
        image.referrerPolicy = 'no-referrer';
        image.src = row.icon;
        image.addEventListener('error', () => image.remove(), { once: true });
        icon.insertBefore(image, glyph);
      }

      const text = document.createElement('span');
      text.className = 'sr-tile-text';
      const label = document.createElement('span');
      label.className = 'sr-tile-label';
      label.textContent = row.label;
      const value = document.createElement('span');
      value.className = 'sr-tile-value';
      value.textContent = row.value;
      text.appendChild(label);
      text.appendChild(value);

      tile.appendChild(icon);
      tile.appendChild(text);
      fragment.appendChild(tile);
    }
    refs.grid.replaceChildren(fragment);
  }

  function statusFor(ui) {
    if (run) {
      if (run.demo) return { type: 'live', text: 'Partie en cours' };
      return { type: 'live', text: `En cours · ${SR.formatScore(run.liveScore)}` };
    }
    if (feedback && feedback.key === currentKey && feedback.until > Date.now()) {
      if (feedback.type === 'record') return { type: 'record', text: 'Nouveau record !' };
      if (feedback.type === 'saved') return { type: 'saved', text: `Enregistré · ${SR.formatScore(feedback.score)}` };
      if (feedback.type === 'zero') return { type: 'saved', text: 'Score · 0' };
    }
    return null;
  }

  function updatePanel(ui, force = false) {
    lastUi = ui;
    if (!host) return;

    if (feedback && feedback.until <= Date.now()) feedback = null;

    const ready = Boolean(ui && ui.ready && currentProfile && currentKey);
    if (!ready && !fatal) {
      host.classList.remove('is-ready');
      lastPanelSig = '';
      return;
    }

    host.classList.add('is-ready');
    host.classList.toggle('is-fatal', fatal);
    if (fatal) {
      host.classList.remove('is-compact', 'is-open');
      compactOpen = false;
    }

    if (fatal) {
      const sig = `fatal:${fatal}`;
      if (!force && sig === lastPanelSig) return;
      lastPanelSig = sig;
      updatePlacement(ui);
      return;
    }

    refreshCurrentRecord();
    const record = currentRecord;
    const scoreText = record ? SR.formatScore(record.score) : '—';
    const status = statusFor(ui);
    const rows = SR.getProfileRows(currentProfile);
    const tilesSig = rows
      .map((row) => [row.key, row.label, row.value, row.icon || ''].join('~'))
      .join('|');
    const totalRecords = SR.recordCount(store);
    const modText = currentProfile.mod ? SR.modLabel(currentProfile) : '';
    const heroSub = record
      ? record.runs > 1
        ? `${SR.pluralRuns(record.runs)} · dernière ${SR.formatDate(record.updatedAt)}`
        : `Enregistré ${SR.formatDate(record.updatedAt)}`
      : 'Aucun score enregistré pour ces mods.';

    let saveText = 'Sauvegarde locale';
    let saveError = false;
    if (storageError) {
      saveText = storageError;
      saveError = true;
    } else if (!storeLoaded) {
      saveText = 'Chargement…';
    }

    const panelState = {
      fatal: false,
      score: scoreText,
      hasRecord: Boolean(record),
      status: status ? `${status.type}:${status.text}` : '',
      heroSub,
      modText,
      modId: currentProfile.mod ? currentProfile.mod.id : '',
      count: totalRecords,
      rows: tilesSig,
      saveText,
      compactOpen: compactOpen && host.classList.contains('is-compact'),
    };
    const sig = JSON.stringify(panelState);
    if (!force && sig === lastPanelSig) {
      updatePlacement(ui);
      return;
    }
    lastPanelSig = sig;

    // Hero.
    refs.score.textContent = scoreText;
    refs.score.classList.toggle('is-empty', !record);
    refs.hero.classList.toggle('is-record', Boolean(status && status.type === 'record'));
    refs.heroSub.textContent = heroSub;
    refs.heroSub.title = record
      ? `Record sur ${SR.pluralRuns(record.runs)} · dernière partie ${SR.formatDate(record.updatedAt)}`
      : heroSub;

    if (status) {
      refs.status.hidden = false;
      refs.status.className = `sr-pill-status is-${status.type}`;
      refs.status.textContent = status.text;
    } else {
      refs.status.hidden = true;
      refs.status.className = 'sr-pill-status';
      refs.status.textContent = '';
    }

    if (currentProfile.mod) {
      refs.modChip.hidden = false;
      setText(refs.modChipText, `Mod actif : ${modText}`);
      refs.modChip.title = `Mod sélectionné : ${modText} (${currentProfile.mod.id})`;
    } else {
      refs.modChip.hidden = true;
      setText(refs.modChipText, '');
      refs.modChip.removeAttribute('title');
    }

    setText(refs.sectionCount, `${rows.length} critère${rows.length > 1 ? 's' : ''}`);
    buildTiles(rows);

    // Footer & badge.
    refs.saveState.classList.toggle('is-error', saveError);
    setText(refs.saveText, saveText);
    refs.openModalBottom.disabled = false;
    setText(
      refs.openModalBottom,
      totalRecords > 0 ? `Tous les records (${totalRecords})` : 'Tous les records',
    );
    if (totalRecords > 0) {
      refs.countBadge.hidden = false;
      setText(refs.countBadge, totalRecords > 99 ? '99+' : String(totalRecords));
    } else {
      refs.countBadge.hidden = true;
      setText(refs.countBadge, '0');
    }
    refs.openModalTop.setAttribute(
      'aria-label',
      totalRecords > 0 ? `Voir tous les records (${totalRecords})` : 'Voir tous les records',
    );

    // Compact pill.
    const pillLive = Boolean(run);
    const pillRecord = Boolean(feedback && feedback.key === currentKey && feedback.type === 'record' && !run);
    refs.pill.classList.toggle('is-live', pillLive);
    refs.pill.classList.toggle('is-record', pillRecord);
    setText(refs.pillLabel, pillLive ? 'En cours' : pillRecord ? 'Nouveau record' : 'Record');
    setText(
      refs.pillScore,
      pillLive && !run.demo ? SR.formatScore(run.liveScore) : scoreText,
    );
    refs.pill.setAttribute(
      'aria-label',
      `Ouvrir le panneau des records. Record actuel : ${scoreText}.`,
    );

    updatePlacement(ui);
  }

  // ---------- Placement ----------
  function updatePlacement(ui) {
    if (!host || !host.classList.contains('is-ready')) return;
    const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const margin = VIEWPORT_MARGIN;

    const rootRect = widgetRoot && widgetRoot.isConnected ? widgetRoot.getBoundingClientRect() : null;
    const hasRootBox = Boolean(rootRect && rootRect.width > 100 && rootRect.height > 100);
    const need = PANEL_WIDTH + PANEL_GAP + margin;
    const fitsLeft = hasRootBox && rootRect.left >= need;
    const fitsRight = hasRootBox && vw - rootRect.right >= need;
    const compactMode = !fatal && (vw < 760 || (!fitsLeft && !fitsRight));

    host.classList.toggle('is-compact', compactMode);
    if (!compactMode) compactOpen = false;
    const openCompact = compactMode && compactOpen;
    host.classList.toggle('is-open', openCompact);

    let left = margin;
    let top = margin;
    let width = 'auto';

    if (!(compactMode && !openCompact)) {
      const panelHeight = Math.min(refs.panel ? refs.panel.offsetHeight || 400 : 400, vh - 2 * margin);
      if (compactMode && openCompact) {
        left = margin;
        top = margin;
      } else if (fatal) {
        if (fitsLeft) {
          left = rootRect.left - PANEL_GAP - PANEL_WIDTH;
          top = rootRect.top;
        } else if (fitsRight) {
          left = rootRect.right + PANEL_GAP;
          top = rootRect.top;
        } else {
          left = vw - PANEL_WIDTH - margin;
          top = margin;
        }
      } else if (fitsLeft) {
        left = rootRect.left - PANEL_GAP - PANEL_WIDTH;
        top = rootRect.top;
      } else {
        left = rootRect.right + PANEL_GAP;
        top = rootRect.top;
      }

      if (!compactMode) {
        // Follow the widget vertically, but stay inside the viewport.
        top = Math.max(margin, Math.min(top, Math.max(margin, vh - margin - panelHeight)));
      }
      width = `${PANEL_WIDTH}px`;
    }

    left = Math.round(Math.max(margin, Math.min(left, Math.max(margin, vw - PANEL_WIDTH - margin))));
    top = Math.round(Math.max(margin, Math.min(top, Math.max(margin, vh - margin - 40))));

    const sig = [compactMode, openCompact, left, top, width, vw, vh, fatal].join('|');
    if (sig === lastPlacementSig) return;
    lastPlacementSig = sig;
    host.style.left = `${left}px`;
    host.style.top = `${top}px`;
    host.style.width = width;
  }

  // ---------- Records modal ----------
  function openModal() {
    if (modalOpen) return;
    modalOpen = true;
    compactOpen = false;
    disarmClear();
    modalReturnFocus = shadow.activeElement || refs.pill;
    refs.backdrop.hidden = false;
    renderModal(true);
    updatePlacement(lastUi);
    window.requestAnimationFrame(() => {
      if (!modalOpen) return;
      try {
        refs.modalClose.focus({ preventScroll: true });
      } catch (_error) {
        refs.modal.focus({ preventScroll: true });
      }
    });
  }

  function closeModal() {
    if (!modalOpen) return;
    modalOpen = false;
    disarmClear();
    refs.backdrop.hidden = true;
    lastModalSig = '';
    const target = modalReturnFocus;
    modalReturnFocus = null;
    if (target && typeof target.focus === 'function' && target.isConnected) {
      try {
        target.focus({ preventScroll: true });
      } catch (_error) {
        // Ignore focus restoration errors.
      }
    }
  }

  function createIconBadge(className, iconUrl, glyph) {
    const badge = document.createElement('div');
    badge.className = className;
    const fallback = document.createElement('span');
    fallback.className = 'sr-glyph';
    fallback.textContent = glyph;
    badge.appendChild(fallback);
    if (iconUrl) {
      const image = document.createElement('img');
      image.alt = '';
      image.decoding = 'async';
      image.referrerPolicy = 'no-referrer';
      image.src = iconUrl;
      image.addEventListener('error', () => image.remove(), { once: true });
      badge.insertBefore(image, fallback);
    }
    return badge;
  }

  function buildRecordRow(record) {
    const profile = record.profile;
    const summary = SR.profileSummary(profile);
    const isCurrent = record.key === currentKey;

    const row = document.createElement('article');
    row.className = `sr-record${isCurrent ? ' is-current' : ''}`;

    row.appendChild(
      createIconBadge(
        'sr-record-badge',
        profile.icons && profile.icons.trophy ? profile.icons.trophy : null,
        '🏆',
      ),
    );

    const main = document.createElement('div');
    main.className = 'sr-record-main';

    const top = document.createElement('div');
    top.className = 'sr-record-top';
    const mode = document.createElement('span');
    mode.className = 'sr-record-mode';
    mode.textContent = summary.mode;
    top.appendChild(mode);

    if (isCurrent) {
      const tag = document.createElement('span');
      tag.className = 'sr-tag-current';
      tag.textContent = 'Mods actuels';
      top.appendChild(tag);
    }

    const score = document.createElement('span');
    score.className = 'sr-record-score';
    const apple = document.createElement('span');
    apple.setAttribute('aria-hidden', 'true');
    apple.innerHTML = ICONS.apple;
    apple.style.display = 'inline-flex';
    score.appendChild(apple);
    score.appendChild(document.createTextNode(SR.formatScore(record.score)));
    score.setAttribute('aria-label', `Meilleur score : ${SR.formatScore(record.score)} fruits`);
    top.appendChild(score);
    main.appendChild(top);

    const gameplay = document.createElement('div');
    gameplay.className = 'sr-record-line';
    gameplay.textContent = summary.gameplay.join(' · ');
    main.appendChild(gameplay);

    const details = document.createElement('div');
    details.className = 'sr-record-details';
    details.textContent = [...summary.cosmetic, ...summary.extra].join(' · ');
    main.appendChild(details);

    const meta = document.createElement('div');
    meta.className = 'sr-record-meta';
    const date = document.createElement('span');
    date.textContent = `Dernière partie ${SR.formatDate(record.updatedAt)}`;
    const runs = document.createElement('span');
    runs.textContent = `· ${SR.pluralRuns(record.runs)}`;
    meta.appendChild(date);
    meta.appendChild(runs);
    if (profile.mod) {
      const mod = document.createElement('span');
      mod.className = 'sr-mod-pill';
      mod.textContent = `Mod : ${SR.modLabel(profile)}`;
      mod.title = profile.mod.id;
      meta.appendChild(mod);
    }
    main.appendChild(meta);
    row.appendChild(main);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'sr-record-delete';
    remove.title = 'Supprimer ce record';
    remove.setAttribute('aria-label', `Supprimer le record ${summary.mode}`);
    remove.innerHTML = ICONS.trash;
    remove.addEventListener('click', () => handleDelete(record.key));
    row.appendChild(remove);

    return row;
  }

  function buildEmptyState() {
    const empty = document.createElement('div');
    empty.className = 'sr-empty';

    const icon = document.createElement('div');
    icon.className = 'sr-empty-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '🏆';

    const title = document.createElement('p');
    title.className = 'sr-empty-title';
    title.textContent = 'Aucun record pour l’instant';

    const copy = document.createElement('p');
    copy.className = 'sr-empty-copy';
    copy.textContent =
      'Lancez une partie : votre meilleur score sera enregistré pour les mods sélectionnés. Changez de mods ensuite pour créer d’autres records.';

    empty.appendChild(icon);
    empty.appendChild(title);
    empty.appendChild(copy);
    return empty;
  }

  function renderModal(force = false) {
    if (!modalOpen) return;
    const records = SR.sortedRecords(store, currentKey);
    const sig = JSON.stringify([
      currentKey,
      records.map((record) => [
        record.key,
        record.score,
        record.lastScore,
        record.runs,
        record.updatedAt,
        record.profile.mod ? record.profile.mod.name : '',
      ]),
    ]);
    if (!force && sig === lastModalSig) {
      updateClearButton(records.length === 0);
      return;
    }
    lastModalSig = sig;

    const fragment = document.createDocumentFragment();
    if (!records.length) {
      fragment.appendChild(buildEmptyState());
    } else {
      for (const record of records) fragment.appendChild(buildRecordRow(record));
    }
    refs.modalList.replaceChildren(fragment);
    updateClearButton(records.length === 0);
  }

  function updateClearButton(empty) {
    refs.clearAll.disabled = empty;
    if (empty) {
      disarmClear();
      return;
    }
    if (!clearArmed) refs.clearAll.textContent = 'Effacer tous les records';
  }

  function disarmClear() {
    window.clearTimeout(clearTimer);
    clearTimer = null;
    clearArmed = false;
    if (refs.clearAll) {
      refs.clearAll.classList.remove('is-armed');
      refs.clearAll.textContent = 'Effacer tous les records';
    }
  }

  function handleClearAll() {
    if (!store || !Object.keys(store.profiles).length) return;
    if (!clearArmed) {
      clearArmed = true;
      refs.clearAll.classList.add('is-armed');
      refs.clearAll.textContent = 'Cliquez à nouveau pour confirmer';
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(disarmClear, 3200);
      return;
    }
    disarmClear();
    // Share the same queue as run saves so a pending save cannot resurrect records after a clear.
    saveChain = saveChain.then(async () => {
      try {
        store = await SR.clearRecords();
        storeLoaded = true;
        storageError = '';
        run = null;
        feedback = null;
        refreshCurrentRecord();
        if (modalOpen) renderModal(true);
        if (lastUi) updatePanel(lastUi, true);
      } catch (_error) {
        storageError = 'Suppression impossible';
        if (lastUi) updatePanel(lastUi, true);
      }
    });
  }

  function handleDelete(key) {
    if (deleting) return;
    deleting = true;
    saveChain = saveChain.then(async () => {
      try {
        const next = await SR.deleteRecord(key);
        store = next;
        storeLoaded = true;
        storageError = '';
        if (feedback && feedback.key === key) feedback = null;
        refreshCurrentRecord();
        if (modalOpen) renderModal(true);
        if (lastUi) updatePanel(lastUi, true);
        if (modalOpen) {
          try {
            refs.modalClose.focus({ preventScroll: true });
          } catch (_error) {
            // Ignore focus errors.
          }
        }
      } catch (_error) {
        storageError = 'Suppression impossible';
        if (lastUi) updatePanel(lastUi, true);
      } finally {
        deleting = false;
      }
    });
  }

  // ---------- Observation loop ----------
  function observeRoot(root) {
    if (root === observedRoot) return;
    if (rootObserver) rootObserver.disconnect();
    observedRoot = root;
    rootObserver = null;
    if (root && typeof ResizeObserver === 'function') {
      rootObserver = new ResizeObserver(() => {
        lastPlacementSig = '';
        if (lastUi) updatePlacement(lastUi);
      });
      rootObserver.observe(root);
    }
  }

  function tick() {
    try {
      const root = findRoot();
      widgetRoot = root;
      observeRoot(root);

      const ui = readPage(root);
      const profile = ui.ready ? readProfile(root) : null;
      const ready = Boolean(ui.ready && profile);

      if (ready) {
        fatal = false;
        const profileSig = `${SR.buildProfileKey(profile)}|${JSON.stringify(profile.icons)}|${profile.mod ? profile.mod.name : ''}`;
        if (profileSig !== lastProfileSig) {
          const oldKey = currentKey;
          currentProfile = profile;
          currentKey = SR.buildProfileKey(profile);
          lastProfileSig = profileSig;
          if (oldKey && oldKey !== currentKey) {
            feedback = null;
            disarmClear();
          }
          refreshCurrentRecord();
        }
        applyRunningState(ui);
        refreshCurrentRecord();
        updatePanel(ui);
      } else {
        if (!fatal && Date.now() - startedAt > READY_TIMEOUT_MS) fatal = true;
        updatePanel(ui || { ready: false });
      }
    } catch (error) {
      // Never disturb the game if the page changes unexpectedly.
      console.debug('[Records Snake]', error);
    }
  }

  async function init() {
    createUI();
    tick();
    window.setInterval(tick, POLL_MS);
    try {
      store = await SR.readStore();
      storeLoaded = true;
      storageError = '';
    } catch (_error) {
      storeLoaded = true;
      storageError = 'Stockage indisponible';
    }
    refreshCurrentRecord();
    if (lastUi) updatePanel(lastUi, true);
  }

  init();
})();
