// Paper Atlas palette system. All environment colours are semantic roles, never per-function literals.
const shared = {
  cloud: '#F7F8F1', cloudShade: '#DCEAF0', cloudHighlight: '#FFFFFF', cloudShadow: 'rgba(20,42,62,.16)',
  white: '#FFFDF5', whiteWarm: '#F7E8D2', whiteCool: '#F8F9F5', trim: '#D9D5C8', trimLight: '#F2E7CE', edge: '#456071',
  ink: '#263747', inkDeep: '#142331', inkSoft: '#3D2E2A', navy: '#18344F',
  brick: '#D77A58', brickDark: '#A94E3C', wood: '#8E5D3B', woodLight: '#C58A59', woodDark: '#5B4634',
  roof: '#624636', roofLight: '#A88A68', roofDark: '#49372D', wallLight: '#F2E1C2', wallCool: '#A9C4C2', wallWarm: '#D58E69', wallBlue: '#8DA6B6', wallStone: '#C9C5AB', wallShadow: '#765640', wallOutline: '#456071',
  glass: '#A9D9E9', glassLight: '#BDE6F0', glassDeep: '#79AFC4', glassFrame: '#354657', glassHighlight: 'rgba(255,255,255,.32)',
  metal: '#7A8790', metalLight: '#D9E2E2', metalDark: '#405563',
  screen: '#213E54', screenDark: '#152D42', screenLight: '#B7E1EC',
  road: '#343B46', roadLight: '#59616B', roadEdge: '#B6B3A9', roadMark: '#F4E7BA', roadMarkLight: '#F8E9B8', sidewalk: '#D9D5C8', curb: '#E9E3D2',
  ground: '#78B94F', groundDeep: '#438A42', groundLight: '#A8D96B', groundTexture: '#DDF1A4', horizon: '#91C875',
  foliage: '#64AF5D', foliageDark: '#4E9A54', foliageLight: '#75BC61',
  sun: '#FFE08A', sunGlow: 'rgba(255,240,174,.48)', sunHighlight: 'rgba(255,255,255,.24)',
  red: '#D93635', redDark: '#8E322F', blue: '#287CB7', blueLight: '#8BC9E7', yellow: '#F4C542', yellowLight: '#F6C453', green: '#3B9665', greenDark: '#2E5E59', greenLight: '#8DBF72', teal: '#268C91',
  warm: '#D58A43', warmLight: '#F9D77A', fire: '#E47736', fireCore: '#FFF0B5', signalColor: '#E54B43',
  skinTones: ['#F2C7A5','#DDA77F','#B97858','#8F5B43','#E8B58E'],
  hairTones: ['#30251F','#51382B','#201F24','#72513B','#A66B3D'],
  clothTones: ['#E4544E','#2F83B8','#E5AE3D','#4B9A70','#7B5AA6','#E58B56','#3C526B'],
  trouserTones: ['#26384D','#455569','#6B594B','#2E5E59','#4A465F'],
  paper: '#E8D8B8', paperLight: '#F3E9D4', paperShadow: '#C8B28D', sepia: '#806044',
  crimson: '#9E332F', crimsonLight: '#C65B45', gold: '#B98936', goldLight: '#E0BD72',
  sea: '#789B9A', seaLight: '#A8C0B8', seaDark: '#4C7075', land: '#D7C39A', landLight: '#E9D9B8',
  forest: '#687B59', skin: '#DDAE86', skinLight: '#F0C9A1', skinShade: '#A96F55',
  royal: '#3C5876', wine: '#713942', stone: '#B6A58A', stoneLight: '#D3C5AA', stoneDark: '#74624F',

  // Additional named roles used by the archival world and documentary shot library.
  oldTimber: '#765640', oldTimberLight: '#A77E58', oldTimberDark: '#49372D', oldStone: '#8F8575', oldStoneLight: '#B7AA91', oldStoneDark: '#625D57',
  masonry: '#876044', masonryLight: '#B6A184', masonryDark: '#503A2B', sootDark: '#29211C', fireRed: '#8F3028', fireOrange: '#E47736', fireYellow: '#F0B54F',
  water: '#718D8B', waterHighlight: '#B0C7B8', landRelief: '#D3C19A', landEdge: '#574A3D', burnRed: '#9F4033', burnOrange: '#CF7542',
  nightRoof: '#3C485B', nightBuilding: '#465164', windowDark: '#172330', windowWarm: '#F4C878',
  soot: '#48433E', ember: '#E47736', nightGround: '#263B4D', cityNight: '#465164',
  roofNight: '#3C485B', sunset: '#D07B4D', smoke: '#847E78',
};

