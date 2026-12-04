/**
 * GearOverlay
 * Manages the light-red letterboxes over customizable gear parts (including the
 * external Full Combo box), click-to-select behavior, and drag/wheel resize
 * interactions on SUDDEN+ and LIFT.
 */

import { GEAR_H, LANE_RECT } from '../engine/layout.js';
import { getPresetInfo } from '../data/catalog.js';

export class GearOverlay {
  constructor({
    overlayEl,
    canvasWrapEl,
    externalFullComboEl,
    externalFullComboValueEl,
    onSelectCategory,
    onAdjustCover,
  }) {
    this.overlayEl = overlayEl;
    this.canvasWrapEl = canvasWrapEl;
    this.externalFullComboEl = externalFullComboEl;
    this.externalFullComboValueEl = externalFullComboValueEl;
    this.onSelectCategory = onSelectCategory;
    this.onAdjustCover = onAdjustCover;

    this.pressingCover = null;
    this.dragMoved = false;
    this.dragStartY = 0;
    this.dragStartValue = 0;
    this.latestState = null;

    this.elements = this._createHotspotElements();
    this._bindEvents();
  }

  _createHotspotElements() {
    const defs = [
      {
        key: 'sudden',
        id: 'hotspot-sudden',
        category: 'laneCover',
        cover: 'sudden',
        label: 'SUDDEN+ (레인커버)',
        cls: 'letterbox letterbox--cover',
      },
      {
        key: 'note',
        id: 'hotspot-note',
        category: 'note',
        label: '노트',
        cls: 'letterbox letterbox--inlane',
      },
      {
        key: 'judgeFont',
        id: 'hotspot-judge',
        category: 'judgeFont',
        label: '판정 문자',
        cls: 'letterbox letterbox--inlane',
      },
      {
        key: 'keyBeam',
        id: 'hotspot-keybeam',
        category: 'keyBeam',
        label: '키빔',
        cls: 'letterbox letterbox--inlane',
      },
      {
        key: 'bomb',
        id: 'hotspot-bomb',
        category: 'bomb',
        label: '폭발',
        cls: 'letterbox letterbox--inlane',
      },
      {
        key: 'lift',
        id: 'hotspot-lift',
        category: 'laneCover',
        cover: 'lift',
        label: 'LIFT (레인커버)',
        cls: 'letterbox letterbox--cover',
      },
      {
        key: 'turntable',
        id: 'hotspot-turntable',
        category: 'turntable',
        label: '턴테이블',
        cls: 'letterbox letterbox--turntable',
      },
    ];

    const map = {};
    for (const def of defs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = def.id;
      btn.className = def.cls;
      btn.dataset.category = def.category;
      btn.setAttribute('aria-label', `${def.label} 커스터마이징 영역`);

      const labelEl = document.createElement('span');
      labelEl.className = 'letterbox__label';
      labelEl.textContent = def.label;
      btn.appendChild(labelEl);

      let valueEl = null;
      if (def.cover) {
        btn.dataset.cover = def.cover;
        valueEl = document.createElement('span');
        valueEl.className = 'letterbox__value';
        valueEl.textContent = 'OFF';
        btn.appendChild(valueEl);

        const gripEl = document.createElement('span');
        gripEl.className = 'letterbox__grip';
        gripEl.setAttribute('aria-hidden', 'true');
        btn.appendChild(gripEl);
      }

      this.overlayEl.appendChild(btn);
      map[def.key] = { el: btn, labelEl, valueEl, def };
    }

    return map;
  }

  _bindEvents() {
    // Non-cover in-gear hotspots
    for (const key of ['note', 'judgeFont', 'keyBeam', 'bomb', 'turntable']) {
      const item = this.elements[key];
      item.el.addEventListener('click', () => {
        this.onSelectCategory(item.def.category, { coverFocus: null });
      });
    }

    // External Full Combo hotspot
    this.externalFullComboEl.addEventListener('click', () => {
      this.onSelectCategory('fullCombo', { coverFocus: null });
    });

    // Cover hotspots (SUDDEN+ & LIFT): click, drag, and wheel-scroll resize
    for (const coverKey of ['sudden', 'lift']) {
      const item = this.elements[coverKey];
      const el = item.el;

      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        this.pressingCover = coverKey;
        this.dragMoved = false;
        this.dragStartY = e.clientY;
        this.dragStartValue =
          coverKey === 'sudden' ? this.latestState.suddenValue : this.latestState.liftValue;

        el.classList.add('is-dragging');
        if (el.setPointerCapture) {
          try {
            el.setPointerCapture(e.pointerId);
          } catch (_) {
            // ignore synthetic event capture errors
          }
        }

        this.onSelectCategory('laneCover', { coverFocus: coverKey });
      });

