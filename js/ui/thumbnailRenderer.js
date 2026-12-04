/**
 * Renders crisp HiDPI Canvas thumbnails for each preset card in the right panel
 * using the exact procedural drawing functions from effects.js.
 */

import {
  drawNote,
  drawKeyBeam,
  drawBomb,
  drawJudgeFont,
  drawTurntable,
  drawLaneCover,
  drawFullCombo,
} from '../engine/effects.js';

const THUMB_W = 160;
const THUMB_H = 100;

function drawMiniLaneBackdrop(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0a0f17');
  g.addColorStop(1, '#05080d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle 5-column dark lane dividers
  const cols = [26, 54, 78, 106, 130];
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  for (const cx of cols) {
    ctx.fillRect(cx, 0, 1, h);
  }
}

export function renderPresetThumbnail(canvas, categoryId, presetId) {
  const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  const targetW = Math.round(THUMB_W * dpr);
  const targetH = Math.round(THUMB_H * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, THUMB_W, THUMB_H);

  drawMiniLaneBackdrop(ctx, THUMB_W, THUMB_H);

  if (categoryId === 'note') {
    const lanes = [
      { x: 10, w: 34, type: 'scratch', y: 34 },
      { x: 48, w: 28, type: 'white', y: 58 },
      { x: 80, w: 24, type: 'blue', y: 42 },
      { x: 108, w: 28, type: 'white', y: 66 },
    ];
    for (const lane of lanes) {
      drawNote(ctx, presetId, {
        x: lane.x,
        y: lane.y,
        w: lane.w,
        laneType: lane.type,
      });
    }
    // Judgment line hint
    ctx.fillStyle = 'rgba(255, 61, 82, 0.7)';
    ctx.fillRect(0, THUMB_H - 12, THUMB_W, 2);
  } else if (categoryId === 'keyBeam') {
    const judgeY = THUMB_H - 12;
    drawKeyBeam(ctx, presetId, {
      x: 16,
      w: 32,
      judgeY,
      maxHeight: 80,
      laneType: 'scratch',
      progress: 0.22,
    });
    drawKeyBeam(ctx, presetId, {
      x: 54,
      w: 28,
      judgeY,
      maxHeight: 80,
      laneType: 'white',
      progress: 0.16,
    });
    drawKeyBeam(ctx, presetId, {
      x: 88,
      w: 26,
      judgeY,
      maxHeight: 80,
      laneType: 'blue',
      progress: 0.16,
    });
    drawKeyBeam(ctx, presetId, {
      x: 120,
      w: 28,
      judgeY,
      maxHeight: 80,
      laneType: 'white',
      progress: 0.28,
    });
    ctx.fillStyle = '#ff3d52';
    ctx.fillRect(0, judgeY - 1, THUMB_W, 2);
  } else if (categoryId === 'bomb') {
    ctx.fillStyle = 'rgba(255, 61, 82, 0.65)';
    ctx.fillRect(0, THUMB_H / 2 + 12, THUMB_W, 2);
    drawBomb(ctx, presetId, {
      cx: THUMB_W / 2,
      cy: THUMB_H / 2 + 6,
      progress: 0.34,
      scale: 0.96,
    });
  } else if (categoryId === 'judgeFont') {
    drawJudgeFont(ctx, presetId, {
      cx: THUMB_W / 2,
      cy: THUMB_H / 2,
      combo: 7,
      elapsedMs: 45,
      progress: 0.2,
      scale: 0.68,
    });
  } else if (categoryId === 'turntable') {
    drawTurntable(ctx, presetId, {
      cx: THUMB_W / 2,
      cy: THUMB_H / 2,
      r: 38,
      angle: 0.42,
      glow: 0.35,
    });
  } else if (categoryId === 'laneCover') {
    drawLaneCover(ctx, presetId, {
      x: 0,
      y: 0,
      w: THUMB_W,
      h: THUMB_H - 18,
      kind: 'sudden',
      value: 220,
    });
  } else if (categoryId === 'fullCombo') {
    drawFullCombo(ctx, presetId, {
      laneRect: { x: 0, y: 0, w: THUMB_W, h: THUMB_H },
      judgeY: THUMB_H - 8,
      progress: 0.46,
    });
  }

  ctx.restore();
}
