/* Popup: lists every saved highscore stored by the extension. */
(function () {
  'use strict';

  const SR = globalThis.SnakeRecords;
  if (!SR) return;

  const list = document.getElementById('list');
  const empty = document.getElementById('empty');
  const total = document.getElementById('total');
  const clearAll = document.getElementById('clearAll');
  const appleSvg = `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 10.7c-2.3-1.8-6.4-1.5-8.2 1.4-2.2 3.5-1.2 10 1.7 14.3 1.5 2.2 3.6 2.5 5.2 1.4.8-.5 1.9-.5 2.7 0 1.6 1.1 3.7.8 5.2-1.4 2.9-4.3 3.9-10.8 1.7-14.3-1.8-2.9-5.9-3.2-8.2-1.4Z" fill="#ef4b25"/><path d="M16.2 10.6c.1-2.7 1.5-4.9 3.9-6.2 1.2 2.5.3 4.9-2 6.4" fill="#8fdb4c"/><path d="M15.8 10.8c-.4-2.7-.2-4.8.5-6.7" stroke="#6a4a2c" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`;
  const trashSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>`;

  let store = SR.emptyStore();
  let clearArmed = false;
  let clearTimer = null;
  let busy = false;

  function createBadge(iconUrl) {
    const badge = document.createElement('div');
    badge.className = 'pp-badge';
    const glyph = document.createElement('span');
    glyph.className = 'pp-glyph';
    glyph.textContent = '🏆';
    badge.appendChild(glyph);
    if (iconUrl) {
      const image = document.createElement('img');
      image.alt = '';
      image.decoding = 'async';
      image.referrerPolicy = 'no-referrer';
      image.src = iconUrl;
      image.addEventListener('error', () => image.remove(), { once: true });
      badge.insertBefore(image, glyph);
    }
    return badge;
  }

  function buildRow(record) {
    const profile = record.profile;
    const summary = SR.profileSummary(profile);

    const row = document.createElement('article');
    row.className = 'pp-record';
    row.appendChild(
      createBadge(profile.icons && profile.icons.trophy ? profile.icons.trophy : null),
    );

    const main = document.createElement('div');
    main.className = 'pp-main-col';

    const top = document.createElement('div');
    top.className = 'pp-top';
    const mode = document.createElement('span');
    mode.className = 'pp-mode';
    mode.textContent = summary.mode;
    top.appendChild(mode);

    const score = document.createElement('span');
    score.className = 'pp-score';
    const apple = document.createElement('span');
    apple.setAttribute('aria-hidden', 'true');
    apple.style.display = 'inline-flex';
    apple.innerHTML = appleSvg;
    score.appendChild(apple);
    score.appendChild(document.createTextNode(SR.formatScore(record.score)));
    score.setAttribute('aria-label', `Meilleur score : ${SR.formatScore(record.score)} fruits`);
    top.appendChild(score);
    main.appendChild(top);

    const gameplay = document.createElement('div');
    gameplay.className = 'pp-gameplay';
    gameplay.textContent = summary.gameplay.join(' · ');
    main.appendChild(gameplay);

    const details = document.createElement('div');
    details.className = 'pp-details';
    details.textContent = [...summary.cosmetic, ...summary.extra].join(' · ');
    main.appendChild(details);

    const meta = document.createElement('div');
    meta.className = 'pp-meta';
    const date = document.createElement('span');
    date.textContent = `Dernière partie ${SR.formatDate(record.updatedAt)}`;
    const runs = document.createElement('span');
    runs.textContent = `· ${SR.pluralRuns(record.runs)}`;
    meta.appendChild(date);
    meta.appendChild(runs);
    if (profile.mod) {
      const mod = document.createElement('span');
      mod.className = 'pp-mod-pill';
      mod.textContent = `Mod : ${SR.modLabel(profile)}`;
      mod.title = profile.mod.id;
      meta.appendChild(mod);
    }
    main.appendChild(meta);
    row.appendChild(main);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'pp-delete';
    remove.title = 'Supprimer ce record';
    remove.setAttribute('aria-label', `Supprimer le record ${summary.mode}`);
    remove.innerHTML = trashSvg;
    remove.addEventListener('click', () => deleteRecord(record.key));
    row.appendChild(remove);

    return row;
  }

  function disarmClear() {
    window.clearTimeout(clearTimer);
    clearTimer = null;
    clearArmed = false;
    clearAll.classList.remove('is-armed');
    clearAll.textContent = 'Effacer tous les records';
  }

  function render() {
    const records = SR.sortedRecords(store, null);
    if (records.length) {
      total.hidden = false;
      total.textContent = records.length > 99 ? '99+' : String(records.length);
    } else {
      total.hidden = true;
      total.textContent = '0';
    }
    empty.hidden = records.length > 0;
    const fragment = document.createDocumentFragment();
    for (const record of records) fragment.appendChild(buildRow(record));
    list.replaceChildren(fragment);
    clearAll.disabled = records.length === 0;
    if (!records.length) disarmClear();
    else if (!clearArmed) clearAll.textContent = 'Effacer tous les records';
  }

  async function refresh() {
    try {
      store = await SR.readStore();
    } catch (_error) {
      store = SR.emptyStore();
    }
    render();
  }

  async function deleteRecord(key) {
    if (busy) return;
    busy = true;
    try {
      store = await SR.deleteRecord(key);
      render();
    } catch (_error) {
      // Keep the current list if deletion failed.
    } finally {
      busy = false;
    }
  }

  clearAll.addEventListener('click', async () => {
    if (busy || !Object.keys(store.profiles).length) return;
    if (!clearArmed) {
      clearArmed = true;
      clearAll.classList.add('is-armed');
      clearAll.textContent = 'Cliquez à nouveau pour confirmer';
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(disarmClear, 3200);
      return;
    }
    disarmClear();
    busy = true;
    try {
      store = await SR.clearRecords();
      render();
    } catch (_error) {
      // Keep the current list if deletion failed.
    } finally {
      busy = false;
    }
  });

  if (globalThis.chrome && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local' || !changes[SR.STORAGE_KEY]) return;
      store = SR.normalizeStore(changes[SR.STORAGE_KEY].newValue);
      render();
    });
  }

  refresh();
})();
