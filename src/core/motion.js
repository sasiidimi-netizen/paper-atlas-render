// PAPER ATLAS 4.0 — motion layer.
// Procedural, deterministic animation primitives for shots: people who walk with planted feet,
// crowds on lanes, weather particles, two-hand exchanges, doors that swing, stairs, and a clock
// whose hands actually turn. Canvas 2D only. No libraries, no assets, no per-frame random state:
// every primitive is a pure function of film time t, so a frame at t renders identically every run.
//
//   import * as M from './core/motion.js';
//
//   (figures: W.person({ action:'walk', walk: phase }) and W.walkers({ t, lanes }) in world.js —
//    the walk cycle itself lives in toon.js and was already there; this file only adds what was missing)
//   W.personOnPath({ t, path, speed, scale })         one figure travelling a path, cycle tied to distance
//   M.rain({ t, count, speed, slant, area })          M.snow(...)  M.fog(...)
//   M.hand({ x, y, angle, size })                     one forearm + hand
//   M.exchange({ t, at, dur, a, b, meet, item })      reach → take → hand over → hold
//   M.door({ x, y, w, h, open })                      hinged leaf, faked swing in perspective
//   M.openClosed({ t, at, openDur, holdDur, closeDur })  the 0..1 timeline a door needs
//   M.stairs({ x, y, steps, rise, run })              M.stairPath({ ... })  a walkable staircase
//   M.clock({ x, y, r, t, rate })                     hands that turn at a settable rate
//
// Scale comes from the frame, never from hard-coded pixels: unit() is frame height / 1080, so
// figure(1) is the same share of the picture at 1920x1080 and at 1080x1920.

import { ctx, W, H, clamp, lerp, rnd } from './lib.js';
import { color as C, getPalette } from './palette.js';
import { shadeOf } from './toon.js';

const TAU = Math.PI * 2;
export const unit = () => H / 1080;
/** Default walking-figure height in px, tied to frame height (190 px at 1080p). */
export const figure = (s = 1) => 190 * unit() * s;
const c01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const mix = (a, b, k) => {
  const pa = parseInt(String(a).replace('#', ''), 16), pb = parseInt(String(b).replace('#', ''), 16);
  if (!Number.isFinite(pa) || !Number.isFinite(pb)) return a;
  const ch = (sh) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, k));
  return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1);
};
const pick = (arr, n) => arr[Math.floor(rnd(n) * arr.length) % arr.length];

// ---------------------------------------------------------------- paths
export function pathLength(path) {
  let total = 0;
  for (let i = 1; i < path.length; i++) total += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  return total;
}

/** Point at distance d along a polyline, plus the facing that segment implies. */
export function pathSample(path, d, fallbackDir = 1) {
  if (path.length === 1) return { x: path[0][0], y: path[0][1], dir: fallbackDir };
  let acc = 0;
  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = path[i - 1], [x1, y1] = path[i];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (acc + len >= d || i === path.length - 1) {
      const u = len ? clamp((d - acc) / len, 0, 1) : 0;
      const dir = Math.abs(x1 - x0) > 0.5 ? Math.sign(x1 - x0) : fallbackDir;
      return { x: lerp(x0, x1, u), y: lerp(y0, y1, u), dir };
    }
    acc += len;
  }
  const last = path[path.length - 1];
  return { x: last[0], y: last[1], dir: fallbackDir };
}

