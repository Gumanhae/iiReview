/**
 * GearRenderer
 * Renders the full 440x720 beatmania IIDX cabinet gear & live simulation on #gear-canvas.
 */

import { GEAR_W, GEAR_H } from './layout.js';
import {
  drawNote,
  drawKeyBeam,
  drawBomb,
  drawJudgeFont,
  drawTurntable,
  drawLaneCover,
  drawFullCombo,
} from './effects.js';

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export class GearRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = window.devicePixelRatio || 1;
    this.cssWidth = GEAR_W;
    this.cssHeight = GEAR_H;

    this._syncSize();
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => this._syncSize());
      this._ro.observe(this.canvas);
    }
  }

  _syncSize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(220, rect.width || GEAR_W);
    const h = Math.max(360, rect.height || GEAR_H);
    const dpr = Math.min(3, window.devicePixelRatio || 1);

    this.cssWidth = w;
    this.cssHeight = h;
    this.dpr = dpr;

    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  }

  render(state, layout, simFrame) {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Scale logical 440x720 coordinate system onto HiDPI canvas
    const sx = this.canvas.width / GEAR_W;
    const sy = this.canvas.height / GEAR_H;
    ctx.scale(sx, sy);

    this._drawCabinetFrame(ctx, layout);
    this._drawLaneBackdrop(ctx, layout, simFrame);
    this._drawPlayableArea(ctx, state, layout, simFrame);
    this._drawJudgmentLine(ctx, layout);
    this._drawLaneCovers(ctx, state, layout);
    this._drawPostLineEffects(ctx, state, layout, simFrame);
    this._drawControllerDeck(ctx, state, layout, simFrame);

    ctx.restore();
  }

  _drawCabinetFrame(ctx, layout) {
    const f = layout.frameRect;

    // Outer background
    ctx.fillStyle = '#090c11';
    ctx.fillRect(0, 0, GEAR_W, GEAR_H);

    // Metallic housing
    const bodyGrad = ctx.createLinearGradient(0, f.y, 0, f.y + f.h);
    bodyGrad.addColorStop(0, '#1c2432');
    bodyGrad.addColorStop(0.5, '#121822');
    bodyGrad.addColorStop(1, '#0d1119');
    drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 12);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(182, 202, 228, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Subtle brushed side rails
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(f.x + 4, f.y + 18, 4, f.h - 36);
    ctx.fillRect(f.x + f.w - 8, f.y + 18, 4, f.h - 36);

    // Recessed screen bezel around laneRect
    const l = layout.laneRect;
    drawRoundedRect(ctx, l.x - 3, l.y - 3, l.w + 6, l.h + 6, 5);
    ctx.fillStyle = '#05070a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  _drawLaneBackdrop(ctx, layout, simFrame) {
    const l = layout.laneRect;

    ctx.save();
    ctx.beginPath();
    ctx.rect(l.x, l.y, l.w, l.h);
    ctx.clip();

    // Per-lane tints
    for (const lane of layout.lanes) {
      if (lane.type === 'scratch') {
        ctx.fillStyle = '#120b0f';
      } else if (lane.type === 'blue') {
        ctx.fillStyle = '#0a1019';
      } else {
        ctx.fillStyle = '#070a0f';
      }
      ctx.fillRect(lane.x, l.y, lane.w, l.h);

      // Subtle vertical separator line
      if (lane.lane > 0) {
        ctx.fillStyle = lane.lane === 1 ? 'rgba(255, 92, 108, 0.25)' : 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(lane.x, l.y, 1, l.h);
      }
    }

    // Scrolling measure lines
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    const step = 125;
    for (let my = l.y + (simFrame.measureOffset % step); my < l.y + l.h; my += step) {
      ctx.fillRect(l.x, my, l.w, 1);
    }

    ctx.restore();
  }

  _drawPlayableArea(ctx, state, layout, simFrame) {
    const l = layout.laneRect;
    const clipTop = layout.playableTopY;
    const clipH = Math.max(0, layout.judgeY - clipTop);
    if (clipH <= 0) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(l.x, clipTop, l.w, clipH);
    ctx.clip();

    // 1. Key beams rising from judgment line
    for (const beam of simFrame.beams) {
      const col = layout.lanes[beam.lane];
      drawKeyBeam(ctx, state.customizations.keyBeam, {
        x: col.x,
        w: col.w,
        judgeY: layout.judgeY,
        maxHeight: clipH,
        laneType: col.type,
        progress: beam.progress,
      });
    }

    // 2. Descending notes
    for (const note of simFrame.notes) {
      const col = layout.lanes[note.lane];
      drawNote(ctx, state.customizations.note, {
        x: col.x,
        y: note.y,
        w: col.w,
        laneType: col.type,
      });
    }

    ctx.restore();
  }

  _drawJudgmentLine(ctx, layout) {
    const l = layout.laneRect;
    const jy = layout.judgeY;

    ctx.save();
    // Soft red glow under the judgment bar
    ctx.shadowColor = '#ff384c';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ff3d52';
    ctx.fillRect(l.x, jy - 2, l.w, 4);
    ctx.shadowBlur = 0;

    // Bright center core
    ctx.fillStyle = '#ff9ea8';
    ctx.fillRect(l.x, jy - 0.8, l.w, 1.6);
    ctx.restore();
  }

  _drawLaneCovers(ctx, state, layout) {
    const l = layout.laneRect;

    if (state.suddenEnabled && layout.suddenPx > 0) {
      drawLaneCover(ctx, state.customizations.laneCoverSudden, {
        x: l.x,
        y: layout.laneTopY,
        w: l.w,
        h: layout.suddenPx,
        kind: 'sudden',
        value: state.suddenValue,
      });
    }

    if (state.liftEnabled && layout.liftPx > 0) {
      drawLaneCover(ctx, state.customizations.laneCoverLift, {
        x: l.x,
        y: layout.judgeY,
        w: l.w,
        h: layout.liftPx,
        kind: 'lift',
        value: state.liftValue,
      });
    }
  }

  _drawPostLineEffects(ctx, state, layout, simFrame) {
    const l = layout.laneRect;

    // Explosions (Bombs) centered on judgment line
    ctx.save();
    ctx.beginPath();
    ctx.rect(l.x - 8, l.y - 8, l.w + 16, l.h + 24);
    ctx.clip();

    for (const bomb of simFrame.bombs) {
      const col = layout.lanes[bomb.lane];
      drawBomb(ctx, state.customizations.bomb, {
        cx: col.centerX,
        cy: layout.judgeY,
        progress: bomb.progress,
        scale: 1,
      });
    }
    ctx.restore();

    // Judgment Text centered in visible playable lane
    if (simFrame.judge) {
      drawJudgeFont(ctx, state.customizations.judgeFont, {
        cx: l.x + l.w / 2,
        cy: layout.judgeTextY,
        combo: simFrame.judge.combo,
        elapsedMs: simFrame.judge.elapsedMs,
        progress: simFrame.judge.progress,
        scale: 1,
      });
    }

    // Full Combo Celebration Effect across playfield
    if (simFrame.fullCombo) {
      drawFullCombo(ctx, state.customizations.fullCombo, {
        laneRect: l,
        judgeY: layout.judgeY,
        progress: simFrame.fullCombo.progress,
      });
    }
  }

  _drawControllerDeck(ctx, state, layout, simFrame) {
    const d = layout.deckRect;

    // Recessed controller surface
    drawRoundedRect(ctx, d.x, d.y, d.w, d.h, 8);
    const deckGrad = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
    deckGrad.addColorStop(0, '#111620');
    deckGrad.addColorStop(1, '#090c12');
    ctx.fillStyle = deckGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Turntable outer ring & hardware LEDs
    const tt = layout.turntable;
    ctx.save();
    ctx.beginPath();
    ctx.arc(tt.cx, tt.cy, tt.r + 6, 0, Math.PI * 2);
    ctx.fillStyle = '#070a0f';
    ctx.fill();
    ctx.strokeStyle = simFrame.keyPressed[0] ? '#ff5a6b' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    drawTurntable(ctx, state.customizations.turntable, {
      cx: tt.cx,
      cy: tt.cy,
      r: tt.r,
      angle: simFrame.turntableAngle,
      glow: simFrame.scratchGlow,
    });

    // Staggered 7-key arcade deck on the right of turntable
    const keysOriginX = 172;
    const whiteW = 36;
    const whiteH = 54;
    const blueW = 32;
    const blueH = 44;
    const whiteGap = 20;

    // Upper row: Blue keys (lanes 2, 4, 6)
    const blueLanes = [2, 4, 6];
    blueLanes.forEach((laneIdx, idx) => {
      const kx = keysOriginX + 27 + idx * (whiteW + whiteGap);
      const ky = d.y + 16;
      const pressed = simFrame.keyPressed[laneIdx];
      this._drawArcadeKey(ctx, {
        x: kx,
        y: ky,
        w: blueW,
        h: blueH,
        isBlue: true,
        pressed,
        label: String(laneIdx),
      });
    });

    // Lower row: White keys (lanes 1, 3, 5, 7)
    const whiteLanes = [1, 3, 5, 7];
    whiteLanes.forEach((laneIdx, idx) => {
      const kx = keysOriginX + idx * (whiteW + whiteGap);
      const ky = d.y + 66;
      const pressed = simFrame.keyPressed[laneIdx];
      this._drawArcadeKey(ctx, {
        x: kx,
        y: ky,
        w: whiteW,
        h: whiteH,
        isBlue: false,
        pressed,
        label: String(laneIdx),
      });
    });

    // Segmented Groove Gauge below keys
    this._drawGrooveGauge(ctx, {
      x: keysOriginX,
      y: d.y + 132,
      w: 226,
      h: 14,
      percent: simFrame.gaugePercent,
    });
  }

  _drawArcadeKey(ctx, { x, y, w, h, isBlue, pressed, label }) {
    ctx.save();
    const pressOffset = pressed ? 3 : 0;

    // Key socket shadow
    drawRoundedRect(ctx, x - 2, y - 2, w + 4, h + 4, 5);
    ctx.fillStyle = '#05070a';
    ctx.fill();

    // Key cap
    const ky = y + pressOffset;
    const kh = h - pressOffset;
    drawRoundedRect(ctx, x, ky, w, kh, 4);

    if (pressed) {
      ctx.fillStyle = isBlue ? '#38d6f5' : '#bceeff';
      ctx.shadowColor = isBlue ? '#38d6f5' : '#85dfff';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      const g = ctx.createLinearGradient(x, ky, x, ky + kh);
      if (isBlue) {
        g.addColorStop(0, '#2a4d78');
        g.addColorStop(1, '#152942');
      } else {
        g.addColorStop(0, '#d8e0eb');
        g.addColorStop(1, '#9aa6b8');
      }
      ctx.fillStyle = g;
      ctx.fill();
    }

    ctx.strokeStyle = pressed ? '#ffffff' : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Key number etched discreetly
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = pressed ? '#06131c' : isBlue ? '#b6d8ff' : '#354052';
    ctx.fillText(label, x + w / 2, ky + kh - 10);
    ctx.restore();
  }

  _drawGrooveGauge(ctx, { x, y, w, h, percent }) {
    const segments = 20;
    const gap = 2;
    const segW = (w - gap * (segments - 1)) / segments;
    const filledCount = Math.round((percent / 100) * segments);

    ctx.save();
    ctx.fillStyle = '#06080c';
    drawRoundedRect(ctx, x - 3, y - 3, w + 6, h + 6, 4);
    ctx.fill();

    for (let i = 0; i < segments; i++) {
      const sx = x + i * (segW + gap);
      const isClearZone = i >= 15; // 80%+ clear threshold
      const isLit = i < filledCount;
      if (isLit) {
        ctx.fillStyle = isClearZone ? '#ff4d63' : '#38d6f5';
      } else {
        ctx.fillStyle = isClearZone ? 'rgba(255, 77, 99, 0.18)' : 'rgba(56, 214, 245, 0.14)';
      }
      ctx.fillRect(sx, y, segW, h);
    }
    ctx.restore();
  }
}
