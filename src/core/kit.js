// PAPER ATLAS 4.0 — retained archival/map and relief illustration toolkit.
// Deterministic Canvas 2D. No network assets, runtime dependencies or random-per-frame state.
import { ctx, W, H, TAU, lerp, clamp, rnd, rr, circle, ell, line } from './lib.js';
import { color as C, getPalette } from './palette.js';

const P_ROLE = {
  parch:'paper', parchLight:'paperLight', parchDark:'paperShadow', ink:'ink', sepia:'sepia',
  crimson:'crimson', crimsonLight:'crimsonLight', gold:'gold', goldLight:'goldLight',
  sea:'sea', seaLight:'seaLight', seaDark:'seaDark', land:'land', landLight:'landLight', forest:'forest',
  skin:'skin', skinLight:'skinLight', skinShade:'skinShade', edge:'whiteWarm', royal:'royal', green:'greenDark', wine:'wine',
  stone:'stone', stoneLight:'stoneLight', stoneDark:'stoneDark', sky:'skyBottom', night:'skyTop', night2:'skyDeep', soot:'soot', ember:'ember'
};
export const P = new Proxy({}, { get(_target, key) { const role = P_ROLE[key]; return role ? getPalette()[role] : undefined; } });

const SERIF = 'Caladea';
const rad = (d) => d * Math.PI / 180;

// ---------- Shape construction ----------
export const P_rr = (x, y, w, h, r) => () => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
export const P_circ = (x, y, r) => () => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
export const P_poly = (pts) => () => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };

/** A piece of paper with a directional cast shadow, restrained edge and a fine top-lit bevel. */
export function cut(path, fill, opts = {}) {
  const shadow = opts.shadow ?? 0.75, edge = opts.edge ?? 2.6, bevel = opts.bevel ?? 1;
  ctx.save();
  if (shadow > 0) {
    // One restrained cast-shadow pass keeps 30 fps practical; contactShadow() is used separately where needed.
    ctx.shadowColor = `rgba(34,24,18,${0.14 + shadow * 0.09})`;
    ctx.shadowBlur = 6 + 8 * shadow; ctx.shadowOffsetX = 3 + 4 * shadow; ctx.shadowOffsetY = 5 + 6 * shadow;
    path(); ctx.fillStyle = fill; ctx.fill();
  }
  ctx.restore();
  path(); ctx.fillStyle = fill; ctx.fill();
  if (edge > 0) { path(); ctx.strokeStyle = opts.edgeColor || 'rgba(248,239,219,0.72)'; ctx.lineWidth = edge; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  if (bevel > 0) {
    path(); ctx.strokeStyle = `rgba(255,247,226,${0.18 * bevel})`; ctx.lineWidth = Math.max(1, edge * 0.42); ctx.lineJoin = 'round'; ctx.stroke();
  }
}

/** Soft elliptical contact shadow; use under feet, buildings, furniture and props. */
export function contactShadow(x, y, rx, ry, alpha = 0.28) {
  ctx.save(); const g = ctx.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry));
  g.addColorStop(0, `rgba(27,21,18,${alpha})`); g.addColorStop(0.55, `rgba(27,21,18,${alpha * 0.42})`); g.addColorStop(1, 'rgba(27,21,18,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); ctx.restore();
}

/** Light bloom for fire, lamps, windows and sun; never use as a substitute for object shading. */
export function glow(x, y, r, color = 'rgba(238,142,61,0.25)', alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(0.42, color.replace(/,[^,()]+\)$/, ',0.10)')); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}

let activeDepthAudit = null;
export function beginDepthAudit(shotId, declaredOrder = ['far','middle','near','foreground']) {
  if (activeDepthAudit) throw new Error(`Nested depth audit while drawing ${shotId}`);
  const expected = ['far','middle','near','foreground'];
  if (declaredOrder.join('|') !== expected.join('|')) throw new Error(`${shotId}: invalid declared depth order`);
  activeDepthAudit = { shotId, lastRank: -1, lastDepth: -1, calls: 0 };
}
export function endDepthAudit() {
  if (activeDepthAudit && !activeDepthAudit.calls) throw new Error(`${activeDepthAudit.shotId}: no depth layers were declared`);
  activeDepthAudit = null;
}
function depthRank(z) { return z < 0.25 ? 0 : z < 0.55 ? 1 : z < 0.83 ? 2 : 3; }

