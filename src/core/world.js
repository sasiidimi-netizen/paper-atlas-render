// PAPER ATLAS 4.0 — story-world illustration kit.
// Purpose: construct complete, colourful illustrated locations rather than isolated paper icons.
// Deterministic Canvas 2D; no external assets, runtime dependencies or random-per-frame state.
import { ctx, W, H, TAU, clamp, lerp, rnd, circle, ell, line } from './lib.js';
import { color as C, getPalette } from './palette.js';
import { drawToon } from './toon.js';
import { pathLength, pathSample } from './motion.js';

export const WORLD = new Proxy({}, {
  get(_target, key) {
    const p = getPalette();
    const aliases = {"sky": "skyTop", "skyDeep": "skyDeep", "cloud": "cloud", "cloudShade": "cloudShade", "grass": "ground", "grassDeep": "groundDeep", "grassLight": "groundLight", "road": "road", "roadLight": "roadLight", "sidewalk": "sidewalk", "curb": "curb", "brick": "brick", "brickDark": "brickDark", "cream": "wallLight", "white": "white", "navy": "navy", "blue": "blue", "blueLight": "blueLight", "red": "red", "yellow": "yellow", "green": "green", "teal": "teal", "glass": "glass", "skin": "skinTones", "shirts": "clothTones", "pants": "trouserTones", "hair": "hairTones"};
    const role = aliases[key];
    return role ? p[role] : undefined;
  }
});

const shade = (hex, amount) => {
  const h = String(hex).replace('#', '');
  if (h.length !== 6) return hex;
  const rgb = [0, 2, 4].map(i => clamp(parseInt(h.slice(i, i + 2), 16) + amount, 0, 255));
  return '#' + rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
};
const rr = (x, y, w, h, r, fill, stroke = null, sw = 0) => {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (stroke && sw) { ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.stroke(); }
};
const poly = (pts, fill, stroke = null, sw = 0) => {
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); if (stroke && sw) { ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.lineJoin = 'round'; ctx.stroke(); }
};
const grad = (x1, y1, x2, y2, stops) => {
  const g = ctx.createLinearGradient(x1, y1, x2, y2); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g;
};

export function sky({ top = WORLD.sky, bottom = C('skyBottom'), sun = true, sunX = 850, sunY = 270, clouds = 4, time = 0, seed = 1 } = {}) {
  ctx.fillStyle = grad(0, 0, 0, 1050, [[0, top], [1, bottom]]); ctx.fillRect(-200, -200, W + 400, 1300);
  if (sun) {
    const halo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 260);
    halo.addColorStop(0, 'rgba(255,240,174,.48)'); halo.addColorStop(1, 'rgba(255,240,174,0)');
    ctx.fillStyle = halo; ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
    circle(sunX, sunY, 58, C('sun')); circle(sunX - 16, sunY - 18, 17, 'rgba(255,255,255,.24)');
  }
  for (let i = 0; i < clouds; i++) cloud(105 + i * 286 + Math.sin(time * 0.12 + i) * 10, 245 + rnd(seed + i * 7) * 260, 0.72 + rnd(seed + i * 11) * 0.62, time * (i % 2 ? 0.4 : 0.25));
}

export function cloud(x, y, s = 1, drift = 0) {
  ctx.save(); ctx.translate(x + drift, y); ctx.scale(s, s);
  ell(8, 28, 96, 25, 'rgba(32,83,112,.10)');
  ctx.fillStyle = WORLD.cloud; ctx.beginPath(); ctx.moveTo(-94, 26); ctx.bezierCurveTo(-122, 0, -99, -33, -58, -34);
  ctx.bezierCurveTo(-48, -91, 25, -99, 47, -47); ctx.bezierCurveTo(97, -68, 128, -35, 115, 5);
  ctx.bezierCurveTo(144, 31, 102, 47, 70, 43); ctx.lineTo(-70, 43); ctx.bezierCurveTo(-93, 43, -109, 35, -94, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-57, -27); ctx.quadraticCurveTo(-31, -63, 7, -48); ctx.stroke();
  ctx.restore();
}

