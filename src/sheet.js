// Paper Atlas 4.0 art-direction board. Uses the actual local world/asset kit.
import { ctx } from './core/lib.js';
import { startBoard, panel, frame, small, swatches, rules } from './core/board.js';
import * as W from './core/world.js';
import * as K from './core/kit.js';

const cv = document.getElementById('cv');
await document.fonts.load('900 40px Inter');
startBoard(cv, { title: 'PAPER ATLAS 4.0 · STORY WORLDS', bg: '#172A3A', line: '#365369', head: '#F4F1E5', accent: '#F4C542' });

function hero() {
  W.environment({ urban: true, seed: 31, roadY: 1450, time: 1.2 });
  W.telecomTower({ x: 865, y: 1190, h: 720, signal: true });
  W.storefront({ x: 520, y: 1435, w: 650, h: 585, depth: 112, sign: 'HUTCH', trim: '#EA6B2D', wall: '#F0E4CE', awning: true });
  W.tree(90, 1320, .85, 12); W.tree(1000, 1320, .78, 16);
  W.person({ x: 260, y: 1475, scale: 1.7, seed: 10, action: 'walk', walk: 1.2, shirt: '#2F83B8', bag: true });
  W.person({ x: 650, y: 1472, scale: 1.45, seed: 18, action: 'phone', shirt: '#D95C4F' });
  W.person({ x: 780, y: 1478, scale: 1.55, seed: 21, action: 'point', shirt: '#4B9A70' });
  W.van({ x: 620, y: 1790, scale: .92, color: '#EA6B2D', brand: 'HUTCH' });
  K.captionStrip([{ txt: 'A' }, { txt: 'network', hi: 1 }, { txt: 'changes a city.' }], 540, 1650, .7, { ...K.CAPLOOK, y: 1650 });
}

let b = panel(20, 80, 455, 920, 1, 'FULL ENVIRONMENT');
frame(b.x + 3, b.y + 2, 420, hero);
small('LOCATION · LANDMARK · PEOPLE · VEHICLES', b.x + 210, b.y + 790, 'center', 15, '#D9E8E8');

b = panel(495, 80, 650, 440, 2, 'MATERIAL + CHARACTER DETAIL');
frame(b.x + 8, b.y + 4, 188, () => {
  W.sky({ top: '#388DC0', bottom: '#B9DCE6', clouds: 2, seed: 3 });
  W.hills({ horizon: 980, back: '#A2CA76', front: '#67A84D' });
  W.person({ x: 540, y: 1500, scale: 2.7, seed: 8, action: 'phone', shirt: '#D95D50', pants: '#263C54', bag: true });
});
frame(b.x + 218, b.y + 4, 188, () => {
  W.sky({ top: '#478EBC', bottom: '#E6D9B7', sun: true, clouds: 1, seed: 4 });
  W.hills({ horizon: 1050, back: '#94C17A', front: '#6EA953' });
  W.telecomTower({ x: 540, y: 1500, h: 1000, signal: true });
});
small('INDIVIDUAL SILHOUETTES · GLASS · METAL · CLOTH', b.x + 325, b.y + 350, 'center', 14);

b = panel(495, 540, 650, 460, 3, 'STORY OBJECTS');
frame(b.x + 8, b.y + 4, 188, () => {
  W.sky({ top: '#6CB4D4', bottom: '#EBDAB8', clouds: 1, seed: 5 });
  W.hills({ horizon: 950, back: '#9CC67C', front: '#74AA5C' });
  W.storefront({ x: 540, y: 1370, w: 720, h: 620, sign: 'LOCAL SHOP', trim: '#D9493F', awning: true });
});
frame(b.x + 218, b.y + 4, 188, () => {
  W.sky({ top: '#304F70', bottom: '#A2BBC3', sun: false, clouds: 0 });
  W.smartphone({ x: 540, y: 980, scale: 1.5, rotation: -.08, mode: 'data', label: 'DATA USED', subLabel: '4.0 GB', amount: .78 });
});
small('SHOP · PRODUCT · INFRASTRUCTURE · PROCESS', b.x + 325, b.y + 370, 'center', 14);

b = panel(1165, 80, 735, 920, 4, 'DIRECTING RULES');
rules(b, [
  'EVERY NARRATION BEAT HAS A SPECIFIC VISUAL IDEA.',
  'SHOW THE LOCATION BEFORE THE INFOGRAPHIC.',
  'PEOPLE PERFORM ACTIONS; THEY ARE NOT ICONS.',
  'USE FAR / MIDDLE / NEAR PLANES.',
  'MOTIVATE CAMERA MOVES WITH NEW INFORMATION.',
  'USE A DIFFERENT SHOT GRAMMAR EACH BEAT.',
  'FACTUAL SIGNS, BRANDS AND DETAILS MUST BE VERIFIED.',
  'NO GENERIC LABEL-ON-BLANK-BACKGROUND SHOTS.',
  'INSPECT EVERY RENDERED FRAME BEFORE DELIVERY.'
], b.y + 18, 17, 78);

// compact palette strip along the bottom edge
ctx.fillStyle = '#F4F1E5'; ctx.font = '900 18px Inter'; ctx.textAlign = 'left'; ctx.fillText('PALETTE', 24, 1060);
[['SKY', '#4FA7D8'], ['GRASS', '#78B94F'], ['NAVY', '#18344F'], ['BRICK', '#D77A58'], ['CORAL', '#D93635'], ['GLASS', '#A9D9E9'], ['GOLD', '#F4C542'], ['CREAM', '#F7E8C9']].forEach(([name, hex], i) => {
  const x = 190 + i * 210; ctx.fillStyle = hex; ctx.beginPath(); ctx.roundRect(x, 1037, 60, 30, 6); ctx.fill();
  ctx.fillStyle = '#D7E4E6'; ctx.font = '800 15px Inter'; ctx.fillText(name, x + 72, 1058);
});
window.SHEET_READY = true;