/** Depth-plane parallax. depth=0 far background, 0.5 world, 1 close foreground. */
export function depthLayer(depth, camera, drawFn) {
  const z = clamp(depth), c = camera || {};
  if (activeDepthAudit) {
    const rank = depthRank(z);
    if (rank < activeDepthAudit.lastRank) throw new Error(`${activeDepthAudit.shotId}: occlusion order reversed at depth ${z}; draw far -> middle -> near -> foreground`);
    activeDepthAudit.lastRank = rank; activeDepthAudit.lastDepth = z; activeDepthAudit.calls++;
  }
  const spread = (z - 0.5);
  ctx.save();
  // Stronger but restrained relative drift: far planes lag behind, foreground travels against the move.
  ctx.translate(-(c.panX || 0) * spread * 0.42, -(c.panY || 0) * spread * 0.32);
  // A slight depth-dependent scale separates planes during a dolly without obvious rubber-sheet stretching.
  const s = 1 + spread * (c.dolly || 0) * 0.22; ctx.scale(s, s);
  drawFn(); ctx.restore();
}

/** A perspective floor with a controlled vanishing point and subtle board seams. */
export function floorPlane(yHorizon, yBottom, color = C('landEdge'), seed = 0, vanishingX = 540) {
  const g = ctx.createLinearGradient(0, yHorizon, 0, yBottom);
  g.addColorStop(0, shade(color, 20)); g.addColorStop(0.35, color); g.addColorStop(1, shade(color, -18));
  ctx.fillStyle = g; ctx.fillRect(-300, yHorizon, W + 600, yBottom - yHorizon + 300);
  ctx.save(); ctx.globalAlpha = 0.13; ctx.strokeStyle = C('paper'); ctx.lineWidth = 3;
  for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(vanishingX + i * 10, yHorizon); ctx.lineTo(vanishingX + i * 210, yBottom); ctx.stroke(); }
  for (let i = 1; i <= 7; i++) { const p = i / 8, y = yHorizon + (yBottom - yHorizon) * p * p; ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  ctx.restore();
}

/** Subtle material grain clipped to a supplied rectangle. */
export function grain(x, y, w, h, seed = 0, amount = 60, alpha = 0.1) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.globalAlpha = alpha;
  for (let i = 0; i < amount; i++) {
    const px = x + rnd(i * 7 + seed) * w, py = y + rnd(i * 13 + seed + 2) * h;
    ctx.fillStyle = i % 3 ? C('sootDark') : C('cloud'); ctx.fillRect(px, py, 1 + rnd(i + 33) * 2, 1 + rnd(i + 44) * 2);
  }
  ctx.restore();
}

function shade(hex, amt) {
  const h = String(hex).replace('#', ''); if (h.length !== 6) return hex;
  const n = [0, 2, 4].map(i => Math.max(0, Math.min(255, parseInt(h.slice(i, i + 2), 16) + amt)));
  return '#' + n.map(v => v.toString(16).padStart(2, '0')).join('');
}

// ---------- Paper surfaces and atmosphere ----------
export function parchment(seed = 0) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, P.parchLight); g.addColorStop(0.46, P.parch); g.addColorStop(1, P.parchDark);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  // Broad, low-contrast fibre stains and age bloom.
  for (let i = 0; i < 10; i++) {
    const x = rnd(i + seed * 7) * W, y = rnd(i + 29 + seed * 5) * H;
    const r = 110 + rnd(i + 5 + seed) * 260;
    const b = ctx.createRadialGradient(x, y, 0, x, y, r);
    b.addColorStop(0, 'rgba(128,91,50,0.075)'); b.addColorStop(1, 'rgba(128,91,50,0)');
    ctx.fillStyle = b; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.save(); ctx.globalAlpha = 0.075; ctx.strokeStyle = C('wallShadow'); ctx.lineWidth = 1.2;
  for (let i = 0; i < 92; i++) { const x = rnd(i * 2 + seed) * W, y = rnd(i * 3 + seed) * H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 18 + rnd(i + 4) * 62, y + (rnd(i + 1) - 0.5) * 5); ctx.stroke(); }
  ctx.restore();
  const vignette = ctx.createRadialGradient(540, 900, 470, 540, 960, 1420);
  vignette.addColorStop(0, 'rgba(75,49,27,0)'); vignette.addColorStop(1, 'rgba(55,37,22,0.26)');
  ctx.fillStyle = vignette; ctx.fillRect(-300, -300, W + 600, H + 600);
}