      el.addEventListener('pointermove', (e) => {
        if (this.pressingCover !== coverKey || !this.latestState) return;
        const deltaY = e.clientY - this.dragStartY;
        if (Math.abs(deltaY) > 3) {
          this.dragMoved = true;
        }

        const wrapH = Math.max(200, this.canvasWrapEl.getBoundingClientRect().height);
        const lanePxH = wrapH * (LANE_RECT.h / GEAR_H);
        const deltaUnits = (deltaY / Math.max(120, lanePxH)) * 1000;

        const nextVal =
          coverKey === 'sudden'
            ? this.dragStartValue + deltaUnits
            : this.dragStartValue - deltaUnits;

        const autoEnable = coverKey === 'sudden' && deltaY > 6;
        this.onAdjustCover(coverKey, nextVal, { autoEnable });
      });

      const endDrag = (e) => {
        if (this.pressingCover !== coverKey) return;
        this.pressingCover = null;
        el.classList.remove('is-dragging');
        if (el.releasePointerCapture && e.pointerId !== undefined) {
          try {
            if (el.hasPointerCapture(e.pointerId)) {
              el.releasePointerCapture(e.pointerId);
            }
          } catch (_) {
            // ignore
          }
        }
      };

      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);

      // Scroll directly on SUDDEN+ / LIFT when laneCover is selected
      el.addEventListener(
        'wheel',
        (e) => {
          if (!this.latestState) return;
          if (this.pressingCover === coverKey || this.latestState.selectedCategory === 'laneCover') {
            e.preventDefault();
            e.stopPropagation();
            this._applyWheelDelta(coverKey, e.deltaY);
          }
        },
        { passive: false }
      );
    }

    // Global wheel while pointer is held down on SUDDEN+ or LIFT ("클릭한 상태로 스크롤")
    window.addEventListener(
      'wheel',
      (e) => {
        if (!this.pressingCover || !this.latestState) return;
        e.preventDefault();
        this._applyWheelDelta(this.pressingCover, e.deltaY);
      },
      { passive: false }
    );
  }

  _applyWheelDelta(coverKey, deltaY) {
    if (!this.latestState || deltaY === 0) return;
    const step = deltaY > 0 ? 15 : -15;
    const current =
      coverKey === 'sudden' ? this.latestState.suddenValue : this.latestState.liftValue;
    const nextVal = coverKey === 'sudden' ? current + step : current - step;
    const autoEnable = coverKey === 'sudden' && deltaY > 0;
    this.onAdjustCover(coverKey, nextVal, { autoEnable });
  }

  syncLayout(state, layout) {
    this.latestState = state;

    for (const [key, item] of Object.entries(this.elements)) {
      const box = layout.hotspots[key];
      if (!box) continue;

      if (!box.visible) {
        item.el.style.display = 'none';
        continue;
      }

      item.el.style.display = '';
      item.el.style.left = box.pct.left;
      item.el.style.top = box.pct.top;
      item.el.style.width = box.pct.width;
      item.el.style.height = box.pct.height;

      const isCover = key === 'sudden' || key === 'lift';
      let isActive = state.selectedCategory === item.def.category;
      if (isCover && isActive && state.activeCoverFocus) {
        isActive = state.activeCoverFocus === key;
      }
      item.el.classList.toggle('is-active', isActive);

      if (key === 'sudden' && item.valueEl) {
        item.el.classList.toggle('is-off', !state.suddenEnabled);
        item.valueEl.textContent = state.suddenEnabled ? String(state.suddenValue) : 'OFF';
      } else if (key === 'lift' && item.valueEl) {
        item.el.classList.toggle('is-off', !state.liftEnabled);
        item.valueEl.textContent = state.liftEnabled ? String(state.liftValue) : 'OFF';
      }
    }

    // Sync external Full Combo box
    this.externalFullComboEl.classList.toggle('is-active', state.selectedCategory === 'fullCombo');
    const fcInfo = getPresetInfo('fullCombo', state.customizations.fullCombo);
    this.externalFullComboValueEl.textContent = fcInfo.name;
  }
}
