/**
 * iiReview Main Application Entrypoint
 */

import {
  CATEGORY_MAP,
  createDefaultState,
  clampCoverValue,
} from './data/catalog.js';
import { getGearLayout } from './engine/layout.js';
import { PreviewSimulator } from './engine/simulator.js';
import { GearRenderer } from './engine/renderer.js';
import { GearOverlay } from './ui/gearOverlay.js';
import { CustomizerPanel } from './ui/customizerPanel.js';

const state = createDefaultState();

// DOM references
const gearCanvas = document.getElementById('gear-canvas');
const gearCanvasWrap = document.getElementById('gear-canvas-wrap');
const gearOverlayEl = document.getElementById('gear-overlay');
const externalFullComboEl = document.getElementById('hotspot-fullcombo');
const externalFullComboValueEl = document.getElementById('fc-external-value');

const btnToggleLetterbox = document.getElementById('btn-toggle-letterbox');
const btnReplayPreview = document.getElementById('btn-replay-preview');
const btnResetAll = document.getElementById('btn-reset-all');

const btnSuddenToggle = document.getElementById('btn-sudden-toggle');
const btnLiftToggle = document.getElementById('btn-lift-toggle');
const suddenValueBadge = document.getElementById('sudden-value-badge');
const liftValueBadge = document.getElementById('lift-value-badge');

const simulator = new PreviewSimulator();
const renderer = new GearRenderer(gearCanvas);

let gearOverlay = null;
let customizerPanel = null;

function syncTopControls() {
  btnSuddenToggle.classList.toggle('is-active', state.suddenEnabled);
  btnSuddenToggle.setAttribute('aria-pressed', String(state.suddenEnabled));
  suddenValueBadge.textContent = state.suddenEnabled ? String(state.suddenValue) : 'OFF';

  btnLiftToggle.classList.toggle('is-active', state.liftEnabled);
  btnLiftToggle.setAttribute('aria-pressed', String(state.liftEnabled));
  liftValueBadge.textContent = state.liftEnabled ? String(state.liftValue) : 'OFF';

  btnToggleLetterbox.classList.toggle('is-active', state.showLetterboxes);
  btnToggleLetterbox.setAttribute('aria-pressed', String(state.showLetterboxes));
  document.body.classList.toggle('hide-letterboxes', !state.showLetterboxes);
}

function syncUI({ forceGrid = false } = {}) {
  const layout = getGearLayout(state);
  syncTopControls();
  gearOverlay.syncLayout(state, layout);
  customizerPanel.render(state, { forceGrid });
}

function handleSelectCategory(categoryId, { coverFocus = null } = {}) {
  state.selectedCategory = categoryId;
  state.activeCoverFocus = categoryId === 'laneCover' ? coverFocus : null;

  if (categoryId === 'laneCover' && coverFocus) {
    state.laneCoverTarget = coverFocus;
  }

  syncUI();
}

function handleAdjustCover(coverKey, rawValue, { autoEnable = false } = {}) {
  if (autoEnable) {
    if (coverKey === 'sudden' && !state.suddenEnabled) {
      state.suddenEnabled = true;
    } else if (coverKey === 'lift' && !state.liftEnabled) {
      state.liftEnabled = true;
    }
  }

  const clamped = clampCoverValue(coverKey, rawValue, state);
  if (coverKey === 'sudden') {
    state.suddenValue = clamped;
  } else {
    state.liftValue = clamped;
  }

  syncUI();
}

function handleSelectPreset(categoryId, presetId) {
  if (categoryId === 'laneCover') {
    if (state.laneCoverTarget === 'sudden') {
      state.customizations.laneCoverSudden = presetId;
      if (!state.suddenEnabled) state.suddenEnabled = true;
    } else if (state.laneCoverTarget === 'lift') {
      state.customizations.laneCoverLift = presetId;
      if (!state.liftEnabled) state.liftEnabled = true;
    } else {
      state.customizations.laneCoverSudden = presetId;
      state.customizations.laneCoverLift = presetId;
      if (!state.suddenEnabled && !state.liftEnabled) {
        state.suddenEnabled = true;
      }
    }
  } else {
    const cat = CATEGORY_MAP[categoryId];
    if (cat) {
      state.customizations[cat.stateKey] = presetId;
    }
  }

  syncUI();
  simulator.restart({ immediate: true });
}

function handleChangeCoverTarget(target) {
  state.laneCoverTarget = target;
  state.activeCoverFocus = target === 'both' ? null : target;
  syncUI();
}

gearOverlay = new GearOverlay({
  overlayEl: gearOverlayEl,
  canvasWrapEl: gearCanvasWrap,
  externalFullComboEl,
  externalFullComboValueEl,
  onSelectCategory: handleSelectCategory,
  onAdjustCover: handleAdjustCover,
});

customizerPanel = new CustomizerPanel({
  tabsEl: document.getElementById('category-tabs'),
  titleEl: document.getElementById('panel-category-title'),
  descEl: document.getElementById('panel-category-desc'),
  currentBadgeEl: document.getElementById('panel-current-badge'),
  laneCoverToolbarEl: document.getElementById('lane-cover-toolbar'),
  coverTargetGroupEl: document.getElementById('cover-target-group'),
  toolbarSuddenValEl: document.getElementById('toolbar-sudden-val'),
  toolbarLiftValEl: document.getElementById('toolbar-lift-val'),
  gridEl: document.getElementById('preset-grid'),
  onSelectCategory: handleSelectCategory,
  onSelectPreset: handleSelectPreset,
  onChangeCoverTarget: handleChangeCoverTarget,
});

// Gear top hardware buttons: SUDDEN+ & LIFT
btnSuddenToggle.addEventListener('click', () => {
  state.suddenEnabled = !state.suddenEnabled;
  if (state.suddenEnabled) {
    state.suddenValue = clampCoverValue('sudden', state.suddenValue, state);
  }
  syncUI();
  simulator.restart({ immediate: true });
});

btnLiftToggle.addEventListener('click', () => {
  state.liftEnabled = !state.liftEnabled;
  if (state.liftEnabled) {
    state.liftValue = clampCoverValue('lift', state.liftValue, state);
  }
  syncUI();
  simulator.restart({ immediate: true });
});

// Header utility actions
btnToggleLetterbox.addEventListener('click', () => {
  state.showLetterboxes = !state.showLetterboxes;
  syncTopControls();
});

btnReplayPreview.addEventListener('click', () => {
  simulator.restart({ immediate: true });
});

btnResetAll.addEventListener('click', () => {
  const fresh = createDefaultState();
  Object.assign(state, fresh);
  state.customizations = { ...fresh.customizations };
  syncUI({ forceGrid: true });
  simulator.restart({ immediate: true });
});

// Initial sync
syncUI({ forceGrid: true });

// Re-render thumbnails once Google Fonts load so judge typography renders cleanly
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    customizerPanel.refreshThumbnails(state);
  });
}

// Main animation loop
function tick(now) {
  const layout = getGearLayout(state);
  const frame = simulator.update(now, layout);
  renderer.render(state, layout, frame);
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