export function atmosphere(color = 'rgba(26,36,54,0.25)', top = 0, bottom = H, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, color); ctx.fillStyle = g; ctx.fillRect(-300, top, W + 600, bottom - top); ctx.restore();
}

// ---------- Relief maps ----------
export function landPts(cx, cy, rx, ry, seed, n = 100) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + 0.13 * Math.sin(3 * a + seed) + 0.07 * Math.sin(7 * a + seed * 2) + 0.035 * Math.sin(13 * a + seed * 3); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  return pts;
}
export function map(o = {}) {
  parchment(o.seed || 3);
  const m = ctx.createLinearGradient(0, 160, 0, 1460); m.addColorStop(0, P.seaLight); m.addColorStop(1, P.seaDark);
  ctx.save(); ctx.shadowColor = 'rgba(31,48,48,0.2)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 12;
  ctx.fillStyle = m; ctx.fillRect(60, 160, 960, 1300); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.12; ctx.strokeStyle = C('paperLight'); ctx.lineWidth = 2;
  for (let y = 190; y < 1460; y += 46) { ctx.beginPath(); for (let x = 70; x <= 1010; x += 22) ctx.lineTo(x, y + Math.sin(x * 0.012 + y) * 4); ctx.stroke(); }
  ctx.restore();
  const lands = [landPts(330, 520, 260, 300, 1.3), landPts(770, 1090, 230, 260, 4.1), landPts(820, 400, 120, 110, 2.2)];
  lands.forEach((pts, i) => {
    const fill = i === o.highlight ? P.gold : P.land;
    cut(P_poly(pts), shade(fill, -5), { shadow: 1.1, edge: 2.4 });
    // Raised inner contour rings create topographic relief, not arbitrary decoration.
    for (let ring = 0; ring < 3; ring++) {
      const scale = 0.78 - ring * 0.16, c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
      ctx.beginPath(); pts.forEach((p, j) => { const x = c[0] + (p[0] - c[0]) * scale, y = c[1] + (p[1] - c[1]) * scale; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
      ctx.strokeStyle = `rgba(104,79,45,${0.16 - ring * 0.025})`; ctx.lineWidth = 3; ctx.stroke();
    }
    // A soft sunlit ridge on the upper-left coastline.
    ctx.save(); ctx.globalAlpha = 0.24; ctx.strokeStyle = C('cloud'); ctx.lineWidth = 4; ctx.lineJoin = 'round'; P_poly(pts)(); ctx.stroke(); ctx.restore();
    if (i === o.highlight) { P_poly(pts)(); ctx.strokeStyle = P.crimson; ctx.lineWidth = 6; ctx.stroke(); }
  });
  // Relief frame and inset map corners.
  ctx.strokeStyle = 'rgba(46,37,29,0.65)'; ctx.lineWidth = 5; ctx.strokeRect(60, 160, 960, 1300);
  ctx.strokeStyle = 'rgba(245,234,211,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(72, 172, 936, 1276);
  compass(900, 1340, 0.55);
  const route = [[420, 640], [560, 820], [640, 960], [720, 1040]];
  if (o.route) dashedRoute(route, o.route);
  const L = o.labels || [['OLD PORT', 420, 640], ['NEW HARBOR', 720, 1040]];
  L.forEach(([t, x, y]) => { contactShadow(x, y + 11, 24, 11, 0.22); circle(x, y, 12, P.crimson); circle(x - 3, y - 4, 4, C('whiteWarm')); slip(t, x, y - 48, 0.88, 0, 28); });
  return { route };
}
export function dashedRoute(pts, p = 1) {
  const lengths = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lengths.push(l); total += l; }
  let left = total * clamp(p); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); let head = [...pts[0], 0];
  for (let i = 1; i < pts.length && left > 0; i++) { const k = Math.min(1, left / lengths[i - 1]), x = lerp(pts[i - 1][0], pts[i][0], k), y = lerp(pts[i - 1][1], pts[i][1], k); ctx.lineTo(x, y); head = [x, y, Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; left -= lengths[i - 1]; }
  ctx.save(); ctx.strokeStyle = 'rgba(91,35,31,0.2)'; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.stroke();
  ctx.setLineDash([22, 16]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 8; ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  return head;
}
export function compass(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); contactShadow(0, 8, 120, 26, 0.2);
  cut(P_circ(0, 0, 110), P.parchLight, { shadow: 0.45, edge: 2 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 96, 0, TAU); ctx.stroke();
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(i % 2 ? 10 : 19, 0); ctx.lineTo(0, 17); ctx.lineTo(i % 2 ? -10 : -19, 0); ctx.closePath(); ctx.fillStyle = i === 0 ? P.crimson : (i % 2 ? P.stoneDark : P.ink); ctx.fill(); ctx.restore(); }
  ctx.font = `700 38px ${SERIF}`; ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.fillText('N', 0, -122); ctx.restore();
}
export function label(text, x, y, size = 36, color = P.ink) { ctx.save(); ctx.font = `700 ${size}px ${SERIF}`; ctx.letterSpacing = '3px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.restore(); }

// ---------- Character studio ----------
const ROLE = {
  king: [C('wine'), P.gold, 'crown'], queen: [C('royal'), P.gold, 'crown'], sailor: [C('navy'), C('trimLight'), 'sailor'],
  scholar: [C('greenDark'), C('gold'), 'cap'], guard: [C('woodDark'), C('stone'), 'helmet'],
  merchant: [C('wine'), C('inkDeep'), 'cap'], worker: [C('wood'), C('woodDark'), 'hair'],
};
function skinLimb(x1, y1, x2, y2, width = 24, color = P.skin) {
  const dx = x2 - x1, dy = y2 - y1, a = Math.atan2(dy, dx), len = Math.hypot(dx, dy);
  ctx.save(); ctx.translate(x1, y1); ctx.rotate(a);
  const fn = () => { ctx.beginPath(); ctx.moveTo(0, -width * 0.48); ctx.bezierCurveTo(len * 0.25, -width * 0.56, len * 0.72, -width * 0.56, len, -width * 0.2); ctx.lineTo(len, width * 0.2); ctx.bezierCurveTo(len * 0.7, width * 0.56, len * 0.2, width * 0.55, 0, width * 0.48); ctx.closePath(); };
  cut(fn, color, { shadow: 0.36, edge: 1.5 }); ctx.restore();
}
export function figure(o) {
  const h = o.h || 640, d = o.dir || 1, s = h / 640, walk = o.walk ?? 0, bob = Math.sin(walk * 2) * 3;
  const [coat, trim, hatType] = ROLE[o.role || 'merchant'] || ROLE.merchant;
  const robe = ['king', 'queen', 'scholar'].includes(o.role), armAngle = o.arm || 0;
  ctx.save(); ctx.translate(o.x, o.y + bob * s); ctx.scale(s * d, s);
  contactShadow(0, 2, 105, 27, 0.23);
  // Back leg and boot, then front leg. The stagger gives a readable stance.
  if (!robe) {
    const stride = Math.sin(walk) * 25;
    for (const side of [-1, 1]) {
      const sx = side * 29 + (side < 0 ? -stride : stride) * 0.45;
      cut(() => { ctx.beginPath(); ctx.moveTo(sx - 21, -255); ctx.lineTo(sx + 17, -255); ctx.lineTo(sx + 27, -38); ctx.quadraticCurveTo(sx + 18, -4, sx - 16, 0); ctx.lineTo(sx - 30, -25); ctx.closePath(); }, side < 0 ? shade(P.ink, 6) : P.ink, { shadow: 0.32, edge: 2 });
      cut(P_rr(sx - 27, -31, 62, 28, 10), C('sootDark'), { shadow: 0.26, edge: 1.5 });
      ctx.strokeStyle = 'rgba(237,220,190,0.32)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 12, -18); ctx.lineTo(sx + 24, -18); ctx.stroke();
    }
  }
  // Rear arm sits behind the torso.
  skinLimb(-54, -430, -100, -250, 30, P.skinShade);
  cut(() => { ctx.beginPath(); ctx.moveTo(-90, -475); ctx.quadraticCurveTo(-145, -390, -123, -300); ctx.lineTo(-79, -286); ctx.lineTo(-46, -400); ctx.closePath(); }, shade(coat, -12), { shadow: 0.45, edge: 2 });
  // Tunic / robe with shoulders, waist and natural lower silhouette.
  cut(() => { ctx.beginPath(); ctx.moveTo(-48, -480); ctx.quadraticCurveTo(-83, -474, -104, -438); ctx.lineTo(-132, -70); ctx.quadraticCurveTo(-80, -5, 0, 0); ctx.quadraticCurveTo(81, -4, 132, -70); ctx.lineTo(104, -438); ctx.quadraticCurveTo(80, -474, 48, -480); ctx.closePath(); }, coat, { shadow: 0.85, edge: 2.4 });
  // Lit left shoulder and shaded right fold establish a single light direction.
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = C('whiteWarm'); ctx.beginPath(); ctx.moveTo(-85, -438); ctx.quadraticCurveTo(-35, -490, 0, -465); ctx.lineTo(-20, -100); ctx.lineTo(-100, -75); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.18; ctx.strokeStyle = C('sootDark'); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(65, -430); ctx.quadraticCurveTo(28, -250, 75, -55); ctx.stroke(); ctx.restore();
  // Collar, seams, belt and trim vary by clothing form.
  cut(P_poly([[-47, -475], [0, -422], [47, -475], [25, -493], [0, -460], [-25, -493]]), shade(trim, -4), { shadow: 0.18, edge: 1.4 });
  if (robe) {
    ctx.strokeStyle = 'rgba(226,193,128,0.75)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-82, -70); ctx.quadraticCurveTo(0, -28, 82, -70); ctx.stroke();
    ctx.strokeStyle = 'rgba(244,224,181,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, -420); ctx.lineTo(-34, -70); ctx.moveTo(14, -420); ctx.lineTo(34, -70); ctx.stroke();
  } else {
    cut(P_rr(-83, -270, 166, 31, 8), trim, { shadow: 0.22, edge: 1.2 });
    circle(0, -254, 8, P.gold);
  }
  // Head and neck with jaw, cheek plane, ear and side-profile nose.
  cut(P_rr(-22, -525, 44, 70, 12), P.skinShade, { shadow: 0.2, edge: 1 });
  cut(() => { ctx.beginPath(); ctx.moveTo(-44, -610); ctx.quadraticCurveTo(-8, -656, 42, -622); ctx.quadraticCurveTo(70, -590, 52, -535); ctx.quadraticCurveTo(42, -498, 2, -492); ctx.quadraticCurveTo(-40, -500, -54, -548); ctx.quadraticCurveTo(-64, -583, -44, -610); ctx.closePath(); }, P.skin, { shadow: 0.45, edge: 1.8 });
  ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = P.skinShade; ctx.beginPath(); ctx.moveTo(10, -615); ctx.quadraticCurveTo(67, -612, 48, -545); ctx.quadraticCurveTo(30, -510, 0, -508); ctx.quadraticCurveTo(18, -550, 10, -615); ctx.fill(); ctx.restore();
  circle(-31, -565, 9, P.skinShade); circle(-31, -565, 4, C('skin'));
  // Profile eye, brow and nose detail: graphic, not photorealistic.
  ctx.strokeStyle = C('roofDark'); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(18, -581); ctx.lineTo(32, -580); ctx.stroke();
  ctx.strokeStyle = C('roof'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(14, -595); ctx.lineTo(35, -599); ctx.stroke();
  ctx.strokeStyle = P.skinShade; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(48, -571); ctx.quadraticCurveTo(70, -558, 48, -549); ctx.stroke();
  // Hair / hat forms have a highlight facet and a darker underside.
  if (hatType === 'crown') {
    cut(P_poly([[-55, -610], [-63, -676], [-28, -638], [0, -692], [30, -638], [63, -676], [56, -610]]), P.gold, { shadow: 0.55, edge: 2 });
    ctx.strokeStyle = C('landLight'); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-32, -638); ctx.lineTo(-18, -658); ctx.moveTo(16, -656); ctx.lineTo(29, -638); ctx.stroke();
  } else if (hatType === 'sailor') {
    cut(P_poly([[-78, -608], [0, -669], [78, -608], [0, -592]]), P.ink, { shadow: 0.45, edge: 2 });
    ctx.strokeStyle = 'rgba(245,234,211,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-46, -617); ctx.lineTo(0, -646); ctx.lineTo(45, -617); ctx.stroke();
  } else if (hatType === 'helmet') {
    cut(() => { ctx.beginPath(); ctx.moveTo(-65, -575); ctx.arc(0, -580, 76, Math.PI, TAU); ctx.lineTo(87, -548); ctx.lineTo(-75, -548); ctx.closePath(); }, P.stoneDark, { shadow: 0.5, edge: 2 });
    ctx.strokeStyle = C('stoneLight'); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -578, 64, Math.PI + 0.25, -0.2); ctx.stroke();
  } else if (hatType === 'cap') {
    cut(P_rr(-58, -648, 116, 48, 12), P.ink, { shadow: 0.35, edge: 1.5 });
    cut(P_poly([[-50, -610], [45, -610], [90, -590], [15, -585], [-40, -590]]), P.ink, { shadow: 0.25, edge: 1 });
  } else {
    cut(() => { ctx.beginPath(); ctx.moveTo(-55, -582); ctx.quadraticCurveTo(-65, -666, 12, -665); ctx.quadraticCurveTo(75, -663, 61, -588); ctx.quadraticCurveTo(4, -620, -55, -582); ctx.closePath(); }, C('inkSoft'), { shadow: 0.45, edge: 1 });
  }
  // Front arm: upper sleeve, forearm and a readable hand. arm is a shoulder rotation in degrees.
  ctx.save(); ctx.translate(58, -435); ctx.rotate(rad(-armAngle + Math.sin(walk) * 8));
  cut(P_rr(-21, 0, 48, 132, 18), shade(coat, -5), { shadow: 0.35, edge: 1.6 });
  skinLimb(2, 108, 22, 198, 22, P.skin);
  cut(P_rr(9, 185, 30, 39, 10), P.skin, { shadow: 0.25, edge: 1 });
  ctx.strokeStyle = P.skinShade; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(14 + i * 7, 202); ctx.lineTo(15 + i * 7, 217); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}

// ---------- Architecture and objects ----------
export function hall() {
  // Full architectural interior; no parchment backdrop.
  const wall = ctx.createLinearGradient(0, 0, 0, 1450); wall.addColorStop(0, C('seaDark')); wall.addColorStop(0.38, C('wallBlue')); wall.addColorStop(1, C('paper'));
  ctx.fillStyle = wall; ctx.fillRect(-200, -200, W + 400, 1700);
  // High clerestory light gives the stone room a clear visual source.
  const light = ctx.createRadialGradient(540, 170, 10, 540, 170, 780); light.addColorStop(0, 'rgba(255,239,191,.38)'); light.addColorStop(1, 'rgba(255,239,191,0)'); ctx.fillStyle = light; ctx.fillRect(-200, -200, W + 400, 1000);
  const sideWall = ctx.createLinearGradient(0, 180, 0, 1400); sideWall.addColorStop(0, C('stoneLight')); sideWall.addColorStop(1, C('smoke'));
  cut(P_rr(-40, 180, 1160, 1220, 0), sideWall, { shadow: 0, edge: 0 });
  // Deep architectural bays: dark recess, lit inner arch, pilasters and capitals.
  for (const x of [120, 540, 960]) {
    cut(() => { ctx.beginPath(); ctx.moveTo(x - 160, 1390); ctx.lineTo(x - 160, 635); ctx.quadraticCurveTo(x, 400, x + 160, 635); ctx.lineTo(x + 160, 1390); ctx.closePath(); }, C('oldStoneDark'), { shadow: 0.3, edge: 1 });
    cut(() => { ctx.beginPath(); ctx.moveTo(x - 118, 1380); ctx.lineTo(x - 118, 675); ctx.quadraticCurveTo(x, 490, x + 118, 675); ctx.lineTo(x + 118, 1380); ctx.closePath(); }, C('stone'), { shadow: 0.25, edge: 1 });
    ctx.strokeStyle = 'rgba(242,224,190,0.52)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - 143, 1370); ctx.lineTo(x - 143, 650); ctx.quadraticCurveTo(x, 430, x + 143, 650); ctx.stroke();
  }
  for (const x of [330, 750]) {
    cut(P_rr(x - 27, 240, 54, 1120, 10), C('smoke'), { shadow: 0.4, edge: 1.5 });
    cut(P_rr(x - 45, 220, 90, 42, 7), P.stoneLight, { shadow: 0.2, edge: 1 });
    cut(P_rr(x - 45, 1325, 90, 34, 5), P.stoneLight, { shadow: 0.2, edge: 1 });
  }
  // Floor perspective and throne plinth.
  floorPlane(1370, 2050, C('landEdge'), 7, 540);
  cut(P_rr(355, 1050, 370, 350, 18), C('wine'), { shadow: 0.9, edge: 2 });
  cut(P_poly([[380, 1060], [540, 955], [700, 1060]]), P.gold, { shadow: 0.35, edge: 2 });
  cut(P_rr(430, 1120, 220, 285, 18), C('wine'), { shadow: 0.6, edge: 2 });
  cut(P_rr(390, 1370, 300, 72, 12), P.gold, { shadow: 0.4, edge: 2 });
  for (const x of [330, 750]) cut(P_poly([[x - 48, 280], [x + 48, 280], [x + 48, 830], [x, 775], [x - 48, 830]]), P.crimson, { shadow: 0.5, edge: 2 });
}

export function harbor(t = 0, shipX = 600) {
  const sky = ctx.createLinearGradient(0, 0, 0, 1300); sky.addColorStop(0, C('seaLight')); sky.addColorStop(1, C('paper')); ctx.fillStyle = sky; ctx.fillRect(-300, -300, W + 600, 1600);
  glow(820, 420, 230, 'rgba(239,190,106,0.18)'); cut(P_circ(820, 420, 78), C('windowWarm'), { shadow: 0.1, edge: 1 });
  // Distant headland and misty shoreline.
  cut(P_poly([[-100, 980], [80, 830], [220, 900], [400, 780], [610, 930], [840, 820], [1200, 950], [1200, 1180], [-100, 1180]]), C('oldStone'), { shadow: 0.15, edge: 1 });
  for (let i = 0; i < 4; i++) { const y = 1020 + i * 150; const wave = ctx.createLinearGradient(0, y, 0, y + 220); wave.addColorStop(0, i % 2 ? C('water') : P.sea); wave.addColorStop(1, C('seaDark'));
    cut(() => { ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, y); for (let x = -300; x <= W + 300; x += 35) ctx.lineTo(x, y + Math.sin(x * 0.009 + t * 1.1 + i) * 17); ctx.lineTo(W + 300, H + 300); ctx.closePath(); }, wave, { shadow: 0.25, edge: 1.5 });
  }
  ship(shipX, 1120 + Math.sin(t * 1.4) * 8, 0.95, Math.sin(t * 1.2) * 0.025);
  floorPlane(1450, 2050, C('sepia'), 11, 540);
}
export function ship(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); contactShadow(0, 76, 300, 34, 0.25);
  cut(P_poly([[-280, -76], [275, -76], [236, 4], [180, 55], [-190, 55], [-250, 2]]), C('roof'), { shadow: 0.9, edge: 2 });
  cut(P_poly([[-248, -65], [240, -65], [210, -15], [-220, -15]]), C('woodLight'), { shadow: 0.2, edge: 1 });
  ctx.strokeStyle = C('inkSoft'); ctx.lineWidth = 5; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-205 + i * 58, -18); ctx.lineTo(-198 + i * 58, 10); ctx.stroke(); }
  cut(P_rr(-12, -500, 24, 430, 6), C('roofDark'), { shadow: 0.45, edge: 1 });
  cut(P_poly([[-208, -430], [-24, -430], [-24, -108], [-184, -108]]), C('curb'), { shadow: 0.25, edge: 1.6 });
  cut(P_poly([[24, -452], [210, -452], [182, -118], [24, -118]]), C('paperLight'), { shadow: 0.24, edge: 1.6 });
  ctx.strokeStyle = 'rgba(92,67,47,0.28)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-195, -390); ctx.lineTo(-38, -390); ctx.moveTo(36, -405); ctx.lineTo(196, -405); ctx.stroke();
  cut(P_poly([[14, -500], [115, -462], [14, -430]]), P.crimson, { shadow: 0.25, edge: 1 });
  ctx.restore();
}