// ---------------------------------------------------------------- weather
export function rain(o = {}) {
  const t = o.t ?? 0;
  const n = o.count ?? 170;
  const area = o.area || { x: -120, y: -140, w: W + 240, h: H + 200 };
  const speed = o.speed ?? 1500, slant = o.slant ?? 0.16, len = o.len ?? 34;
  const seed = o.seed ?? 1;
  ctx.save();
  ctx.strokeStyle = o.color || 'rgba(205,229,241,0.55)';
  ctx.lineWidth = o.thickness ?? Math.max(1, 1.8 * unit());
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const r1 = rnd(i * 3.71 + seed), r2 = rnd(i * 9.13 + seed * 3.7), r3 = rnd(i * 5.29 + seed * 7.1);
    const sp = speed * (0.72 + 0.56 * r1);
    const y = area.y + ((((r2 * area.h) + sp * t) % area.h) + area.h) % area.h;
    const x = area.x + ((((r1 * area.w) + sp * t * slant) % area.w) + area.w) % area.w;
    const L = len * (0.7 + 0.6 * r3);
    ctx.globalAlpha = (o.alpha ?? 0.55) * (0.45 + 0.55 * r3);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - slant * L, y + L); ctx.stroke();
  }
  ctx.restore();
}

export function snow(o = {}) {
  const t = o.t ?? 0;
  const n = o.count ?? 110;
  const area = o.area || { x: -80, y: -80, w: W + 160, h: H + 120 };
  const speed = o.speed ?? 90, sway = o.sway ?? 26, rMax = o.radius ?? 2.6;
  const seed = o.seed ?? 2;
  ctx.save();
  ctx.fillStyle = o.color || 'rgba(247,248,241,0.85)';
  for (let i = 0; i < n; i++) {
    const r1 = rnd(i * 2.37 + seed), r2 = rnd(i * 7.71 + seed * 5.1), r3 = rnd(i * 4.19 + seed * 2.3);
    const sp = speed * (0.6 + 0.8 * r1);
    const y = area.y + ((((r2 * area.h) + sp * t) % area.h) + area.h) % area.h;
    const x = area.x + ((((r1 * area.w) + Math.sin(t * 0.7 + i) * sway) % area.w) + area.w) % area.w;
    ctx.globalAlpha = (o.alpha ?? 0.85) * (0.5 + 0.5 * r3);
    ctx.beginPath(); ctx.arc(x, y, rMax * (0.5 + r3), 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/** Drifting haze bands: cheap volumetric depth for streets, halls and night air. */
export function fog(o = {}) {
  const t = o.t ?? 0;
  const bands = o.bands ?? 4, y = o.y ?? H * 0.55, height = o.height ?? H * 0.3;
  const speed = o.speed ?? 26, seed = o.seed ?? 3;
  ctx.save();
  for (let b = 0; b < bands; b++) {
    const yy = y + b * (height / bands) * 0.7;
    const drift = ((t * speed * (0.6 + 0.5 * rnd(b + seed)) + b * 220) % (W + 900)) - 450;
    const g = ctx.createLinearGradient(drift - 420, 0, drift + 420, 0);
    const a = (o.alpha ?? 0.3) * (0.55 + 0.45 * rnd(b * 3 + seed));
    g.addColorStop(0, `rgba(255,255,255,0)`);
    g.addColorStop(0.5, o.color || `rgba(220,232,238,${a.toFixed(3)})`);
    g.addColorStop(1, `rgba(255,255,255,0)`);
    ctx.fillStyle = g;
    ctx.fillRect(-100, yy, W + 200, height / bands);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- hands
/** One forearm and hand, drawn from the wrist out. angle 0 points the fingers to +x. */
export function hand(o = {}) {
  const { x = 0, y = 0, angle = 0, size = 90, skin = C('skinLight'), sleeve = C('blue'), grip = 0, open = 1, curlDir = 1, outline = C('inkDeep') } = o;
  const s = size;
  const curl = clamp(grip, 0, 1);
  const capsule = (x0, y0, x1, y1, w, fill) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineCap = 'round';
    ctx.strokeStyle = outline; ctx.lineWidth = w + Math.max(1.5, 0.022 * s); ctx.stroke();
    ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke();
  };
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // forearm and cuff
  ctx.beginPath();
  ctx.moveTo(-1.75 * s, -0.2 * s); ctx.lineTo(-0.3 * s, -0.15 * s);
  ctx.lineTo(-0.3 * s, 0.15 * s); ctx.lineTo(-1.75 * s, 0.2 * s); ctx.closePath();
  ctx.fillStyle = sleeve; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = Math.max(1.6, 0.026 * s); ctx.stroke();
  ctx.fillStyle = shadeOf(sleeve, 0.82);
  ctx.beginPath(); ctx.roundRect(-0.46 * s, -0.17 * s, 0.16 * s, 0.34 * s, 0.05 * s); ctx.fill(); ctx.stroke();
  // fingers, behind the palm's far edge: two joints each, so a finger reads as a finger and not a bead
  const fingers = [[-0.13, 0.36, 0.0], [-0.045, 0.4, 0.02], [0.045, 0.38, 0.01], [0.13, 0.29, -0.02]];
  fingers.forEach(([fy, len, spread], i) => {
    const base = 0.22 * s;
    const a = curlDir * (curl * (0.7 + i * 0.07) + spread) * (1 - 0.15 * (1 - open));
    const L = len * s * (1 - curl * 0.18);
    ctx.save();
    ctx.translate(base, fy * s); ctx.rotate(a);
    capsule(0, 0, L * 0.58, 0, 0.082 * s, skin);
    ctx.translate(L * 0.58, 0);
    ctx.rotate(curlDir * (0.1 + curl * 0.8));
    capsule(0, 0, L * 0.44, 0, 0.074 * s, skin);
    ctx.restore();
  });
  // palm
  ctx.beginPath(); ctx.roundRect(-0.26 * s, -0.17 * s, 0.5 * s, 0.34 * s, 0.12 * s);
  ctx.fillStyle = skin; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = Math.max(1.6, 0.024 * s); ctx.stroke();
  // thumb, on the near side: straighter than the fingers, with its own joint
  ctx.save();
  ctx.translate(0.02 * s, -0.17 * s); ctx.rotate(curlDir * (-0.95 + curl * 0.35));
  capsule(0, 0, 0.16 * s, 0, 0.098 * s, skin);
  ctx.translate(0.16 * s, 0);
  ctx.rotate(curlDir * (0.12 + curl * 0.55));
  capsule(0, 0, 0.11 * s, 0, 0.086 * s, skin);
  ctx.restore();
  // knuckle shading
  ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = outline;
  ctx.beginPath(); ctx.roundRect(0.1 * s, -0.16 * s, 0.18 * s, 0.32 * s, 0.08 * s); ctx.fill(); ctx.restore();
  ctx.restore();
}

/** A SIM card: the item in a hand-over. Pure drawing, size in px. */
export function propSIM(x, y, rot = 0, size = 60) {
  const s = size;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = C('paperLight'); ctx.strokeStyle = C('inkDeep'); ctx.lineWidth = Math.max(1.2, 0.03 * s);
  ctx.beginPath(); ctx.roundRect(-0.42 * s, -0.3 * s, 0.84 * s, 0.6 * s, 0.06 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C('goldLight');
  ctx.beginPath(); ctx.roundRect(-0.3 * s, -0.19 * s, 0.4 * s, 0.38 * s, 0.03 * s); ctx.fill();
  ctx.strokeStyle = C('gold'); ctx.lineWidth = Math.max(1, 0.014 * s);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-0.24 * s + i * 0.12 * s, -0.19 * s); ctx.lineTo(-0.24 * s + i * 0.12 * s, 0.19 * s); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-0.3 * s, 0.02 * s); ctx.lineTo(0.1 * s, 0.02 * s); ctx.stroke();
  ctx.restore();
}

/**
 * Two hands passing an object: approach → grip → transfer → withdraw, all from one timeline.
 * a = giver (from, rest), b = receiver (from, rest), meet = where the pass happens.
 * item: 'sim' | function (g, x, y, rot, size) that draws the object.
 */
export function exchange(o = {}) {
  const t = o.t ?? 0, at = o.at ?? 0, dur = o.dur ?? 3;
  const u = c01((t - at) / dur);
  const take = o.take ?? 0.46;
  const meet = o.meet || [W / 2, H / 2];
  const a = { from: [W * 0.1, H * 0.6], rest: [W * 0.02, H * 0.6], ...(o.a || {}) };
  const b = { from: [W * 0.9, H * 0.6], rest: [W * 0.98, H * 0.6], ...(o.b || {}) };
  const size = o.size ?? 100;
  const approach = easeIO(c01(u / Math.max(0.001, take)));
  const withdraw = easeIO(c01((u - take) / Math.max(0.001, 1 - take)));
  // the two hands stop either side of the meeting point, palm to palm, instead of on top of each other
  const gap = o.gap ?? size * 0.5;
  const dx = b.from[0] - a.from[0], dy = b.from[1] - a.from[1];
  const dl = Math.hypot(dx, dy) || 1;
  const ux = dx / dl, uy = dy / dl;
  const aMeet = [meet[0] - ux * gap, meet[1] - uy * gap];
  const bMeet = [meet[0] + ux * gap, meet[1] + uy * gap];
  const aPos = u <= take ? [lerp(a.from[0], aMeet[0], approach), lerp(a.from[1], aMeet[1], approach)]
                         : [lerp(aMeet[0], a.rest[0], withdraw), lerp(aMeet[1], a.rest[1], withdraw)];
  const bApproach = easeIO(c01((u - take * 0.15) / Math.max(0.001, take * 0.85)));
  const bPos = u <= take ? [lerp(b.from[0], bMeet[0], bApproach), lerp(b.from[1], bMeet[1], bApproach)]
                         : [lerp(bMeet[0], b.rest[0], withdraw), lerp(bMeet[1], b.rest[1], withdraw)];
  const gripA = (u < take - 0.1 ? 0 : u < take ? c01((u - (take - 0.1)) / 0.1) : 1 - c01((u - take) / 0.25)) * 0.5;
  const gripB = (u < take - 0.12 ? 0 : u < take ? c01((u - (take - 0.12)) / 0.12) * 0.9 : 1 - c01((u - take - 0.1) / 0.3)) * 0.55;
  const held = u >= take ? 'b' : 'a';
  const aAng = Math.atan2(aMeet[1] - aPos[1], aMeet[0] - aPos[0]);
  const bAng = Math.atan2(bMeet[1] - bPos[1], bMeet[0] - bPos[0]);
  const itemAngle = o.itemAngle ?? -0.08;
  const itemPos = held === 'a' ? [aPos[0] + Math.cos(aAng) * 0.5 * size, aPos[1] + Math.sin(aAng) * 0.5 * size]
                               : [bPos[0] + Math.cos(bAng) * 0.5 * size, bPos[1] + Math.sin(bAng) * 0.5 * size];
  const item = o.item;
  const drawItem = (x, y) => {
    if (!item) return;
    if (item === 'sim') propSIM(x, y, itemAngle, o.itemSize ?? 60);
    else if (typeof item === 'function') item(ctx, x, y, itemAngle, o.itemSize ?? 60);
  };
  // both hands, then the object on top: it stays visible in the grip instead of vanishing under a palm
  hand({ x: aPos[0], y: aPos[1], angle: aAng, size, grip: gripA, curlDir: 1, skin: a.skin || C('skinLight'), sleeve: a.sleeve || C('blue') });
  hand({ x: bPos[0], y: bPos[1], angle: bAng, size, grip: gripB, curlDir: -1, skin: b.skin || C('skin'), sleeve: b.sleeve || C('red') });
  drawItem(itemPos[0], itemPos[1]);
  return { u, held, aPos, bPos, itemPos };
}

// ---------------------------------------------------------------- door
/** A hinged door that swings open, faked in perspective: the leaf shortens and darkens as it turns. */
export function door(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, w = o.w ?? 200, h = o.h ?? 380;
  const open = clamp(o.open ?? 0, 0, 1);
  const hingeRight = o.hinge === 'right';
  const leaf = o.leaf || C('glassDeep'), frame = o.frame || C('glassFrame');
  const interior = o.interior || C('screenDark');
  const ink = C('inkDeep');
  const theta = open * (Math.PI / 2) * 0.92;
  const left = x - w / 2, top = y - h;
  // the opening: dark room behind, with light spilling out as the door opens
  ctx.save();
  ctx.fillStyle = interior;
  ctx.fillRect(left, top, w, h);
  const g = ctx.createLinearGradient(0, top, 0, y);
  g.addColorStop(0, `rgba(255,214,150,${0.06 + 0.16 * open})`);
  g.addColorStop(1, `rgba(255,214,150,${0.02 + 0.1 * open})`);
  ctx.fillStyle = g; ctx.fillRect(left, top, w, h);
  if (o.interiorDetail) o.interiorDetail(ctx, left, top, w, h);
  // frame
  ctx.strokeStyle = frame; ctx.lineWidth = Math.max(4, w * 0.06);
  ctx.strokeRect(left, top, w, h);
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.4, w * 0.012);
  ctx.strokeRect(left, top, w, h);
  // the leaf: hinge edge stays put, free edge travels with cos(theta) and gains height (closer to us)
  const hingeX = hingeRight ? left + w : left;
  const freeX = hingeX + (hingeRight ? -1 : 1) * w * Math.cos(theta);
  const near = Math.sin(theta);                    // 0 closed, 1 fully open toward the viewer
  const scaleY = 1 + 0.05 * near;
  const lift = -0.012 * h * near;
  const lw = Math.abs(freeX - hingeX) || w * 0.02;
  ctx.save();
  ctx.translate(hingeX, y);
  const leafPath = new Path2D();
  leafPath.moveTo(0, lift);
  leafPath.lineTo(hingeRight ? -lw : lw, lift);
  leafPath.lineTo(hingeRight ? -lw : lw, -h * scaleY + lift);
  leafPath.lineTo(0, -h);
  leafPath.closePath();
  const leafFill = mix(leaf, interior, near * 0.45);
  ctx.fillStyle = leafFill; ctx.fill(leafPath);
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.4, w * 0.012); ctx.stroke(leafPath);
  // glazing inside the leaf, shrinking with the swing
  if (o.glass !== false) {
    const pad = 0.14 * lw;
    ctx.fillStyle = mix(C('glassLight'), interior, 0.25 + near * 0.4);
    ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.roundRect(Math.min(0, hingeRight ? -lw : lw) + pad, -h * 0.88 + lift, lw - pad * 2, h * 0.62, w * 0.02); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = mix(C('whiteWarm'), interior, near * 0.5); ctx.lineWidth = Math.max(1.2, w * 0.014);
    ctx.beginPath(); ctx.roundRect(Math.min(0, hingeRight ? -lw : lw) + pad, -h * 0.88 + lift, lw - pad * 2, h * 0.62, w * 0.02); ctx.stroke();
  }
  // handle on the free edge
  const hx = (hingeRight ? -lw : lw) - (hingeRight ? -1 : 1) * w * 0.08;
  ctx.fillStyle = C('yellowLight'); ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, w * 0.01);
  ctx.beginPath(); ctx.arc(hx, -h * 0.46 + lift, Math.max(2, w * 0.028), 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  // threshold
  ctx.fillStyle = C('trim'); ctx.fillRect(left - w * 0.05, y, w * 1.1, Math.max(2, h * 0.02));
  ctx.restore();
  return { left, top, w, h, open };
}

/** 0..1 door-open amount for a timeline: opens, holds, closes. */
export function openClosed(o = {}) {
  const t = o.t ?? 0, at = o.at ?? 0;
  const openDur = o.openDur ?? 1.1, holdDur = o.holdDur ?? 2.2, closeDur = o.closeDur ?? 1.1;
  const u = t - at;
  if (u <= 0) return 0;
  if (u < openDur) return easeIO(u / openDur);
  if (u < openDur + holdDur) return 1;
  if (u < openDur + holdDur + closeDur) return 1 - easeIO((u - openDur - holdDur) / closeDur);
  return 0;
}

// ---------------------------------------------------------------- stairs
/** A profile staircase: each tread is a solid block rising from the ground. */
export function stairs(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, steps = o.steps ?? 6;
  const rise = o.rise ?? 34, run = o.run ?? 54, dir = o.dir ?? 1;
  const tread = o.tread || C('stone');
  const ink = C('inkDeep');
  ctx.save();
  for (let i = 0; i < steps; i++) {
    const sx = x + dir * i * run, top = y - (i + 1) * rise;
    ctx.fillStyle = i % 2 ? shadeOf(tread, 0.95) : tread;
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.4, rise * 0.05);
    ctx.beginPath();
    if (dir > 0) ctx.rect(sx, top, run, y - top); else ctx.rect(sx - run, top, run, y - top);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = shadeOf(tread, 1.16); ctx.lineWidth = Math.max(1.2, rise * 0.07);
    ctx.beginPath();
    if (dir > 0) { ctx.moveTo(sx + 1, top + 1); ctx.lineTo(sx + run - 1, top + 1); }
    else { ctx.moveTo(sx - run + 1, top + 1); ctx.lineTo(sx - 1, top + 1); }
    ctx.stroke();
  }
  ctx.restore();
  return { x, y, steps, rise, run, dir };
}

