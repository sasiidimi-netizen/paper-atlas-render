// PAPER ATLAS 4.0 — example film: HOW ONE BAKERY BURNED DOWN LONDON.
// Story-led illustrated environments: specific places, distinctive characters, physical action and motivated camera moves.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
import * as W3 from './core/world.js';
import { color as C, paletteNames } from './core/palette.js';
const { P, cut, P_rr, P_poly, P_circ } = K;

const NIGHT = C('skyTop'), NIGHT2 = C('skyDeep');

function nightPage(seed) {
  // Full-bleed cinematic night world: saturated sky, atmospheric city silhouettes and a readable horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, 1500);
  sky.addColorStop(0, C('skyTop')); sky.addColorStop(0.52, C('skyDeep')); sky.addColorStop(0.82, C('horizon')); sky.addColorStop(1, C('sunset'));
  ctx.fillStyle = sky; ctx.fillRect(-300, -300, W + 600, 1800);
  // A restrained moon halo and layered distant roofline establish scale and atmosphere.
  K.glow(840, 310, 290, C('sunGlow'));
  cut(P_circ(840, 310, 58), C('sun'), { shadow: 0.12, edge: 1 });
  K.depthLayer(0.05, null, () => {
    for (let i = 0; i < 12; i++) {
      const x = i * 112 - 35, h = 150 + rnd(i + seed) * 240;
      cut(P_poly([[x, 1050], [x + 8, 1050 - h], [x + 56, 1050 - h], [x + 64, 1050]]), i % 2 ? C('nightBuilding') : C('nightRoof'), { shadow: 0.05, edge: 0 });
      if (i % 3 === 0) { ctx.fillStyle = 'rgba(231,196,133,0.4)'; ctx.fillRect(x + 28, 880 - h * 0.1, 8, 18); }
    }
  });
  for (let i = 0; i < 34; i++) {
    const x = rnd(i + seed * 17) * W, y = rnd(i + 43 + seed * 11) * 850;
    ctx.globalAlpha = 0.25 + rnd(i + 5) * 0.45; circle(x, y, 1.5 + rnd(i + 2) * 2.2, C('cloudHighlight'));
  }
  ctx.globalAlpha = 1;
  const haze = ctx.createLinearGradient(0, 700, 0, 1550); haze.addColorStop(0, 'rgba(187,158,122,0)'); haze.addColorStop(1, 'rgba(255,153,92,0.16)');
  ctx.fillStyle = haze; ctx.fillRect(-300, 700, W + 600, 900);
  ctx.fillStyle = C('nightGround'); ctx.fillRect(-200, 1450, W + 400, 650);
}