// ---------- Editorial graphics ----------
export function ribbon(text, x, y, sc = 1, size = 110) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`;
  const w = ctx.measureText(text).width + size * 1.2, h = size * 1.35;
  for (const side of [-1, 1]) cut(P_poly([[side * w / 2, -h / 2 + 22], [side * (w / 2 + 108), -h / 2 + 22], [side * (w / 2 + 72), 26], [side * (w / 2 + 108), h / 2 + 22], [side * w / 2, h / 2 + 22]]), C('wood'), { shadow: 0.5, edge: 1.5 });
  cut(P_rr(-w / 2, -h / 2, w, h, 5), P.gold, { shadow: 0.85, edge: 2 });
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(255,244,210,0.3)'); g.addColorStop(1, 'rgba(80,52,18,0.1)'); ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 5); ctx.restore();
}
export function seal(x, y, s = 1, letter = 'R') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); contactShadow(6, 26, 112, 34, 0.22);
  const path = () => { ctx.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, r = 91 + Math.sin(a * 9) * 6 + Math.sin(a * 17) * 2; i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); };
  cut(path, P.crimson, { shadow: 0.8, edge: 1.8 });
  const g = ctx.createRadialGradient(-28, -34, 8, 0, 0, 105); g.addColorStop(0, 'rgba(255,190,160,0.3)'); g.addColorStop(1, 'rgba(40,8,8,0.22)'); ctx.fillStyle = g; path(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.strokeStyle = 'rgba(70,16,17,0.72)'; ctx.lineWidth = 5; ctx.stroke();
  ctx.font = `700 80px ${SERIF}`; ctx.fillStyle = C('skin'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, 0, 5); ctx.restore();
}
export function timeline(years, x, y, w, p = 0, active = -1) {
  ctx.save(); ctx.strokeStyle = 'rgba(48,37,29,0.35)'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(x, y + 5); ctx.lineTo(x + w, y + 5); ctx.stroke();
  line([[x, y], [x + w, y]], P.ink, 5);
  years.forEach((yr, i) => { const tx = x + w * i / (years.length - 1); contactShadow(tx, y + 12, 20, 10, 0.15); cut(P_circ(tx, y, i === active ? 20 : 13), i === active ? P.crimson : P.ink, { shadow: 0.25, edge: 1 }); label(String(yr), tx, y + 65, 37, i === active ? P.crimson : P.ink); });
  const mx = x + w * clamp(p); cut(P_poly([[mx, y - 24], [mx - 24, y - 68], [mx + 24, y - 68]]), P.gold, { shadow: 0.4, edge: 1 }); ctx.restore();
}
export function slip(text, x, y, sc = 1, rot = -0.03, size = 54) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`;
  const w = ctx.measureText(text).width + 76, h = size * 1.58;
  cut(P_poly([[-w / 2, -h / 2], [w / 2 - 8, -h / 2 - 2], [w / 2, h / 2 - 4], [-w / 2 + 7, h / 2]]), P.parchLight, { shadow: 0.8, edge: 1.5 });
  ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4);
  circle(0, -h / 2 + 7, 8, P.crimson); ctx.restore();
}

