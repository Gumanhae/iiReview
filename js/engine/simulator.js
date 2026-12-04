/**
 * PreviewSimulator
 * Loops a 0 -> 7 (Scratch to Key 7) staircase sequence when idle or when
 * customizations change, driving notes, key presses, turntable spin,
 * key beams, explosions, judgment text, and Full Combo finale.
 */

const BASE_TRAVEL_MS = 560;
const NOTE_INTERVAL_MS = 165;
const KEY_PRESS_MS = 155;
const BEAM_DURATION_MS = 190;
const BOMB_DURATION_MS = 300;
const JUDGE_DURATION_MS = 680;
const FULL_COMBO_DURATION_MS = 1950;
const IDLE_PAUSE_MS = 550;

export class PreviewSimulator {
  constructor() {
    this.notes = [];
    this.beams = [];
    this.bombs = [];
    this.judge = null;
    this.fullCombo = null;
    this.keyPressUntil = new Array(8).fill(0);
    this.turntableAngle = 0;
    this.turntableVel = 0;
    this.scratchGlowUntil = 0;
    this.measureOffset = 0;
    this.lastNow = performance.now();
    this.cycleEndTime = 0;
    this.restart({ immediate: true });
  }

  restart({ immediate = false } = {}) {
    const now = performance.now();
    this.lastNow = now;
    this.beams = [];
    this.bombs = [];
    this.judge = null;
    this.fullCombo = null;
    this.keyPressUntil.fill(0);
    this.scratchGlowUntil = 0;

    // Short lead-in so notes appear descending right away
    const firstHitDelay = immediate ? 320 : 480;
    const firstHitTime = now + firstHitDelay;

    this.notes = [];
    for (let lane = 0; lane < 8; lane++) {
      this.notes.push({
        lane,
        hitTime: firstHitTime + lane * NOTE_INTERVAL_MS,
        hit: false,
      });
    }

    const lastHitTime = firstHitTime + 7 * NOTE_INTERVAL_MS;
    this.cycleEndTime = lastHitTime + FULL_COMBO_DURATION_MS + IDLE_PAUSE_MS;
  }

  update(nowMs, layout) {
    const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastNow) / 1000));
    this.lastNow = nowMs;

    // Scroll speed matches full 500px lane traversal over BASE_TRAVEL_MS
    const pxPerMs = layout.laneRect.h / BASE_TRAVEL_MS;
    this.measureOffset = (this.measureOffset + pxPerMs * dt * 1000) % 125;

    // Turntable platter physics: idle slow drift + spin burst when scratch hits
    const idleAngularSpeed = 0.25;
    this.turntableVel = this.turntableVel * Math.pow(0.08, dt);
    this.turntableAngle += (idleAngularSpeed + this.turntableVel) * dt;

    // Trigger note hits on schedule
    for (const note of this.notes) {
      if (!note.hit && nowMs >= note.hitTime) {
        note.hit = true;
        this.keyPressUntil[note.lane] = nowMs + KEY_PRESS_MS;

        this.beams.push({
          lane: note.lane,
          startTime: note.hitTime,
          duration: BEAM_DURATION_MS,
        });

        this.bombs.push({
          lane: note.lane,
          startTime: note.hitTime,
          duration: BOMB_DURATION_MS,
        });

        this.judge = {
          combo: note.lane + 1,
          startTime: note.hitTime,
          duration: JUDGE_DURATION_MS,
        };

        if (note.lane === 0) {
          this.turntableVel = 7.6;
          this.scratchGlowUntil = note.hitTime + 260;
        }

        if (note.lane === 7) {
          this.fullCombo = {
            startTime: note.hitTime,
            duration: FULL_COMBO_DURATION_MS,
          };
        }
      }
    }

    // Prune expired effects
    this.beams = this.beams.filter((b) => nowMs - b.startTime <= b.duration);
    this.bombs = this.bombs.filter((b) => nowMs - b.startTime <= b.duration);
    if (this.judge && nowMs - this.judge.startTime > this.judge.duration) {
      this.judge = null;
    }
    if (this.fullCombo && nowMs - this.fullCombo.startTime > this.fullCombo.duration) {
      this.fullCombo = null;
    }

    // Auto-restart continuous idle cycle
    if (nowMs >= this.cycleEndTime) {
      this.restart({ immediate: false });
    }

    // Build visible descending notes
    const activeNotes = [];
    for (const note of this.notes) {
      if (note.hit) continue;
      const y = layout.judgeY - (note.hitTime - nowMs) * pxPerMs;
      if (y >= layout.laneTopY - 24 && y <= layout.judgeY + 8) {
        activeNotes.push({ lane: note.lane, y });
      }
    }

    // Compute active hits count for live groove gauge feedback (44% -> 84%)
    let hitCount = 0;
    for (const n of this.notes) {
      if (n.hit) hitCount++;
    }
    const gaugePercent = 44 + hitCount * 5;

    return {
      nowMs,
      notes: activeNotes,
      beams: this.beams.map((b) => ({
        lane: b.lane,
        progress: Math.min(1, Math.max(0, (nowMs - b.startTime) / b.duration)),
      })),
      bombs: this.bombs.map((b) => ({
        lane: b.lane,
        progress: Math.min(1, Math.max(0, (nowMs - b.startTime) / b.duration)),
      })),
      judge: this.judge
        ? {
            combo: this.judge.combo,
            elapsedMs: nowMs - this.judge.startTime,
            progress: Math.min(1, Math.max(0, (nowMs - this.judge.startTime) / this.judge.duration)),
          }
        : null,
      fullCombo: this.fullCombo
        ? {
            progress: Math.min(
              1,
              Math.max(0, (nowMs - this.fullCombo.startTime) / this.fullCombo.duration)
            ),
          }
        : null,
      keyPressed: this.keyPressUntil.map((until) => nowMs < until),
      turntableAngle: this.turntableAngle,
      scratchGlow: nowMs < this.scratchGlowUntil ? (this.scratchGlowUntil - nowMs) / 260 : 0,
      gaugePercent,
      measureOffset: this.measureOffset,
    };
  }
}
