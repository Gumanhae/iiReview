/**
 * IIDX Gear Logical Geometry & Hotspot Layout
 * Coordinate space: 440 x 720
 */

export const GEAR_W = 440;
export const GEAR_H = 720;

export const FRAME_RECT = { x: 16, y: 14, w: 408, h: 692 };
export const LANE_RECT = { x: 28, y: 26, w: 384, h: 500 };
export const DECK_RECT = { x: 28, y: 534, w: 384, h: 160 };
export const TURNTABLE_CIRCLE = { cx: 92, cy: 612, r: 56 };

const LANE_DEFS = [
  { lane: 0, type: 'scratch', w: 72, label: 'SCR' },
  { lane: 1, type: 'white', w: 48, label: '1' },
  { lane: 2, type: 'blue', w: 40, label: '2' },
  { lane: 3, type: 'white', w: 48, label: '3' },
  { lane: 4, type: 'blue', w: 40, label: '4' },
  { lane: 5, type: 'white', w: 48, label: '5' },
  { lane: 6, type: 'blue', w: 40, label: '6' },
  { lane: 7, type: 'white', w: 48, label: '7' },
];

export const LANES = (() => {
  let cursorX = LANE_RECT.x;
  return LANE_DEFS.map((def) => {
    const lane = {
      ...def,
      x: cursorX,
      w: def.w,
      centerX: cursorX + def.w / 2,
    };
    cursorX += def.w;
    return lane;
  });
})();

function toPctRect(x, y, w, h, visible = true) {
  return {
    visible,
    px: { x, y, w, h },
    pct: {
      left: `${(x / GEAR_W) * 100}%`,
      top: `${(y / GEAR_H) * 100}%`,
      width: `${(w / GEAR_W) * 100}%`,
      height: `${(h / GEAR_H) * 100}%`,
    },
  };
}

export function getGearLayout(state) {
  const laneTopY = LANE_RECT.y;
  const laneBottomY = LANE_RECT.y + LANE_RECT.h;

  const suddenPx = state.suddenEnabled ? (state.suddenValue / 1000) * LANE_RECT.h : 0;
  const liftPx = state.liftEnabled ? (state.liftValue / 1000) * LANE_RECT.h : 0;

  const playableTopY = laneTopY + suddenPx;
  const judgeY = laneBottomY - liftPx;
  const playableH = Math.max(80, judgeY - playableTopY);
  const judgeTextY = playableTopY + playableH * 0.52;

  const laneX = LANE_RECT.x;
  const laneW = LANE_RECT.w;

  // Compute non-overlapping hotspot regions inside the gear
  const suddenHotspotH = state.suddenEnabled ? Math.max(26, suddenPx) : 26;
  const contentTopY = state.suddenEnabled ? playableTopY + 4 : laneTopY + 30;
  const contentH = Math.max(80, judgeY - contentTopY);

  const noteY = contentTopY + 2;
  const noteH = contentH * 0.34;

  const judgeHotspotY = contentTopY + contentH * 0.37;
  const judgeHotspotH = contentH * 0.24;

  const keyBeamY = contentTopY + contentH * 0.63;
  const keyBeamH = contentH * 0.20;

  const bombY = contentTopY + contentH * 0.85;
  const bombH = state.liftEnabled
    ? Math.max(22, judgeY - bombY - 2)
    : Math.max(28, judgeY - bombY + 6);

  const hotspots = {
    sudden: toPctRect(laneX, laneTopY, laneW, suddenHotspotH, true),
    note: toPctRect(laneX + 4, noteY, laneW - 8, noteH, true),
    judgeFont: toPctRect(
      laneX + laneW * 0.14,
      judgeHotspotY,
      laneW * 0.72,
      judgeHotspotH,
      true
    ),
    keyBeam: toPctRect(laneX + 4, keyBeamY, laneW - 8, keyBeamH, true),
    bomb: toPctRect(laneX + 4, bombY, laneW - 8, bombH, true),
    lift: toPctRect(laneX, judgeY, laneW, Math.max(26, liftPx), state.liftEnabled),
    turntable: toPctRect(30, 550, 124, 124, true),
  };

  return {
    gearW: GEAR_W,
    gearH: GEAR_H,
    frameRect: FRAME_RECT,
    laneRect: LANE_RECT,
    deckRect: DECK_RECT,
    turntable: TURNTABLE_CIRCLE,
    lanes: LANES,
    laneTopY,
    laneBottomY,
    suddenPx,
    liftPx,
    playableTopY,
    judgeY,
    playableH,
    judgeTextY,
    hotspots,
  };
}