export const CAPLOOK = { font: `700 86px ${SERIF}`, y: 1640, maxW: 940, fg: P.ink, hi: P.crimson };
export function captionStrip(words, x, y, sc = 1, look = CAPLOOK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = look.font; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const sp = 22, widths = words.map(w => ctx.measureText(w.txt).width), tw = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1), hw = tw / 2 + 48;
  const fit = Math.min(1, (look.maxW || 960) / (tw + 96)); ctx.scale(fit, fit);
  const paper = () => { ctx.beginPath(); ctx.moveTo(-hw, -68); for (let x = -hw; x <= hw; x += 20) ctx.lineTo(x, -68 + (rnd(x) - 0.5) * 8); for (let x = hw; x >= -hw; x -= 20) ctx.lineTo(x, 68 + (rnd(x + 7) - 0.5) * 8); ctx.closePath(); };
  cut(paper, C('paperLight'), { shadow: 0.8, edge: 1 });
  ctx.save(); ctx.globalAlpha = 0.11; ctx.strokeStyle = C('wallShadow'); ctx.lineWidth = 1; for (let i = 0; i < 18; i++) { const px = -hw + rnd(i + 11) * hw * 2; ctx.beginPath(); ctx.moveTo(px, -48); ctx.lineTo(px + 18, 45); ctx.stroke(); } ctx.restore();
  let cx = -tw / 2; words.forEach((w, i) => { ctx.fillStyle = w.hi ? look.hi : look.fg; ctx.fillText(w.txt, cx, 6); cx += widths[i] + sp; }); ctx.restore();
}