export function hills({ horizon = 1030, back = C('horizon'), front = WORLD.grass, time = 0 } = {}) {
  ctx.fillStyle = back; ctx.beginPath(); ctx.moveTo(-100, horizon + 60);
  for (let x = -100; x <= W + 120; x += 35) ctx.lineTo(x, horizon + Math.sin(x * 0.003 + 0.7) * 76 + Math.sin(x * 0.008) * 22);
  ctx.lineTo(W + 120, H); ctx.lineTo(-100, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = front; ctx.beginPath(); ctx.moveTo(-100, horizon + 180);
  for (let x = -100; x <= W + 120; x += 30) ctx.lineTo(x, horizon + 190 + Math.sin(x * 0.0025 + 1.5) * 88 + Math.sin(x * 0.007 + time * 0.05) * 17);
  ctx.lineTo(W + 120, H); ctx.lineTo(-100, H); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.16; ctx.fillStyle = C('groundTexture');
  for (let i = 0; i < 28; i++) { const x = rnd(i + 17) * W, y = horizon + 230 + rnd(i + 44) * 420; ell(x, y, 22 + rnd(i + 4) * 50, 3 + rnd(i + 8) * 6, ctx.fillStyle); }
  ctx.globalAlpha = 1;
}

export function ground({ y = 1280, color = WORLD.grass, horizon = 960 } = {}) {
  const g = grad(0, horizon, 0, H, [[0, shade(color, 20)], [0.42, color], [1, shade(color, -22)]]);
  ctx.fillStyle = g; ctx.fillRect(-200, y, W + 400, H - y + 300);
  // Sparse grass tufts provide a scale cue without turning the ground into noise.
  ctx.save(); ctx.globalAlpha = 0.23; ctx.strokeStyle = shade(color, -55); ctx.lineWidth = 4;
  for (let i = 0; i < 42; i++) { const x = rnd(i + 101) * W, yy = y + 65 + rnd(i + 201) * 540; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - 5, yy - 13); ctx.moveTo(x, yy); ctx.lineTo(x + 5, yy - 17); ctx.stroke(); }
  ctx.restore();
}

export function road({ horizon = 1390, bottom = 2100, color = WORLD.road, sidewalk = true, vanishingX = 540 } = {}) {
  if (sidewalk) {
    poly([[-200, horizon - 90], [W + 200, horizon - 90], [W + 200, horizon + 75], [-200, horizon + 75]], WORLD.sidewalk);
    ctx.strokeStyle = C('roadEdge'); ctx.lineWidth = 5;
    for (let x = -100; x < W + 200; x += 105) { ctx.beginPath(); ctx.moveTo(x, horizon - 82); ctx.lineTo(x - 20, horizon + 70); ctx.stroke(); }
  }
  poly([[-260, horizon], [W + 260, horizon], [W + 420, bottom], [-420, bottom]], color);
  poly([[-260, horizon], [W + 260, horizon], [W + 260, horizon + 28], [-260, horizon + 28]], C('curb'));
  // Broken centre line recedes to one point.
  ctx.strokeStyle = C('roadMark'); ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const p = (i + 1) / 8, y = horizon + (bottom - horizon) * p * p;
    const w = 3 + p * 15, len = 18 + p * 58;
    rr(vanishingX - w / 2, y, w, len, w / 2, C('roadMarkLight'));
  }
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, horizon + 50); ctx.lineTo(-100, bottom); ctx.moveTo(W, horizon + 50); ctx.lineTo(W + 100, bottom); ctx.stroke();
}

export function tree(x, y, s = 1, seed = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // Ground contact and slightly tapered trunk.
  ell(7, 4, 72, 18, 'rgba(28,60,34,.18)');
  poly([[-17, 0], [-10, -155], [7, -183], [22, -150], [28, 0]], C('wood'));
  line([[-2, -34], [3, -135], [28, -170]], C('woodLight'), 8);
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4, xx = Math.cos(a) * (28 + rnd(seed + i) * 28), yy = -190 + Math.sin(a) * (30 + rnd(seed + i + 9) * 28);
    circle(xx, yy, 51 + rnd(seed + i + 20) * 20, i % 2 ? C('foliageDark') : C('foliage'));
    circle(xx - 14, yy - 15, 20, 'rgba(192,231,126,.28)');
  }
  circle(-16, -238, 47, C('foliageLight')); ctx.restore();
}