/** Historic timber building, constructed as a shallow 3/4 relief object rather than a flat facade. */
function house(x, y, w, h, wall = C('oldTimberLight'), roof = C('roof'), win = 0, detail = 0) {
  const dep = w * 0.23, left = x - w / 2, right = x + w / 2, top = y - h, peak = top - w * 0.46;
  K.contactShadow(x + 22, y + 12, w * 0.78, 34, 0.28);
  // Right return wall: its darker value makes the structure read in perspective.
  cut(P_poly([[right, top + 15], [right + dep, top + 45], [right + dep, y - 18], [right, y]]), C('landEdge'), { shadow: 0.7, edge: 1.5 });
  const front = ctx.createLinearGradient(left, top, right, y); front.addColorStop(0, K.P.parchLight); front.addColorStop(0.12, wall); front.addColorStop(1, C('wallShadow'));
  cut(P_poly([[left, top + 15], [x, peak], [right, top + 15], [right, y], [left, y]]), front, { shadow: 0.9, edge: 2 });
  // Gable and layered roof planes.
  cut(P_poly([[left - 24, top + 18], [x, peak - 15], [right + 24, top + 18], [right + 8, top + 62], [x, peak + 35], [left - 8, top + 62]]), roof, { shadow: 0.85, edge: 2 });
  cut(P_poly([[x, peak - 15], [right + 24, top + 18], [right + dep + 28, top + 52], [x + dep * 0.65, peak + 28]]), C('roofDark'), { shadow: 0.55, edge: 1.5 });
  // Roof tile courses and ridge cap.
  ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = C('skin'); ctx.lineWidth = 3;
  for (let r = 0; r < 5; r++) { const yy = top - 16 + r * 26; ctx.beginPath(); ctx.moveTo(left - 6 + r * 4, yy); ctx.lineTo(x, peak - 12 + r * 23); ctx.lineTo(right + 8 - r * 4, yy); ctx.stroke(); }
  ctx.restore();
  cut(P_poly([[x - 12, peak + 6], [x + 12, peak + 6], [x + 12, peak + 30], [x - 12, peak + 30]]), C('inkSoft'), { shadow: 0.15, edge: 1 });
  // Timber frame, floor bands and braces.
  ctx.save(); ctx.strokeStyle = C('roofDark'); ctx.lineWidth = Math.max(5, w * 0.026); ctx.lineCap = 'square';
  for (let f = 1; f <= 3; f++) { const yy = top + h * f / 4; ctx.beginPath(); ctx.moveTo(left + 3, yy); ctx.lineTo(right - 3, yy); ctx.stroke(); }
  for (let b = 0; b < 4; b++) { const xx = left + w * (b + 0.5) / 4; ctx.beginPath(); ctx.moveTo(xx, top + 28); ctx.lineTo(xx, y - 10); ctx.stroke(); }
  ctx.lineWidth = Math.max(4, w * 0.018);
  for (const yy of [top + h * 0.25, top + h * 0.5, top + h * 0.75]) { ctx.beginPath(); ctx.moveTo(left + 5, yy + 34); ctx.lineTo(left + w * 0.25, yy - 25); ctx.moveTo(right - 5, yy + 34); ctx.lineTo(right - w * 0.25, yy - 25); ctx.stroke(); }
  ctx.restore();
  // Recessed, mullioned windows with warm internal light and stone sills.
  for (const yy of [top + h * 0.31, top + h * 0.62]) {
    for (const dx of [-0.25, 0.25]) {
      const wx = x + dx * w, ww = Math.max(25, w * 0.15), wh = Math.max(38, h * 0.13);
      cut(P_rr(wx - ww / 2 - 7, yy - wh / 2 - 7, ww + 14, wh + 14, 4), C('roofDark'), { shadow: 0.35, edge: 1 });
      const wg = ctx.createLinearGradient(wx - ww / 2, yy, wx + ww / 2, yy + wh); wg.addColorStop(0, win ? C('windowWarm') : C('ink')); wg.addColorStop(1, win ? C('brickDark') : C('windowDark'));
      cut(P_rr(wx - ww / 2, yy - wh / 2, ww, wh, 2), wg, { shadow: 0.05, edge: 1 });
      ctx.strokeStyle = C('roofDark'); ctx.lineWidth = Math.max(3, w * 0.018); ctx.beginPath(); ctx.moveTo(wx, yy - wh / 2); ctx.lineTo(wx, yy + wh / 2); ctx.moveTo(wx - ww / 2, yy); ctx.lineTo(wx + ww / 2, yy); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,229,177,0.26)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx - ww * 0.3, yy - wh * 0.32); ctx.lineTo(wx - ww * 0.05, yy - wh * 0.08); ctx.stroke();
      cut(P_rr(wx - ww / 2 - 7, yy + wh / 2 + 3, ww + 14, 10, 2), C('paperShadow'), { shadow: 0.2, edge: 1 });
    }
  }
  // Door and stone threshold.
  const doorX = x + w * 0.08, dw = w * 0.19, dh = h * 0.26;
  cut(P_rr(doorX - dw / 2 - 8, y - dh - 8, dw + 16, dh + 15, 4), C('roofDark'), { shadow: 0.45, edge: 1 });
  cut(P_rr(doorX - dw / 2, y - dh, dw, dh, 3), C('roof'), { shadow: 0.2, edge: 1 });
  ctx.strokeStyle = 'rgba(219,184,135,0.38)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(doorX - dw * 0.32, y - dh + 8); ctx.lineTo(doorX - dw * 0.32, y - 8); ctx.moveTo(doorX + dw * 0.32, y - dh + 8); ctx.lineTo(doorX + dw * 0.32, y - 8); ctx.stroke();
  circle(doorX + dw * 0.27, y - dh * 0.48, 4, C('goldLight'));
  cut(P_rr(doorX - dw * 0.7, y - 8, dw * 1.4, 12, 2), C('paperShadow'), { shadow: 0.15, edge: 1 });
  // Chimney with cap and soot.
  if (detail > 0 || w > 350) {
    cut(P_rr(x - w * 0.31, top - w * 0.38, w * 0.13, w * 0.28, 4), C('stoneDark'), { shadow: 0.4, edge: 1.5 });
    cut(P_rr(x - w * 0.34, top - w * 0.4, w * 0.19, 13, 3), C('masonryLight'), { shadow: 0.2, edge: 1 });
  }
  // Subtle light facet on the left edge, no thick cartoon outline.
  ctx.save(); ctx.globalAlpha = 0.2; ctx.strokeStyle = C('whiteWarm'); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(left + 3, top + 34); ctx.lineTo(left + 3, y - 10); ctx.stroke(); ctx.restore();
}

