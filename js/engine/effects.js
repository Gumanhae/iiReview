/**
 * Procedural Canvas 2D Visual Effects for beatmania IIDX Customization
 * Shared between the live gear renderer and preset thumbnail generator.
 */

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function easeOutQuad(t) {
  return 1 - (1 - clamp01(t)) * (1 - clamp01(t));
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/* ============================================================================
 * 1. NOTE SKINS (노트)
 * ========================================================================== */
export function drawNote(ctx, styleId, { x, y, w, laneType }) {
  const padX = 2;
  const nx = x + padX;
  const nw = Math.max(8, w - padX * 2);

  const palettes = {
    default: {
      scratch: ['#ff5c66', '#c9182b', '#ffd0d4'],
      white: ['#ffffff', '#bfc9d6', '#ffffff'],
      blue: ['#5cb8ff', '#1c63c9', '#bce3ff'],
      h: 11,
      radius: 2,
    },
    pastel: {
      scratch: ['#ff9ebb', '#e0628c', '#ffe3ed'],
      white: ['#f4fffc', '#b9e3d9', '#ffffff'],
      blue: ['#9ce2ff', '#57a8d8', '#e6f7ff'],
      h: 11,
      radius: 3,
    },
    simple: {
      scratch: ['#ff3b47', '#ff3b47', '#ff99a0'],
      white: ['#f2f5f9', '#dce3ec', '#ffffff'],
      blue: ['#2c96ff', '#2c96ff', '#8ac7ff'],
      h: 11,
      radius: 1,
    },
    photon: {
      scratch: ['#ff7a85', '#b31224', '#fff0f2'],
      white: ['#e8fcff', '#8ea6bd', '#ffffff'],
      blue: ['#63e6ff', '#0b78b8', '#dffbff'],
      h: 10,
      radius: 2,
    },
    aqua: {
      scratch: ['#ff8598', '#cc2948', '#ffd9e0'],
      white: ['#e0faff', '#8dc6d8', '#ffffff'],
      blue: ['#3ee0ff', '#0d8bb5', '#c8f8ff'],
      h: 11,
      radius: 3,
    },
    gorgeous: {
      scratch: ['#ff7854', '#a81818', '#ffe49e'],
      white: ['#fffcf0', '#cbb889', '#fffdf5'],
      blue: ['#59b5ff', '#1d4ea8', '#ffe7a6'],
      h: 12,
      radius: 2,
    },
    light: {
      scratch: ['#ff6b78', '#d42032', '#ffe0e3'],
      white: ['#ffffff', '#cbd6e3', '#ffffff'],
      blue: ['#62c7ff', '#267cd6', '#d9f2ff'],
      h: 8,
      radius: 2,
    },
    bubble: {
      scratch: ['#ff7b8d', '#d62445', '#ffd6dd'],
      white: ['#ffffff', '#bfd0e2', '#ffffff'],
      blue: ['#62d0ff', '#207be0', '#d8f4ff'],
      h: 12,
      radius: 6,
    },
  };

  const cfg = palettes[styleId] || palettes.default;
  const [topCol, botCol, hiCol] = cfg[laneType] || cfg.white;
  const nh = cfg.h;
  const ny = y - nh / 2;

  ctx.save();

  // Outer glow for photon / aqua / bubble
  if (styleId === 'photon' || styleId === 'aqua') {
    ctx.shadowColor = laneType === 'scratch' ? '#ff5566' : laneType === 'blue' ? '#38d6f5' : '#9ad8ff';
    ctx.shadowBlur = styleId === 'photon' ? 10 : 7;
  }

  const grad = ctx.createLinearGradient(nx, ny, nx, ny + nh);
  grad.addColorStop(0, topCol);
  grad.addColorStop(0.55, topCol);
  grad.addColorStop(1, botCol);

  roundRectPath(ctx, nx, ny, nw, nh, cfg.radius);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowBlur = 0;

  // Inner specular / core details
  if (styleId === 'simple') {
    ctx.fillStyle = hiCol;
    ctx.fillRect(nx + 1, ny + 1, nw - 2, 2);
  } else if (styleId === 'photon') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(nx + 2, ny + nh / 2 - 1, nw - 4, 2);
  } else if (styleId === 'gorgeous') {
    roundRectPath(ctx, nx + 0.5, ny + 0.5, nw - 1, nh - 1, cfg.radius);
    ctx.strokeStyle = '#f7cf68';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fillRect(nx + 3, ny + 2.5, nw - 6, 2);
  } else if (styleId === 'bubble') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    roundRectPath(ctx, nx + 4, ny + 2, nw - 8, 3, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1;
    roundRectPath(ctx, nx, ny, nw, nh, cfg.radius);
    ctx.stroke();
  } else {
    ctx.fillStyle = hiCol;
    ctx.fillRect(nx + 2, ny + 1.5, nw - 4, 2.2);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.lineWidth = 1;
    roundRectPath(ctx, nx + 0.5, ny + 0.5, nw - 1, nh - 1, cfg.radius);
    ctx.stroke();
  }

  ctx.restore();
}

