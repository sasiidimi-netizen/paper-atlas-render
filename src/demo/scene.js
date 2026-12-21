// Paper Atlas motion demo — the rainy street set, shared by the wide, clock and doorway shots.
// Everything here is deterministic: the only input is film time t.
import { ctx, W, H, TAU, clamp, lerp, rnd } from '../core/lib.js';
import { color as C } from '../core/palette.js';
import * as W3 from '../core/world.js';
import * as M from '../core/motion.js';

export const GROUND = H * 0.66;          // kerb line: where the road meets the pavement
export const SHOP = { x: W * 0.63, w: W * 0.30, h: H * 0.30 };

/** True when the active palette is a night palette (dark sky). The set adapts to it. */
export function isNight() {
  const hex = C('skyTop').replace('#', '');
  const r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) < 90;
}

const rr = (x, y, w, h, r, fill, stroke, sw) => {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw || 2; ctx.stroke(); }
};

export function sky(t) {
  const g = ctx.createLinearGradient(0, -H * 0.1, 0, H * 0.62);
  g.addColorStop(0, C('skyTop'));
  g.addColorStop(0.62, C('skyDeep'));
  g.addColorStop(1, C('skyBottom'));
  ctx.fillStyle = g; ctx.fillRect(-200, -H * 0.2, W + 400, H * 0.85);
  // clouds drift slowly: ambient motion with no camera
  for (let i = 0; i < 4; i++) W3.cloud(W * (0.12 + i * 0.26), H * (0.1 + rnd(i + 3) * 0.12), 0.75 + rnd(i + 7) * 0.5, 0);
  if (isNight()) {
    ctx.save(); ctx.globalAlpha = 0.5;
    for (let i = 0; i < 26; i++) { ctx.fillStyle = C('cloudHighlight'); ctx.fillRect(rnd(i * 3.3) * W, rnd(i * 7.1) * H * 0.3, 2, 2); }
    ctx.restore();
  } else {
    // a pale sun behind the cloud bank
    const sx = W * 0.82, sy = H * 0.16;
    const halo = ctx.createRadialGradient(sx, sy, 10, sx, sy, H * 0.3);
    halo.addColorStop(0, 'rgba(255,246,214,0.85)'); halo.addColorStop(0.4, 'rgba(255,236,180,0.28)'); halo.addColorStop(1, 'rgba(255,236,180,0)');
    ctx.fillStyle = halo; ctx.fillRect(sx - H * 0.3, sy - H * 0.3, H * 0.6, H * 0.6);
    ctx.fillStyle = C('sun'); ctx.beginPath(); ctx.arc(sx, sy, H * 0.045, 0, TAU); ctx.fill();
  }
}

export function cityLine(t) {
  W3.cityBlock({ horizon: H * 0.56, seed: 11, count: 11, minH: H * 0.1, maxH: H * 0.24 });
  // pavement and kerb
  ctx.fillStyle = C('sidewalk'); ctx.fillRect(-100, H * 0.56, W + 200, H * 0.1);
  ctx.fillStyle = C('curb'); ctx.fillRect(-100, H * 0.645, W + 200, H * 0.015);
  // road with a wet sheen
  const g = ctx.createLinearGradient(0, GROUND, 0, H);
  g.addColorStop(0, C('roadLight')); g.addColorStop(0.35, C('road'));
  g.addColorStop(1, isNight() ? C('inkDeep') : C('road'));
  ctx.fillStyle = g; ctx.fillRect(-100, GROUND, W + 200, H - GROUND + 40);
  // kerb shadow: the road falls away from the pavement
  const kerb = ctx.createLinearGradient(0, GROUND, 0, GROUND + H * 0.06);
  const ka = isNight() ? 0.45 : 0.2;
  kerb.addColorStop(0, `rgba(0,0,0,${ka})`); kerb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = kerb; ctx.fillRect(-100, GROUND, W + 200, H * 0.06);
  // pale sky reflection lying on the wet road
  if (!isNight()) {
    const sheen = ctx.createLinearGradient(0, GROUND, 0, H * 0.92);
    sheen.addColorStop(0, 'rgba(196,224,232,0.30)'); sheen.addColorStop(1, 'rgba(196,224,232,0)');
    ctx.fillStyle = sheen; ctx.fillRect(-100, GROUND, W + 200, H * 0.3);
  }
}