function flame(x, y, s, t, seed = 0) {
  if (s <= 0) return;
  const flick = 1 + 0.1 * Math.sin(t * 11 + seed * 2), sway = Math.sin(t * 5 + seed) * 11;
  K.glow(x, y - 58 * s, 210 * s, 'rgba(233,105,43,0.22)', 0.92);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * flick);
  const layer = (w, h, color, off) => cut(() => { ctx.beginPath(); ctx.moveTo(-w, 0); ctx.bezierCurveTo(-w * 1.25, -h * 0.42, -w * 0.2 + sway * 0.3, -h * 0.68, off + sway, -h); ctx.bezierCurveTo(w * 0.3 + sway, -h * 0.68, w * 1.2, -h * 0.45, w, 0); ctx.closePath(); }, color, { shadow: 0.25, edge: 1.1 });
  layer(78, 215, C('fireRed'), -12); layer(57, 173, C('fireOrange'), 2); layer(35, 123, C('fireYellow'), -4); layer(17, 74, C('roadMarkLight'), 2);
  ctx.restore();
}
function smoke(x, y, s, a = 1, t = 0) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x + Math.sin(t * 0.7 + x) * 12, y); ctx.scale(s, s);
  for (let i = 0; i < 5; i++) {
    const xx = Math.sin(i * 1.7 + t * 0.26) * (24 + i * 8), yy = -i * 64;
    const r = 48 + i * 12, g = ctx.createRadialGradient(xx, yy, 4, xx, yy, r);
    g.addColorStop(0, 'rgba(186,174,156,0.44)'); g.addColorStop(0.68, 'rgba(120,116,111,0.22)'); g.addColorStop(1, 'rgba(80,80,82,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(xx, yy, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function wind(t, y, a = 1) {
  ctx.save(); ctx.globalAlpha = a * 0.62; ctx.strokeStyle = C('trim'); ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const x = ((t * 390 + i * 320) % 1550) - 320, yy = y + i * 67; ctx.beginPath(); ctx.moveTo(x, yy); ctx.bezierCurveTo(x + 110, yy - 24, x + 190, yy + 22, x + 290, yy); ctx.stroke(); }
  ctx.restore();
}
function stPauls(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); K.contactShadow(10, 8, 265, 44, 0.3);
  // Nave, buttresses and side aisle.
  cut(P_poly([[-225, -240], [180, -240], [235, -200], [235, 0], [-225, 0]]), C('oldStone'), { shadow: 0.9, edge: 2 });
  cut(P_poly([[180, -240], [248, -208], [248, -8], [180, 0]]), C('oldStoneDark'), { shadow: 0.35, edge: 1 });
  for (let i = 0; i < 5; i++) cut(P_poly([[-205 + i * 88, -225], [-172 + i * 88, -225], [-156 + i * 88, -8], [-212 + i * 88, -8]]), C('stoneDark'), { shadow: 0.2, edge: 1 });
  // St Paul's identifying silhouette: portico, classical columns, colonnaded drum, dome and lantern.
  cut(P_poly([[-126, -395], [-126, -548], [0, -615], [126, -548], [126, -395]]), C('stoneLight'), { shadow: 0.55, edge: 2 });
  cut(P_rr(-112, -405, 224, 20, 3), C('stoneDark'), { shadow: 0.15, edge: 1 });
  cut(P_rr(-104, -540, 208, 138, 4), C('oldStoneLight'), { shadow: 0.65, edge: 2 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 7 - 0.5) * Math.PI * 0.92, xx = Math.sin(a) * 105;
    line([[xx, -526], [xx * 0.96, -413]], i < 3 ? C('whiteWarm') : C('stoneDark'), 7);
  }
  cut(() => { ctx.beginPath(); ctx.moveTo(-120, -395); ctx.bezierCurveTo(-125, -530, -78, -615, 0, -640); ctx.bezierCurveTo(82, -615, 126, -530, 120, -395); ctx.closePath(); }, C('oldStoneLight'), { shadow: 0.9, edge: 2 });
  // Dome ribs converge toward the lantern, making the dome readable at a glance.
  for (let i = -4; i <= 4; i++) { ctx.strokeStyle = i < 0 ? 'rgba(247,233,204,0.65)' : 'rgba(77,65,49,0.28)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(i * 22, -405); ctx.quadraticCurveTo(i * 18, -555, 0, -625); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(247,233,204,0.55)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-93, -420); ctx.bezierCurveTo(-96, -540, -50, -602, 0, -620); ctx.stroke();
  // Lantern cupola, upper dome, finial and cross.
  cut(P_rr(-49, -681, 98, 45, 5), C('stoneDark'), { shadow: 0.35, edge: 1.5 });
  for (let i = -2; i <= 2; i++) line([[i * 17, -675], [i * 17, -640]], C('stoneLight'), 4);
  cut(() => { ctx.beginPath(); ctx.moveTo(-45, -670); ctx.quadraticCurveTo(-50, -732, 0, -755); ctx.quadraticCurveTo(50, -732, 45, -670); ctx.closePath(); }, C('oldStoneDark'), { shadow: 0.5, edge: 1.5 });
  cut(P_rr(-8, -805, 16, 70, 3), C('stoneDark'), { shadow: 0.2, edge: 1 }); line([[0, -820], [0, -890]], C('stoneDark'), 8); line([[-25, -858], [25, -858]], C('stoneDark'), 6);
  // West-end portico and triangular pediment are distinctive below the dome.
  cut(P_poly([[-220, -248], [0, -355], [220, -248]]), C('stoneLight'), { shadow: 0.4, edge: 2 });
  for (let i = 0; i < 6; i++) {
    const xx = -184 + i * 73;
    cut(P_rr(xx - 11, -250, 22, 190, 3), C('whiteWarm'), { shadow: 0.22, edge: 1 });
    cut(P_rr(xx - 17, -262, 34, 13, 2), C('stoneDark'), { shadow: 0.1, edge: 1 });
    cut(P_rr(xx - 18, -65, 36, 14, 2), C('stoneDark'), { shadow: 0.1, edge: 1 });
  }
  cut(P_rr(-242, -54, 484, 24, 3), C('stoneLight'), { shadow: 0.25, edge: 1 });
  // Recessed arched windows.
  for (let i = 0; i < 5; i++) { const xx = -160 + i * 80; cut(P_rr(xx, -200, 34, 106, 12), C('ink'), { shadow: 0.2, edge: 1 }); ctx.strokeStyle = C('stoneLight'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xx + 17, -195); ctx.lineTo(xx + 17, -100); ctx.stroke(); }
  ctx.restore();
}
function oven(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); K.contactShadow(0, 22, 250, 40, 0.32);
  // Massive masonry body with chamfered side planes.
  cut(P_poly([[-250, 0], [-250, -210], [-215, -250], [215, -250], [250, -210], [250, 0]]), C('masonry'), { shadow: 1, edge: 2 });
  cut(P_poly([[215, -250], [260, -220], [260, -5], [250, 0], [215, -34]]), C('masonryDark'), { shadow: 0.3, edge: 1 });
  // Brick courses and joints.
  ctx.save(); ctx.strokeStyle = 'rgba(48,34,24,0.34)'; ctx.lineWidth = 3;
  for (let r = 0; r < 4; r++) { const yy = -190 + r * 45; ctx.beginPath(); ctx.moveTo(-225, yy); ctx.lineTo(225, yy); ctx.stroke(); }
  for (let c = 0; c < 7; c++) { const xx = -190 + c * 62; ctx.beginPath(); ctx.moveTo(xx, -225); ctx.lineTo(xx, 0); ctx.stroke(); }
  ctx.restore();
  // Deep arched firebox.
  cut(() => { ctx.beginPath(); ctx.moveTo(-132, 0); ctx.lineTo(-132, -117); ctx.quadraticCurveTo(-132, -252, 0, -252); ctx.quadraticCurveTo(132, -252, 132, -117); ctx.lineTo(132, 0); ctx.closePath(); }, C('sootDark'), { shadow: 0.45, edge: 3 });
  const fire = ctx.createRadialGradient(0, -85, 5, 0, -95, 155); fire.addColorStop(0, C('windowWarm')); fire.addColorStop(0.38, C('fire')); fire.addColorStop(1, C('sootDark'));
  ctx.fillStyle = fire; ctx.beginPath(); ctx.ellipse(0, -78, 105, 128, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 7; i++) { const xx = -69 + i * 23; const sy = -17 - (i % 2) * 15; K.glow(xx, sy - 35, 46, 'rgba(241,136,51,0.22)'); circle(xx, sy, 11 + Math.sin(t * 5 + i) * 3, i % 2 ? C('fireYellow') : C('fireCore')); }
  ctx.strokeStyle = 'rgba(246,207,147,0.42)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -126, 136, Math.PI, TAU); ctx.stroke();
  ctx.restore();
}