/* ============================================================================
 * 2. KEY BEAMS (키빔)
 * ========================================================================== */
export function drawKeyBeam(ctx, styleId, { x, w, judgeY, maxHeight, laneType, progress }) {
  const p = clamp01(progress);
  const alpha = p < 0.2 ? p / 0.2 : Math.pow(1 - (p - 0.2) / 0.8, 1.35);
  if (alpha <= 0.01) return;

  const heightScale = styleId === 'short' ? 0.52 : styleId === 'long' ? 1.0 : 0.76;
  const h = Math.max(24, maxHeight * heightScale);
  const topY = judgeY - h;

  let cBottom = 'rgba(88, 196, 255, 0.85)';
  let cMid = 'rgba(66, 178, 255, 0.34)';

  if (laneType === 'scratch') {
    cBottom = 'rgba(255, 92, 108, 0.9)';
    cMid = 'rgba(255, 70, 90, 0.35)';
  } else if (laneType === 'white') {
    cBottom = 'rgba(220, 240, 255, 0.85)';
    cMid = 'rgba(130, 195, 255, 0.28)';
  }

  if (styleId === 'orange') {
    cBottom = laneType === 'scratch' ? 'rgba(255, 110, 64, 0.92)' : 'rgba(255, 176, 64, 0.88)';
    cMid = 'rgba(255, 130, 32, 0.32)';
  } else if (styleId === 'pink') {
    cBottom = laneType === 'scratch' ? 'rgba(255, 90, 150, 0.92)' : 'rgba(255, 128, 200, 0.86)';
    cMid = 'rgba(255, 96, 178, 0.32)';
  } else if (styleId === 'monochrome') {
    cBottom = 'rgba(240, 246, 255, 0.84)';
    cMid = 'rgba(195, 208, 224, 0.24)';
  } else if (styleId === 'lightning') {
    cBottom = laneType === 'scratch' ? 'rgba(255, 96, 118, 0.94)' : 'rgba(72, 232, 255, 0.92)';
    cMid = 'rgba(56, 214, 245, 0.36)';
  } else if (styleId === 'epolis') {
    cBottom = laneType === 'scratch' ? 'rgba(255, 110, 128, 0.92)' : 'rgba(64, 238, 224, 0.9)';
    cMid = 'rgba(42, 184, 230, 0.32)';
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha;

  const grad = ctx.createLinearGradient(0, judgeY, 0, topY);
  grad.addColorStop(0, cBottom);
  grad.addColorStop(0.45, cMid);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(x + 1, topY, w - 2, h);

  // Side crisp vertical edges for arcade beam feel
  ctx.fillStyle = cBottom;
  ctx.globalAlpha = alpha * 0.45;
  ctx.fillRect(x + 2, topY + h * 0.25, 1.5, h * 0.75);
  ctx.fillRect(x + w - 3.5, topY + h * 0.25, 1.5, h * 0.75);

  // Special beam accents
  if (styleId === 'lightning') {
    ctx.globalAlpha = alpha * 0.95;
    ctx.strokeStyle = laneType === 'scratch' ? '#ffd0d6' : '#d8fbff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const midX = x + w / 2;
    const steps = 6;
    ctx.moveTo(midX, judgeY);
    for (let i = 1; i <= steps; i++) {
      const py = judgeY - (h * 0.85 * i) / steps;
      const jitter = ((i % 2 === 0 ? 1 : -1) * (w * 0.22) * (1 - p * 0.4));
      ctx.lineTo(midX + jitter, py);
    }
    ctx.stroke();
  } else if (styleId === 'epolis') {
    ctx.globalAlpha = alpha * 0.8;
    ctx.strokeStyle = '#b9fff8';
    ctx.lineWidth = 1.5;
    const chevCount = 4;
    for (let i = 0; i < chevCount; i++) {
      const cy = judgeY - ((i + p * 1.4) * (h * 0.22));
      if (cy < topY + 6 || cy > judgeY - 4) continue;
      ctx.beginPath();
      ctx.moveTo(x + 5, cy + 5);
      ctx.lineTo(x + w / 2, cy);
      ctx.lineTo(x + w - 5, cy + 5);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/* ============================================================================
 * 3. EXPLOSIONS / BOMBS (폭발)
 * ========================================================================== */
export function drawBomb(ctx, styleId, { cx, cy, progress, scale = 1 }) {
  const p = clamp01(progress);
  const fade = Math.pow(1 - p, 1.4);
  if (fade <= 0.01) return;

  const ease = easeOutCubic(p);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.globalCompositeOperation = 'lighter';

  if (styleId === '9th') {
    // Crisp, minimal high-visibility concentric rings
    ctx.globalAlpha = fade;
    ctx.strokeStyle = '#6ce2ff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 10 + ease * 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 5 + ease * 16, 0, Math.PI * 2);
    ctx.stroke();
  } else if (styleId === 'red') {
    const r = 14 + ease * 36;
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    g.addColorStop(0, `rgba(255, 240, 230, ${fade})`);
    g.addColorStop(0.35, `rgba(255, 68, 82, ${fade * 0.9})`);
    g.addColorStop(1, 'rgba(200, 12, 32, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = fade;
    ctx.strokeStyle = '#ff6978';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + p * 0.35;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (8 + ease * 10), Math.sin(a) * (8 + ease * 10));
      ctx.lineTo(Math.cos(a) * (18 + ease * 26), Math.sin(a) * (18 + ease * 26));
      ctx.stroke();
    }
  } else if (styleId === 'gold') {
    const r = 14 + ease * 36;
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r);
    g.addColorStop(0, `rgba(255, 252, 224, ${fade})`);
    g.addColorStop(0.4, `rgba(255, 198, 64, ${fade * 0.85})`);
    g.addColorStop(1, 'rgba(255, 140, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // 4-point star flare
    ctx.globalAlpha = fade;
    ctx.fillStyle = '#fff5bd';
    const arm = 22 + ease * 28;
    const w = 5 * (1 - p * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, -arm);
    ctx.lineTo(w, -w);
    ctx.lineTo(arm, 0);
    ctx.lineTo(w, w);
    ctx.lineTo(0, arm);
    ctx.lineTo(-w, w);
    ctx.lineTo(-arm, 0);
    ctx.lineTo(-w, -w);
    ctx.closePath();
    ctx.fill();
  } else if (styleId === 'troopers') {
    const r = 16 + ease * 34;
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    g.addColorStop(0, `rgba(255, 255, 220, ${fade})`);
    g.addColorStop(0.45, `rgba(255, 232, 48, ${fade * 0.92})`);
    g.addColorStop(1, 'rgba(220, 180, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = fade;
    ctx.strokeStyle = '#ffea42';
    ctx.lineWidth = 2;
    const boxR = 10 + ease * 22;
    ctx.strokeRect(-boxR, -boxR, boxR * 2, boxR * 2);
  } else if (styleId === 'sirius') {
    const r = 12 + ease * 34;
    ctx.globalAlpha = fade;
    ctx.strokeStyle = '#7cd7ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const a = (i * Math.PI) / 4 + p * 0.6;
      const rad = i % 2 === 0 ? r : r * 0.72;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 0.85);
    g.addColorStop(0, `rgba(255, 255, 255, ${fade})`);
    g.addColorStop(0.5, `rgba(92, 200, 255, ${fade * 0.7})`);
    g.addColorStop(1, 'rgba(56, 130, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
  } else if (styleId === 'sinobuz') {
    // Crisp ninja slash cross + spark ring
    ctx.globalAlpha = fade;
    const len = 18 + ease * 32;
    ctx.strokeStyle = '#ff9848';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-len, -len * 0.65);
    ctx.lineTo(len, len * 0.65);
    ctx.moveTo(-len * 0.65, len);
    ctx.lineTo(len * 0.65, -len);
    ctx.stroke();

    ctx.strokeStyle = '#fff0cc';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 8 + ease * 20, 0, Math.PI * 2);
    ctx.stroke();
  } else if (styleId === 'sparkle') {
    const colors = ['#48e5ff', '#ff6fa5', '#ffe159', '#64ffbb'];
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12 + p * 0.5;
      const dist = 8 + ease * (24 + (i % 3) * 7);
      const px = Math.cos(a) * dist;
      const py = Math.sin(a) * dist;
      const sz = (3.4 - p * 2.2) * (i % 2 === 0 ? 1.15 : 0.85);
      ctx.globalAlpha = fade;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1, sz), 0, Math.PI * 2);
      ctx.fill();
    }
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 18 + ease * 14);
    g.addColorStop(0, `rgba(255, 255, 255, ${fade})`);
    g.addColorStop(1, 'rgba(100, 235, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 18 + ease * 14, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Default IIDX cyan-white plasma burst
    const r = 14 + ease * 34;
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    g.addColorStop(0, `rgba(255, 255, 255, ${fade})`);
    g.addColorStop(0.32, `rgba(74, 214, 255, ${fade * 0.9})`);
    g.addColorStop(0.7, `rgba(36, 130, 255, ${fade * 0.42})`);
    g.addColorStop(1, 'rgba(0, 80, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = fade * 0.85;
    ctx.strokeStyle = '#9ceaff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 9 + ease * 24, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/* ============================================================================
 * 4. JUDGE FONT (판정 문자)
 * ========================================================================== */
export function drawJudgeFont(ctx, styleId, { cx, cy, combo, elapsedMs, progress, scale = 1 }) {
  const p = clamp01(progress);
  const fade = p > 0.82 ? 1 - (p - 0.82) / 0.18 : 1;
  if (fade <= 0.01) return;

  // Classic P-GREAT rapid color frame alternation
  const frameTick = Math.floor(elapsedMs / 45) % 3;
  const pop = elapsedMs < 70 ? 1 + (1 - elapsedMs / 70) * 0.08 : 1;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale * pop, scale * pop);
  ctx.globalAlpha = fade;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  const comboStr = String(combo);

  if (styleId === 'dotMatrix') {
    ctx.font = '700 26px "JetBrains Mono", monospace';
    const colors = ['#48e8ff', '#ffe26a', '#ff7aa8'];
    const col = colors[frameTick];
    const txt = `GREAT  ${comboStr}`;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillText(txt, 2, 2);
    ctx.fillStyle = col;
    ctx.fillText(txt, 0, 0);
    // Subtle LED scanline strip overlay
    ctx.fillStyle = 'rgba(8, 12, 18, 0.35)';
    for (let sy = -14; sy <= 14; sy += 4) {
      ctx.fillRect(-115, sy, 230, 1.4);
    }
  } else if (styleId === 'wire') {
    ctx.font = '700 28px "Chakra Petch", sans-serif';
    const colors = ['#5ae6ff', '#ffffff', '#ff7b8a'];
    const txt = `GREAT ${comboStr}`;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.lineWidth = 5;
    ctx.strokeText(txt, 0, 0);
    ctx.strokeStyle = colors[frameTick];
    ctx.lineWidth = 2;
    ctx.strokeText(txt, 0, 0);
  } else if (styleId === 'metallicBlue') {
    ctx.font = '700 28px "Chakra Petch", sans-serif';
    const grad = ctx.createLinearGradient(0, -14, 0, 14);
    grad.addColorStop(0, frameTick === 0 ? '#ffffff' : '#d2f2ff');
    grad.addColorStop(0.5, '#59b8ff');
    grad.addColorStop(1, '#1c63b8');
    const txt = `GREAT ${comboStr}`;
    ctx.strokeStyle = 'rgba(6, 12, 22, 0.9)';
    ctx.lineWidth = 5;
    ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = grad;
    ctx.fillText(txt, 0, 0);
  } else if (styleId === 'smart') {
    ctx.font = '600 21px "Chakra Petch", sans-serif';
    const cols = ['#8be9ff', '#ffffff', '#ffdb8a'];
    const txt = `GREAT ${comboStr}`;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.lineWidth = 4;
    ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = cols[frameTick];
    ctx.fillText(txt, 0, 0);
  } else if (styleId === 'digital') {
    ctx.font = '700 26px "JetBrains Mono", monospace';
    const cols = ['#3effd8', '#ffffff', '#43b8ff'];
    const txt = `GREAT ${comboStr}`;
    ctx.shadowColor = cols[frameTick];
    ctx.shadowBlur = 8;
    ctx.strokeStyle = '#061218';
    ctx.lineWidth = 4.5;
    ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = cols[frameTick];
    ctx.fillText(txt, 0, 0);
  } else if (styleId === 'techno') {
    ctx.font = '700 29px "Chakra Petch", sans-serif';
    const cols = ['#ffda4a', '#5ce2ff', '#ffffff'];
    const txt = `GREAT ${comboStr}`;
    ctx.strokeStyle = '#0a0e14';
    ctx.lineWidth = 6;
    ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = cols[frameTick];
    ctx.fillText(txt, 0, 0);
  } else if (styleId === 'epolis') {
    ctx.font = '700 29px "Chakra Petch", sans-serif';
    const cols = ['#56ffe2', '#ffffff', '#63c6ff'];
    const txt = `GREAT ${comboStr}`;
    ctx.shadowColor = '#3de8ff';
    ctx.shadowBlur = 11;
    ctx.strokeStyle = '#07131d';
    ctx.lineWidth = 5;
    ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = cols[frameTick];
    ctx.fillText(txt, 0, 0);
  } else {
    // Default classic P-GREAT
    ctx.font = '700 29px "Chakra Petch", sans-serif';
    const wordCols = ['#6be8ff', '#fff06a', '#ff80a8'];
    const txt = `GREAT ${comboStr}`;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.lineWidth = 5.5;
    ctx.lineJoin = 'round';
    ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = wordCols[frameTick];
    ctx.fillText(txt, 0, 0);
  }

  ctx.restore();
}

/* ============================================================================
 * 5. TURNTABLE (턴테이블)
 * ========================================================================== */
export function drawTurntable(ctx, styleId, { cx, cy, r, angle, glow = 0 }) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer platter bezel shadow & scratch glow
  if (glow > 0.01) {
    ctx.save();
    ctx.shadowColor = '#ff5468';
    ctx.shadowBlur = 18 * glow;
    ctx.beginPath();
    ctx.arc(0, 0, r + 3, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 92, 108, ${0.8 * glow})`;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  // Rotate platter
  ctx.rotate(angle);

  // Base disc color by preset
  let outerCol = '#1c222d';
  let midCol = '#10141c';
  let rimCol = '#3b4659';
  let emblemCol = '#38d6f5';

  if (styleId === 'orange') {
    outerCol = '#e65b1c';
    midCol = '#b83c0c';
    rimCol = '#ff9a52';
    emblemCol = '#fff0d4';
  } else if (styleId === 'tran') {
    outerCol = '#1e2c42';
    midCol = '#141e2e';
    rimCol = '#58b4ff';
    emblemCol = '#ffda5c';
  } else if (styleId === 'delta') {
    outerCol = '#1b242c';
    midCol = '#0e141a';
    rimCol = '#4ee8ff';
    emblemCol = '#4ee8ff';
  } else if (styleId === 'gold') {
    outerCol = '#c99424';
    midCol = '#7a520d';
    rimCol = '#ffe184';
    emblemCol = '#fff6cc';
  } else if (styleId === 'shakunetsu') {
    outerCol = '#a81822';
    midCol = '#5c0910';
    rimCol = '#ff7252';
    emblemCol = '#ffd65c';
  } else if (styleId === 'resident') {
    outerCol = '#202632';
    midCol = '#101319';
    rimCol = '#8496ad';
    emblemCol = '#ff5e73';
  } else if (styleId === 'sparkle') {
    outerCol = '#183044';
    midCol = '#102030';
    rimCol = '#6ef0ff';
    emblemCol = '#ffe46b';
  }

  const discGrad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
  discGrad.addColorStop(0, midCol);
  discGrad.addColorStop(0.78, outerCol);
  discGrad.addColorStop(1, '#090c11');

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = discGrad;
  ctx.fill();

  ctx.strokeStyle = rimCol;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Vinyl groove circles
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (const gr of [0.82, 0.7, 0.58]) {
    ctx.beginPath();
    ctx.arc(0, 0, r * gr, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Style-specific emblem graphics
  if (styleId === 'delta') {
    ctx.strokeStyle = emblemCol;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
      const px = Math.cos(a) * (r * 0.64);
      const py = Math.sin(a) * (r * 0.64);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  } else if (styleId === 'shakunetsu') {
    ctx.fillStyle = 'rgba(255, 196, 68, 0.85)';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r * 0.25), Math.sin(a) * (r * 0.25));
      ctx.quadraticCurveTo(
        Math.cos(a + 0.38) * (r * 0.58),
        Math.sin(a + 0.38) * (r * 0.58),
        Math.cos(a + 0.15) * (r * 0.85),
        Math.sin(a + 0.15) * (r * 0.85)
      );
      ctx.lineTo(Math.cos(a - 0.1) * (r * 0.5), Math.sin(a - 0.1) * (r * 0.5));
      ctx.closePath();
      ctx.fill();
    }
  } else if (styleId === 'tran') {
    ctx.fillStyle = '#58b4ff';
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, a, a + 0.38);
      ctx.arc(0, 0, r * 0.42, a + 0.38, a, true);
      ctx.closePath();
      ctx.fill();
    }
  } else if (styleId === 'sparkle') {
    const cols = ['#56eeff', '#ff7bb0', '#ffe36b'];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (r * 0.56), Math.sin(a) * (r * 0.56), r * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Classic angular spoke marks so rotation is clearly legible
    ctx.fillStyle = emblemCol;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(r * 0.32, -2.5, r * 0.44, 5);
      ctx.restore();
    }
  }

  // Center spindle label & pin
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = '#0d1118';
  ctx.fill();
  ctx.strokeStyle = emblemCol;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = '#dce4ef';
  ctx.fill();

  ctx.restore();
}

/* ============================================================================
 * 6. LANE COVERS (레인커버)
 * ========================================================================== */
export function drawLaneCover(ctx, styleId, { x, y, w, h, kind, value }) {
  if (h <= 2) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Background fill & theme motifs
  if (styleId === 'black') {
    ctx.fillStyle = '#06080b';
    ctx.fillRect(x, y, w, h);
  } else if (styleId === 'lightning') {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#0c1824');
    g.addColorStop(0.5, '#13283c');
    g.addColorStop(1, '#0b141f');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(56, 214, 245, 0.25)';
    ctx.lineWidth = 2;
    for (let sx = -h; sx < w + h; sx += 28) {
      ctx.beginPath();
      ctx.moveTo(x + sx, y);
      ctx.lineTo(x + sx + h * 0.65, y + h);
      ctx.stroke();
    }
  } else if (styleId === 'red') {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#2a0910');
    g.addColorStop(1, '#120508');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255, 68, 86, 0.28)';
    ctx.fillRect(x, y + h * 0.45, w, 4);
  } else if (styleId === 'gold') {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#2b200a');
    g.addColorStop(0.5, '#463310');
    g.addColorStop(1, '#1c1406');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255, 212, 102, 0.22)';
    ctx.lineWidth = 1.5;
    for (let gx = 0; gx < w; gx += 24) {
      ctx.beginPath();
      ctx.moveTo(x + gx, y);
      ctx.lineTo(x + gx, y + h);
      ctx.stroke();
    }
  } else if (styleId === 'sinobuz') {
    ctx.fillStyle = '#18110c';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(244, 152, 64, 0.22)';
    ctx.lineWidth = 1;
    for (let sx = -h; sx < w + h; sx += 20) {
      ctx.beginPath();
      ctx.moveTo(x + sx, y);
      ctx.lineTo(x + sx + h, y + h);
      ctx.moveTo(x + sx + h, y);
      ctx.lineTo(x + sx, y + h);
      ctx.stroke();
    }
  } else if (styleId === 'epolis') {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#0a1c26');
    g.addColorStop(1, '#07121a');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(64, 240, 224, 0.2)';
    ctx.lineWidth = 1;
    for (let gy = y + 12; gy < y + h; gy += 16) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
  } else if (styleId === 'sparkle') {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#122234');
    g.addColorStop(0.5, '#19324a');
    g.addColorStop(1, '#101d2d');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    const stars = [
      [0.18, 0.35, '#5ae8ff'],
      [0.42, 0.62, '#ffe16b'],
      [0.74, 0.3, '#ff7bb0'],
      [0.86, 0.72, '#64ffbb'],
    ];
    for (const [rx, ry, col] of stars) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x + w * rx, y + h * ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Default brushed carbon-metal shutter
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#181e28');
    g.addColorStop(1, '#10141c');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    for (let gy = y + 4; gy < y + h; gy += 8) {
      ctx.fillRect(x, gy, w, 2);
    }
  }

  // Active metallic shutter edge rail
  const railColor =
    styleId === 'red'
      ? '#ff5a6b'
      : styleId === 'gold'
        ? '#f4c653'
        : styleId === 'sinobuz'
          ? '#f59842'
          : styleId === 'epolis'
            ? '#42f0de'
            : '#49d6f5';

  const railY = kind === 'sudden' ? y + h - 4 : y;
  ctx.fillStyle = '#2a3342';
  ctx.fillRect(x, railY, w, 4);
  ctx.fillStyle = railColor;
  ctx.fillRect(x, kind === 'sudden' ? y + h - 2 : y, w, 2);

  // Digital IIDX cover readout
  if (h >= 24 && typeof value === 'number') {
    const labelText = `${kind === 'sudden' ? 'SUD+' : 'LIFT'} ${value}`;
    const textY = kind === 'sudden' ? y + h - 14 : y + 16;
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.fillText(labelText, x + w / 2 + 1, textY + 1);
    ctx.fillStyle = kind === 'sudden' ? '#68f2c2' : '#ffd166';
    ctx.fillText(labelText, x + w / 2, textY);
  }

  ctx.restore();
}

/* ============================================================================
 * 7. FULL COMBO EFFECTS (풀콤보)
 * ========================================================================== */
export function drawFullCombo(ctx, styleId, { laneRect, judgeY, progress }) {
  const p = clamp01(progress);
  const alpha = p < 0.14 ? p / 0.14 : p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1;
  if (alpha <= 0.01) return;

  const cx = laneRect.x + laneRect.w / 2;
  const cy = laneRect.y + laneRect.h * 0.44;
  const ease = easeOutQuad(p);
  const geoScale = Math.min(1, laneRect.w / 340);
  const textScale = Math.min(1, laneRect.w / 250);

  const themes = {
    default: { primary: '#4fe2ff', secondary: '#ffffff', text: '#e8fbff' },
    red: { primary: '#ff485c', secondary: '#ffb088', text: '#ffe8eb' },
    happySky: { primary: '#56c2ff', secondary: '#b8f2ff', text: '#f0fbff' },
    gold: { primary: '#ffd24c', secondary: '#fff5b8', text: '#fff9db' },
    empress: { primary: '#ff6ba8', secondary: '#ffd0e6', text: '#fff0f7' },
    sinobuz: { primary: '#ff963c', secondary: '#ffe29c', text: '#fff5e0' },
    epolis: { primary: '#44ffe0', secondary: '#54b8ff', text: '#ebfffb' },
    sparkle: { primary: '#63e8ff', secondary: '#ff80b5', text: '#ffffff' },
  };

  const theme = themes[styleId] || themes.default;

  ctx.save();
  ctx.beginPath();
  ctx.rect(laneRect.x, laneRect.y, laneRect.w, laneRect.h);
  ctx.clip();

  // Radiant light pillars sweeping up from judgment line
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha * 0.55;
  const pillarGrad = ctx.createLinearGradient(0, judgeY, 0, laneRect.y);
  pillarGrad.addColorStop(0, theme.primary);
  pillarGrad.addColorStop(0.55, theme.secondary);
  pillarGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = pillarGrad;
  const colW = laneRect.w / 8;
  const colPad = Math.max(1.5, 4 * geoScale);
  for (let i = 0; i < 8; i++) {
    const wave = Math.sin(p * Math.PI * 2 + i * 0.55) * 0.2 + 0.8;
    const ph = laneRect.h * ease * wave;
    ctx.fillRect(laneRect.x + i * colW + colPad, judgeY - ph, colW - colPad * 2, ph);
  }

  // Style-specific geometric celebration
  ctx.globalAlpha = alpha * 0.88;
  if (styleId === 'sinobuz') {
    // Diagonal dual katana slashes across the playfield
    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = Math.max(2, 4 * textScale);
    const dy1 = 90 * geoScale;
    const dy2 = 75 * geoScale;
    ctx.beginPath();
    ctx.moveTo(laneRect.x - 10, cy + dy1);
    ctx.lineTo(laneRect.x + laneRect.w * ease + 10, cy - dy1);
    ctx.moveTo(laneRect.x + laneRect.w + 10, cy + dy2);
    ctx.lineTo(laneRect.x + laneRect.w * (1 - ease) - 10, cy - dy2);
    ctx.stroke();
  } else if (styleId === 'gold' || styleId === 'sparkle') {
    // Radiating firework sparks
    const palette =
      styleId === 'sparkle'
        ? ['#5ce8ff', '#ff7cb5', '#ffe15a', '#68ffb8']
        : ['#ffd24c', '#fff4b8', '#ffae38'];
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI * 2) / 16 + p * 0.4;
      const dist = (24 + ease * 135) * geoScale;
      const px = cx + Math.cos(a) * dist;
      const py = cy + Math.sin(a) * dist * 0.72;
      ctx.fillStyle = palette[i % palette.length];
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.6, 3.2 * textScale * (1 - p * 0.4)), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (styleId === 'epolis') {
    // Expanding holographic diamond frames
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = Math.max(1.5, 2.5 * textScale);
    for (let k = 0; k < 2; k++) {
      const r = (30 + ease * (110 + k * 42)) * geoScale;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.7);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r * 0.7);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.stroke();
    }
  } else {
    // Concentric expanding shockwave rings
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = Math.max(1.8, 3 * textScale);
    ctx.beginPath();
    ctx.arc(cx, cy, (24 + ease * 150) * geoScale, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Horizontal banner backdrop & FULL COMBO typography
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = alpha;
  const bandH = Math.round(54 * textScale);
  const bandPad = Math.round(24 * textScale);
  const bandGrad = ctx.createLinearGradient(laneRect.x, cy, laneRect.x + laneRect.w, cy);
  bandGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  bandGrad.addColorStop(0.18, 'rgba(8, 12, 18, 0.86)');
  bandGrad.addColorStop(0.82, 'rgba(8, 12, 18, 0.86)');
  bandGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(laneRect.x, cy - bandH / 2, laneRect.w, bandH);

  ctx.fillStyle = theme.primary;
  ctx.fillRect(laneRect.x + bandPad, cy - bandH / 2, laneRect.w - bandPad * 2, 2);
  ctx.fillRect(laneRect.x + bandPad, cy + bandH / 2 - 2, laneRect.w - bandPad * 2, 2);

  const scalePop = p < 0.16 ? 0.86 + (p / 0.16) * 0.14 : 1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scalePop * textScale, scalePop * textScale);
  ctx.font = '700 28px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = theme.primary;
  ctx.shadowBlur = 14;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
  ctx.lineWidth = 5;
  ctx.strokeText('FULL COMBO', 0, 0);
  ctx.fillStyle = theme.text;
  ctx.fillText('FULL COMBO', 0, 0);
  ctx.restore();

  ctx.restore();
}
