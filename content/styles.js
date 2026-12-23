/*
 * Shadow DOM styles for the in-page panel.
 * Loaded as a content script before content.js so no page CSS can leak in.
 */
globalThis.SNAKE_RECORDS_CSS = String.raw`
:host {
  all: initial;
  position: fixed;
  z-index: 2147483640;
  display: none;
  font-family: "Google Sans", Roboto, "Segoe UI", Arial, sans-serif;
  color-scheme: light;
  -webkit-font-smoothing: antialiased;
}
:host(.is-ready) {
  display: block;
}
* {
  box-sizing: border-box;
}
[hidden] {
  display: none !important;
}
button {
  font: inherit;
  color: inherit;
  border: 0;
  margin: 0;
  padding: 0;
  background: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
button:focus-visible {
  outline: 2px solid #c9f27a;
  outline-offset: 2px;
}
img {
  display: block;
}

/* ---------- Compact pill (used when there is no room beside the game) ---------- */
.sr-pill {
  display: none;
  align-items: center;
  gap: 9px;
  padding: 7px 13px 7px 8px;
  border-radius: 999px;
  color: #fff;
  background: linear-gradient(160deg, #315622 0%, #1c3313 100%);
  border: 1px solid rgba(220, 255, 180, 0.22);
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.28);
  position: relative;
  z-index: 2;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.sr-pill:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.34);
}
.sr-pill:active {
  transform: translateY(0);
}
.sr-pill.is-record {
  border-color: rgba(249, 206, 92, 0.75);
  box-shadow: 0 0 0 3px rgba(249, 206, 92, 0.16), 0 12px 28px rgba(0, 0, 0, 0.3);
}
.sr-pill.is-live {
  border-color: rgba(201, 242, 122, 0.7);
}
.sr-pill-apple {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f4f9e8;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
}
.sr-pill-apple svg {
  width: 19px;
  height: 19px;
}
.sr-pill-copy {
  display: flex;
  flex-direction: column;
  line-height: 1.05;
  text-align: left;
}
.sr-pill-label {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.7px;
  text-transform: uppercase;
  color: #b9d69a;
}
.sr-pill-score {
  font-size: 15px;
  font-weight: 800;
  color: #fff;
  font-variant-numeric: tabular-nums;
}

/* ---------- Panel ---------- */
.sr-panel {
  width: 288px;
  max-height: calc(100vh - 24px);
  overflow-y: auto;
  overflow-x: hidden;
  padding: 13px 13px 11px;
  border-radius: 20px;
  color: #fff;
  font-size: 13px;
  line-height: 1.3;
  text-align: left;
  background:
    radial-gradient(120% 80% at 100% 0%, rgba(150, 210, 83, 0.18) 0%, transparent 55%),
    linear-gradient(160deg, #315622 0%, #223d18 46%, #162a10 100%);
  border: 1px solid rgba(220, 255, 180, 0.17);
  box-shadow:
    0 22px 46px rgba(12, 24, 8, 0.34),
    0 3px 0 rgba(255, 255, 255, 0.05) inset;
  position: relative;
  scrollbar-width: thin;
  scrollbar-color: rgba(205, 240, 160, 0.3) transparent;
  animation: sr-panel-in 0.22s ease-out;
}
.sr-panel::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0.5;
  background-image:
    linear-gradient(45deg, rgba(255, 255, 255, 0.028) 25%, transparent 25%, transparent 75%, rgba(255, 255, 255, 0.028) 75%),
    linear-gradient(45deg, rgba(255, 255, 255, 0.028) 25%, transparent 25%, transparent 75%, rgba(255, 255, 255, 0.028) 75%);
  background-size: 28px 28px;
  background-position: 0 0, 14px 14px;
}
.sr-panel::-webkit-scrollbar {
  width: 6px;
}
.sr-panel::-webkit-scrollbar-thumb {
  background: rgba(205, 240, 160, 0.28);
  border-radius: 99px;
}
.sr-normal {
  position: relative;
  z-index: 1;
}
:host(.is-compact:not(.is-open):not(.is-fatal)) .sr-panel {
  display: none;
}
:host(.is-compact:not(.is-open):not(.is-fatal)) .sr-pill {
  display: flex;
}
:host(.is-compact:not(.is-fatal)) .sr-normal {
  position: relative;
}

/* ---------- Top bar ---------- */
.sr-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.sr-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
.sr-brand-badge {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  background: linear-gradient(160deg, #d9f99b 0%, #a6dc59 100%);
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.16) inset, 0 4px 10px rgba(0, 0, 0, 0.18);
}
.sr-brand-badge svg {
  width: 21px;
  height: 21px;
}
.sr-brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.12;
}
.sr-brand-title {
  font-size: 14.5px;
  font-weight: 800;
  letter-spacing: -0.2px;
  color: #fff;
  white-space: nowrap;
}
.sr-brand-sub {
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.55px;
  text-transform: uppercase;
  color: #a9c98a;
  margin-top: 3px;
  white-space: nowrap;
}
.sr-top-actions {
  display: flex;
  align-items: center;
  gap: 5px;
  flex: 0 0 auto;
}
.sr-icon-btn {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  position: relative;
  color: #e9f7d6;
  background: rgba(255, 255, 255, 0.075);
  border: 1px solid rgba(255, 255, 255, 0.09);
  transition: background 0.15s ease, transform 0.15s ease, color 0.15s ease;
}
.sr-icon-btn:hover {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}
.sr-icon-btn:active {
  transform: scale(0.95);
}
.sr-icon-btn svg {
  width: 17px;
  height: 17px;
  display: block;
}
.sr-count-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 99px;
  background: #f6c343;
  color: #332405;
  font-size: 9.5px;
  font-weight: 800;
  display: grid;
  place-items: center;
  line-height: 1;
  box-shadow: 0 0 0 2px #223d18;
  font-variant-numeric: tabular-nums;
}
.sr-count-badge[hidden] {
  display: none !important;
}
.sr-collapse {
  display: none;
}
:host(.is-compact:not(.is-fatal)) .sr-collapse {
  display: grid;
}

/* ---------- Hero / current record ---------- */
.sr-hero {
  position: relative;
  padding: 10px 12px 11px;
  border-radius: 15px;
  background: linear-gradient(180deg, rgba(7, 18, 5, 0.34) 0%, rgba(7, 18, 5, 0.24) 100%);
  border: 1px solid rgba(255, 255, 255, 0.075);
  overflow: hidden;
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}
.sr-hero.is-record {
  border-color: rgba(249, 206, 92, 0.55);
  box-shadow: 0 0 0 3px rgba(249, 206, 92, 0.1), 0 0 26px rgba(249, 206, 92, 0.1) inset;
}
.sr-hero-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-height: 19px;
  margin-bottom: 4px;
}
.sr-eyebrow {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.85px;
  text-transform: uppercase;
  color: #b9d69a;
  white-space: nowrap;
}
.sr-pill-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 160px;
  padding: 3px 8px;
  border-radius: 99px;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  border: 1px solid transparent;
}
.sr-pill-status.is-live {
  color: #d9ff9c;
  background: rgba(166, 220, 89, 0.14);
  border-color: rgba(166, 220, 89, 0.34);
}
.sr-pill-status.is-live::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #b8ef64;
  flex: 0 0 auto;
  animation: sr-pulse 1.2s ease-in-out infinite;
}
.sr-pill-status.is-record {
  color: #3a2900;
  background: linear-gradient(180deg, #ffe08a 0%, #f5be3b 100%);
  border-color: rgba(255, 255, 255, 0.35);
  box-shadow: 0 3px 10px rgba(246, 195, 67, 0.25);
}
.sr-pill-status.is-saved {
  color: #d8f0ff;
  background: rgba(92, 174, 235, 0.16);
  border-color: rgba(126, 197, 247, 0.32);
}
.sr-score-row {
  display: flex;
  align-items: baseline;
  gap: 7px;
  min-width: 0;
}
.sr-hero-apple {
  align-self: center;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  margin-right: 1px;
  filter: drop-shadow(0 3px 4px rgba(0, 0, 0, 0.22));
}
.sr-hero-apple svg {
  width: 24px;
  height: 24px;
}
.sr-score {
  font-size: 39px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -1.6px;
  color: #fff;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.16);
  transform-origin: left center;
}
.sr-score.is-empty {
  color: rgba(255, 255, 255, 0.38);
  letter-spacing: 0;
}
.sr-score.is-pop {
  animation: sr-pop 0.5s cubic-bezier(0.22, 1.4, 0.36, 1);
}
.sr-score-unit {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.25px;
  color: #9eb685;
  padding-bottom: 3px;
}
.sr-hero-sub {
  margin-top: 5px;
  font-size: 10.5px;
  line-height: 1.35;
  color: #c2d8ac;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sr-mod-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 7px;
  max-width: 100%;
  padding: 3px 8px 3px 6px;
  border-radius: 7px;
  font-size: 10px;
  font-weight: 700;
  color: #ecd9ff;
  background: rgba(176, 122, 240, 0.16);
  border: 1px solid rgba(196, 151, 250, 0.3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sr-mod-chip svg {
  width: 11px;
  height: 11px;
  flex: 0 0 auto;
}

/* ---------- Selected settings grid ---------- */
.sr-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 11px 2px 6px;
}
.sr-section-title {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: #b9d69a;
  white-space: nowrap;
}
.sr-section-count {
  font-size: 9.5px;
  font-weight: 600;
  color: #8fa878;
  white-space: nowrap;
}
.sr-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.sr-tile {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  padding: 5px 6px 5px 5px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(255, 255, 255, 0.065);
  transition: background 0.15s ease, border-color 0.15s ease;
}
.sr-tile:hover {
  background: rgba(255, 255, 255, 0.085);
  border-color: rgba(255, 255, 255, 0.11);
}
.sr-tile-icon {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: linear-gradient(180deg, #64c9ff 0%, #45aee9 100%);
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.14) inset;
  position: relative;
}
.sr-tile-icon img {
  width: 25px;
  height: 25px;
  object-fit: contain;
  position: relative;
  z-index: 1;
}
.sr-tile-icon .sr-glyph {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 15px;
  line-height: 1;
}
.sr-tile-icon img + .sr-glyph {
  display: none;
}
.sr-tile-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
  line-height: 1.15;
}
.sr-tile-label {
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.55px;
  text-transform: uppercase;
  color: #a9c98a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sr-tile-value {
  font-size: 11.5px;
  font-weight: 700;
  color: #fff;
  line-height: 1.14;
  white-space: normal;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

/* ---------- Footer ---------- */
.sr-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
  padding: 0 2px;
  min-height: 18px;
}
.sr-save-state {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  font-size: 9.5px;
  font-weight: 600;
  color: #9eb685;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sr-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #a6dc59;
  box-shadow: 0 0 0 2px rgba(166, 220, 89, 0.16);
  flex: 0 0 auto;
}
.sr-save-state.is-error {
  color: #ffb5a3;
}
.sr-save-state.is-error .sr-dot {
  background: #ff7c62;
  box-shadow: 0 0 0 2px rgba(255, 124, 98, 0.18);
}
.sr-link-btn {
  font-size: 10px;
  font-weight: 700;
  color: #d3f59a;
  white-space: nowrap;
  border-radius: 6px;
  padding: 2px 3px;
  margin: -2px -3px;
  transition: color 0.15s ease;
}
.sr-link-btn:hover {
  color: #fff;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.sr-link-btn:disabled {
  opacity: 0.45;
  cursor: default;
  text-decoration: none;
}

/* ---------- Fatal / waiting state ---------- */
.sr-fatal {
  display: none;
  position: relative;
  z-index: 1;
  padding: 4px 4px 6px;
  text-align: center;
}
:host(.is-fatal) .sr-normal,
:host(.is-fatal) .sr-pill {
  display: none !important;
}
:host(.is-fatal) .sr-fatal {
  display: block;
}
.sr-fatal .sr-brand {
  justify-content: flex-start;
  margin-bottom: 12px;
  text-align: left;
}
.sr-fatal-icon {
  width: 52px;
  height: 52px;
  margin: 4px auto 9px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  font-size: 26px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.sr-fatal h2 {
  margin: 0 0 5px;
  font-size: 15px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.1px;
}
.sr-fatal p {
  margin: 0 0 12px;
  font-size: 11.5px;
  line-height: 1.45;
  color: #c2d8ac;
}
.sr-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 16px;
  border-radius: 11px;
  font-size: 12px;
  font-weight: 700;
  transition: background 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
}
.sr-btn:active {
  transform: translateY(1px);
}
.sr-btn-primary {
  color: #fff;
  background: linear-gradient(180deg, #3f8df5 0%, #1f6fe0 100%);
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.2), 0 5px 14px rgba(31, 111, 224, 0.3);
}
.sr-btn-primary:hover {
  background: linear-gradient(180deg, #4c98fb 0%, #2679ea 100%);
}
.sr-btn[disabled] {
  opacity: 0.45;
  cursor: default;
}

/* ---------- Records modal ---------- */
.sr-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(6, 12, 4, 0.62);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  animation: sr-fade-in 0.15s ease-out;
}
.sr-modal {
  width: min(620px, 100%);
  max-height: min(82vh, 720px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  outline: none;
  color: #fff;
  font-size: 13px;
  line-height: 1.35;
  text-align: left;
  border-radius: 22px;
  background:
    radial-gradient(110% 70% at 100% 0%, rgba(150, 210, 83, 0.16) 0%, transparent 55%),
    linear-gradient(165deg, #2d5120 0%, #1c3514 50%, #13250e 100%);
  border: 1px solid rgba(220, 255, 180, 0.2);
  box-shadow: 0 32px 90px rgba(0, 0, 0, 0.5), 0 3px 0 rgba(255, 255, 255, 0.05) inset;
  animation: sr-modal-in 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.sr-modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 19px 20px 12px;
}
.sr-modal-title {
  margin: 0;
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.4px;
  color: #fff;
}
.sr-modal-sub {
  margin: 4px 0 0;
  font-size: 11.5px;
  line-height: 1.4;
  color: #b9d69a;
}
.sr-modal-close {
  width: 32px;
  height: 32px;
  flex: 0 0 auto;
  margin-top: 1px;
}
.sr-modal-list {
  flex: 1 1 auto;
  min-height: 80px;
  overflow-y: auto;
  padding: 4px 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  scrollbar-width: thin;
  scrollbar-color: rgba(205, 240, 160, 0.32) transparent;
}
.sr-modal-list::-webkit-scrollbar {
  width: 7px;
}
.sr-modal-list::-webkit-scrollbar-thumb {
  background: rgba(205, 240, 160, 0.28);
  border-radius: 99px;
}
.sr-record {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 8px 10px 11px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: background 0.15s ease, border-color 0.15s ease;
}
.sr-record:hover {
  background: rgba(255, 255, 255, 0.078);
}
.sr-record.is-current {
  border-color: rgba(198, 241, 109, 0.48);
  background: linear-gradient(180deg, rgba(154, 214, 84, 0.14) 0%, rgba(255, 255, 255, 0.045) 100%);
  box-shadow: 0 0 0 3px rgba(166, 220, 89, 0.07);
}
.sr-record-badge {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  overflow: hidden;
  position: relative;
  background: linear-gradient(180deg, #64c9ff 0%, #45aee9 100%);
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.14) inset;
}
.sr-record-badge img {
  width: 31px;
  height: 31px;
  object-fit: contain;
  position: relative;
  z-index: 1;
}
.sr-record-badge .sr-glyph {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 19px;
  line-height: 1;
}
.sr-record-badge img + .sr-glyph {
  display: none;
}
.sr-record-main {
  flex: 1 1 auto;
  min-width: 0;
}
.sr-record-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px 8px;
  min-height: 22px;
}
.sr-record-mode {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: -0.1px;
  color: #fff;
  overflow-wrap: anywhere;
}
.sr-tag-current {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 5px;
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: #24380d;
  background: #c6f16d;
  white-space: nowrap;
}
.sr-record-score {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  font-size: 21px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.6px;
  color: #fff;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.sr-record-score svg {
  width: 17px;
  height: 17px;
  flex: 0 0 auto;
}
.sr-record-line {
  margin-top: 3px;
  font-size: 11.5px;
  font-weight: 600;
  color: #e3f3d0;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.sr-record-details {
  margin-top: 2px;
  font-size: 10.5px;
  color: #a9c58d;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.sr-record-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  margin-top: 5px;
  font-size: 10px;
  color: #8fa878;
  line-height: 1.35;
}
.sr-mod-pill {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  padding: 1px 6px;
  border-radius: 5px;
  font-size: 9.5px;
  font-weight: 700;
  color: #ecd9ff;
  background: rgba(176, 122, 240, 0.16);
  border: 1px solid rgba(196, 151, 250, 0.28);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sr-record-delete {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  color: #a9c58d;
  background: transparent;
  transition: background 0.15s ease, color 0.15s ease;
}
.sr-record-delete:hover {
  color: #ffb3a3;
  background: rgba(255, 110, 82, 0.14);
}
.sr-record-delete svg {
  width: 15px;
  height: 15px;
  display: block;
}
.sr-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 30px 20px 34px;
  gap: 5px;
}
.sr-empty-icon {
  width: 58px;
  height: 58px;
  margin-bottom: 6px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  font-size: 28px;
  background: rgba(255, 255, 255, 0.065);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.sr-empty-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: #fff;
}
.sr-empty-copy {
  margin: 0;
  max-width: 330px;
  font-size: 11.5px;
  line-height: 1.5;
  color: #b9d69a;
}
.sr-modal-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 20px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.075);
  background: rgba(6, 16, 4, 0.16);
}
.sr-text-danger {
  font-size: 11px;
  font-weight: 700;
  color: #ffb3a3;
  padding: 5px 6px;
  margin: -5px -6px;
  border-radius: 7px;
  transition: color 0.15s ease, background 0.15s ease;
}
.sr-text-danger:hover {
  color: #ffd4ca;
  background: rgba(255, 110, 82, 0.12);
}
.sr-text-danger.is-armed {
  color: #fff;
  background: rgba(226, 72, 45, 0.75);
  padding: 5px 9px;
  margin: -5px -9px;
}
.sr-text-danger:disabled {
  opacity: 0.38;
  cursor: default;
  pointer-events: none;
}
.sr-modal-foot .sr-btn {
  min-height: 34px;
  padding: 0 18px;
}

/* ---------- Animations ---------- */
@keyframes sr-panel-in {
  from {
    opacity: 0;
    transform: translateY(5px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
@keyframes sr-modal-in {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.975);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
@keyframes sr-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes sr-pop {
  0% { transform: scale(1); }
  35% { transform: scale(1.13); }
  100% { transform: scale(1); }
}
@keyframes sr-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.8); }
}

@media (prefers-reduced-motion: reduce) {
  .sr-panel,
  .sr-modal,
  .sr-modal-backdrop,
  .sr-score.is-pop,
  .sr-pill-status.is-live::before {
    animation: none !important;
  }
  .sr-pill,
  .sr-icon-btn,
  .sr-btn {
    transition: none !important;
  }
}
`;