/** Stylised relief plan of the City: raised perimeter, Thames channel and individually placed building blocks. */
function londonMap(p, t) {
  K.parchment(4);
  // Raised sea-blue map board and river channel.
  cut(P_rr(54, 240, 972, 1200, 14), C('seaDark'), { shadow: 1.2, edge: 2 });
  ctx.save(); ctx.globalAlpha = 0.16; ctx.strokeStyle = C('metalLight'); ctx.lineWidth = 2;
  for (let y = 270; y < 1410; y += 44) { ctx.beginPath(); ctx.moveTo(70, y); for (let x = 70; x < 1010; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.013 + t * 0.3) * 3); ctx.stroke(); } ctx.restore();
  const thames = () => { ctx.beginPath(); ctx.moveTo(-50, 1125); ctx.bezierCurveTo(170, 1055, 320, 1235, 490, 1160); ctx.bezierCurveTo(650, 1090, 760, 1200, 1130, 1100); ctx.lineTo(1130, 1315); ctx.bezierCurveTo(820, 1400, 660, 1285, 475, 1345); ctx.bezierCurveTo(260, 1410, 100, 1260, -50, 1370); ctx.closePath(); };
  cut(thames, C('seaLight'), { shadow: 0.65, edge: 2 });
  ctx.strokeStyle = 'rgba(246,239,216,0.4)'; ctx.lineWidth = 5; thames(); ctx.stroke();
  // The City walls as a raised boundary.
  const city = [[142, 1105], [178, 720], [412, 548], [748, 588], [940, 815], [905, 1084], [624, 1178], [292, 1152]];
  cut(P_poly(city), C('landLight'), { shadow: 1, edge: 2 });
  P_poly(city)(); ctx.strokeStyle = C('landEdge'); ctx.setLineDash([14, 10]); ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]);
  // Hundreds of buildings reduced to a controlled, legible block rhythm.
  for (let i = 0; i < 138; i++) {
    const x = 195 + rnd(i * 1.7) * 680, y = 650 + rnd(i * 2.4 + 50) * 450;
    const inside = x > 205 && x < 880 && y > 610 && y < 1130;
    const d = Math.hypot(x - 700, y - 1090) / 620;
    if (!inside || d > 1 || rnd(i + 99) < 0.2) continue;
    const burn = d < p * 1.1, bw = 15 + rnd(i + 3) * 18, bh = 12 + rnd(i + 6) * 24;
    const color = burn ? (d > p * 0.82 ? C('burnOrange') : C('burnRed')) : (i % 3 ? C('roofLight') : C('masonryLight'));
    K.contactShadow(x + 3, y + 7, bw * 0.72, 6, 0.13);
    cut(P_poly([[x - bw / 2, y - bh], [x + bw / 2, y - bh - 5], [x + bw / 2, y], [x - bw / 2, y]]), color, { shadow: 0.2, edge: 0.8 });
    cut(P_poly([[x + bw / 2, y - bh - 5], [x + bw / 2 + 6, y - bh - 2], [x + bw / 2 + 6, y + 1], [x + bw / 2, y]]), C('wallShadow'), { shadow: 0.1, edge: 0.5 });
  }
  K.label('RIVER THAMES', 520, 1282, 33, C('edge'));
  K.slip('THE CITY', 500, 660, 0.9, -0.02, 34);
  // Progressively reveal the fire edge from Pudding Lane; the marker is the source.
  const source = [700, 1090]; K.contactShadow(source[0], source[1] + 12, 34, 16, 0.28); circle(source[0], source[1], 18, P.crimson); circle(source[0] - 5, source[1] - 6, 5, C('whiteWarm'));
  K.slip('PUDDING LANE', 777, 1028, 0.9, 0.025, 28);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.399, r = p * (90 + rnd(i + 12) * 430), x = source[0] + Math.cos(a) * r, y = source[1] + Math.sin(a) * r * 0.72;
    if (p > 0.05) { K.glow(x, y, 32 + rnd(i + 4) * 15, 'rgba(220,93,42,0.2)', 0.75); circle(x, y, 6 + rnd(i + 9) * 7, i % 3 ? C('brickDark') : C('wallWarm')); }
  }
  ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = C('fireYellow'); ctx.fillRect(54, 240, 972, 1200); ctx.restore();
}

function factLabel(script, id) {
  const fact = script?.figures?.[id];
  if (!fact) throw new Error(`Missing script.figures.${id}`);
  const value = Number(fact.value);
  if (!Number.isFinite(value)) throw new Error(`Invalid numeric fact ${id}`);
  const formatted = value.toLocaleString('en-US');
  if (fact.display !== formatted) throw new Error(`Figure ${id}: display must be ${formatted}, got ${fact.display}`);
  return `${formatted} ${String(fact.unit || '').toUpperCase()}`.trim();
}