/** Distant commercial/urban block with varied rooflines and lit window rhythm. */
export function cityBlock({ horizon = 1060, seed = 1, count = 8, minH = 190, maxH = 430 } = {}) {
  for (let i = 0; i < count; i++) {
    const x = i * (W / count) - 28 + (rnd(seed + i) - 0.5) * 48;
    const bw = W / count + 36, bh = minH + rnd(seed + i * 5) * (maxH - minH), y = horizon - bh;
    const palette = [C('wallStone'), C('wallCool'), C('wallWarm'), C('wallBlue'), C('wallStone')];
    const face = palette[i % palette.length];
    poly([[x, y], [x + bw - 24, y], [x + bw - 24, horizon], [x, horizon]], face, C('wallOutline'), 3);
    poly([[x + bw - 24, y], [x + bw, y + 14], [x + bw, horizon], [x + bw - 24, horizon]], shade(face, -34));
    poly([[x - 6, y], [x + bw - 25, y], [x + bw - 4, y - 16], [x + 12, y - 16]], shade(face, 17));
    for (let row = 0; row < Math.floor(bh / 62); row++) for (let col = 0; col < 3; col++) {
      const wx = x + 18 + col * ((bw - 55) / 3), wy = y + 32 + row * 54;
      rr(wx, wy, Math.max(15, (bw - 75) / 4), 29, 3, i % 3 === 0 ? C('glassLight') : C('glassDeep'), C('trimLight'), 3);
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(wx + 4, wy + 4, 4, 18);
    }
    if (i % 3 === 1) { rr(x + 9, y - 26, 62, 12, 3, C('metalDark')); rr(x + 26, y - 52, 24, 27, 4, C('metal')); }
  }
}