export const PALETTES = {
  daylight: {
    ...shared, skyTop:'#4FA7D8', skyDeep:'#267EB9', skyBottom:'#B9E0EC', horizon:'#91C875',
    ground:'#78B94F', groundDeep:'#438A42', groundLight:'#A8D96B', groundTexture:'#DDF1A4',
    road:'#59616B', roadLight:'#747D86', sidewalk:'#D9D5C8', curb:'#E9E3D2',
    wallLight:'#F2E1C2', wallCool:'#A9C4C2', wallWarm:'#D58E69', wallBlue:'#8DA6B6', wallStone:'#C9C5AB',
    warm:'#E7B54B', warmLight:'#F9D77A', fire:'#D96D31', fireCore:'#FFD47D',
  },
  coldNight: {
    ...shared, skyTop:'#101D36', skyDeep:'#1B3150', skyBottom:'#52647B', horizon:'#49576A',
    cloud:'#AAB4C2', cloudShade:'#68788B', cloudHighlight:'#DCE5EA', cloudShadow:'rgba(8,16,30,.3)',
    ground:'#273642', groundDeep:'#182632', groundLight:'#435968', groundTexture:'#637987',
    road:'#1E2938', roadLight:'#354456', sidewalk:'#46505B', curb:'#7B858A', roadEdge:'#66717C', roadMark:'#D5C9A8', roadMarkLight:'#EADBB7',
    wallLight:'#7E8791', wallCool:'#5E7186', wallWarm:'#846552', wallBlue:'#526D87', wallStone:'#827D73', wallShadow:'#323C4A', wallOutline:'#253449',
    wood:'#634B3A', woodLight:'#9B7955', woodDark:'#302A2B', roof:'#403D43', roofLight:'#776C64', roofDark:'#292D38',
    glass:'#547C91', glassLight:'#9EBBC8', glassDeep:'#304E67', glassFrame:'#263849',
    metal:'#647684', metalLight:'#AAB9C0', metalDark:'#263A4B', screen:'#142A3C', screenDark:'#101B27', screenLight:'#6FA7C0',
    warm:'#E89B45', warmLight:'#FFD17A', fire:'#E47736', fireCore:'#FFF0B5', sun:'#D8C9A6', sunGlow:'rgba(231,181,113,.25)',
    paper:'#263143', paperLight:'#40516A', paperShadow:'#192536', sepia:'#75604B', crimson:'#B84B3D', crimsonLight:'#D06A51', gold:'#C99E4F', goldLight:'#E1BE76', sea:'#315D75', seaLight:'#78A2B3', seaDark:'#25465C', land:'#B7A17A', landLight:'#D4C3A1', forest:'#52614B', skin:'#DDA77F', skinLight:'#F2C7A5', skinShade:'#8F5B43', royal:'#46617F', wine:'#65464F', stone:'#8B887F', stoneLight:'#B7AA91', stoneDark:'#55514C', soot:'#393B42', ember:'#E47736', nightGround:'#263B4D', cityNight:'#465164', roofNight:'#3C485B', sunset:'#D07B4D', smoke:'#847E78',
    oldTimber:'#634B3A', oldTimberLight:'#9B7955', oldTimberDark:'#302A2B', oldStone:'#7E8791', oldStoneLight:'#B7AA91', oldStoneDark:'#55514C', masonry:'#876044', masonryLight:'#B6A184', masonryDark:'#503A2B', sootDark:'#202B36', fireRed:'#A64236', fireOrange:'#E47736', fireYellow:'#D9A24C', water:'#315D75', waterHighlight:'#78A2B3', landRelief:'#B7A17A', landEdge:'#7D705E', burnRed:'#9D463C', burnOrange:'#C96B42', nightRoof:'#3C485B', nightBuilding:'#465164', windowDark:'#172330', windowWarm:'#F4C878',
    red:'#C85B4A', blue:'#507EAB', blueLight:'#8FC0D8', green:'#5E9A76', greenDark:'#366A59', teal:'#4B8B91', yellow:'#D8B65D', yellowLight:'#EACD83',
  },
  warmInterior: {
    ...shared, skyTop:'#553B35', skyDeep:'#70483B', skyBottom:'#B77D54', horizon:'#875A42',
    cloud:'#E9D7C3', cloudShade:'#BFA38B', cloudHighlight:'#FFF0D9',
    ground:'#76513D', groundDeep:'#483229', groundLight:'#A9774E', groundTexture:'#D1A06B',
    road:'#483D39', roadLight:'#65524A', sidewalk:'#A58A70', curb:'#D6B994',
    wallLight:'#E8C89D', wallCool:'#9B8D7D', wallWarm:'#B77D42', wallBlue:'#71818A', wallStone:'#D0B58C', wallShadow:'#624333',
    wood:'#69442F', woodLight:'#C18A55', woodDark:'#3D2B24', roof:'#5A3A2B', roofLight:'#97704D', roofDark:'#34231E',
    glass:'#7699A0', glassLight:'#B9D0C8', glassDeep:'#3E5A60', glassFrame:'#3D312C',
    metal:'#86745F', metalLight:'#D6C5A8', metalDark:'#433C38', screen:'#3A4A4B', screenDark:'#202A2A', screenLight:'#C9D4C3',
    warm:'#F2A64B', warmLight:'#FFE0A2', fire:'#E47736', fireCore:'#FFF0B5', sun:'#FFC979', sunGlow:'rgba(255,190,103,.35)',
    paper:'#4B352B', paperLight:'#73513B', paperShadow:'#39271F', sepia:'#896344', crimson:'#B84B3D', crimsonLight:'#D06A51', gold:'#C99539', goldLight:'#E8BE70', sea:'#527B78', seaLight:'#91B5AB', seaDark:'#365B5A', land:'#C6A779', landLight:'#E5CAA0', forest:'#5B744D', skin:'#DDA77F', skinLight:'#F2C7A5', skinShade:'#8F5B43', royal:'#586C7D', wine:'#713942', stone:'#B6A184', stoneLight:'#D0B58C', stoneDark:'#6C594A', soot:'#43352E', ember:'#E47736', nightGround:'#49392F', cityNight:'#6B5549', roofNight:'#49372D', sunset:'#B77D54', smoke:'#8B8178',
    oldTimber:'#69442F', oldTimberLight:'#C18A55', oldTimberDark:'#3D2B24', oldStone:'#9B8D7D', oldStoneLight:'#D0B58C', oldStoneDark:'#6C594A', masonry:'#876044', masonryLight:'#D0B58C', masonryDark:'#503A2B', sootDark:'#30241F', fireRed:'#9C4436', fireOrange:'#E47736', fireYellow:'#E2A54C', water:'#527B78', waterHighlight:'#91B5AB', landRelief:'#C6A779', landEdge:'#725E4A', burnRed:'#A04A3B', burnOrange:'#CE7445', nightRoof:'#49372D', nightBuilding:'#6B5549', windowDark:'#202A2A', windowWarm:'#F2A64B',
    red:'#B84B3D', blue:'#547B8A', blueLight:'#A5D0D6', green:'#68885C', greenDark:'#455C42', teal:'#527B78', yellow:'#E0B65B', yellowLight:'#F5D88D',
  },
  firstLight: {
    ...shared, skyTop:'#75B9D7', skyDeep:'#4C91B6', skyBottom:'#F2D8B1', horizon:'#A3C28C',
    cloud:'#FFF8EA', cloudShade:'#D8E4E1', cloudHighlight:'#FFFFFF', cloudShadow:'rgba(55,77,86,.10)',
    ground:'#8AB66D', groundDeep:'#5C8951', groundLight:'#C0D98C', groundTexture:'#DDE7B6',
    road:'#6A7074', roadLight:'#93989A', sidewalk:'#E6D9C4', curb:'#F3E8D6',
    wallLight:'#E7D9BF', wallCool:'#AABDB2', wallWarm:'#C78A62', wallBlue:'#97B5C5', wallStone:'#C9C6B1', wallShadow:'#806751',
    wood:'#8D6949', woodLight:'#C9A174', woodDark:'#634A36', roof:'#6E5945', roofLight:'#B09A78', roofDark:'#514435',
    glass:'#A8CCD4', glassLight:'#E0F0E8', glassDeep:'#709AA8', glassFrame:'#65737A',
    metal:'#84959B', metalLight:'#E1E7E2', metalDark:'#53636A', screen:'#2D5367', screenDark:'#19384B', screenLight:'#D5E9E8',
    warm:'#E7A65D', warmLight:'#FFE0A2', fire:'#CB6B3D', fireCore:'#FFF0C4', sun:'#FFD38B', sunGlow:'rgba(255,221,161,.34)',
    paper:'#F0E5CF', paperLight:'#FFF7E7', paperShadow:'#D7C4A2', sepia:'#8D6949', crimson:'#B84C41', crimsonLight:'#D77A58', gold:'#B98936', goldLight:'#E7C27C', sea:'#7EAAAB', seaLight:'#B5D0C6', seaDark:'#557F84', land:'#E0D0B0', landLight:'#F3E5C8', forest:'#678B59', skin:'#DDA77F', skinLight:'#F2C7A5', skinShade:'#8F5B43', royal:'#587B98', wine:'#794C52', stone:'#BFB39A', stoneLight:'#E0D4BF', stoneDark:'#817563', soot:'#6A5C52', ember:'#CB6B3D', nightGround:'#75634E', cityNight:'#6C7B85', roofNight:'#576574', sunset:'#D7A278', smoke:'#A49C91',
    oldTimber:'#8D6949', oldTimberLight:'#C9A174', oldTimberDark:'#634A36', oldStone:'#BFB39A', oldStoneLight:'#E0D4BF', oldStoneDark:'#817563', masonry:'#9B7653', masonryLight:'#D6C5A8', masonryDark:'#5C493A', sootDark:'#51483F', fireRed:'#A34A3B', fireOrange:'#CB6B3D', fireYellow:'#E7B45E', water:'#7EAAAB', waterHighlight:'#B5D0C6', landRelief:'#E0D0B0', landEdge:'#857963', burnRed:'#A95143', burnOrange:'#D98756', nightRoof:'#576574', nightBuilding:'#6C7B85', windowDark:'#3C4B54', windowWarm:'#FFE0A2',
    red:'#C65D4E', blue:'#5189B1', blueLight:'#A6D5E4', green:'#6F9D69', greenDark:'#4D7650', teal:'#579193', yellow:'#E8C36F', yellowLight:'#F5DCA0',
  },
};

export const DEFAULT_PALETTE = 'daylight';
let activeName = DEFAULT_PALETTE;
export function setPalette(name = DEFAULT_PALETTE) {
  if (!PALETTES[name]) throw new Error(`Unknown Paper Atlas palette: ${name}`);
  activeName = name; return PALETTES[name];
}
export function getPaletteName() { return activeName; }
export function getPalette() { return PALETTES[activeName]; }
export function color(role) {
  const p = getPalette();
  if (!(role in p)) throw new Error(`Unknown palette role "${role}" in ${activeName}`);
  return p[role];
}
export function paletteNames() { return Object.keys(PALETTES); }
