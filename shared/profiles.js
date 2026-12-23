/*
 * Shared helpers for Records Google Snake.
 * Loaded by both the content script and the extension popup.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'snakeHighscores.v1';
  const VERSION = 1;
  const COMBO_MODE = 22;

  const SETTING_KEYS = Object.freeze([
    'trophy',
    'count',
    'speed',
    'size',
    'apple',
    'color',
    'theme',
    'graphics',
  ]);

  const SETTING_LABELS = Object.freeze({
    trophy: 'Mode',
    count: 'Fruits',
    speed: 'Vitesse',
    size: 'Taille',
    apple: 'Fruit',
    color: 'Couleur',
    theme: 'Thème',
    graphics: 'Affichage',
  });

  const SETTING_GLYPHS = Object.freeze({
    trophy: '🏆',
    count: '🍎',
    speed: '⚡',
    size: '▦',
    apple: '🍏',
    color: '🎨',
    theme: '🌙',
    graphics: '✨',
  });

  // Trophy / mode numbers used by the Google Snake settings screen.
  const MODE_NAMES = Object.freeze([
    'Classique',
    'Mur',
    'Portail',
    'Fromage',
    'Sans bordure',
    'Jumeau',
    'Ailé',
    'Yin Yang',
    'Clé',
    'Sokoban',
    'Poison',
    'Dimension',
    'Démineur',
    'Statue',
    'Lumière',
    'Bouclier',
    'Flèche',
    'Hot-dog',
    'Aimant',
    'Porte',
    'Pont',
    'Paisible',
  ]);

  const COUNT_NAMES = Object.freeze([
    '1 fruit',
    '3 fruits',
    '5 fruits',
    '10 fruits',
    'Dés',
    'Bombe',
    'Compteur',
  ]);

  const SPEED_NAMES = Object.freeze(['Normal', 'Rapide', 'Lent']);
  const SIZE_NAMES = Object.freeze(['Normal', 'Petit', 'Grand']);
  const GRAPHICS_NAMES = Object.freeze(['Classique', 'Pixel', 'Réaliste', 'Variante']);

  const MOD_NAMES = Object.freeze({
    moreMenu: 'More Menu',
    levelEditorMod: 'Level Editor',
    mouseMode: 'Mouse Mode',
    SpeedrunMod: 'Speedrun Mod',
    PuddingMod: 'Pudding Mod',
    MultiplayerMod: 'Multiplayer Mod',
    MorePudding: 'More Pudding',
    RemixMod: 'Remix Mod',
    RemixUltraMod: 'Remix Ultra',
    HamiltonMod: 'Hamilton',
    VisibilityMod: 'Visibility',
    ConwayMod: 'Conway',
  });

  function emptyStore() {
    return { version: VERSION, profiles: {} };
  }

  function toNonNegativeInt(value) {
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0) return null;
    return Math.floor(number);
  }

  function sanitizeIcon(value) {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!trimmed || trimmed.length > 350) return null;
    if (!/^https?:\/\//i.test(trimmed)) return null;
    return trimmed;
  }

  function humanizeId(id) {
    return String(id)
      .replace(/[_-]+/g, ' ')
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function sanitizeProfile(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const source = raw.settings && typeof raw.settings === 'object' ? raw.settings : raw;
    const settings = {};
    for (const key of SETTING_KEYS) {
      const value = toNonNegativeInt(source[key]);
      if (value === null) return null;
      settings[key] = value;
    }

    const combo = [];
    if (Array.isArray(raw.combo)) {
      for (const value of raw.combo) {
        const mode = toNonNegativeInt(value);
        if (mode !== null && mode <= COMBO_MODE && !combo.includes(mode)) combo.push(mode);
      }
      combo.sort((a, b) => a - b);
    }

    const extra = {};
    if (raw.extra && typeof raw.extra === 'object') {
      for (const [key, value] of Object.entries(raw.extra)) {
        if (!/^[A-Za-z0-9_-]{1,40}$/.test(key)) continue;
        const index = toNonNegativeInt(value);
        if (index !== null) extra[key] = index;
      }
    }

    let mod = null;
    if (raw.mod && typeof raw.mod === 'object' && typeof raw.mod.id === 'string' && raw.mod.id.trim()) {
      const id = raw.mod.id.trim().slice(0, 180);
      const name = String(raw.mod.name || MOD_NAMES[id] || humanizeId(id)).trim().slice(0, 80);
      mod = { id, name };
    }

    const icons = {};
    if (raw.icons && typeof raw.icons === 'object') {
      for (const key of [...SETTING_KEYS, ...Object.keys(extra).map((k) => `extra:${k}`)]) {
        const icon = sanitizeIcon(raw.icons[key]);
        if (icon) icons[key] = icon;
      }
    }

    return { settings, combo, extra, mod, icons };
  }

  function normalizeStore(raw) {
    if (!raw || typeof raw !== 'object' || !raw.profiles || typeof raw.profiles !== 'object') {
      return emptyStore();
    }
    const profiles = {};
    for (const [key, value] of Object.entries(raw.profiles)) {
      if (!value || typeof value !== 'object') continue;
      const profile = sanitizeProfile(value.profile);
      const score = toNonNegativeInt(value.score);
      if (!profile || score === null || score <= 0 || typeof key !== 'string' || !key) continue;
      const now = Date.now();
      const updatedAt = Number(value.updatedAt) > 0 ? Number(value.updatedAt) : now;
      profiles[key] = {
        key,
        profile,
        score,
        lastScore: toNonNegativeInt(value.lastScore) ?? score,
        runs: Math.max(1, toNonNegativeInt(value.runs) ?? 1),
        createdAt: Number(value.createdAt) > 0 ? Number(value.createdAt) : updatedAt,
        updatedAt,
        bestAt: Number(value.bestAt) > 0 ? Number(value.bestAt) : updatedAt,
      };
    }
    return { version: VERSION, profiles };
  }

  /**
   * Modes selected in the multi-mode ("combo") picker.
   * [22] means the random button; 0..21 are specific modes.
   */
  function normalizedCombo(profile) {
    if (!profile || !profile.settings || profile.settings.trophy !== COMBO_MODE) return [];
    const given = Array.isArray(profile.combo)
      ? profile.combo.filter((mode) => Number.isInteger(mode) && mode >= 0 && mode < COMBO_MODE)
      : [];
    const unique = [...new Set(given)].sort((a, b) => a - b);
    return unique.length ? unique : [COMBO_MODE];
  }

  /**
   * Stable key: every Google Snake setting + combo modes + community mod id.
   * Icons and mod display names are excluded on purpose.
   */
  function buildProfileKey(profile) {
    if (!profile || !profile.settings) return '';
    const settings = profile.settings;
    const parts = SETTING_KEYS.map((key) => `${key}=${Number(settings[key]) || 0}`);
    if (Number(settings.trophy) === COMBO_MODE) {
      parts.push(`combo=${normalizedCombo(profile).join('.')}`);
    }
    const extraKeys = Object.keys(profile.extra || {}).sort();
    if (extraKeys.length) {
      parts.push(`extra=${extraKeys.map((key) => `${key}.${profile.extra[key]}`).join('.')}`);
    }
    parts.push(`mod=${profile.mod && profile.mod.id ? encodeURIComponent(profile.mod.id) : 'none'}`);
    return parts.join('|');
  }

  function modeName(index) {
    if (index === COMBO_MODE) return 'Combo';
    return MODE_NAMES[index] || `Mode ${index + 1}`;
  }

  function modeInfo(profile) {
    const mode = profile.settings.trophy;
    if (mode === COMBO_MODE) {
      const combo = normalizedCombo(profile);
      if (combo.length === 1 && combo[0] === COMBO_MODE) {
        return {
          label: 'Aléatoire',
          full: 'Combo aléatoire',
          short: 'Aléatoire',
        };
      }
      const names = combo.map(modeName);
      if (names.length === 1) {
        // With one specific combo mode, the game adds random mode(s) on every run.
        return {
          label: `Combo · ${names[0]}`,
          full: `Combo : ${names[0]} + mode aléatoire`,
          short: `Combo ${names[0]}`,
        };
      }
      return {
        label: `Combo · ${names.length} modes`,
        full: `Combo : ${names.join(' + ')}`,
        short: `Combo ${names.length}`,
      };
    }
    const name = modeName(mode);
    return { label: name, full: name, short: name };
  }

  function settingValue(key, profile) {
    const settings = profile.settings;
    const index = settings[key];
    switch (key) {
      case 'trophy':
        return modeInfo(profile).label;
      case 'count':
        return COUNT_NAMES[index] || `Option ${index + 1}`;
      case 'speed':
        return SPEED_NAMES[index] || `Option ${index + 1}`;
      case 'size':
        return SIZE_NAMES[index] || `Option ${index + 1}`;
      case 'graphics':
        return GRAPHICS_NAMES[index] || `Option ${index + 1}`;
      case 'apple':
        return index === 0 ? 'Pomme' : `N°${index + 1}`;
      case 'color':
        return index === 0 ? 'Classique' : `N°${index + 1}`;
      case 'theme':
        return index === 0 ? 'Classique' : `N°${index + 1}`;
      default:
        return `N°${index + 1}`;
    }
  }

  function getProfileRows(profile) {
    if (!profile || !profile.settings) return [];
    const rows = SETTING_KEYS.map((key) => {
      const value = settingValue(key, profile);
      const full = key === 'trophy' ? modeInfo(profile).full : value;
      const label = SETTING_LABELS[key];
      return {
        key,
        label,
        value,
        title: `${label} : ${full}`,
        icon: profile.icons && profile.icons[key] ? profile.icons[key] : null,
        glyph: SETTING_GLYPHS[key],
      };
    });

    const extraKeys = Object.keys(profile.extra || {}).sort();
    for (const key of extraKeys) {
      const index = profile.extra[key];
      const label = humanizeId(key) || 'Réglage';
      const iconKey = `extra:${key}`;
      rows.push({
        key: iconKey,
        label,
        value: `N°${index + 1}`,
        title: `${label} : option ${index + 1}`,
        icon: profile.icons && profile.icons[iconKey] ? profile.icons[iconKey] : null,
        glyph: '⚙️',
      });
    }
    return rows;
  }

  function profileSummary(profile) {
    const settings = profile.settings;
    const mode = modeInfo(profile);
    return {
      mode: mode.full,
      gameplay: [
        settingValue('count', profile),
        settingValue('speed', profile),
        settingValue('size', profile),
      ],
      cosmetic: [
        `Fruit : ${settingValue('apple', profile)}`,
        `Couleur : ${settingValue('color', profile)}`,
        `Thème : ${settingValue('theme', profile)}`,
        `Affichage : ${settingValue('graphics', profile)}`,
      ],
      extra: Object.keys(profile.extra || {})
        .sort()
        .map((key) => `${humanizeId(key)} : option ${profile.extra[key] + 1}`),
    };
  }

  function modLabel(profile) {
    if (!profile || !profile.mod) return null;
    const id = profile.mod.id;
    if (profile.mod.name === id || /^customUrl:/.test(id)) {
      return MOD_NAMES[id] || profile.mod.name || humanizeId(id);
    }
    return profile.mod.name || MOD_NAMES[id] || humanizeId(id);
  }

  function formatScore(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return '—';
    return new Intl.NumberFormat('fr-FR').format(Math.max(0, Math.floor(number)));
  }

  const dateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
  const dateYearFormatter = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timeFormatter = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });

  function formatDate(timestamp) {
    const date = new Date(Number(timestamp));
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    const time = timeFormatter.format(date);
    if (date.toDateString() === now.toDateString()) return `aujourd'hui à ${time}`;
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) return `hier à ${time}`;
    const day = date.getFullYear() === now.getFullYear()
      ? dateFormatter.format(date)
      : dateYearFormatter.format(date);
    return `le ${day} à ${time}`;
  }

  function pluralRuns(count) {
    const runs = Math.max(1, Number(count) || 1);
    return `${formatScore(runs)} partie${runs > 1 ? 's' : ''}`;
  }

  /**
   * Adds a finished run to a store (pure function, returns a new store).
   */
  function applyRun(store, profile, score, now = Date.now()) {
    const finalScore = toNonNegativeInt(score);
    const cleanProfile = sanitizeProfile(profile);
    if (!cleanProfile || finalScore === null || finalScore <= 0) {
      return { store, skipped: true, isNew: false, previousBest: 0, record: null };
    }
    const key = buildProfileKey(cleanProfile);
    const base = normalizeStore(store);
    const previous = base.profiles[key] || null;
    const isNew = !previous || finalScore > previous.score;
    const record = previous
      ? {
          ...previous,
          key,
          profile: cleanProfile,
          score: isNew ? finalScore : previous.score,
          lastScore: finalScore,
          runs: (previous.runs || 0) + 1,
          updatedAt: now,
          bestAt: isNew ? now : previous.bestAt,
          createdAt: previous.createdAt || now,
        }
      : {
          key,
          profile: cleanProfile,
          score: finalScore,
          lastScore: finalScore,
          runs: 1,
          createdAt: now,
          updatedAt: now,
          bestAt: now,
        };
    const profiles = { ...base.profiles, [key]: record };
    return {
      store: { version: VERSION, profiles },
      skipped: false,
      isNew,
      previousBest: previous ? previous.score : 0,
      record,
    };
  }

  function sortedRecords(store, currentKey = null) {
    const values = Object.values(normalizeStore(store).profiles);
    values.sort((a, b) => {
      if (currentKey) {
        if (a.key === currentKey && b.key !== currentKey) return -1;
        if (b.key === currentKey && a.key !== currentKey) return 1;
      }
      return (b.updatedAt || 0) - (a.updatedAt || 0) || b.score - a.score;
    });
    return values;
  }

  function recordCount(store) {
    return Object.keys(normalizeStore(store).profiles).length;
  }

  async function readStore() {
    if (!global.chrome || !global.chrome.storage || !global.chrome.storage.local) {
      return emptyStore();
    }
    const data = await global.chrome.storage.local.get(STORAGE_KEY);
    return normalizeStore(data ? data[STORAGE_KEY] : null);
  }

  async function writeStore(store) {
    if (!global.chrome || !global.chrome.storage || !global.chrome.storage.local) return;
    await global.chrome.storage.local.set({
      [STORAGE_KEY]: { version: VERSION, profiles: normalizeStore(store).profiles },
    });
  }

  async function deleteRecord(key) {
    const store = await readStore();
    if (!store.profiles[key]) return store;
    delete store.profiles[key];
    await writeStore(store);
    return store;
  }

  async function clearRecords() {
    const store = emptyStore();
    await writeStore(store);
    return store;
  }

  global.SnakeRecords = Object.freeze({
    STORAGE_KEY,
    VERSION,
    COMBO_MODE,
    SETTING_KEYS,
    SETTING_LABELS,
    SETTING_GLYPHS,
    MODE_NAMES,
    COUNT_NAMES,
    SPEED_NAMES,
    SIZE_NAMES,
    GRAPHICS_NAMES,
    MOD_NAMES,
    emptyStore,
    normalizeStore,
    sanitizeProfile,
    normalizedCombo,
    buildProfileKey,
    modeName,
    modeInfo,
    settingValue,
    getProfileRows,
    profileSummary,
    modLabel,
    humanizeId,
    formatScore,
    formatDate,
    pluralRuns,
    applyRun,
    sortedRecords,
    recordCount,
    readStore,
    writeStore,
    deleteRecord,
    clearRecords,
  });
})(globalThis);