/** A walkable polyline over a staircase: the figure lands on each tread, then rises. */
export function stairPath(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, steps = o.steps ?? 6;
  const rise = o.rise ?? 34, run = o.run ?? 54, dir = o.dir ?? 1;
  const pts = [[x - dir * run * 0.9, y]];
  for (let i = 0; i < steps; i++) {
    pts.push([x + dir * (i * run + run * 0.5), y - (i + 1) * rise]);
    pts.push([x + dir * (i + 1) * run, y - (i + 1) * rise]);
  }
  return pts;
}

// ---------------------------------------------------------------- clock
/** A wall clock whose hands really turn: rate is a multiplier on real time (1 = real clock). */
export function clock(o = {}) {
  const x = o.x ?? W / 2, y = o.y ?? H / 2, r = o.r ?? 160;
  const t = o.t ?? 0, rate = o.rate ?? 1;
  const face = o.face || C('whiteCool'), rim = o.rim || C('metalDark'), ink = o.ink || C('inkDeep');
  const secs = (o.second0 ?? 0) + t * rate;
  const mins = (o.minute0 ?? 12) + secs / 60;
  const hours = (o.hour0 ?? 10) + mins / 60;
  const ang = (v) => ((v % 1) + 1) % 1 * TAU - Math.PI / 2;
  ctx.save();
  // drop shadow and rim
  ctx.fillStyle = 'rgba(20,34,44,0.22)';
  ctx.beginPath(); ctx.ellipse(x + r * 0.06, y + r * 0.09, r * 1.02, r * 1.02, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = face; ctx.beginPath(); ctx.arc(x, y, r * 0.9, 0, TAU); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.5, r * 0.014);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.9, 0, TAU); ctx.stroke();
  // hour ticks
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU - Math.PI / 2;
    const long = i % 3 === 0;
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.5, r * (long ? 0.05 : 0.03));
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74);
    ctx.lineTo(x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84);
    ctx.stroke();
  }
  const handShape = (a, len, wide, col, tail = 0.16) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = col; ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.2, r * 0.012);
    ctx.beginPath();
    ctx.moveTo(-len * tail, -wide); ctx.lineTo(len, -wide * 0.42); ctx.lineTo(len, wide * 0.42); ctx.lineTo(-len * tail, wide);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  };
  handShape(ang(hours), r * 0.5, r * 0.055, o.hourColor || C('inkDeep'));
  handShape(ang(mins), r * 0.74, r * 0.042, o.minuteColor || C('inkDeep'));
  if (o.showSecond !== false) handShape(ang(secs / 60), r * 0.82, r * 0.016, o.secondColor || C('red'), 0.2);
  ctx.fillStyle = C('goldLight'); ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, r * 0.012);
  ctx.beginPath(); ctx.arc(x, y, r * 0.055, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  return { hours, mins, secs };
}