export function buildShots(script = {}) {
  const S = [], CUES = [];
  const SHOT_META = {
    S01: { palette: 'coldNight', cameraMove: 'establishing-drift', depthOrder: ['far','middle','near','foreground'], factIds: [], visualChanges: [{at:0,what:'night skyline establishes London'}, {at:1.35,what:'warm windows and ember glow become visible'}, {at:2.35,what:'first roof flame rises'}, {at:4.1,what:'smoke and sparks reveal the spreading danger'}] },
    S02: { palette: 'coldNight', cameraMove: 'dolly-through-doorway', depthOrder: ['far','middle','near','foreground'], factIds: [], visualChanges: [{at:0,what:'bakery exterior is revealed'}, {at:1.4,what:'oven light and baker become the focus'}, {at:3.0,what:'bakery name and time lock the location'}, {at:4.8,what:'oven fire visibly builds'}] },
    S03: { palette: 'coldNight', cameraMove: 'lateral-street-track', depthOrder: ['far','middle','near','foreground'], factIds: [], visualChanges: [{at:0,what:'street corridor and timber houses appear'}, {at:1.7,what:'people show the street scale'}, {at:3.4,what:'wind sweeps through the street'}] },
    S04: { palette: 'coldNight', cameraMove: 'roofline-follow', depthOrder: ['far','middle','near','foreground'], factIds: [], visualChanges: [{at:0,what:'roofline establishes the fire path'}, {at:1.3,what:'flames jump to the next roof'}, {at:2.35,what:'smoke and reflected firelight fill the scene'}] },
    S05: { palette: 'coldNight', cameraMove: 'low-angle-character-reveal', depthOrder: ['far','middle','near','foreground'], factIds: [], visualChanges: [{at:0,what:'stone hall establishes authority'}, {at:1.6,what:'Lord Mayor is revealed in foreground'}, {at:2.8,what:'shrug gesture communicates dismissal'}] },
    S06: { palette: 'coldNight', cameraMove: 'overhead-map-descent', depthOrder: ['far','middle','near','foreground'], factIds: [], visualChanges: [{at:0,what:'city relief map appears'}, {at:1.1,what:'fire front spreads across districts'}, {at:2.2,what:'four-day timeline advances'}] },
    S07: { palette: 'coldNight', cameraMove: 'pull-back-scale-reveal', depthOrder: ['far','middle','near','foreground'], factIds: ['housesDestroyed','churchesDestroyed'], visualChanges: [{at:0,what:'St Pauls Cathedral landmark appears'}, {at:1.7,what:'three distinct citizens reveal human scale'}, {at:3.4,what:'destruction figures appear'}, {at:5.2,what:'final firelight and loss figures hold'}] },
    S08: { palette: 'coldNight', cameraMove: 'push-through-firebreak', depthOrder: ['far','middle','near','foreground'], factIds: [], visualChanges: [{at:0,what:'two rows of houses establish a narrow street'}, {at:1.7,what:'houses are removed to make a firebreak'}, {at:3.4,what:'smoke fills the demolished gap'}] },
    S09: { palette: 'firstLight', cameraMove: 'rising-rebuild-reveal', depthOrder: ['far','middle','near','foreground'], factIds: [], visualChanges: [{at:0,what:'morning light replaces the fire palette'}, {at:1.7,what:'new brick buildings rise'}, {at:3.4,what:'rebuilt skyline is revealed'}] },
    S10: { palette: 'warmInterior', cameraMove: 'macro-oven-dolly', depthOrder: ['far','middle','near','foreground'], factIds: [], visualChanges: [{at:0,what:'camera returns to the oven'}, {at:1.2,what:'glowing firebox fills the frame'}, {at:2.4,what:'final wax seal closes the story'}] },
  };
  const add = (o) => { const meta = SHOT_META[o.id]; if (!meta) throw new Error(`Missing shot metadata ${o.id}`); S.push({...meta, ...o}); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const ROW = [[95, 0], [300, 1], [505, 0], [710, 1], [915, 0]];

  // S01 · The old city at night — reveal from skyline into the burning district.
  add({ id: 'S01', at: 0, cam: [540, 900], cameraPath: { from: [420, 970], to: [720, 925], zoomFrom: 1.00, zoomTo: 1.045, rollFrom: 0.002, rollTo: -0.002 }, note: 'layered London skyline, warm windows, date ribbon and ember reveal', draw(lt, d, t, camera) {
    nightPage(1);
    K.depthLayer(0.15, camera, () => { for (let i = 0; i < 9; i++) house(20 + i * 132, 1320, 122, 220 + (i % 4) * 35, C('stoneDark'), C('roofDark'), 0, 0); });
    K.depthLayer(0.48, camera, () => { ROW.forEach(([x, k], i) => house(x, 1450, 184, 318 + k * 76, k ? C('masonry') : C('oldTimberLight'), k ? C('woodDark') : C('roof'), i === 2 ? 0.65 + 0.35 * Math.sin(t * 5) : 0, 1)); });
    K.depthLayer(0.82, camera, () => { K.floorPlane(1450, 2080, C('roofDark'), 1, 540); });
    K.glow(510, 1180, 250, 'rgba(224,117,56,0.16)', 0.8);
    K.ribbon('1666', 540, 395, eob(seg(lt, 0.1, 0.5)));
    if (lt > 1.25) { K.glow(510, 1160, 310, 'rgba(224,117,56,0.23)', clamp((lt - 1.25) * 0.8)); circle(468, 1250, 5 + Math.sin(t * 9) * 2, C('fireYellow')); }
    if (lt > 2.15) flame(510, 1295, eob(seg(lt, 2.15, 2.55)) * 0.78, t);
    if (lt > 3.9) { smoke(535, 1060, 0.56, clamp((lt - 3.9) * 0.9), t); flame(650, 1335, eob(seg(lt, 3.9, 4.3)) * 0.48, t, 2); }
  } });
  cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 });

  // S02 · Farriner's bakery — camera enters a believable timber room.
  { const st = cut_(1), lane = Wd('pudding', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 1050], cameraPath: { from: [460, 1120], to: [560, 1020], zoomFrom: 0.99, zoomTo: 1.16, rollFrom: 0, rollTo: 0 }, note: 'bakery exterior with timber volume, lit oven and detailed baker', draw(lt, d, t, camera) {
      nightPage(2);
      K.depthLayer(0.18, camera, () => { for (let i = 0; i < 5; i++) house(80 + i * 220, 1440, 155, 270 + (i % 2) * 55, C('stoneDark'), C('roofDark'), 0); });
      K.depthLayer(0.48, camera, () => { house(540, 1510, 730, 760, C('oldTimberLight'), C('roof'), 0.65, 1); });
      K.depthLayer(0.72, camera, () => { oven(330, 1470, 0.82, t); W3.person({ x: 750, y: 1510, scale: 2.05, seed: 42, facing: -1, action: lt > 1.4 ? 'hold' : 'stand', shirt: C('brickDark'), pants: C('landEdge'), hair: C('inkSoft'), hairStyle: 'short', hat: 'cap', neck: 'scarf', bag: false }); });
      K.depthLayer(0.92, camera, () => { K.floorPlane(1515, 2050, C('roofDark'), 2, 520); });
      K.slip('12:30 A.M.', 540, 270, eob(seg(lt, 0.1, 0.35)));
      K.slip('PUDDING LANE', 540, 455, lt > lane ? eob(seg(lt, lane, lane + 0.3)) : 0, 0.02, 43);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + lane, 'pop'); }

  // S03 · The timber street — a receding corridor, not a row of flat icons.
  { const st = cut_(2), wd = Wd('wind', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1000], cameraPath: { from: [260, 990], to: [820, 990], zoomFrom: 1.00, zoomTo: 1.04, rollFrom: 0, rollTo: 0 }, note: 'perspective street, staggered house scale, wind and foreground ground plane', draw(lt, d, t, camera) {
      nightPage(3);
      K.depthLayer(0.16, camera, () => { for (let i = 0; i < 8; i++) house(20 + i * 150, 1110, 100, 200 + (i % 3) * 25, C('road'), C('nightGround'), 0); });
      K.depthLayer(0.4, camera, () => { for (let i = 0; i < 4; i++) house(40 + i * 330, 1335, 150, 290 + (i % 2) * 60, i % 2 ? C('masonry') : C('oldTimberLight'), C('woodDark'), 0.18, 1); });
      K.depthLayer(0.68, camera, () => { for (let i = 0; i < 3; i++) house(80 + i * 440, 1515, 205, 360 + (i % 2) * 50, i % 2 ? C('skinShade') : C('oldTimberLight'), C('roof'), 0.15, 1); });
      K.depthLayer(0.72, camera, () => {
        W3.person({ x: 180, y: 1710, scale: 1.22, seed: 17, action: 'walk', walk: lt * 2.2, shirt: C('blue') });
        W3.person({ x: 395, y: 1660, scale: 1.02, seed: 23, action: 'stand', shirt: C('brickDark') });
        W3.person({ x: 820, y: 1690, scale: 1.16, seed: 31, action: 'point', shirt: C('foliageDark') });
      });
      K.depthLayer(0.92, camera, () => K.floorPlane(1120, 2050, C('roofDark'), 3, 540));
      flame(110, 1120, 0.67, t, 1);
      if (lt > wd - 0.2) wind(t, 560, clamp((lt - wd + 0.2) * 3));
    } });
    cue(st, 'whoosh'); cue(st + wd - 0.2, 'slide', { dur: 1.6, gain: 0.7 }); }

  // S04 · Fire crosses rooftops — depth-separated roofs, light spill and smoke.
  { const st = cut_(3);
    add({ id: 'S04', at: st, cam: [540, 1000], cameraPath: { from: [250, 850], to: [850, 1160], zoomFrom: 1.02, zoomTo: 1.10, rollFrom: -0.008, rollTo: 0.01 }, note: 'fire travels between volumetric houses with smoke and warm reflected light', draw(lt, d, t, camera) {
      nightPage(4);
      K.depthLayer(0.2, camera, () => { for (let i = 0; i < 7; i++) house(-25 + i * 170, 1290, 135, 245 + (i % 3) * 35, C('oldStoneDark'), C('roofDark'), 0.08); });
      K.depthLayer(0.58, camera, () => {
        for (let i = 0; i < 6; i++) {
          const x = 35 + i * 202, h = 330 + (i % 3) * 50, top = 1450 - h - 75;
          house(x, 1450, 184, h, i % 2 ? C('masonry') : C('oldTimberLight'), i % 2 ? C('masonryDark') : C('roof'), 0.78, 1);
          const p = seg(lt, i * (d / 7), i * (d / 7) + 0.3); flame(x, top + 80, eob(p) * 0.85, t, i);
          if (p > 0.45) smoke(x + 38, top - 40 - (lt - i * d / 7) * 22, 0.5 + p * 0.42, clamp((p - 0.4) * 1.5), t);
        }
      });
      K.depthLayer(0.93, camera, () => K.floorPlane(1450, 2100, C('inkSoft'), 4, 540));
      K.atmosphere('rgba(47,39,39,0.28)', 700, 1550, 0.72);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 6; i++) cue(st + i * 0.33, 'pop', { gain: 0.45 }); cue(st, 'sizzle', { dur: 2 }); }

  // S05 · The Lord Mayor — a spatial stone hall and an expressive character.
  { const st = cut_(4), off = Wd('shrugged', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], cameraPath: { from: [540, 1320], to: [540, 920], zoomFrom: 1.01, zoomTo: 1.09, rollFrom: -0.012, rollTo: 0 }, note: 'deep arched hall, foreground Lord Mayor, expressive arm gesture', draw(lt, d, t, camera) {
      K.depthLayer(0.14, camera, () => { K.hall(); });
      ctx.save(); ctx.globalAlpha = 0.24; ctx.fillStyle = NIGHT; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
      K.depthLayer(0.78, camera, () => { W3.person({ x: 540, y: 1510, scale: 2.85, seed: 63, facing: 1, action: lt > off ? 'shrug' : 'stand', shirt: C('oldStoneDark'), pants: C('nightRoof'), hair: C('sootDark'), beard: true }); });
      K.slip('THE LORD MAYOR', 540, 330, eob(seg(lt, 0.1, 0.35)));
      if (lt > off) K.slip('BACK TO BED', 540, 520, eob(seg(lt, off, off + 0.3)), 0.04, 44);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + off, 'boing', { gain: 0.5 }); }

  // S06 · The four-day fire — raised city plan with a readable advancing burn front.
  { const st = cut_(5);
    add({ id: 'S06', at: st, cam: [540, 900], cameraPath: { from: [360, 610], to: [720, 1260], zoomFrom: 0.98, zoomTo: 1.09, rollFrom: 0, rollTo: 0 }, note: 'topographic city model, river relief and spreading fire front', draw(lt, d, t, camera) {
      const p = eio(clamp(lt / (d * 0.9)));
      K.depthLayer(0.32, camera, () => londonMap(p, t));
      K.depthLayer(0.86, camera, () => K.timeline(['SEP 2', 'SEP 3', 'SEP 4', 'SEP 5'], 150, 300, 780, p, Math.min(3, Math.floor(p * 3.99))));
    } });
    cue(st, 'whoosh'); cue(st, 'sizzle', { dur: 2.4, gain: 0.7 }); }

  // S07 · The scale of the loss — cathedral volume, ember haze, then the numbers.
  { const st = cut_(6), h1 = Wd('thirteen', 6) - st, c1 = Wd('eighty', 6) - st, sp = Wd('paul', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 950], cameraPath: { from: [540, 1100], to: [540, 930], zoomFrom: 1.22, zoomTo: 0.99, rollFrom: 0, rollTo: 0 }, note: 'dimensional St Paul’s dome, firelight and large loss figures', draw(lt, d, t, camera) {
      nightPage(7); K.glow(540, 800, 520, 'rgba(217,105,53,0.13)', 0.8);
      K.depthLayer(0.38, camera, () => stPauls(540, 1510, 1.45));
      K.depthLayer(0.78, camera, () => {
        W3.person({ x: 185, y: 1600, scale: 1.25, seed: 71, action: 'stand', shirt: C('roadLight') });
        W3.person({ x: 350, y: 1640, scale: 1.08, seed: 72, action: 'walk', walk: lt * 1.8, shirt: C('wood') });
        W3.person({ x: 820, y: 1620, scale: 1.2, seed: 73, action: 'point', shirt: C('foliageDark') });
      });
      K.depthLayer(0.88, camera, () => K.floorPlane(1510, 2050, C('roofDark'), 7, 540));
      if (lt > sp) for (let i = 0; i < 5; i++) flame(310 + i * 115, 1480 - 350 - (i === 2 ? 185 : 0), eob(seg(lt, sp + i * 0.08, sp + i * 0.08 + 0.3)) * 0.78, t, i);
      K.slip(factLabel(script, 'housesDestroyed'), 540, 330, lt > h1 ? eob(seg(lt, h1, h1 + 0.3)) : 0, -0.02);
      K.slip(factLabel(script, 'churchesDestroyed'), 540, 505, lt > c1 ? eob(seg(lt, c1, c1 + 0.3)) : 0, 0.02);
    } });
    cue(st, 'whoosh'); cue(st + h1, 'pop'); cue(st + c1, 'pop'); cue(st + sp, 'thud'); }

  // S08 · The firebreak — a clear gap in the city with smoke and depth layers.
  { const st = cut_(7), bl = Wd('blew', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1000], cameraPath: { from: [70, 1120], to: [1000, 1040], zoomFrom: 0.98, zoomTo: 1.08, rollFrom: 0, rollTo: 0 }, note: 'two rows of houses, demolition gap opens, drifting smoke fills the street', draw(lt, d, t, camera) {
      nightPage(8); const gone = lt > bl + 0.1;
      K.depthLayer(0.17, camera, () => { for (let i = 0; i < 7; i++) house(-35 + i * 170, 1280, 132, 250 + (i % 2) * 35, C('oldStoneDark'), C('roofDark'), i < 3 ? 0.5 : 0); });
      K.depthLayer(0.62, camera, () => {
        for (let i = 0; i < 6; i++) {
          if (gone && (i === 3 || i === 4)) continue;
          const x = 62 + i * 195; house(x, 1460, 177, 340, C('masonry'), C('masonryDark'), i < 3 ? 0.75 : 0.08, 1);
          if (i < 3) flame(x, 1010, 0.78, t, i);
        }
      });
      if (lt > bl) for (let k = 0; k < 5; k++) smoke(655 + (k % 2) * 170, 1250 - k * 68 - (lt - bl) * 95, 0.8 + (lt - bl) * 0.4, clamp(1.25 - (lt - bl) * 0.7), t);
      K.depthLayer(0.94, camera, () => K.floorPlane(1460, 2080, C('roofDark'), 8, 540));
    } });
    cue(st, 'whoosh'); cue(st + bl, 'slam'); cue(st + bl + 0.25, 'thud', { gain: 0.6 }); }

  // S09 · Rebuilt in brick and stone — morning light replaces the fire palette.
  { const st = cut_(8), br = Wd('brick', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], cameraPath: { from: [540, 1460], to: [540, 850], zoomFrom: 0.96, zoomTo: 1.08, rollFrom: 0.004, rollTo: 0 }, note: 'warm daylight, rebuilt dimensional buildings rise into a new skyline', draw(lt, d, t, camera) {
      W3.sky({ top: C('glassDeep'), bottom: C('landLight'), sun: true, sunX: 825, sunY: 350, clouds: 3, seed: 9, time: t });
      W3.hills({ horizon: 1090, back: C('greenLight'), front: C('ground'), time: t });
      W3.ground({ y: 1260, color: C('skinShade'), horizon: 1080 });
      K.glow(825, 360, 290, 'rgba(246,202,126,0.16)');
      K.depthLayer(0.2, camera, () => { for (let i = 0; i < 4; i++) house(55 + i * 330, 1280, 155, 270 + (i % 2) * 45, C('sea'), C('road'), 0, 1); });
      K.depthLayer(0.6, camera, () => {
        for (let i = 0; i < 5; i++) { const p = eob(seg(lt, 0.18 + i * 0.13, 0.52 + i * 0.13)); if (p <= 0) continue; ctx.save(); ctx.translate(0, (1 - p) * 390); house(95 + i * 220, 1510, 190, 360 + (i % 2) * 85, i % 2 ? C('stone') : C('brickDark'), i % 2 ? C('forest') : C('roof'), 0.05, 1); ctx.restore(); }
      });
      K.depthLayer(0.93, camera, () => K.floorPlane(1510, 2090, C('stoneDark'), 9, 540));
      K.ribbon('REBUILT', 540, 350, lt > br ? eob(seg(lt, br, br + 0.4)) : 0, 90);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 5; i++) cue(st + 0.25 + i * 0.15, 'thud', { gain: 0.35 }); cue(st + br, 'sparkle', { dur: 1 }); }

  // S10 · Return to the source — macro oven detail, live ember glow and wax seal.
  { const st = cut_(9);
    add({ id: 'S10', at: st, cam: [540, 1150], cameraPath: { from: [540, 1320], to: [540, 1050], zoomFrom: 1.02, zoomTo: 1.34, rollFrom: 0, rollTo: 0 }, note: 'close-up masonry oven, deep glowing firebox, final wax seal', draw(lt, d, t, camera) {
      nightPage(10);
      K.depthLayer(0.35, camera, () => { K.floorPlane(1450, 2100, C('inkSoft'), 10, 540); });
      K.depthLayer(0.68, camera, () => { oven(540, 1540, 1.55, t); });
      K.glow(540, 1370, 420, 'rgba(226,106,49,0.16)', 0.85);
      K.seal(540, 420, lt > d - 1.1 ? eob(seg(lt, d - 1.1, d - 0.8)) * 1.08 : 0, 'L');
    } });
    cue(st, 'whoosh'); }

  const allowedOrder = ['far','middle','near','foreground'];
  S.forEach((shot, i) => {
    if (!shot.cameraMove || !shot.cameraPath) throw new Error(`${shot.id}: missing motivated camera move/path`);
    if (i && shot.cameraMove === S[i - 1].cameraMove) throw new Error(`${shot.id}: camera move repeats previous shot (${shot.cameraMove})`);
    const cp = shot.cameraPath;
    const moved = Math.hypot(cp.to[0]-cp.from[0], cp.to[1]-cp.from[1]) > 2 || Math.abs((cp.zoomTo || 1)-(cp.zoomFrom || 1)) > 0.01 || Math.abs((cp.rollTo || 0)-(cp.rollFrom || 0)) > 0.003;
    if (!moved) throw new Error(`${shot.id}: camera path does not reveal new information`);
    if (!Array.isArray(shot.depthOrder) || shot.depthOrder.join('|') !== allowedOrder.join('|')) throw new Error(`${shot.id}: invalid depth order; expected far -> middle -> near -> foreground`);
    if (!shot.palette || !paletteNames().includes(shot.palette)) throw new Error(`${shot.id}: unknown/missing palette ${shot.palette}`);
    if (!Array.isArray(shot.visualChanges) || !shot.visualChanges.length || shot.visualChanges[0].at !== 0) throw new Error(`${shot.id}: visual changes must start at 0s`);
    const shotEnd = i < S.length - 1 ? S[i + 1].at : T.dur;
    const shotDuration = shotEnd - shot.at;
    for (let j=0;j<shot.visualChanges.length;j++) {
      if (!Number.isFinite(shot.visualChanges[j].at) || shot.visualChanges[j].at < 0 || shot.visualChanges[j].at >= shotDuration) throw new Error(`${shot.id}: visual-change event lies outside shot duration`);
      if (!shot.visualChanges[j].what) throw new Error(`${shot.id}: visual-change event has no direction`);
      if (j && shot.visualChanges[j].at-shot.visualChanges[j-1].at > 2.001) throw new Error(`${shot.id}: visible change gap exceeds 2 seconds`);
    }
    if (shotDuration - shot.visualChanges.at(-1).at > 2.001) throw new Error(`${shot.id}: final visible-change gap exceeds 2 seconds`);
    if (shot.factIds?.length) for (const id of shot.factIds) factLabel(script, id);
  });
  const spoken = (script.lines || []).map(x => String(x.text || '').toLowerCase()).join(' ');
  for (const [id, fact] of Object.entries(script.figures || {})) {
    if (!spoken.includes(String(fact.spoken || '').toLowerCase())) throw new Error(`Narration does not contain spoken figure for ${id}: ${fact.spoken}`);
    if (Number(fact.value).toLocaleString('en-US') !== fact.display) throw new Error(`Display value mismatch for ${id}`);
  }
  if (!script.figures?.housesDestroyed || !script.figures?.churchesDestroyed) throw new Error('Missing fact data for on-screen destruction figures');
  return { shots: S, cues: CUES };
}