/** Expressive Canvas character with individual face, hair, clothing, hands and action pose. */
export function person(o = {}) {
  const seed = o.seed || 1, s = o.scale ?? 1, facing = o.facing === -1 ? -1 : 1;
  const palette = getPalette();
  const pick = (arr, n) => arr[Math.floor(rnd(seed * 31 + n * 17) * arr.length)];
  const skin = o.skin || pick(palette.skinTones, 1);
  const hair = o.hair || pick(palette.hairTones, 2);
  const shirt = o.shirt || pick(palette.clothTones, 3);
  const pants = o.pants || pick(palette.trouserTones, 4);
  const styles = ['short', 'part', 'curly', 'long', 'bald'];
  const hats = ['none', 'cap', 'boater', 'beanie', 'none', 'bowler'];
  const hat = o.hat ?? hats[Math.floor(rnd(seed * 23 + 11) * hats.length)];
  const neck = o.neck ?? (seed % 5 === 0 ? 'scarf' : seed % 7 === 0 ? 'collar' : 'none');
  const hairStyle = o.hairStyle || styles[Math.floor(rnd(seed * 13 + 5) * styles.length)];
  const unit = 0.205 * s;
  const bob = (o.action === 'walk') ? Math.abs(Math.sin((o.walk || 0) * 2)) * 5 * s : 0;
  ctx.save();
  ctx.translate(o.x || 0, (o.y || 0) + bob);
  // Soft contact shadow stays on the ground, outside the character's local transform.
  ell(0, 2, 58 * unit * 2.45, 13 * unit * 2.45, 'rgba(12,22,30,.24)');
  ctx.scale(unit * facing, unit);
  ctx.translate(-256, -1000);
  if (o.bag) {
    ctx.save(); ctx.fillStyle = o.bagColor || C('woodLight'); ctx.strokeStyle = C('ink'); ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(112, 510, 72, 120, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(148, 510, 28, Math.PI, 0); ctx.stroke(); ctx.restore();
  }
  const mood = o.mood || (o.action === 'shrug' ? 'worried' : o.action === 'point' ? 'determined' : 'neutral');
  const idle = [7, 5];
  // Arms counter-swing against the legs on the existing walk cycle: the phase already alternates the
  // legs, so the shoulders alternate with it instead of being pinned at one angle.
  const swing = o.action === 'walk' ? Math.sin(o.walk || 0) : 0;
  const actionArms = {
    stand: { armL: idle, armR: idle },
    walk: { armL: [22 + swing * 20, -14 - Math.max(0, swing) * 12], armR: [22 - swing * 20, -14 + Math.max(0, -swing) * 12] },
    point: { armL: idle, armR: [122, -10] },
    shrug: { armL: [126, -38], armR: [126, -38] },
    wave: { armL: idle, armR: [148, -54] },
    phone: { armL: idle, armR: [142, -100] },
    hold: { armL: [48, -36], armR: [48, -36] },
  };
  const pose = actionArms[o.action] || actionArms.stand;
  const holdPhone = o.action === 'phone' ? (g, x, y, a) => {
    g.save(); g.translate(x, y - 12); g.rotate(a + 0.12); g.fillStyle = C('screenDark'); g.strokeStyle = C('ink'); g.lineWidth = 7;
    g.beginPath(); g.roundRect(-22, -42, 44, 84, 9); g.fill(); g.stroke(); g.fillStyle = C('glassLight'); g.fillRect(-14, -29, 28, 56); g.restore();
  } : undefined;
  drawToon(ctx, {
    body: shirt, shade: shade(shirt, -36), head: skin, hairCol: hair, hairStyle,
    patCol: shade(shirt, -42), pattern: o.pattern || (seed % 7 === 0 ? 'stripes' : seed % 11 === 0 ? 'check' : 'plain'),
    hat, hatCol: o.hatColor || hair, neck, neckCol: o.neckColor || C('red'),
    extra: o.beard ? ['mustache'] : [], beard: !!o.beard, beardCol: hair, kid: !!o.kid,
  }, {
    mood, legs: o.action === 'walk' ? 'walk' : 'stand', phase: o.walk || 0,
    armL: pose.armL, armR: pose.armR, holdR: holdPhone,
    look: o.look || [0, 0], blink: o.blink || 0, talk: o.talk || 0,
    lean: (o.lean || 0) + (o.action === 'walk' ? 2.5 : 0), bob: o.bob || 0,
  });
  ctx.restore();
}

/** Figure height in px at scale 1 (the toon box is 960 tall inside a 1024 box at 0.205 scale). */
export const FIGURE_H = 960 * 0.205;

const mixTo = (hex, other, k) => {
  const a = String(hex).replace('#', ''), b = String(other).replace('#', '');
  if (a.length !== 6 || b.length !== 6) return hex;
  const ch = (i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k);
  return '#' + [0, 2, 4].map((i) => ch(i).toString(16).padStart(2, '0')).join('');
};

/**
 * Lanes of walking figures built on the existing person() walk cycle, with the phase tied to the
 * ground distance travelled (so the cadence follows the speed) and each figure wrapping off-screen.
 *   W.walkers({ t, lanes: [{ y, scale, speed, count, dir }] })
 * o.stride = ground distance of one full cycle, as a fraction of figure height (default 0.5).
 */
export function walkers(o = {}) {
  const t = o.t ?? 0;
  const seed = o.seed ?? 1;
  const span = o.span ?? W + 520;
  const x0 = o.x ?? -260;
  const lanes = o.lanes || [{ y: o.y ?? 1280, scale: o.scale ?? 1, speed: o.speed ?? 90, count: o.count ?? 6, dir: o.dir ?? 1 }];
  const tint = o.tint ?? 0;
  const tintColor = C('horizon') || C('skyBottom');
  lanes.forEach((lane, li) => {
    const dir = lane.dir ?? 1, count = lane.count ?? 6, y = lane.y ?? 1280;
    for (let i = 0; i < count; i++) {
      const s1 = seed * 13.7 + li * 37.1 + i * 7.3;
      const s2 = seed * 29.3 + li * 11.9 + i * 3.7;
      const speed = (lane.speed ?? 90) * (0.82 + 0.36 * rnd(s1));
      const dist = speed * Math.max(0, t - (lane.startAt ?? 0)) + rnd(s2) * span;
      const wrapped = ((dist % span) + span) % span;
      const x = x0 + (dir > 0 ? wrapped : span - wrapped);
      const scale = (lane.scale ?? 1) * (0.94 + 0.12 * rnd(s1 + 5));
      const yy = y + (rnd(s1 + 11) - 0.5) * (o.jitter ?? 10) * (lane.scale ?? 1);
      const phase = (dist / ((o.stride ?? 0.5) * FIGURE_H * scale)) * TAU;
      const k = lane.tint ?? tint;
      person({
        x, y: yy, scale, seed: seed * 31 + li * 17 + i * 5, action: 'walk', walk: phase, facing: dir,
        hat: rnd(s2 + 9) > 0.78 ? (rnd(s1 + 3) > 0.5 ? 'cap' : 'beanie') : undefined,
        bag: rnd(s1 + 7) > 0.8,
        skin: k ? mixTo(pickTone(seed * 31 + li * 17 + i * 5, 1), tintColor, k) : undefined,
        shirt: k ? mixTo(pickTone(seed * 31 + li * 17 + i * 5, 3), tintColor, k) : undefined,
        pants: k ? mixTo(pickTone(seed * 31 + li * 17 + i * 5, 4), tintColor, k) : undefined,
      });
    }
  });
}

/**
 * One walking figure travelling a path at a speed in px/s, with the walk cycle tied to the distance
 * covered (stride = ground distance of one cycle, as a fraction of figure height).
 *   W.personOnPath({ t, path, speed, scale, seed, hat, bag })
 */
export function personOnPath(o = {}) {
  const dir = o.dir ?? 1;
  const path = o.path || [[o.x ?? 0, o.y ?? 0], [(o.x ?? 0) + dir * 4000, o.y ?? 0]];
  const total = pathLength(path);
  const dist = o.dist ?? (o.speed ?? 90) * Math.max(0, (o.t ?? 0) - (o.startAt ?? 0));
  const dd = o.loop && total > 0 ? ((dist % total) + total) % total : Math.min(dist, total);
  const at = pathSample(path, dd, dir);
  const scale = o.scale ?? 1;
  const phase = (dist / ((o.stride ?? 0.5) * FIGURE_H * scale)) * TAU;
  return person({ ...o, x: at.x, y: at.y, scale, facing: at.dir, action: 'walk', walk: phase });
}

/** The same seeded tone pick person() uses, so a tinted lane keeps each figure's own colours. */
function pickTone(seed, n) {
  const palette = getPalette();
  const arr = n === 1 ? palette.skinTones : n === 3 ? palette.clothTones : palette.trouserTones;
  return arr[Math.floor(rnd(seed * 31 + n * 17) * arr.length)];
}

/** Perspective-scaled human group. Stable seed means no flicker from frame to frame. */
export function crowd({ x = 80, y = 1280, count = 12, spacing = 66, scale = 0.9, seed = 1, depth = true, actions = ['stand', 'walk', 'phone', 'point'] } = {}) {
  for (let i = 0; i < count; i++) {
    const r = rnd(seed + i * 19), z = depth ? 0.58 + r * 0.52 : 1;
    person({ x: x + i * spacing + (r - 0.5) * 20, y: y - (depth ? i * 2 : 0), scale: scale * z,
      seed: seed * 37 + i * 13, action: actions[Math.floor(rnd(seed + i * 3) * actions.length)],
      facing: rnd(seed + i * 5) > 0.5 ? 1 : -1, bag: rnd(seed + i * 7) > 0.75 });
  }
}

/** Full 3/4-view retail frontage with a readable side wall, glazing, sign and interior display. */
export function storefront(o = {}) {
  const x = o.x ?? 540, y = o.y ?? 1360, w = o.w ?? 690, h = o.h ?? 610, d = o.depth ?? w * 0.16;
  const left = x - w / 2, top = y - h, right = x + w / 2, sign = o.sign || 'SHOP';
  const wall = o.wall || C('wallLight'), trim = o.trim || C('red'), glass = o.glass || C('glassLight');
  // Contact shadow and right return plane establish the building's depth.
  ell(x + d * 0.35, y + 18, w * 0.62, 31, 'rgba(25,42,48,.22)');
  poly([[right, top + 25], [right + d, top + 63], [right + d, y - 3], [right, y]], shade(wall, -48), shade(wall, -65), 3);
  poly([[left, top + 26], [right, top + 26], [right, y], [left, y]], grad(left, top, right, y, [[0, shade(wall, 12)], [.52, wall], [1, shade(wall, -21)]]), shade(wall, -40), 4);
  // Roof cap with a visible top plane.
  poly([[left - 15, top + 26], [right + 15, top + 26], [right + d + 12, top + 5], [left + 5, top + 5]], C('whiteWarm'), C('roofLight'), 3);
  rr(left - 16, top + 7, w + 32, 27, 5, o.roof || C('whiteWarm'), C('metalDark'), 3);
  // Sign board and edge highlight.
  rr(left + 20, top + 53, w - 40, 84, 9, shade(trim, -36), C('redDark'), 3);
  rr(left + 20, top + 45, w - 40, 80, 9, trim, C('whiteWarm'), 4);
  ctx.fillStyle = C('white'); ctx.font = `900 ${o.signSize || 46}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(sign, x, top + 84, w - 75);
  // Glazed shop windows with clear frame and reflections.
  const winY = top + 174, winH = Math.max(170, h * 0.43), gap = 20, displayW = w * 0.69, winW = (displayW - 60) / 2;
  for (let i = 0; i < 2; i++) {
    const wx = left + 24 + i * (winW + gap + 18);
    rr(wx - 7, winY - 7, winW + 14, winH + 14, 7, C('glassFrame'), C('whiteWarm'), 4);
    rr(wx, winY, winW, winH, 3, grad(wx, winY, wx, winY + winH, [[0, C('glassLight')], [.54, glass], [1, C('glassDeep')]]));
    // Reflected sky and floor bands.
    poly([[wx + 8, winY + 9], [wx + winW * .48, winY + 9], [wx + winW * .22, winY + winH - 8], [wx + 8, winY + winH - 8]], 'rgba(255,255,255,.22)');
    ctx.strokeStyle = C('trimLight'); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(wx + winW * .5, winY); ctx.lineTo(wx + winW * .5, winY + winH); ctx.stroke();
    ctx.strokeStyle = 'rgba(37,64,78,.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(wx + 5, winY + winH * .73); ctx.lineTo(wx + winW - 5, winY + winH * .73); ctx.stroke();
    // Interior display shelves and small merchandise blocks.
    for (let r = 0; r < 2; r++) {
      const sy = winY + winH * (.48 + r * .25); rr(wx + 15, sy, winW - 30, 8, 3, C('whiteWarm'));
      for (let j = 0; j < 4; j++) { const bx = wx + 22 + j * ((winW - 55) / 4); rr(bx, sy - 34 - (j % 2) * 5, 24, 31, 4, [WORLD.red, WORLD.yellow, WORLD.blue, WORLD.green][(j + r) % 4], C('whiteWarm'), 2); }
    }
  }
  // Recessed entrance, door glass and threshold.
  const dw = w * .18, dx = x + w * .29;
  rr(dx - dw / 2 - 12, y - h * .49 - 12, dw + 24, h * .49 + 25, 7, C('glassFrame'), C('whiteWarm'), 4);
  rr(dx - dw / 2, y - h * .49, dw, h * .49, 4, C('glass'), C('glassLight'), 3);
  rr(dx - 4, y - h * .49 + 4, 8, h * .49 - 8, 2, C('whiteWarm'));
  circle(dx + dw * .31, y - h * .24, 6, C('yellowLight'));
  rr(dx - dw * .62, y - 8, dw * 1.24, 15, 4, C('trim'));
  // Small wall sconces create highlights at night or in shaded streets.
  for (const sx of [left + 32, right - 32]) { rr(sx - 8, top + 153, 16, 43, 5, C('metalDark')); circle(sx, top + 202, 13, C('warmLight')); }
  // Optional awning: alternating panels provide readable shop scale.
  if (o.awning) {
    const ay = top + 135, aw = w - 44, awX = left + 22, n = 8;
    for (let i = 0; i < n; i++) { const sx = awX + i * aw / n; poly([[sx, ay], [sx + aw / n, ay], [sx + aw / n + 7, ay + 52], [sx + 7, ay + 52]], i % 2 ? C('whiteWarm') : trim, C('trim'), 1.5); }
  }
  // Thin fascia edges and corner bolts keep the construction crisp.
  ctx.strokeStyle = 'rgba(255,255,255,.48)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(left + 7, top + 147); ctx.lineTo(left + 7, y - 18); ctx.stroke();
  return { left, right, top, bottom: y, doorX: dx, doorY: y };
}

/** A lattice mobile tower with real triangulation, platform and panel antennas. */
export function telecomTower(o = {}) {
  const x = o.x ?? 540, y = o.y ?? 1430, h = o.h ?? 760, sway = o.sway ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
  ell(0, 9, 130, 24, 'rgba(24,47,56,.2)');
  // Four-legged tapered mast; each face has repeated diagonals.
  const topW = h * .075, baseW = h * .26;
  poly([[-baseW / 2, 0], [-topW / 2, -h], [topW / 2, -h], [baseW / 2, 0]], C('metal'), C('metalDark'), 5);
  ctx.strokeStyle = C('metalLight'); ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-baseW / 2, 0); ctx.lineTo(-topW / 2, -h); ctx.moveTo(baseW / 2, 0); ctx.lineTo(topW / 2, -h); ctx.stroke();
  ctx.strokeStyle = C('metalDark'); ctx.lineWidth = 6;
  const steps = 11;
  for (let i = 0; i < steps; i++) {
    const p0 = i / steps, p1 = (i + 1) / steps;
    const y0 = -h * p0, y1 = -h * p1, w0 = lerp(baseW, topW, p0), w1 = lerp(baseW, topW, p1);
    ctx.beginPath(); ctx.moveTo(-w0 / 2, y0); ctx.lineTo(w1 / 2, y1); ctx.moveTo(w0 / 2, y0); ctx.lineTo(-w1 / 2, y1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-w0 / 2, y0); ctx.lineTo(w0 / 2, y0); ctx.stroke();
  }
  // Antenna panels and a top mast.
  for (const side of [-1, 1]) {
    rr(side * topW * .85 - 16, -h + 65, 32, 116, 6, C('metalLight'), C('metalDark'), 4);
    rr(side * topW * .85 - 11, -h + 78, 22, 28, 3, C('glass'));
    line([[side * topW * .85, -h + 65], [side * topW * 1.15, -h + 35]], C('metalDark'), 5);
  }
  line([[0, -h], [0, -h - 125]], C('metal'), 7);
  rr(-24, -h - 20, 48, 17, 6, o.badge || WORLD.red);
  if (o.signal) {
    ctx.strokeStyle = C('whiteCool'); ctx.lineWidth = 7;
    for (let r = 45; r <= 135; r += 45) { ctx.beginPath(); ctx.arc(0, -h - 65, r, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke(); }
  }
  ctx.restore();
}

/** Readable vehicle silhouette with glass, bumpers, lamps, wheels and a branded side panel. */
export function van(o = {}) {
  const x = o.x ?? 540, y = o.y ?? 1510, s = o.scale ?? 1, color = o.color || WORLD.red, brand = o.brand || '';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(6, 20, 255, 29, 'rgba(20,39,48,.24)');
  // Main cargo body and raised cab nose.
  poly([[-230, -160], [125, -160], [125, -222], [220, -222], [267, -166], [267, -35], [235, -14], [-230, -14]], shade(color, -28), C('metalDark'), 7);
  poly([[-220, -166], [118, -166], [118, -213], [207, -213], [247, -163], [247, -38], [218, -32], [-220, -32]], color, C('whiteWarm'), 5);
  poly([[137, -201], [204, -201], [234, -163], [137, -163]], C('glassLight'), C('metalDark'), 5);
  poly([[146, -195], [194, -195], [220, -168], [146, -168]], 'rgba(255,255,255,.28)');
  rr(-187, -145, 286, 85, 9, 'rgba(255,255,255,.12)');
  if (brand) { ctx.fillStyle = C('white'); ctx.font = '900 39px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(brand, -43, -103, 260); }
  rr(-215, -34, 455, 20, 7, C('whiteWarm')); rr(230, -105, 25, 26, 5, C('yellowLight')); rr(235, -72, 16, 16, 5, C('whiteCool'));
  for (const wx of [-150, 166]) { circle(wx, -15, 43, C('inkDeep')); circle(wx, -15, 25, C('metalLight')); circle(wx, -15, 10, C('whiteCool')); }
  ctx.restore();
}

/** Premium graphic device rendering; physical body, side thickness, glass sheen and screen content. */
export function smartphone(o = {}) {
  const x = o.x ?? 540, y = o.y ?? 970, s = o.scale ?? 1, rot = o.rotation ?? -0.08;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // Side extrusion and ground shadow.
  ctx.save(); ctx.translate(15, 20); rr(-178, -335, 356, 670, 48, C('ink'), C('inkDeep'), 8); ctx.restore();
  ctx.shadowColor = 'rgba(13,28,39,.34)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 24;
  rr(-178, -345, 356, 670, 48, C('screenDark'), C('inkDeep'), 8); ctx.shadowColor = 'transparent';
  // Metal edge highlight and side buttons.
  rr(-167, -333, 334, 646, 39, C('metalLight'), C('metal'), 4);
  rr(-156, -322, 312, 624, 31, grad(-150, -320, 150, 320, [[0, C('screenDark')], [0.6, C('screen')], [1, C('inkDeep')]]));
  rr(-143, -307, 286, 594, 24, grad(-143, -307, 143, 287, [[0, o.screenTop || C('screenLight')], [.5, o.screen || C('whiteWarm')], [1, C('glass')]]));
  // Glass reflection is separate from the interface and does not obscure it.
  poly([[-136, -295], [-28, -295], [-90, 0], [-136, 100]], 'rgba(255,255,255,.17)');
  rr(-43, -305, 86, 15, 8, C('screenDark')); circle(0, -297, 4, C('metal'));
  // Status row and contextual screen content.
  ctx.fillStyle = C('navy'); ctx.font = '700 18px Inter'; ctx.textAlign = 'left'; ctx.fillText(o.status || '9:41', -116, -265);
  if (o.mode === 'call') {
    circle(0, -95, 65, C('whiteWarm')); circle(0, -95, 43, C('green'));
    ctx.save(); ctx.translate(0, -95); ctx.rotate(-0.5); rr(-10, -25, 20, 50, 10, C('white')); ctx.restore();
    ctx.fillStyle = C('navy'); ctx.textAlign = 'center'; ctx.font = '700 27px Inter'; ctx.fillText(o.label || 'Connected', 0, 10);
    ctx.font = '500 20px Inter'; ctx.fillText(o.subLabel || '00:24', 0, 43);
  } else if (o.mode === 'data') {
    ctx.fillStyle = C('navy'); ctx.textAlign = 'center'; ctx.font = '900 28px Inter'; ctx.fillText(o.label || 'DATA USED', 0, -156);
    rr(-103, -78, 206, 32, 16, C('whiteWarm')); rr(-103, -78, clamp(o.amount ?? .72) * 206, 32, 16, o.accent || WORLD.red);
    for (let i = 0; i < 5; i++) { const bx = -95 + i * 48; rr(bx, 5, 29, 80 + (i % 2) * 32, 7, i < (o.bars || 3) ? WORLD.blue : C('glass')); }
    ctx.font = '700 20px Inter'; ctx.fillText(o.subLabel || '4.0 GB', 0, 133);
  } else {
    circle(0, -75, 72, C('whiteWarm')); circle(0, -75, 43, WORLD.blue); circle(0, -75, 14, C('white'));
    rr(-83, 45, 166, 22, 11, 'rgba(30,66,86,.18)'); rr(-83, 45, 118, 22, 11, WORLD.green);
    rr(-62, 100, 124, 14, 7, 'rgba(28,53,71,.16)');
  }
  // Home bar, side controls and metallic catchlight.
  rr(-42, 277, 84, 6, 3, C('metalDark')); rr(169, -110, 10, 72, 5, C('metal')); rr(-174, -72, 8, 44, 4, C('metal'));
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-136, -258); ctx.lineTo(-136, 180); ctx.stroke();
  ctx.restore();
}

export function signalWaves(x, y, progress = 1, color = C('signalColor')) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let i = 1; i <= 4; i++) {
    const r = 38 + i * 42; ctx.globalAlpha = (1 - (i - 1) * .16) * clamp(progress);
    ctx.beginPath(); ctx.arc(x, y, r, -Math.PI * .84, -Math.PI * .16); ctx.stroke();
  }
  ctx.restore();
}

/** Three-plane illustrated environment helper. Call in back-to-front order. */
export function environment({ time = 0, seed = 1, urban = false, roadY = 1450 } = {}) {
  sky({ time, seed });
  if (urban) cityBlock({ horizon: 1110, seed, count: 8, minH: 230, maxH: 440 });
  else hills({ horizon: 1050, time });
  ground({ y: 1230, color: urban ? C('greenLight') : WORLD.grass, horizon: 990 });
  if (urban) {
    tree(85, 1285, .72, seed + 12); tree(988, 1290, .78, seed + 26);
    road({ horizon: roadY, bottom: 2110, sidewalk: true });
  }
}