export function lamp(t, x = W * 0.2, baseY = H * 0.63) {
  ctx.save();
  ctx.strokeStyle = C('metalDark'); ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - H * 0.34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, baseY - H * 0.34); ctx.quadraticCurveTo(x + 18, baseY - H * 0.38, x + 46, baseY - H * 0.36); ctx.stroke();
  ctx.fillStyle = C('metalDark');
  ctx.beginPath(); ctx.ellipse(x + 46, baseY - H * 0.345, 26, 14, 0, 0, TAU); ctx.fill();
  if (isNight()) {
    const g = ctx.createRadialGradient(x + 46, baseY - H * 0.35, 4, x + 46, baseY - H * 0.35, 190);
    g.addColorStop(0, 'rgba(255,224,160,0.55)'); g.addColorStop(0.45, 'rgba(255,196,110,0.16)'); g.addColorStop(1, 'rgba(255,196,110,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 160, baseY - H * 0.35 - 190, 400, 380);
  }
  ctx.fillStyle = isNight() ? C('warmLight') : C('metalLight');
  ctx.beginPath(); ctx.ellipse(x + 46, baseY - H * 0.348, 18, 9, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

export function shop(t, o = {}) {
  const { x, w, h } = SHOP;
  const top = GROUND - h - 6;
  const left = x - w / 2, right = x + w / 2;
  // wall, parapet and pilasters
  const wall = ctx.createLinearGradient(left, top, right, GROUND);
  wall.addColorStop(0, C('masonryLight')); wall.addColorStop(0.5, C('wallWarm')); wall.addColorStop(1, C('wallShadow'));
  ctx.fillStyle = wall; ctx.fillRect(left, top, w, h + 6);
  ctx.strokeStyle = C('wallOutline'); ctx.lineWidth = 3; ctx.strokeRect(left, top, w, h + 6);
  rr(left - 10, top - 16, w + 20, 22, 4, C('roof'), C('roofDark'), 3);
  // sign board: three bars, no words
  rr(left + w * 0.08, top + 18, w * 0.84, 42, 6, C('red'), C('redDark'), 3);
  ctx.fillStyle = C('whiteWarm');
  for (let i = 0; i < 3; i++) ctx.fillRect(left + w * 0.16 + i * w * 0.24, top + 32, w * 0.16, 14);
  // big lit window: warm interior, shelves and a counter silhouette
  const winX = left + w * 0.06, winY = top + 78, winW = w * 0.56, winH = h * 0.62;
  const ga = isNight() ? 0.55 : 0.24, gb = isNight() ? 0.18 : 0.08;
  const glow = ctx.createRadialGradient(winX + winW / 2, winY + winH / 2, 20, winX + winW / 2, winY + winH / 2, winW * 1.1);
  glow.addColorStop(0, `rgba(255,214,150,${ga})`); glow.addColorStop(0.5, `rgba(255,186,110,${gb})`); glow.addColorStop(1, 'rgba(255,186,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(winX - 200, winY - 200, winW + 400, winH + 400);
  const interior = ctx.createLinearGradient(0, winY, 0, winY + winH);
  interior.addColorStop(0, C('windowWarm')); interior.addColorStop(0.7, C('warm')); interior.addColorStop(1, C('fire'));
  rr(winX, winY, winW, winH, 4, interior, C('glassFrame'), 5);
  ctx.save(); ctx.beginPath(); ctx.roundRect(winX, winY, winW, winH, 4); ctx.clip();
  // shelves with goods
  for (let r = 0; r < 3; r++) {
    const sy = winY + winH * (0.3 + r * 0.22);
    ctx.fillStyle = 'rgba(90,50,26,0.55)'; ctx.fillRect(winX, sy, winW, 7);
    for (let i = 0; i < 7; i++) {
      const bx = winX + 12 + i * (winW - 24) / 7;
      ctx.fillStyle = [C('red'), C('blue'), C('green'), C('yellowLight'), C('teal')][(i + r) % 5];
      ctx.globalAlpha = 0.85; ctx.fillRect(bx, sy - 26 - (i % 3) * 4, 14, 24 + (i % 3) * 4); ctx.globalAlpha = 1;
    }
  }
  // a figure behind the counter, standing still
  const sway = 0;
  ctx.fillStyle = 'rgba(60,36,24,0.62)';
  ctx.beginPath(); ctx.arc(winX + winW * 0.26 + sway, winY + winH * 0.42, winH * 0.09, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.roundRect(winX + winW * 0.16 + sway, winY + winH * 0.5, winW * 0.2, winH * 0.32, 10); ctx.fill();
  ctx.fillStyle = 'rgba(70,42,26,0.75)'; ctx.fillRect(winX + winW * 0.1, winY + winH * 0.8, winW * 0.34, winH * 0.2);
  // glass reflection sweep
  ctx.globalAlpha = 0.16; ctx.fillStyle = C('cloudHighlight');
  ctx.beginPath(); ctx.moveTo(winX + winW * 0.1, winY); ctx.lineTo(winX + winW * 0.34, winY); ctx.lineTo(winX + winW * 0.1, winY + winH); ctx.lineTo(winX, winY + winH); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
  // window mullions
  ctx.strokeStyle = C('glassFrame'); ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(winX + winW / 2, winY); ctx.lineTo(winX + winW / 2, winY + winH); ctx.stroke();
  ctx.strokeRect(winX, winY, winW, winH);
  // warm light spilling onto the pavement
  const spill = ctx.createRadialGradient(winX + winW / 2, GROUND, 10, winX + winW / 2, GROUND, winW * 0.9);
  const sa = isNight() ? 0.35 : 0.14;
  spill.addColorStop(0, `rgba(255,205,140,${sa})`); spill.addColorStop(1, 'rgba(255,205,140,0)');
  ctx.fillStyle = spill; ctx.fillRect(winX - 120, GROUND - 30, winW + 240, H * 0.2);
  return { left, right, top, doorX: right - w * 0.16, winX, winY, winW, winH };
}

/** Two steps up to the shop door, and the door itself. */
export function doorway(t, o = {}) {
  const { x, w, h } = SHOP;
  const doorX = SHOP.x + w * 0.34;
  const stepRise = H * 0.016, stepRun = w * 0.07;
  const doorW = w * 0.15, doorH = h * 0.72;
  const doorBase = GROUND - stepRise * 2;
  // recessed reveal around the door
  rr(doorX - doorW * 0.62, doorBase - doorH - 10, doorW * 1.24, doorH + 12, 4, C('wallShadow'), C('wallOutline'), 3);
  M.stairs({ x: doorX - doorW * 0.7, y: GROUND + 2, steps: 2, rise: stepRise, run: stepRun, dir: 1, tread: C('stone') });
  const open = o.open ?? 0;
  M.door({
    x: doorX, y: doorBase, w: doorW, h: doorH, open, hinge: 'left', glass: true,
    leaf: C('glassDeep'), frame: C('glassFrame'), interior: C('woodDark'),
    interiorDetail: (g, l, tp, w2, h2) => {
      // warm room behind the door: a back wall, a counter edge and a hanging bulb
      const room = g.createLinearGradient(0, tp, 0, tp + h2);
      room.addColorStop(0, 'rgba(255,196,120,0.55)'); room.addColorStop(0.55, 'rgba(190,110,60,0.35)'); room.addColorStop(1, 'rgba(60,34,24,0.6)');
      g.fillStyle = room; g.fillRect(l, tp, w2, h2);
      g.fillStyle = 'rgba(90,52,30,0.75)'; g.fillRect(l, tp + h2 * 0.72, w2, h2 * 0.28);
      g.fillStyle = 'rgba(255,236,190,0.9)';
      g.beginPath(); g.arc(l + w2 * 0.5, tp + h2 * 0.16, w2 * 0.06, 0, TAU); g.fill();
    },
  });
  // light spilling out onto the wet pavement as the door opens
  if (open > 0.02) {
    const g = ctx.createLinearGradient(0, doorBase, 0, GROUND + H * 0.06);
    g.addColorStop(0, `rgba(255,205,140,${0.3 * open})`); g.addColorStop(1, 'rgba(255,205,140,0)');
    ctx.fillStyle = g; ctx.fillRect(doorX - doorW, doorBase, doorW * 2, H * 0.07);
  }
  return { doorX, doorBase, doorW, doorH, stepRise, stepRun };
}

export function rain(t, o = {}) {
  const col = isNight() ? 'rgba(205,229,241,0.55)' : 'rgba(92,120,144,0.8)';
  M.rain({ t, count: o.count ?? 230, area: { x: -100, y: -120, w: W + 200, h: H + 200 }, speed: 1750, slant: 0.13, len: 38, thickness: 2.8, alpha: 0.8, color: col });
  // a second, slower, thinner layer for depth
  M.rain({ t: t * 0.7, count: 120, area: { x: -100, y: -120, w: W + 200, h: H + 200 }, speed: 900, slant: 0.1, len: 22, thickness: 1.8, alpha: 0.45, seed: 7, color: col });
}

export function wetRoad(t, o = {}) {
  // soft vertical light smears under the warm sources, breathing with the rain
  ctx.save();
  const cols = [[SHOP.x - SHOP.w * 0.12, 0.5, 0.16], [SHOP.x + SHOP.w * 0.16, 0.42, 0.13], [W * 0.2 + 46, 0.3, 0.09]];
  for (const [x, strength, wide] of cols) {
    for (let i = 0; i < 5; i++) {
      const y = GROUND + 4 + i * H * 0.055;
      const w = W * (wide + i * 0.012);
      const wob = Math.sin(t * 2.2 + i * 1.3) * 10;
      const g = ctx.createLinearGradient(x - w / 2 + wob, 0, x + w / 2 + wob, 0);
      const a = strength * (0.5 - i * 0.07) * (isNight() ? 1 : 0.8);
      g.addColorStop(0, 'rgba(255,206,140,0)');
      g.addColorStop(0.5, `rgba(255,206,140,${a.toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,206,140,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - w / 2 + wob, y, w, H * 0.05);
    }
  }
  ctx.restore();
}

export function haze(t) {
  M.fog({ t, y: H * 0.5, height: H * 0.2, alpha: 0.16, bands: 4, speed: 20, color: 'rgba(190,214,228,0.16)' });
}

// ---------------------------------------------------------------- the inside of the shop
// The hand-over happens here: cream wall, a shelf of goods, a window with a slice of the wet
// street behind it, a hanging lamp and the counter. No motion of its own except the rain outside.
export function shopInterior(t) {
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, C('wallLight')); wall.addColorStop(0.62, C('trimLight')); wall.addColorStop(1, C('wallStone'));
  ctx.fillStyle = wall; ctx.fillRect(-100, -100, W + 200, H + 200);
  // dado rail and lower panelling
  const dado = H * 0.66;
  ctx.fillStyle = C('woodLight'); ctx.fillRect(-100, dado, W + 200, H - dado + 100);
  ctx.fillStyle = C('wood'); ctx.fillRect(-100, dado, W + 200, H * 0.012);
  ctx.save(); ctx.globalAlpha = 0.18; ctx.strokeStyle = C('woodDark'); ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const x = -60 + i * (W + 120) / 9;
    ctx.beginPath(); ctx.moveTo(x, dado + H * 0.05); ctx.lineTo(x, H); ctx.stroke();
  }
  ctx.restore();
  // the window: a slice of the street, with rain on the glass
  const wx = W * 0.055, wy = H * 0.13, ww = W * 0.34, wh = H * 0.42;
  const outside = ctx.createLinearGradient(0, wy, 0, wy + wh);
  outside.addColorStop(0, C('skyBottom')); outside.addColorStop(0.55, C('skyDeep')); outside.addColorStop(1, C('roadLight'));
  rr(wx, wy, ww, wh, 6, outside, C('glassFrame'), 10);
  ctx.save(); ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 6); ctx.clip();
  // rooftops of the street opposite
  for (let i = 0; i < 5; i++) {
    const bx = wx + i * ww / 4.4, bh = wh * (0.3 + rnd(i + 2) * 0.28);
    ctx.fillStyle = i % 2 ? C('wallBlue') : C('wallStone');
    ctx.fillRect(bx, wy + wh - bh, ww / 4.6, bh);
    ctx.fillStyle = C('glassLight');
    for (let k = 0; k < 3; k++) ctx.fillRect(bx + 8 + k * 22, wy + wh - bh + 14, 10, 12);
  }
  M.rain({ t, count: 90, area: { x: wx, y: wy, w: ww, h: wh }, speed: 900, slant: 0.1, len: 20, thickness: 1.4, alpha: 0.35, color: 'rgba(120,150,170,0.6)', seed: 21 });
  ctx.restore();
  // glazing bars
  ctx.strokeStyle = C('glassFrame'); ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx, wy + wh * 0.55); ctx.lineTo(wx + ww, wy + wh * 0.55); ctx.stroke();
  ctx.strokeRect(wx, wy, ww, wh);
  // shelf unit on the right, with goods
  const sx = W * 0.5, sw = W * 0.42, sTop = H * 0.16;
  ctx.fillStyle = C('woodLight'); ctx.fillRect(sx, sTop, sw, H * 0.46);
  ctx.strokeStyle = C('woodDark'); ctx.lineWidth = 5; ctx.strokeRect(sx, sTop, sw, H * 0.46);
  for (let r = 0; r < 3; r++) {
    const sy = sTop + H * 0.1 + r * H * 0.13;
    ctx.fillStyle = C('wood'); ctx.fillRect(sx + 6, sy, sw - 12, 9);
    const tones = [C('red'), C('blue'), C('green'), C('yellowLight'), C('teal'), C('brick')];
    for (let i = 0; i < 6; i++) {
      const bw = 26 + rnd(i * 3 + r) * 16, bh = 34 + rnd(i * 7 + r) * 30;
      ctx.fillStyle = tones[(i + r) % tones.length];
      ctx.fillRect(sx + 22 + i * (sw - 44) / 6, sy - bh, bw, bh);
      ctx.strokeStyle = 'rgba(20,35,49,0.25)'; ctx.lineWidth = 2;
      ctx.strokeRect(sx + 22 + i * (sw - 44) / 6, sy - bh, bw, bh);
    }
  }
  // hanging lamp over the counter
  const lx = W * 0.42, ly = H * 0.06;
  ctx.strokeStyle = C('metalDark'); ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(lx, -20); ctx.lineTo(lx, ly); ctx.stroke();
  ctx.fillStyle = C('metalDark');
  ctx.beginPath(); ctx.moveTo(lx - 46, ly + 30); ctx.lineTo(lx + 46, ly + 30); ctx.lineTo(lx + 22, ly); ctx.lineTo(lx - 22, ly); ctx.closePath(); ctx.fill();
  const halo = ctx.createRadialGradient(lx, ly + 36, 8, lx, ly + 36, H * 0.5);
  halo.addColorStop(0, 'rgba(255,240,196,0.75)'); halo.addColorStop(0.4, 'rgba(255,226,164,0.26)'); halo.addColorStop(1, 'rgba(255,226,164,0)');
  ctx.fillStyle = halo; ctx.fillRect(lx - H * 0.5, ly - 20, H, H);
  ctx.fillStyle = C('warmLight');
  ctx.beginPath(); ctx.ellipse(lx, ly + 34, 16, 9, 0, 0, TAU); ctx.fill();
  return { wx, wy, ww, wh, sx, sw, sTop, lampX: lx };
}

/** The counter slab, drawn last so hands and props can sit on it. */
export function counter(y, o = {}) {
  ctx.fillStyle = C('woodLight'); ctx.fillRect(-100, y, W + 200, H - y + 100);
  ctx.fillStyle = C('paperLight'); ctx.fillRect(-100, y, W + 200, H * 0.018);
  ctx.fillStyle = C('wood'); ctx.fillRect(-100, y + H * 0.018, W + 200, H * 0.022);
  ctx.save(); ctx.globalAlpha = 0.14; ctx.strokeStyle = C('woodDark'); ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const yy = y + H * 0.055 + i * H * 0.016;
    ctx.beginPath(); ctx.moveTo(-100, yy); ctx.bezierCurveTo(W * 0.3, yy + 5, W * 0.66, yy - 4, W + 100, yy + 3); ctx.stroke();
  }
  ctx.restore();
  // the counter's shadow against the panelling
  const sh = ctx.createLinearGradient(0, y - H * 0.05, 0, y);
  sh.addColorStop(0, 'rgba(60,40,24,0)'); sh.addColorStop(1, 'rgba(60,40,24,0.22)');
  ctx.fillStyle = sh; ctx.fillRect(-100, y - H * 0.05, W + 200, H * 0.05);
}

/** What a street has by day: an edge line, lane dashes, a drain, and a parked truck or two. */
export function roadDetail(t) {
  ctx.fillStyle = C('roadMark');
  ctx.fillRect(-100, GROUND + H * 0.014, W + 200, H * 0.007);
  ctx.save(); ctx.globalAlpha = 0.75;
  for (let i = 0; i < 9; i++) {
    const x = -60 + i * (W + 120) / 9 + ((t * 6) % ((W + 120) / 9));
    ctx.fillRect(x, H * 0.9, W * 0.045, H * 0.008);
  }
  ctx.restore();
  const dx = W * 0.7, dy = GROUND + H * 0.03;
  ctx.fillStyle = C('metalDark'); ctx.fillRect(dx, dy, W * 0.055, H * 0.016);
  ctx.fillStyle = C('metal');
  for (let i = 0; i < 6; i++) ctx.fillRect(dx + 6 + i * W * 0.0082, dy + 4, W * 0.0035, H * 0.008);
  W3.van({ x: W * 0.13, y: H * 0.86, scale: 0.52, color: C('red') });
  W3.van({ x: W * 0.9, y: H * 0.79, scale: 0.3, color: C('blue') });
}
