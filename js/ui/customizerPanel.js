/**
 * CustomizerPanel
 * Manages the right-side category tabs, contextual Lane Cover target toolbar,
 * and visual preset cards grid.
 */

import { CATEGORIES, CATEGORY_MAP, CATALOG, getPresetInfo } from '../data/catalog.js';
import { renderPresetThumbnail } from './thumbnailRenderer.js';

export class CustomizerPanel {
  constructor({
    tabsEl,
    titleEl,
    descEl,
    currentBadgeEl,
    laneCoverToolbarEl,
    coverTargetGroupEl,
    toolbarSuddenValEl,
    toolbarLiftValEl,
    gridEl,
    onSelectCategory,
    onSelectPreset,
    onChangeCoverTarget,
  }) {
    this.tabsEl = tabsEl;
    this.titleEl = titleEl;
    this.descEl = descEl;
    this.currentBadgeEl = currentBadgeEl;
    this.laneCoverToolbarEl = laneCoverToolbarEl;
    this.coverTargetGroupEl = coverTargetGroupEl;
    this.toolbarSuddenValEl = toolbarSuddenValEl;
    this.toolbarLiftValEl = toolbarLiftValEl;
    this.gridEl = gridEl;

    this.onSelectCategory = onSelectCategory;
    this.onSelectPreset = onSelectPreset;
    this.onChangeCoverTarget = onChangeCoverTarget;

    this._lastRenderedKey = null;
    this._buildTabs();
    this._bindToolbar();
  }

  _buildTabs() {
    this.tabsEl.innerHTML = '';
    this.tabButtons = new Map();

    for (const cat of CATEGORIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'category-tab';
      btn.dataset.category = cat.id;

      const dot = document.createElement('span');
      dot.className = 'category-tab__indicator';
      dot.setAttribute('aria-hidden', 'true');

      const label = document.createElement('span');
      label.textContent = cat.label;

      btn.appendChild(dot);
      btn.appendChild(label);
      btn.addEventListener('click', () => {
        this.onSelectCategory(cat.id, { coverFocus: null });
      });

      this.tabsEl.appendChild(btn);
      this.tabButtons.set(cat.id, btn);
    }
  }

  _bindToolbar() {
    const btns = this.coverTargetGroupEl.querySelectorAll('[data-target]');
    for (const btn of btns) {
      btn.addEventListener('click', () => {
        this.onChangeCoverTarget(btn.dataset.target);
      });
    }
  }

  _getCurrentCoverPresetId(state) {
    if (state.laneCoverTarget === 'lift') {
      return state.customizations.laneCoverLift;
    }
    return state.customizations.laneCoverSudden;
  }

  render(state, { forceGrid = false } = {}) {
    const cat = CATEGORY_MAP[state.selectedCategory] || CATEGORIES[0];

    // Update category tabs active & customized markers
    for (const item of CATEGORIES) {
      const btn = this.tabButtons.get(item.id);
      if (!btn) continue;
      btn.classList.toggle('is-active', item.id === cat.id);

      const isCustom =
        item.id === 'laneCover'
          ? state.customizations.laneCoverSudden !== 'default' ||
            state.customizations.laneCoverLift !== 'default'
          : state.customizations[item.stateKey] !== 'default';
      btn.classList.toggle('is-customized', isCustom);
    }

    // Header title, description, active preset badge
    this.titleEl.textContent = cat.label;
    this.descEl.textContent = cat.description;

    let activePresetId;
    if (cat.id === 'laneCover') {
      activePresetId = this._getCurrentCoverPresetId(state);
      if (
        state.laneCoverTarget === 'both' &&
        state.customizations.laneCoverSudden !== state.customizations.laneCoverLift
      ) {
        const sName = getPresetInfo('laneCover', state.customizations.laneCoverSudden).name;
        const lName = getPresetInfo('laneCover', state.customizations.laneCoverLift).name;
        this.currentBadgeEl.textContent = `${sName} / ${lName}`;
      } else {
        this.currentBadgeEl.textContent = getPresetInfo('laneCover', activePresetId).name;
      }
    } else {
      activePresetId = state.customizations[cat.stateKey];
      this.currentBadgeEl.textContent = getPresetInfo(cat.id, activePresetId).name;
    }

    // Contextual Lane Cover toolbar
    const isLaneCover = cat.id === 'laneCover';
    this.laneCoverToolbarEl.hidden = !isLaneCover;
    if (isLaneCover) {
      const targetBtns = this.coverTargetGroupEl.querySelectorAll('[data-target]');
      for (const btn of targetBtns) {
        btn.classList.toggle('is-active', btn.dataset.target === state.laneCoverTarget);
      }
      this.toolbarSuddenValEl.textContent = state.suddenEnabled ? String(state.suddenValue) : 'OFF';
      this.toolbarLiftValEl.textContent = state.liftEnabled ? String(state.liftValue) : 'OFF';
    }

    // Render or update preset cards
    const gridKey = `${cat.id}`;
    if (forceGrid || this._lastRenderedKey !== gridKey) {
      this._lastRenderedKey = gridKey;
      this._buildPresetGrid(cat.id, activePresetId);
    } else {
      this._updateSelectionStates(cat.id, activePresetId);
    }
  }

  _buildPresetGrid(categoryId, activePresetId) {
    const items = CATALOG[categoryId] || [];
    this.gridEl.innerHTML = '';

    for (const preset of items) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'preset-card';
      card.role = 'option';
      card.dataset.presetId = preset.id;
      const isSelected = preset.id === activePresetId;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-selected', String(isSelected));

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'preset-card__thumb-wrap';

      const thumbCanvas = document.createElement('canvas');
      thumbCanvas.className = 'preset-card__thumb';
      thumbWrap.appendChild(thumbCanvas);

      const activeTag = document.createElement('span');
      activeTag.className = 'preset-card__active-tag';
      activeTag.textContent = '적용 중';
      activeTag.hidden = !isSelected;
      thumbWrap.appendChild(activeTag);

      const body = document.createElement('div');
      body.className = 'preset-card__body';

      const nameEl = document.createElement('span');
      nameEl.className = 'preset-card__name';
      nameEl.textContent = preset.name;

      const metaEl = document.createElement('span');
      metaEl.className = 'preset-card__meta';
      metaEl.textContent = preset.subtitle;

      body.appendChild(nameEl);
      body.appendChild(metaEl);

      card.appendChild(thumbWrap);
      card.appendChild(body);

      card.addEventListener('click', () => {
        this.onSelectPreset(categoryId, preset.id);
      });

      this.gridEl.appendChild(card);
      renderPresetThumbnail(thumbCanvas, categoryId, preset.id);
    }
  }

  _updateSelectionStates(categoryId, activePresetId) {
    const cards = this.gridEl.querySelectorAll('.preset-card');
    for (const card of cards) {
      const isSelected = card.dataset.presetId === activePresetId;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-selected', String(isSelected));
      const tag = card.querySelector('.preset-card__active-tag');
      if (tag) tag.hidden = !isSelected;
    }
  }

  refreshThumbnails(state) {
    const cat = CATEGORY_MAP[state.selectedCategory] || CATEGORIES[0];
    const activePresetId =
      cat.id === 'laneCover'
        ? this._getCurrentCoverPresetId(state)
        : state.customizations[cat.stateKey];
    this._buildPresetGrid(cat.id, activePresetId);
  }
}
