'use strict';
// ============================================================
//  Miladmoon: Moonhollow Days — engine
// ============================================================
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
cv.width = MAP_W * TILE; cv.height = MAP_H * TILE;
const $ = id => document.getElementById(id);
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const SAVE_KEY = 'miladmoon_save_v1', OPT_KEY = 'miladmoon_opts';
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

let S = null;               // saved state
let OPTS = Object.assign({ sfx: true, music: true }, JSON.parse(localStorage.getItem(OPT_KEY) || '{}'));
const UI = { dialog: null, menu: false, fishing: null, title: true, fade: 0, fadeCb: null, actT: 0 };
const keys = {};
const fx = [];               // floating particles / popups
const NPCRT = {};            // npc runtime positions
let MAPS = {};
let cacheSeason = -1;

// ---------------- helpers ----------------
const rand = (a, b) => a + Math.random() * (b - a);
const irand = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const K = (x, y) => x + ',' + y;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function fmtTime(m) { let h = Math.floor(m / 60) % 24, mm = m % 60; const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${String(mm).padStart(2, '0')} ${ap}`; }
const hearts = id => Math.floor((S.rel[id] || 0) / 100);
const anyHearts = n => Object.keys(NPCS).some(id => NPCS[id].romance && hearts(id) >= n);

// ============================================================
//  MAPS
// ============================================================
function blank(ch) { return Array.from({ length: MAP_H }, () => Array(MAP_W).fill(ch)); }
function fill(t, x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (t[y] && t[y][x] !== undefined) t[y][x] = ch; }
function border(t) { for (let x = 0; x < MAP_W; x++) { t[0][x] = 'T'; t[MAP_H - 1][x] = 'T'; } for (let y = 0; y < MAP_H; y++) { t[y][0] = 'T'; t[y][MAP_W - 1] = 'T'; } }
function addBuildings(m) { for (const b of m.buildings) { fill(m.t, b.x, b.y, b.x + b.w - 1, b.y + b.h - 1, 'B'); b.door = [b.x + Math.floor(b.w / 2), b.y + b.h - 1]; } }
function sprinkleFlowers(t, r, n) { for (let i = 0; i < n; i++) { const x = 1 + Math.floor(r() * 28), y = 1 + Math.floor(r() * 16); if (t[y][x] === 'g') t[y][x] = 'G'; } }

function buildMaps() {
  const r = mulberry(1234);
  // ---- FARM ----
  const farm = { name: 'Wren Farm', t: blank('g'), exits: { right: 'village' } };
  border(farm.t);
  fill(farm.t, 4, 5, 4, 9, 'p'); fill(farm.t, 4, 8, 29, 9, 'p');
  fill(farm.t, 23, 2, 26, 5, 'w');
  farm.buildings = [
    { x: 2, y: 1, w: 5, h: 4, kind: 'home', name: 'Home', wall: '#f6e7c8', roof: '#d0564f' },
    { x: 9, y: 1, w: 4, h: 3, kind: 'coop', name: 'Coop', wall: '#e9c995', roof: '#9b4a2c' },
  ];
  addBuildings(farm);
  farm.t[4][8] = 'x';
  for (let i = 0; i < 25; i++) { const x = 1 + Math.floor(r() * 28), y = 1 + Math.floor(r() * 6); if (farm.t[y][x] === 'g') farm.t[y][x] = 'G'; }
  [[28, 2], [1, 7], [22, 6], [27, 6]].forEach(([x, y]) => { if (farm.t[y][x] === 'g') farm.t[y][x] = 'T'; });

  // ---- VILLAGE ----
  const village = { name: 'Moonhollow', t: blank('g'), exits: { left: 'farm', bottom: 'shore' } };
  const vt = village.t; border(vt);
  fill(vt, 0, 8, 28, 9, 'p'); fill(vt, 14, 10, 15, 17, 'p');
  fill(vt, 3, 5, 28, 5, 'p'); fill(vt, 3, 16, 26, 16, 'p');
  fill(vt, 6, 5, 6, 7, 'p'); fill(vt, 21, 5, 21, 7, 'p'); fill(vt, 26, 5, 26, 7, 'p');
  fill(vt, 10, 5, 19, 12, 'z'); fill(vt, 14, 8, 15, 9, 'f');
  village.buildings = [
    { x: 3, y: 1, w: 6, h: 4, kind: 'shop', shop: 'store', name: "Rafi's Bakery", wall: '#fbe3c0', roof: '#e0883a' },
    { x: 19, y: 1, w: 5, h: 4, kind: 'shop', shop: 'smithy', name: "Sol's Forge", wall: '#b9b2a8', roof: '#4a4e5a' },
    { x: 24, y: 1, w: 5, h: 4, kind: 'shop', shop: 'lab', name: 'Greenhouse Lab', wall: '#d8f0dc', roof: '#4f9e6a', glass: true },
    { x: 3, y: 12, w: 6, h: 4, kind: 'shop', shop: 'tea', name: "Mira's Tea House", wall: '#f3d6c6', roof: '#b5523b' },
    { x: 20, y: 12, w: 6, h: 4, kind: 'shop', shop: 'hall', name: 'Town Hall', wall: '#e6e0f2', roof: '#5b4b8a' },
  ];
  addBuildings(village);
  vt[6][18] = 'n';
  [[2, 7], [9, 7], [24, 10], [27, 7], [11, 14], [17, 14], [27, 13], [2, 10], [9, 11]].forEach(([x, y]) => { if (vt[y][x] === 'g') vt[y][x] = 'T'; });
  sprinkleFlowers(vt, r, 30);
  vt[17][14] = 'p'; vt[17][15] = 'p';

  // ---- SHORE ----
  const shore = { name: 'Starfall Shore', t: blank('s'), exits: { top: 'village' } };
  const st = shore.t;
  for (let x = 0; x < MAP_W; x++) st[0][x] = 'T';
  for (let y = 0; y <= 12; y++) { st[y][0] = 'T'; st[y][MAP_W - 1] = 'T'; }
  fill(st, 1, 1, 28, 2, 'g');
  fill(st, 0, 13, 29, 17, 'w'); fill(st, 14, 13, 15, 16, 'k'); fill(st, 14, 0, 15, 3, 'p');
  shore.buildings = [
    { x: 4, y: 2, w: 4, h: 3, kind: 'shrine', name: 'Moon Shrine' },
    { x: 23, y: 1, w: 3, h: 6, kind: 'lighthouse', name: 'Lighthouse' },
    { x: 1, y: 5, w: 3, h: 2, kind: 'mine', name: 'Sea Cave' },
  ];
  addBuildings(shore);
  [[10, 5], [19, 5], [27, 9], [2, 10], [9, 11], [20, 11]].forEach(([x, y]) => st[y][x] = 'P');

  MAPS = { farm, village, shore };
}

const GH = { x0: 16, y0: 3, x1: 21, y1: 6 };
const inGH = (x, y) => S.greenhouse && x >= GH.x0 && x <= GH.x1 && y >= GH.y0 && y <= GH.y1;
const absDay = () => (S.year - 1) * 56 + S.season * 14 + S.day;
function tileAt(map, x, y) { const t = MAPS[map].t; if (y < 0 || y >= MAP_H || x < 0 || x >= MAP_W) return null; return t[y][x]; }
function isWater(ch) { return ch === 'w' || ch === 'f'; }
function solidAt(map, x, y) {
  const ch = tileAt(map, x, y);
  if (ch === null) return true;
  if ('TwBxnfPRUL'.includes(ch)) return true;
  if (map === 'farm') { const d = S.debris[K(x, y)]; if (d && d !== 'weed') return true; }
  if (map === 'mine' && UI.mine) { const r = UI.mine.rocks[K(x, y)]; if (r && r !== 'cavecap') return true; }
  return false;
}
function buildingAt(map, x, y) { return MAPS[map].buildings.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); }

// ============================================================
//  RENDER: static map cache
// ============================================================
const caches = {};
function seasonPalette() {
  const s = S ? S.season : 0;
  return [
    { g1: '#7fcf5a', g2: '#71c24f', tree: '#3f9b46', tree2: '#5cbf5a', accent: '#ffb3d1' },
    { g1: '#6cc04a', g2: '#5fb43f', tree: '#2f8a3a', tree2: '#4aa94b', accent: '#fff07a' },
    { g1: '#b7b955', g2: '#a8aa4a', tree: '#d0702c', tree2: '#e8a13a', accent: '#ff7b2e' },
    { g1: '#e8f1f6', g2: '#dbe7ee', tree: '#2e6b4f', tree2: '#3f7f60', accent: '#ffffff' },
  ][s];
}
function drawGrass(c, x, y, pal, flower) {
  const px = x * TILE, py = y * TILE;
  c.fillStyle = hash(x, y) > 0.5 ? pal.g1 : pal.g2; c.fillRect(px, py, TILE, TILE);
  c.fillStyle = 'rgba(0,0,0,0.07)';
  for (let i = 0; i < 3; i++) { const h = hash(x, y, i + 3); c.fillRect(px + h * 28, py + hash(x, y, i + 9) * 28, 2, 4); }
  if (flower) {
    const cols = [pal.accent, '#fff', '#ffd23f', '#c9a0ff'];
    for (let i = 0; i < 3; i++) { c.fillStyle = cols[Math.floor(hash(x, y, i + 20) * 4)]; c.beginPath(); c.arc(px + 6 + hash(x, y, i + 30) * 20, py + 6 + hash(x, y, i + 40) * 20, 2.4, 0, 7); c.fill(); }
  }
}
function drawTree(c, x, y, pal, palm) {
  const px = x * TILE + 16, py = y * TILE + 16;
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(px, py + 12, 13, 5, 0, 0, 7); c.fill();
  c.fillStyle = '#7a4b2a'; c.fillRect(px - 3, py, 6, 13);
  if (palm) {
    c.fillStyle = '#2f9a4a';
    for (let a = 0; a < 6; a++) { c.save(); c.translate(px, py - 6); c.rotate(a * Math.PI / 3); c.beginPath(); c.ellipse(9, 0, 11, 4, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = '#8a5a2b'; c.beginPath(); c.arc(px - 3, py - 3, 3, 0, 7); c.arc(px + 3, py - 4, 3, 0, 7); c.fill();
    return;
  }
  c.fillStyle = pal.tree; c.beginPath(); c.arc(px, py - 4, 14, 0, 7); c.fill();
  c.fillStyle = pal.tree2; c.beginPath(); c.arc(px - 4, py - 8, 8, 0, 7); c.fill();
  if (S && S.season === 0) { c.fillStyle = '#ffc0dc'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(px - 10 + hash(x, y, i) * 20, py - 14 + hash(x, y, i + 5) * 18, 2.2, 0, 7); c.fill(); } }
  if (S && S.season === 3) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(px, py - 13, 11, 5, 0, 0, 7); c.fill(); }
}
function drawBuilding(c, b) {
  const x = b.x * TILE, y = b.y * TILE, w = b.w * TILE, h = b.h * TILE;
  c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x + 4, y + h - 4, w, 8);
  if (b.kind === 'lighthouse') {
    const cx = x + w / 2;
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#e8463d' : '#f7f2ea'; const ww = 44 - i * 3; c.fillRect(cx - ww / 2, y + h - 30 - i * 26, ww, 27); }
    c.fillStyle = '#334'; c.fillRect(cx - 18, y + 4, 36, 30);
    c.fillStyle = '#ffe88a'; c.fillRect(cx - 12, y + 10, 24, 18);
    c.fillStyle = '#2a2a3a'; c.beginPath(); c.moveTo(cx - 22, y + 6); c.lineTo(cx, y - 10); c.lineTo(cx + 22, y + 6); c.fill();
    c.fillStyle = '#5a3a22'; c.fillRect(cx - 8, y + h - 28, 16, 28);
    return;
  }
  if (b.kind === 'mine') {
    c.fillStyle = '#7d7468'; c.beginPath(); c.moveTo(x - 6, y + h); c.quadraticCurveTo(x + w / 2, y - 26, x + w + 6, y + h); c.fill();
    c.fillStyle = '#968b7d'; c.beginPath(); c.ellipse(x + 22, y + 14, 14, 8, -0.3, 0, 7); c.ellipse(x + w - 18, y + 22, 10, 6, 0.3, 0, 7); c.fill();
    c.fillStyle = '#1c1612'; c.beginPath(); c.moveTo(x + w / 2 - 15, y + h); c.quadraticCurveTo(x + w / 2, y + 12, x + w / 2 + 15, y + h); c.fill();
    c.fillStyle = '#ffd35a'; c.fillRect(x + w / 2 + 18, y + h - 22, 4, 8); c.fillStyle = '#6b3f22'; c.fillRect(x + w / 2 + 19, y + h - 14, 2, 14);
    c.font = 'bold 11px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(40,25,15,0.75)'; c.fillRect(x + w / 2 - 30, y - 12, 60, 15);
    c.fillStyle = '#fff6d8'; c.textBaseline = 'middle'; c.fillText('Sea Cave', x + w / 2, y - 4);
    return;
  }
  if (b.kind === 'shrine') {
    c.fillStyle = '#9aa3b5'; c.fillRect(x + 8, y + h - 16, w - 16, 16);
    c.fillStyle = '#b8c0d0'; c.fillRect(x + 12, y + 18, 12, h - 30); c.fillRect(x + w - 24, y + 18, 12, h - 30);
    c.fillStyle = '#7d869b'; c.fillRect(x + 4, y + 12, w - 8, 10);
    c.fillStyle = '#cfe0ff'; c.beginPath(); c.arc(x + w / 2, y + 10, 12, 0, 7); c.fill();
    c.fillStyle = '#9aa3b5'; c.beginPath(); c.arc(x + w / 2 + 6, y + 6, 11, 0, 7); c.fill();
    c.fillStyle = '#5c7cff'; c.beginPath(); c.arc(x + w / 2, y + h - 30, 8, 0, 7); c.fill();
    return;
  }
  const roofH = Math.floor(h * 0.48);
  // walls
  c.fillStyle = b.wall; c.fillRect(x + 4, y + roofH - 4, w - 8, h - roofH + 4);
  c.strokeStyle = 'rgba(0,0,0,0.08)';
  for (let yy = y + roofH + 6; yy < y + h; yy += 8) { c.beginPath(); c.moveTo(x + 4, yy); c.lineTo(x + w - 4, yy); c.stroke(); }
  // roof
  c.fillStyle = b.roof; c.beginPath(); c.moveTo(x - 2, y + roofH + 2); c.lineTo(x + 10, y + 2); c.lineTo(x + w - 10, y + 2); c.lineTo(x + w + 2, y + roofH + 2); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.15)'; c.lineWidth = 2;
  for (let yy = y + 10; yy < y + roofH; yy += 8) { c.beginPath(); c.moveTo(x + 4, yy); c.lineTo(x + w - 4, yy); c.stroke(); }
  c.lineWidth = 1;
  if (b.glass) { c.fillStyle = 'rgba(200,255,230,0.55)'; c.fillRect(x + 14, y + 6, w - 28, roofH - 10); }
  // windows
  const [dx, dy] = b.door;
  c.fillStyle = '#7fc3ff';
  const wy = y + roofH + 8;
  [x + 14, x + w - 30].forEach(wx => { if (Math.abs(wx + 8 - (dx * TILE + 16)) > 18) { c.fillRect(wx, wy, 16, 14); c.fillStyle = '#fff'; c.fillRect(wx + 7, wy, 2, 14); c.fillStyle = '#7fc3ff'; } });
  // door
  c.fillStyle = '#6b3f22'; c.fillRect(dx * TILE + 6, dy * TILE + 4, 20, 28);
  c.fillStyle = '#ffd35a'; c.fillRect(dx * TILE + 21, dy * TILE + 18, 3, 3);
  // sign
  c.font = 'bold 11px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const tw = c.measureText(b.name).width + 10;
  c.fillStyle = 'rgba(40,25,15,0.75)'; c.fillRect(x + w / 2 - tw / 2, y + roofH - 9, tw, 16);
  c.fillStyle = '#fff6d8'; c.fillText(b.name, x + w / 2, y + roofH - 1);
}
function buildCache(mapName) {
  const m = MAPS[mapName], pal = seasonPalette();
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  const g = c.getContext('2d');
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const ch = m.t[y][x], px = x * TILE, py = y * TILE;
    switch (ch) {
      case 'p': g.fillStyle = S.season === 3 ? '#d7d2c8' : '#d8bf8a'; g.fillRect(px, py, TILE, TILE);
        g.fillStyle = 'rgba(120,90,50,0.25)'; for (let i = 0; i < 3; i++) g.fillRect(px + hash(x, y, i) * 28, py + hash(x, y, i + 4) * 28, 3, 2); break;
      case 'z': g.fillStyle = (x + y) % 2 ? '#cfc7b8' : '#c4bcad'; g.fillRect(px, py, TILE, TILE); g.strokeStyle = 'rgba(0,0,0,0.08)'; g.strokeRect(px + .5, py + .5, TILE - 1, TILE - 1); break;
      case 's': g.fillStyle = hash(x, y) > 0.5 ? '#f3dfa6' : '#eed699'; g.fillRect(px, py, TILE, TILE);
        g.fillStyle = 'rgba(160,120,60,0.2)'; g.fillRect(px + hash(x, y, 2) * 28, py + hash(x, y, 3) * 28, 2, 2); break;
      case 'w': g.fillStyle = mapName === 'shore' ? '#2f86c9' : '#3d9ad8'; g.fillRect(px, py, TILE, TILE); break;
      case 'k': g.fillStyle = '#2f86c9'; g.fillRect(px, py, TILE, TILE); g.fillStyle = '#a8784a'; g.fillRect(px, py, TILE, TILE);
        g.fillStyle = '#8a5e36'; for (let i = 0; i < 4; i++) g.fillRect(px, py + i * 8 + 7, TILE, 1); break;
      case 'f': g.fillStyle = '#cfc7b8'; g.fillRect(px, py, TILE, TILE); break;
      case 'c': case 'L': g.fillStyle = hash(x, y) > 0.5 ? '#4a4038' : '#433a33'; g.fillRect(px, py, TILE, TILE);
        g.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 3; i++) g.fillRect(px + hash(x, y, i) * 28, py + hash(x, y, i + 5) * 28, 3, 2);
        if (hash(x, y, 7) > 0.93) { g.fillStyle = 'rgba(140,200,255,0.5)'; g.fillRect(px + 12, py + 14, 3, 6); g.fillRect(px + 17, py + 11, 3, 9); }
        if (ch === 'L') { g.fillStyle = '#0d0a08'; g.beginPath(); g.ellipse(px + 16, py + 17, 13, 10, 0, 0, 7); g.fill(); g.fillStyle = '#a8784a'; g.fillRect(px + 9, py + 6, 3, 20); g.fillRect(px + 20, py + 6, 3, 20); for (let i = 0; i < 4; i++) g.fillRect(px + 9, py + 9 + i * 5, 14, 2); }
        break;
      case 'R': case 'U': g.fillStyle = '#2a231e'; g.fillRect(px, py, TILE, TILE); g.fillStyle = '#3a312a'; g.fillRect(px + 2, py + 2, TILE - 4, TILE - 8);
        g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(px + 4, py + 4, 10, 4);
        if (ch === 'U') { g.fillStyle = '#c8945a'; g.fillRect(px + 8, py, 3, TILE); g.fillRect(px + 21, py, 3, TILE); for (let i = 0; i < 5; i++) g.fillRect(px + 8, py + 3 + i * 6, 16, 2); g.fillStyle = 'rgba(255,230,150,0.35)'; g.fillRect(px + 4, py, 24, 6); }
        break;
      case 's2': break;
      default:
        if (mapName === 'shore' && ch !== 'g' && ch !== 'G' && ch !== 'T') { g.fillStyle = '#f3dfa6'; g.fillRect(px, py, TILE, TILE); }
        else drawGrass(g, x, y, pal, ch === 'G');
    }
    if (mapName !== 'shore' && ch === 'w') { // pond edge
      g.strokeStyle = '#6b8a4a'; g.lineWidth = 2; g.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2); g.lineWidth = 1;
    }
  }
  // fountain
  if (mapName === 'village') {
    const fx0 = 14 * TILE, fy0 = 8 * TILE;
    g.fillStyle = '#9da3ad'; g.beginPath(); g.ellipse(fx0 + 32, fy0 + 34, 30, 26, 0, 0, 7); g.fill();
    g.fillStyle = '#5bb4ef'; g.beginPath(); g.ellipse(fx0 + 32, fy0 + 34, 24, 20, 0, 0, 7); g.fill();
    g.fillStyle = '#b4bac4'; g.fillRect(fx0 + 28, fy0 + 14, 8, 22);
    g.fillStyle = '#e9f6ff'; g.beginPath(); g.arc(fx0 + 32, fy0 + 12, 6, 0, 7); g.fill();
    // board
    const bx = 18 * TILE, by = 6 * TILE;
    g.fillStyle = '#6b3f22'; g.fillRect(bx + 6, by + 14, 4, 18); g.fillRect(bx + 22, by + 14, 4, 18);
    g.fillStyle = '#b07a45'; g.fillRect(bx + 2, by + 2, 28, 18);
    g.fillStyle = '#fff'; g.fillRect(bx + 6, by + 5, 9, 11); g.fillStyle = '#ffe9a8'; g.fillRect(bx + 18, by + 6, 9, 10);
  }
  // shore foam
  if (mapName === 'shore') { g.fillStyle = 'rgba(255,255,255,0.55)'; for (let x = 0; x < MAP_W; x++) if (m.t[13][x] === 'w') g.fillRect(x * TILE, 13 * TILE, TILE, 3); }
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const ch = m.t[y][x];
    if (ch === 'T' || ch === 'P') {
      if (mapName === 'shore' && ch === 'P') { /* sand already */ }
      drawTree(g, x, y, pal, ch === 'P');
    }
    if (ch === 'x') { // shipping bin
      const px = x * TILE, py = y * TILE;
      g.fillStyle = '#8a5a2b'; g.fillRect(px + 2, py + 8, 28, 22); g.fillStyle = '#a8703a'; g.fillRect(px, py + 4, 32, 8);
      g.fillStyle = '#ffd35a'; g.font = '12px ' + EMOJI_FONT; g.textAlign = 'center'; g.fillText('💰', px + 16, py + 22);
    }
  }
  for (const b of m.buildings) drawBuilding(g, b);
  caches[mapName] = c;
}
function rebuildCaches() { for (const k in MAPS) buildCache(k); cacheSeason = S.season; }

// ============================================================
//  RENDER: people, animals, crops
// ============================================================
function drawPerson(c, x, y, look, dir, phase, moving) {
  const sc = look.small ? 0.8 : 1;
  c.save(); c.translate(x, y); c.scale(sc, sc);
  const bob = moving ? Math.abs(Math.sin(phase * 10)) * 2 : 0;
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.beginPath(); c.ellipse(0, 2, 10, 4, 0, 0, 7); c.fill();
  // legs
  const l = moving ? Math.sin(phase * 10) * 3 : 0;
  c.fillStyle = '#3a3550'; c.fillRect(-6, -8 + l * 0.3, 5, 9 - l * 0.3); c.fillRect(1, -8 - l * 0.3, 5, 9 + l * 0.3);
  c.translate(0, -bob);
  // body
  c.fillStyle = look.shirt; c.beginPath(); c.roundRect(-9, -22, 18, 16, 5); c.fill();
  c.fillStyle = look.skin; // arms
  c.fillRect(-11, -19, 3, 9); c.fillRect(8, -19, 3, 9);
  // head
  c.fillStyle = look.skin; c.beginPath(); c.arc(0, -31, 10, 0, 7); c.fill();
  // hair
  c.fillStyle = look.hair;
  c.beginPath(); c.arc(0, -34, 10.5, Math.PI, 0); c.fill();
  if (dir === 'up') { c.beginPath(); c.arc(0, -31, 10.5, 0, 7); c.fill(); }
  switch (look.hairStyle) {
    case 'long': c.fillRect(-10.5, -34, 4, 16); c.fillRect(6.5, -34, 4, 16); break;
    case 'bun': c.beginPath(); c.arc(0, -44, 5, 0, 7); c.fill(); break;
    case 'curly': for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(i * 4.5, -41, 4, 0, 7); c.fill(); } break;
    case 'spiky': for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 4 - 3, -39); c.lineTo(i * 4, -47); c.lineTo(i * 4 + 3, -39); c.fill(); } break;
    case 'cap': c.fillStyle = look.cap || '#e84d4d'; c.beginPath(); c.arc(0, -35, 10.5, Math.PI, 0); c.fill(); c.fillRect(dir === 'left' ? -16 : dir === 'right' ? 4 : -8, -36, 12, 4); break;
  }
  // face
  if (dir !== 'up') {
    c.fillStyle = '#222';
    const ox = dir === 'left' ? -4 : dir === 'right' ? 4 : 0;
    if (dir === 'down') { c.fillRect(-4.5, -31, 2.5, 3.5); c.fillRect(2, -31, 2.5, 3.5); c.fillStyle = 'rgba(255,110,110,0.45)'; c.fillRect(-8, -27, 3, 2); c.fillRect(5, -27, 3, 2); }
    else c.fillRect(ox - 1, -31, 2.5, 3.5);
  }
  c.restore();
}
function drawAnimal(c, a, t) {
  const bob = Math.sin(t * 3 + a.x) * 1.2;
  c.save(); c.translate(a.x, a.y);
  if (a.dir < 0) c.scale(-1, 1);
  c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(0, 2, a.type === 'cow' ? 14 : 8, 4, 0, 0, 7); c.fill();
  if (a.type === 'chicken') {
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -8 + bob, 9, 7, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(6, -15 + bob, 5, 0, 7); c.fill();
    c.fillStyle = '#e8303a'; c.beginPath(); c.arc(6, -20 + bob, 2.5, 0, 7); c.fill();
    c.fillStyle = '#f5a623'; c.beginPath(); c.moveTo(10, -16 + bob); c.lineTo(14, -14 + bob); c.lineTo(10, -12 + bob); c.fill();
    c.fillStyle = '#222'; c.fillRect(7, -16 + bob, 2, 2);
    c.fillStyle = '#f5a623'; c.fillRect(-3, -2, 2, 4); c.fillRect(2, -2, 2, 4);
  } else {
    c.fillStyle = '#fbfbfb'; c.beginPath(); c.roundRect(-14, -20 + bob, 26, 16, 6); c.fill();
    c.fillStyle = '#333'; c.beginPath(); c.arc(-6, -14 + bob, 4, 0, 7); c.arc(4, -10 + bob, 3, 0, 7); c.fill();
    c.fillStyle = '#fbfbfb'; c.beginPath(); c.roundRect(8, -26 + bob, 12, 12, 4); c.fill();
    c.fillStyle = '#ffb3c1'; c.fillRect(12, -18 + bob, 8, 4);
    c.fillStyle = '#222'; c.fillRect(13, -23 + bob, 2, 2);
    c.fillStyle = '#c9a77a'; c.fillRect(9, -29 + bob, 3, 4); c.fillRect(16, -29 + bob, 3, 4);
    c.fillStyle = '#555'; c.fillRect(-12, -5, 4, 6); c.fillRect(4, -5, 4, 6);
  }
  c.restore();
  if (!a.petted) { c.font = '12px ' + EMOJI_FONT; c.textAlign = 'center'; c.fillText('💭', a.x, a.y - 34 + Math.sin(t * 4) * 2); }
}
function drawSoil(c, x, y, s) {
  const px = x * TILE, py = y * TILE;
  c.fillStyle = s.w ? '#5b3a1e' : '#94612f'; c.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
  c.fillStyle = s.w ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.1)';
  for (let i = 0; i < 3; i++) c.fillRect(px + 4, py + 6 + i * 9, TILE - 8, 2);
  if (s.fert) { c.fillStyle = 'rgba(200,180,255,0.8)'; for (let i = 0; i < 4; i++) c.fillRect(px + 4 + hash(x, y, i) * 22, py + 4 + hash(x, y, i + 9) * 22, 2, 2); }
}
function drawCrop(c, x, y, crop, t) {
  const def = CROPS[crop.id], px = x * TILE + 16, py = y * TILE + 24;
  if (crop.dead) { c.strokeStyle = '#6b5236'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - 10); c.lineTo(px - 4, py - 14); c.moveTo(px, py - 8); c.lineTo(px + 5, py - 12); c.stroke(); c.lineWidth = 1; return; }
  const f = Math.min(1, crop.age / def.days);
  const sway = Math.sin(t * 2 + x + y) * 1.2;
  if (f < 0.01) { c.fillStyle = '#3b2412'; c.fillRect(px - 4, py - 2, 3, 3); c.fillRect(px + 2, py - 4, 3, 3); return; }
  const h = 6 + f * 14;
  c.strokeStyle = '#2f7d32'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.lineTo(px + sway, py - h); c.stroke(); c.lineWidth = 1;
  c.fillStyle = '#48b04f';
  const leaves = f < 0.4 ? 1 : f < 0.8 ? 2 : 3;
  for (let i = 0; i < leaves; i++) {
    const ly = py - 4 - i * 5;
    c.beginPath(); c.ellipse(px - 5 + sway * 0.5, ly, 5, 2.6, -0.5, 0, 7); c.fill();
    c.beginPath(); c.ellipse(px + 5 + sway * 0.5, ly - 2, 5, 2.6, 0.5, 0, 7); c.fill();
  }
  if (f >= 1) {
    c.font = '18px ' + EMOJI_FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(def.icon, px + sway, py - h - 2 + Math.sin(t * 3 + x) * 1);
  } else if (f > 0.6) { c.fillStyle = def.color; c.beginPath(); c.arc(px + sway, py - h, 3, 0, 7); c.fill(); }
}
function drawDebris(c, x, y, type) {
  const px = x * TILE + 16, py = y * TILE + 18;
  if (type === 'rock') { c.fillStyle = '#8d8f96'; c.beginPath(); c.ellipse(px, py, 11, 9, 0, 0, 7); c.fill(); c.fillStyle = '#b0b2b8'; c.beginPath(); c.ellipse(px - 3, py - 3, 5, 3, 0, 0, 7); c.fill(); }
  else if (type === 'stump') { c.fillStyle = '#6e4423'; c.beginPath(); c.roundRect(px - 10, py - 8, 20, 16, 4); c.fill(); c.fillStyle = '#c49a64'; c.beginPath(); c.ellipse(px, py - 8, 10, 4, 0, 0, 7); c.fill(); }
  else { c.strokeStyle = S.season === 2 ? '#8a7a2a' : '#2e8b3a'; c.lineWidth = 2; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(px + i * 4, py + 6); c.quadraticCurveTo(px + i * 7, py - 4, px + i * 9, py - 8); c.stroke(); } c.lineWidth = 1; }
}
function drawEmoji(c, e, x, y, size = 20) { c.font = `${size}px ${EMOJI_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, x, y); }

// ============================================================
//  STATE
// ============================================================
function newGame(name, farmName, look) {
  S = {
    v: 1, name, farmName, look,
    year: 1, season: 0, day: 1, minute: DAY_START, weather: 'sunny', tomorrow: 'sunny',
    gold: 600, energy: 100, maxEnergy: 100,
    player: { map: 'farm', x: 4 * TILE + 16, y: 6 * TILE + 8, dir: 'down' },
    inv: [{ id: 'hoe', q: 1 }, { id: 'can', q: 1 }, { id: 'hammer', q: 1 }, { id: 'rod', q: 1 }, { id: 'carrot_seed', q: 12 }, { id: 'bread', q: 2 }, null, null, null, null, null, null],
    sel: 0, water: 20, tools: { can: 1, hoe: 1 },
    soil: {}, debris: {}, sprinklers: [], forage: { village: [], shore: [], farm: [] },
    animals: [], ship: {}, rel: {}, talked: {}, gifted: {}, events: {}, known: {},
    shrine: 0, shrineDone: {}, festDone: {}, request: null,
    stats: { earned: 0, shipped: {}, fish: 0, harvested: 0 },
    spouse: null, weddingPending: false, evaluated: false, lastShip: null,
  };
  migrate();
  for (const id in NPCS) { S.rel[id] = 0; S.events[id] = []; S.known[id] = []; }
  const r = mulberry(Date.now() & 0xffff);
  for (let i = 0; i < 90; i++) {
    const x = 1 + Math.floor(r() * 28), y = 10 + Math.floor(r() * 7);
    if (MAPS.farm.t[y][x] !== 'g' && MAPS.farm.t[y][x] !== 'G') continue;
    const v = r(); S.debris[K(x, y)] = v < 0.5 ? 'weed' : v < 0.8 ? 'rock' : 'stump';
  }
  spawnForage(); makeRequest();
}
function migrate() {
  const d = { kitchen: false, greenhouse: false, mineMax: 0, child: null, tipIdx: 0, weddingAbs: null, married: false };
  for (const k in d) if (S[k] === undefined) S[k] = d[k];
  S.tools = Object.assign({ can: 1, hoe: 1, hammer: 1, rod: 1 }, S.tools);
  for (const id in NPCS) { if (S.rel[id] === undefined) S.rel[id] = 0; if (!S.events[id]) S.events[id] = []; if (!S.known[id]) S.known[id] = []; }
  if (S.player.map === 'mine') S.player = { map: 'shore', x: 2 * TILE + 16, y: 7 * TILE + 20, dir: 'down' };
  if (S.married && S.spouse && !S.weddingAbs) S.weddingAbs = absDay();
}
function save() { if (S) localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }
function loadSave() { try { const d = JSON.parse(localStorage.getItem(SAVE_KEY)); return d && d.v === 1 ? d : null; } catch (e) { return null; } }
function saveOpts() { localStorage.setItem(OPT_KEY, JSON.stringify(OPTS)); }

// ---------------- inventory ----------------
const held = () => S.inv[S.sel];
function countItem(id) { return S.inv.reduce((n, s) => n + (s && s.id === id ? s.q : 0), 0); }
function addItem(id, q = 1) {
  const st = S.inv.find(s => s && s.id === id && !ITEMS[id].tool && s.q < 99);
  if (st) { st.q += q; renderHotbar(); return true; }
  const i = S.inv.indexOf(null);
  if (i < 0) { toast('🎒 Backpack is full!'); return false; }
  S.inv[i] = { id, q }; renderHotbar(); return true;
}
function removeItem(id, q = 1) {
  for (let i = 0; i < S.inv.length && q > 0; i++) { const s = S.inv[i]; if (s && s.id === id) { const n = Math.min(q, s.q); s.q -= n; q -= n; if (s.q <= 0) S.inv[i] = null; } }
  renderHotbar();
}
function useHeld(n = 1) { const s = held(); s.q -= n; if (s.q <= 0) S.inv[S.sel] = null; renderHotbar(); }

// ============================================================
//  DAY CYCLE
// ============================================================
function rollWeather(season, day) {
  if (FESTIVALS.some(f => f.season === season && f.day === day) || (season === 0 && day === 1)) return 'sunny';
  const r = Math.random();
  if (season === 3) return r < 0.35 ? 'snow' : 'sunny';
  if (season === 1 && r < 0.08) return 'storm';
  return r < [0.22, 0.18, 0.22][season] ? 'rain' : 'sunny';
}
const WEATHER_ICON = { sunny: '☀️', rain: '🌧️', storm: '⛈️', snow: '🌨️' };

function spawnForage() {
  S.forage = { village: [], shore: [], farm: [] };
  const list = FORAGE[S.season];
  const spots = { village: 'gG', shore: 'sg' };
  for (const m of ['village', 'shore']) {
    let n = 0, tries = 0;
    while (n < 5 && tries++ < 200) {
      const x = irand(1, 28), y = irand(1, 16);
      if (!spots[m].includes(MAPS[m].t[y][x])) continue;
      if (S.forage[m].some(f => f.x === x && f.y === y)) continue;
      let id = pick(list); if (m === 'shore' && S.season !== 3 && Math.random() < 0.5) id = 'shell';
      S.forage[m].push({ x, y, id }); n++;
    }
  }
}
function makeRequest() {
  const pool = [];
  for (const [id, c] of Object.entries(CROPS)) if (c.shop === 'store' && (c.season === S.season)) pool.push(id);
  pool.push(...FORAGE[S.season], 'minnow');
  if (S.animals.length) pool.push('egg');
  const npc = pick(Object.keys(NPCS)), item = pick(pool);
  const qty = ITEMS[item].sell > 80 ? irand(1, 2) : irand(2, 5);
  S.request = { npc, item, qty, reward: Math.round(ITEMS[item].sell * qty * 1.8 + 50), done: false };
}
function endDay(passedOut) {
  UI.dialog = null;
  // payout
  let total = 0; const lines = [];
  for (const [id, q] of Object.entries(S.ship)) { const v = ITEMS[id].sell * q; total += v; lines.push(`${ITEMS[id].icon}×${q}`); S.stats.shipped[id] = (S.stats.shipped[id] || 0) + q; }
  S.gold += total; S.stats.earned += total; S.ship = {};
  const wasLastDay = S.season === 3 && S.day === DAYS_PER_SEASON;
  // advance date
  const oldSeason = S.season;
  S.day++; if (S.day > DAYS_PER_SEASON) { S.day = 1; S.season++; if (S.season > 3) { S.season = 0; S.year++; } }
  S.weather = S.tomorrow; S.tomorrow = rollWeather(S.season, S.day + 1 > DAYS_PER_SEASON ? 1 : S.day + 1);
  // crops
  const bloom = S.shrineDone.bloom;
  for (const [k, s] of Object.entries(S.soil)) {
    if (s.crop && !s.crop.dead && s.w) {
      s.crop.age += s.fert ? 2 : 1;
      if (bloom && Math.random() < 0.15) s.crop.age++;
    }
    s.w = false;
    if (s.crop && !s.crop.dead) {
      const def = CROPS[s.crop.id];
      const ok = def.seasons ? def.seasons.includes(S.season) : def.season === S.season;
      const [cx, cy] = k.split(',').map(Number);
      if (!ok && !inGH(cx, cy)) s.crop.dead = true;
    }
    if (!s.crop && Math.random() < 0.05) delete S.soil[k]; // untended soil slowly reverts
  }
  // morning watering: rain, sprinklers, moonlings
  if (S.weather === 'rain' || S.weather === 'storm') for (const s of Object.values(S.soil)) s.w = true;
  for (const sp of S.sprinklers) { const [x, y] = sp.split(',').map(Number); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const s = S.soil[K(x + dx, y + dy)]; if (s) s.w = true; } }
  if (S.shrineDone.waterAll || S.shrineDone.water12) {
    let n = S.shrineDone.waterAll ? 9999 : 12;
    for (const s of Object.values(S.soil)) { if (n <= 0) break; if (s.crop && !s.crop.dead && !s.w) { s.w = true; n--; } }
  }
  // storm damage to unprotected crops? keep it gentle: storms knock over 1-2 debris
  // weeds
  for (let i = 0; i < 3; i++) { const x = irand(1, 28), y = irand(10, 16), k = K(x, y); if (MAPS.farm.t[y][x] === 'g' && !S.soil[k] && !S.debris[k]) S.debris[k] = 'weed'; }
  // animals
  for (const a of S.animals) { if (!a.petted) a.pts = Math.max(0, a.pts - 15); a.petted = false; }
  S.talked = {}; S.gifted = {};
  S.energy = passedOut ? Math.round(S.maxEnergy * 0.5) : S.maxEnergy;
  S.minute = DAY_START;
  S.player = { map: 'farm', x: 4 * TILE + 16, y: 6 * TILE + 8, dir: 'down' };
  spawnForage(); makeRequest(); placeNPCs(true);
  if (S.season !== oldSeason || cacheSeason !== S.season) rebuildCaches();

  const pages = [];
  pages.push({ name: '🌙 Night falls', text: total ? `Shipped today: ${lines.join('  ')}\nYou earned ${total.toLocaleString()}g!` : 'Nothing was shipped today.' });
  if (S.day === 1) pages.push({ name: SEASON_ICONS[S.season] + ' A new season', text: `${SEASONS[S.season]} has arrived in Moonhollow! ${S.season === 3 ? 'The fields sleep… but Frostleaf and Snowpear love the cold.' : 'New seeds are in the shops.'}\nCrops from last season have withered.` });
  if (S.weddingPending) {
    const n = NPCS[S.spouse];
    pages.push({ name: '💍 Wedding Day', text: `The whole town gathers on Starfall Shore. Lanterns float over the water as Mayor Odette clears her throat…` },
      { name: 'Mayor Odette', text: `By the light of the moon, I declare ${S.name} and ${n.name} married! Wren would have cried. I'm… not crying. Sand in my eye.` },
      { name: n.name, text: `I'll be at the farm every morning now. Breakfast is on me. Forever.` });
    S.weddingPending = false; S.married = true; S.weddingAbs = absDay();
  }
  if (S.married && !S.child && S.weddingAbs) {
    const dd = absDay() - S.weddingAbs, n = NPCS[S.spouse];
    if (dd === 14) pages.push({ name: n.name, text: `Um… sit down. I have news. We're going to have a baby! 🍼 I'm terrified. And SO happy.` });
    if (dd >= 28) pages.push({ name: '👶 A new arrival', text: `Late last night, a tiny new life joined Wren Farm. ${n.name} is holding the baby, crying and laughing. What will you name them?`,
      choices: ['Luna', 'Rumi', 'Wren'].map(nm => [nm, () => { S.child = { name: nm, born: absDay() }; say([{ name: n.name, text: `${nm}… it's perfect. Hello, little ${nm}. Welcome home. 💛` }]); }]) });
  }
  if (S.tipIdx < LETTERS.length && absDay() > 1) { const L = LETTERS[S.tipIdx++]; pages.push({ name: '📬 Letter from ' + L[0], text: L[1] }); }
  if (S.spouse && S.married) { S.energy += 25; pages.push({ name: NPCS[S.spouse].name, text: pick(['Morning, love! I made breakfast. (+25 energy)', 'You were snoring again. Cutely. Eat up! (+25 energy)', 'The crops said good morning. Well, I said it for them. (+25 energy)']) }); }
  const bday = Object.entries(NPCS).find(([id, n]) => n.birthday[0] === S.season && n.birthday[1] === S.day);
  if (bday) pages.push({ name: '🎂 Birthday', text: `It's ${bday[1].name}'s birthday today! Gifts mean 3× as much.` });
  const fest = todayFestival(); if (fest) pages.push({ name: fest.icon + ' Festival', text: `Today is the ${fest.name}! It begins at 6:00 PM.` });
  if (wasLastDay && !S.evaluated) { S.evaluated = true; pages.push(...evaluation()); }
  save();
  fadeIn();
  say(pages);
}
function yearGoals() {
  const rel5 = Object.keys(NPCS).filter(id => hearts(id) >= 5).length;
  return [
    [S.stats.earned >= 25000, `Earned 25,000g (${S.stats.earned.toLocaleString()})`],
    [Object.keys(S.stats.shipped).length >= 15, `Shipped 15 kinds of goods (${Object.keys(S.stats.shipped).length})`],
    [rel5 >= 3, `3 friends at 5♥ (${rel5})`],
    [S.animals.length >= 3, `Raised 3 animals (${S.animals.length})`],
    [!!S.married, 'Found love'],
    [S.shrine >= 1500, `Honoured the Moon Shrine (${S.shrine}/1500✦)`],
  ];
}
function evaluation() {
  const checks = yearGoals();
  const stars = checks.filter(c => c[0]).length;
  const verdict = stars >= 5 ? "Wren's farm is ALIVE. Truly. It's the heart of Moonhollow now. I'm… proud of you." :
    stars >= 3 ? "You did it. The farm stays in your hands. Wren chose well." :
    "It's… a start. But I've watched you try every day. Moonhollow believes in you. Keep going.";
  return [
    { name: 'Mayor Odette', text: `A full year has passed since you came to Moonhollow. Time for my verdict on Wren Farm.` },
    { name: '📜 Farm Report', text: checks.map(c => (c[0] ? '⭐ ' : '▫️ ') + c[1]).join('\n') },
    { name: 'Mayor Odette', text: `${'⭐'.repeat(stars)}${'☆'.repeat(6 - stars)}\n${verdict}` },
    { name: '✨ The End… ?', text: 'Thank you for playing Moonhollow Days! The seasons keep turning — your farm, your friends and your story continue.' },
  ];
}
function passOut() {
  const fee = Math.min(500, Math.floor(S.gold * 0.1)); S.gold -= fee;
  say([{ name: '😵', text: `It's midnight… you collapse from exhaustion. Mira finds you and drags you home.${fee ? ` (Clinic tea: -${fee}g)` : ''}` }], () => { fadeOut(() => endDay(true)); });
}
function todayFestival() { return FESTIVALS.find(f => f.season === S.season && f.day === S.day); }

// ============================================================
//  NPCs
// ============================================================
function getSchedule(id) {
  const base = NPCS[id].schedule;
  if (S.spouse === id && S.married) return [[6, 'farm', 6, 6], [9, ...base.find(s => s[0] >= 9)?.slice(1) || base[0].slice(1)], ...base.filter(s => s[0] > 9 && s[0] < 18), [18, 'farm', 6, 6]];
  return base;
}
function npcTarget(id) {
  const sch = getSchedule(id), h = Math.floor(S.minute / 60);
  let cur = sch[sch.length - 1];
  for (const s of sch) if (s[0] <= h) cur = s;
  if (h < sch[0][0]) cur = sch[0];
  return { map: cur[1], x: cur[2] * TILE + 16, y: cur[3] * TILE + 22 };
}
function placeNPCs(snap) {
  for (const id in NPCS) {
    const t = npcTarget(id);
    if (!NPCRT[id] || snap) NPCRT[id] = { map: t.map, x: t.x, y: t.y, dir: 'down', moving: false, ph: Math.random() * 9 };
  }
}
function updateNPCs(dt) {
  for (const id in NPCS) {
    const rt = NPCRT[id], t = npcTarget(id);
    if (rt.map !== t.map) { rt.map = t.map; rt.x = t.x; rt.y = t.y; continue; }
    const dx = t.x - rt.x, dy = t.y - rt.y, d = Math.hypot(dx, dy);
    if (d > 2) {
      const sp = 75 * dt; rt.x += dx / d * Math.min(sp, d); rt.y += dy / d * Math.min(sp, d);
      rt.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      rt.moving = true; rt.ph += dt;
    } else { rt.moving = false; if (Math.random() < dt * 0.3) rt.dir = pick(['down', 'left', 'right', 'down']); }
  }
}
function npcInFront() {
  const p = S.player, [dx, dy] = DIRS[p.dir];
  const fx = p.x + dx * 26, fy = p.y - 8 + dy * 26;
  let best = null, bd = 30;
  for (const id in NPCRT) { const rt = NPCRT[id]; if (rt.map !== p.map) continue; const d = Math.hypot(rt.x - fx, rt.y - 10 - fy); if (d < bd) { bd = d; best = id; } }
  return best;
}
function addRel(id, n) { const before = hearts(id); S.rel[id] = clamp((S.rel[id] || 0) + n, 0, 1000); if (hearts(id) > before) { popup('💖', NPCRT[id]); toast(`${NPCS[id].name} ♥ ${hearts(id)}`); } }

function talkTo(id) {
  const n = NPCS[id], rt = NPCRT[id];
  const p = S.player; rt.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[p.dir];
  // heart events
  if (n.romance && n.events) {
    const seen = S.events[id];
    for (let e = 0; e < 3; e++) if (!seen.includes(e) && hearts(id) >= (e + 1) * 3) return playHeartEvent(id, e);
  }
  const first = !S.talked[id];
  if (first) { S.talked[id] = true; addRel(id, 12); }
  const tier = Math.min(3, Math.floor(hearts(id) / 3));
  let text = pick(n.lines[tier]);
  if (n.birthday[0] === S.season && n.birthday[1] === S.day) text = `It's my birthday today! ${S.gifted[id] ? 'Thank you for the gift!' : '…not that I expect anything. Okay maybe a little.'}`;
  else if (S.weather === 'rain' && Math.random() < 0.3) text = pick(['Rainy day! Good for the crops, bad for my hair.', 'Listen to that rain. Moonhollow sounds like a lullaby.']);
  else if (S.spouse === id && S.married) text = pick(['Hi, love. Come home early tonight?', 'Everyone says we\'re the cutest couple in Moonhollow. They\'re right.', 'Thinking about you. As usual.']);
  if (first) popup('💬', rt);
  sfx('talk');
  say([{ name: `${n.name} · ${n.title}`, text, hearts: hearts(id) }]);
}
function playHeartEvent(id, e) {
  const n = NPCS[id], ev = n.events[e];
  S.events[id].push(e);
  sfx('event');
  const pages = ev.text.map(t => ({ name: `💗 ${n.name} — ${ev.title}`, text: t }));
  pages[pages.length - 1].choices = ev.choices.map(([label, pts, res]) => [label, () => {
    addRel(id, pts); say([{ name: `💗 ${n.name}`, text: res }]);
  }]);
  say(pages);
}
function giveGift(id) {
  const s = held(), n = NPCS[id], item = ITEMS[s.id];
  if (s.id === 'pendant') return propose(id);
  if (S.gifted[id]) return say([{ name: n.name, text: "You already gave me something today. Save it for tomorrow!" }]);
  const bday = n.birthday[0] === S.season && n.birthday[1] === S.day;
  let pts, text;
  if (n.loves.includes(s.id)) { pts = 80; text = pick([`A ${item.name}?! I LOVE these! How did you know?`, `${item.icon} Oh! This is my favourite thing in the world!`]); if (!S.known[id].includes(s.id)) S.known[id].push(s.id); }
  else if (n.likes.includes(s.id)) { pts = 40; text = pick([`Ooh, a ${item.name}. Thank you, I like this!`, `How thoughtful! ${item.icon}`]); }
  else if (n.hates.includes(s.id)) { pts = -40; text = pick([`…A ${item.name}. Oh. Um. Thanks…?`, `Ugh, really? A ${item.name}?`]); }
  else { pts = 15; text = pick([`A ${item.name}. Thanks!`, `Oh, for me? That's nice of you.`]); }
  if (bday) { pts *= 3; text += ' And on my birthday!'; }
  S.gifted[id] = true; useHeld(1); addRel(id, pts);
  popup(pts > 0 ? '💝' : '💢', NPCRT[id]); sfx(pts > 0 ? 'gift' : 'bad');
  say([{ name: n.name, text, hearts: hearts(id) }]);
}
function propose(id) {
  const n = NPCS[id];
  if (S.spouse) return say([{ name: n.name, text: S.spouse === id ? "We're already married, silly! But I'll keep saying yes forever." : "Aren't you already married…?" }]);
  if (!n.romance) return say([{ name: n.name, text: "Oh my! That's very sweet, dear, but I think that pendant is meant for someone else." }]);
  if (hearts(id) < 9 || S.events[id].length < 3) return say([{ name: n.name, text: "That's… a Moon Pendant. I— I'm not ready yet. Let's get to know each other a little more?" }]);
  removeItem('pendant', 1); S.spouse = id; S.weddingPending = true; addRel(id, 100); sfx('event');
  say([{ name: `💍 ${n.name}`, text: `${S.name}… YES. A thousand times yes! Let's have the wedding tomorrow on the shore!` }]);
}

// ============================================================
//  PLAYER ACTIONS
// ============================================================
function frontTile() { const p = S.player, [dx, dy] = DIRS[p.dir]; return [Math.floor(p.x / TILE) + dx, Math.floor((p.y - 6) / TILE) + dy]; }
function toolTiles(level) {
  const [fx, fy] = frontTile(), [dx, dy] = DIRS[S.player.dir];
  if (level === 1) return [[fx, fy]];
  if (level === 2) return [[fx, fy], [fx + dx, fy + dy], [fx + 2 * dx, fy + 2 * dy]];
  const out = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) out.push([fx + dx + i, fy + dy + j]); return out;
}
function tired(cost) { if (S.energy < cost) { toast('😩 Too tired! Eat something or go to bed.'); sfx('bad'); return true; } S.energy -= cost; return false; }
function tillable(x, y) { const ch = tileAt('farm', x, y); return (ch === 'g' || ch === 'G') && !S.debris[K(x, y)] && !S.sprinklers.includes(K(x, y)); }

function animalInFront() {
  if (S.player.map !== 'farm') return null;
  const p = S.player, [dx, dy] = DIRS[p.dir], fx = p.x + dx * 24, fy = p.y - 6 + dy * 24;
  return S.animals.find(a => Math.hypot(a.x - fx, a.y - 8 - fy) < 26);
}

function interact(useTool) {
  if (UI.fishing) return fishAction();
  const p = S.player, [fx, fy] = frontTile(), s = held();
  const ch = tileAt(p.map, fx, fy);
  // NPC
  const npc = npcInFront();
  if (npc) { if (useTool && s && !ITEMS[s.id].tool) return giveGift(npc); return talkTo(npc); }
  // animal / child
  const an = animalInFront();
  if (an) return petAnimal(an);
  if (childInFront()) return talkChild();
  // mine ladders & mushrooms
  if (p.map === 'mine') {
    if (ch === 'U') return say([{ name: '🪜 Ladder', text: `Climb back up to the shore? (Deepest floor reached: B${S.mineMax})`, choices: [['Climb up', leaveMine], ['Stay', () => { }]] }]);
    if (ch === 'L') return descend();
    if (UI.mine.rocks[K(fx, fy)] === 'cavecap') { delete UI.mine.rocks[K(fx, fy)]; if (addItem('cavecap')) popupAt('🍄‍🟫', fx * TILE + 16, fy * TILE); sfx('pick'); return; }
  }
  // building door
  const b = buildingAt(p.map, fx, fy);
  if (b && b.door[0] === fx && b.door[1] === fy && p.dir === 'up') return enterBuilding(b);
  if (b && b.kind === 'shrine') return enterBuilding(b);
  if (b && (b.kind === 'shop' || b.kind === 'home')) { if (!useTool) toast('🚪 Find the door to go in.'); if (!useTool) return; }
  // shipping bin
  if (ch === 'x') return shipHeld();
  if (ch === 'n') return openBoard();
  // harvest
  if (p.map === 'farm') {
    const soil = S.soil[K(fx, fy)];
    if (soil && soil.crop && !soil.crop.dead && soil.crop.age >= CROPS[soil.crop.id].days) return harvest(fx, fy, soil);
  }
  // forage in front
  const fl = S.forage[p.map];
  const fi = fl ? fl.findIndex(f => f.x === fx && f.y === fy) : -1;
  if (fi >= 0) return pickForage(p.map, fi);
  if (!useTool || !s) return;
  useItem(s, fx, fy, ch);
}
function useItem(s, fx, fy, ch) {
  const it = ITEMS[s.id], p = S.player;
  if (it.food) { S.energy = Math.min(S.maxEnergy + 25, S.energy + it.food); useHeld(); sfx('eat'); popup('😋', null); toast(`Ate ${it.name} (+${it.food} energy)`); return; }
  if (it.starfruit) { S.maxEnergy += 25; S.energy = S.maxEnergy; useHeld(); sfx('event'); toast('⭐ Max energy +25!'); return; }
  switch (s.id) {
    case 'hoe': {
      if (p.map !== 'farm') return toast('You can only farm at Wren Farm.');
      const tiles = toolTiles(S.tools.hoe).filter(([x, y]) => tillable(x, y));
      if (!tiles.length) { const d = S.debris[K(fx, fy)]; return toast(d ? 'Clear that with the 🔨 hammer first.' : "Can't till here."); }
      if (tired(2)) return;
      for (const [x, y] of tiles) { const k = K(x, y); if (!S.soil[k]) S.soil[k] = { w: false, crop: null, fert: false }; else if (S.soil[k].crop?.dead) S.soil[k].crop = null; dust(x, y, '#8b5a2b'); }
      sfx('hoe'); return;
    }
    case 'can': {
      if (isWater(ch) || (p.map === 'shore' && ch === 'k')) { S.water = S.tools.can === 1 ? 20 : S.tools.can === 2 ? 40 : 90; sfx('water'); toast('💧 Watering can refilled!'); return; }
      if (p.map !== 'farm') return;
      if (S.water <= 0) { toast('💧 Empty! Refill at the pond.'); sfx('bad'); return; }
      const tiles = toolTiles(S.tools.can).filter(([x, y]) => S.soil[K(x, y)]);
      if (!tiles.length) return;
      if (tired(1)) return;
      for (const [x, y] of tiles) { if (S.water <= 0) break; S.soil[K(x, y)].w = true; S.water--; dust(x, y, '#7fc3ff'); }
      sfx('water'); return;
    }
    case 'hammer': {
      const k = K(fx, fy);
      if (p.map === 'mine') return mineSmash();
      if (p.map !== 'farm') return;
      const d = S.debris[k];
      if (d) { const cost = d === 'weed' ? 1 : (S.tools.hammer >= 2 ? 1 : 3); if (tired(cost)) return; delete S.debris[k]; dust(fx, fy, d === 'rock' ? '#999' : d === 'stump' ? '#8a5a2b' : '#4a4'); sfx('hit'); if (d !== 'weed' && Math.random() < 0.15) { S.gold += 25; toast('Found 25g under it!'); } return; }
      const sp = S.sprinklers.indexOf(k); if (sp >= 0) { S.sprinklers.splice(sp, 1); addItem('sprinkler'); sfx('hit'); return; }
      const soil = S.soil[k];
      if (soil) { if (tired(1)) return; delete S.soil[k]; dust(fx, fy, '#8b5a2b'); sfx('hit'); }
      return;
    }
    case 'rod': {
      if (!(isWater(ch) && ch !== 'f')) return toast('Face open water to fish.');
      if (tired(3)) return;
      UI.fishing = { phase: 'wait', t: 0, bite: rand(1, 3.2), x: fx * TILE + 16, y: fy * TILE + 16 }; sfx('cast'); return;
    }
  }
  if (it.seedOf) {
    if (p.map !== 'farm') return toast('Plant seeds in tilled soil on your farm.');
    const soil = S.soil[K(fx, fy)];
    if (!soil) return toast('Till the soil with the ⛏️ hoe first.');
    if (soil.crop) return;
    const def = CROPS[it.seedOf];
    const ok = def.seasons ? def.seasons.includes(S.season) : def.season === S.season;
    if (!ok && !inGH(fx, fy)) return toast(`${def.name} won't grow in ${SEASONS[S.season]}${S.greenhouse ? ' — plant it in the greenhouse!' : '.'}`);
    soil.crop = { id: it.seedOf, age: 0, dead: false }; useHeld(); sfx('plant'); return;
  }
  if (s.id === 'fertilizer') { const soil = S.soil[K(fx, fy)]; if (!soil || soil.fert) return; soil.fert = true; useHeld(); sfx('plant'); dust(fx, fy, '#c9a0ff'); return; }
  if (s.id === 'sprinkler') {
    if (p.map !== 'farm') return;
    const k = K(fx, fy); const soilHere = S.soil[k];
    if (!(tillable(fx, fy)) || (soilHere && soilHere.crop)) return toast("Can't place that here.");
    delete S.soil[k]; S.sprinklers.push(k); useHeld(); sfx('hit'); toast('⛲ Sprinkler placed! It waters every morning.'); return;
  }
  toast(`Face someone and press ACTION to give this ${it.name} as a gift.`);
}
function harvest(x, y, soil) {
  const def = CROPS[soil.crop.id];
  if (!addItem(soil.crop.id)) return;
  S.stats.harvested++;
  if (def.regrow) soil.crop.age = def.days - def.regrow; else soil.crop = null;
  popupAt(def.icon, x * TILE + 16, y * TILE); sfx('pick');
}
function pickForage(map, i) { const f = S.forage[map][i]; if (!addItem(f.id)) return; S.forage[map].splice(i, 1); popupAt(ITEMS[f.id].icon, f.x * TILE + 16, f.y * TILE); sfx('pick'); }
function shipHeld() {
  const s = held();
  if (!s || ITEMS[s.id].tool || !ITEMS[s.id].sell) {
    const list = Object.entries(S.ship); const v = list.reduce((a, [id, q]) => a + ITEMS[id].sell * q, 0);
    return say([{ name: '💰 Shipping Bin', text: list.length ? `In the bin: ${list.map(([id, q]) => ITEMS[id].icon + '×' + q).join(' ')}\nWorth ${v}g — paid tonight.` : 'Hold a crop, fish or goods and use the bin to ship the whole stack. You get paid overnight.' }]);
  }
  S.ship[s.id] = (S.ship[s.id] || 0) + s.q;
  toast(`Shipped ${ITEMS[s.id].icon}×${s.q} (+${ITEMS[s.id].sell * s.q}g tonight)`);
  S.inv[S.sel] = null; renderHotbar(); sfx('ship');
}
function petAnimal(a) {
  if (a.petted) return toast(`${a.name} is happy. ${'♥'.repeat(Math.floor(a.pts / 200) + 1)}`);
  a.petted = true; a.pts = Math.min(1000, a.pts + 30);
  let prod = a.type === 'chicken' ? 'egg' : 'milk';
  if (a.pts >= 500 && Math.random() < 0.35) prod = a.type === 'chicken' ? 'goldegg' : 'goldmilk';
  addItem(prod); popupAt('💗', a.x, a.y - 30); sfx(a.type === 'chicken' ? 'cluck' : 'moo');
  toast(`${a.name} gave you ${ITEMS[prod].icon} ${ITEMS[prod].name}!`);
}

// ---------------- fishing ----------------
function fishAction() {
  const f = UI.fishing;
  if (f.phase === 'wait') { UI.fishing = null; toast('Reeled in… nothing.'); return; }
  if (f.phase === 'bite') { f.phase = 'reel'; f.t = 0; const d = f.fish[2]; f.zone = rand(0.2, 0.8); f.w = 0.34 - d * 0.22 + (S.tools.rod > 1 ? 0.1 : 0); f.speed = 2.2 + d * 4.5; return; }
  if (f.phase === 'reel') {
    const pos = (Math.sin(f.t * f.speed) + 1) / 2;
    if (Math.abs(pos - f.zone) < f.w / 2) {
      const id = f.fish[0]; UI.fishing = null;
      if (addItem(id)) { S.stats.fish++; sfx('event'); popupAt(ITEMS[id].icon, S.player.x, S.player.y - 50); toast(`🎣 Caught a ${ITEMS[id].name}! (${ITEMS[id].sell}g)`); }
    } else { UI.fishing = null; sfx('bad'); toast('The fish got away!'); }
  }
}
function updateFishing(dt) {
  const f = UI.fishing; if (!f) return;
  f.t += dt;
  if (f.phase === 'wait' && f.t >= f.bite) {
    const night = S.minute >= 19 * 60;
    const pool = FISH_TABLE.filter(x => !x[3] || night);
    const wt = x => x[1] * (S.tools.rod > 1 && x[0] !== 'minnow' && x[0] !== 'boot' ? 1.7 : 1);
    let r = Math.random() * pool.reduce((a, x) => a + wt(x), 0);
    f.fish = pool.find(x => (r -= wt(x)) < 0) || pool[0];
    f.phase = 'bite'; f.t = 0; sfx('bite');
  } else if (f.phase === 'bite' && f.t > 1.0) { UI.fishing = null; toast('Too slow — it got away!'); }
  else if (f.phase === 'reel' && f.t > 6) { UI.fishing = null; toast('The line snapped!'); }
}

// ---------------- buildings & shops ----------------
function enterBuilding(b) {
  sfx('door');
  if (b.kind === 'home') {
    const ch = [['😴 Sleep (end the day)', () => fadeOut(() => endDay(false))]];
    if (S.kitchen) ch.push(['🍳 Cook in the kitchen', openCook]);
    ch.push(['Not yet', () => { }]);
    return say([{ name: '🏠 Home', text: `It's ${fmtTime(S.minute)}.${S.kitchen ? '' : ' (Buy a Kitchen at the Town Hall to cook here.)'}`, choices: ch }]);
  }
  if (b.kind === 'mine') return enterMine();
  if (b.kind === 'coop') return say([{ name: '🐔 Coop', text: S.animals.length ? S.animals.map(a => `${a.type === 'cow' ? '🐄' : '🐔'} ${a.name}  ${'♥'.repeat(Math.floor(a.pts / 200) + 1)}${a.petted ? '' : '  (wants pets!)'}`).join('\n') : 'Empty for now. Buy chickens and cows at the Town Hall in Moonhollow.' }]);
  if (b.kind === 'lighthouse') return say([{ name: '🗼 Lighthouse', text: 'The great lamp hums softly. A logbook lies open: "Keep the light. Someone is always coming home."' }]);
  if (b.kind === 'shrine') return openShrine();
  if (b.kind === 'shop') return openShop(b.shop);
}
function openShop(key) {
  const sh = SHOPS[key], h = S.minute / 60;
  if (h < sh.open[0] || h >= sh.open[1]) return say([{ name: sh.title, text: `Closed. Open ${sh.open[0]}:00 – ${sh.open[1]}:00.` }]);
  UI.menu = true;
  const m = $('menu'); m.classList.remove('hidden');
  const render = () => {
    const stock = sh.stock(S.season).filter(e => !e.cond || e.cond());
    m.innerHTML = `<div class="mhead"><span>${sh.title}</span><button class="x" id="mx">✕</button></div>
      <div class="mgold">💰 ${S.gold.toLocaleString()}g</div><div class="mlist"></div><div class="mhint">Shift+click or ×5 to buy five.</div>`;
    const list = m.querySelector('.mlist');
    for (const e of stock) {
      let label, icon, owned = '', disabled = false;
      if (e.id) { const it = ITEMS[e.id]; icon = it.icon; label = `<b>${it.name}</b><small>${it.desc || ''}</small>`; owned = countItem(e.id) ? `<em>have ${countItem(e.id)}</em>` : ''; }
      else if (e.upgrade) { icon = e.upgrade === 'bag' ? '🎒' : ITEMS[e.upgrade].icon; label = `<b>${e.name}</b>`; const cur = e.upgrade === 'bag' ? (S.inv.length > 12 ? 2 : 1) : S.tools[e.upgrade]; if (cur >= e.level) { owned = '<em>owned ✓</em>'; disabled = true; } else if (cur < e.level - 1) { owned = '<em>needs previous</em>'; disabled = true; } }
      else if (e.house) { icon = e.house === 'kitchen' ? '🍳' : '🌿'; label = `<b>${e.name}</b>`; if (S[e.house]) { owned = '<em>built ✓</em>'; disabled = true; } }
      else if (e.animal) { icon = e.animal === 'cow' ? '🐄' : '🐔'; label = `<b>${e.name}</b><small>Lives by your coop. Pet daily for products.</small>`; owned = `<em>${S.animals.filter(a => a.type === e.animal).length} owned</em>`; if (S.animals.length >= 8) { disabled = true; owned = '<em>coop full (8)</em>'; } }
      let oreTxt = '';
      if (e.ore) { const have = countItem(e.ore); oreTxt = `<em class="${have >= e.oreQ ? 'ok' : 'no'}">+ ${ITEMS[e.ore].icon}×${e.oreQ} (have ${have})</em>`; if (have < e.oreQ) disabled = true; }
      const row = document.createElement('div'); row.className = 'mrow';
      row.innerHTML = `<span class="mi">${icon}</span><span class="ml">${label}${oreTxt}</span>${owned}<span class="mp">${e.price}g</span>`;
      const btn = document.createElement('button'); btn.textContent = 'Buy'; btn.disabled = disabled || S.gold < e.price;
      btn.onclick = ev => { buy(e, ev.shiftKey ? 5 : 1); render(); };
      row.appendChild(btn);
      if (e.id && !ITEMS[e.id].tool && e.id !== 'pendant') { const b5 = document.createElement('button'); b5.textContent = '×5'; b5.disabled = S.gold < e.price * 5; b5.onclick = () => { buy(e, 5); render(); }; row.appendChild(b5); }
      list.appendChild(row);
    }
    $('mx').onclick = closeMenu;
  };
  render();
}
function buy(e, n) {
  for (let i = 0; i < n; i++) {
    if (S.gold < e.price) break;
    if (e.id) { if (!addItem(e.id)) break; }
    else if (e.house) { if (S[e.house]) return; S[e.house] = true; S.gold -= e.price; sfx('event'); toast(e.house === 'kitchen' ? '🍳 Kitchen built! Cook from your home door.' : '🌿 Greenhouse built on your farm! Plant anything inside, any season.'); return; }
    else if (e.upgrade) { if (e.ore) { if (countItem(e.ore) < e.oreQ) return; removeItem(e.ore, e.oreQ); } if (e.upgrade === 'bag') { S.inv.push(null, null, null, null, null, null); renderHotbar(); } else S.tools[e.upgrade] = e.level; S.gold -= e.price; sfx('event'); toast(`✨ Upgraded: ${e.name}`); return; }
    else if (e.animal) {
      if (S.animals.length >= 8) break;
      const names = e.animal === 'cow' ? ['Daisy', 'Mocha', 'Clover', 'Butter', 'Pudding', 'Maple'] : ['Nugget', 'Pebble', 'Biscuit', 'Dot', 'Saffron', 'Peep', 'Waffle', 'Kiwi'];
      const used = S.animals.map(a => a.name);
      S.animals.push({ type: e.animal, name: names.find(x => !used.includes(x)) || 'Buddy', x: rand(9, 15) * TILE, y: rand(5, 6.5) * TILE, pts: 0, petted: false, dir: 1, tx: 0, ty: 0, wait: 0 });
      toast(`${e.animal === 'cow' ? '🐄' : '🐔'} A new friend is waiting at your farm!`);
    }
    S.gold -= e.price; sfx('buy');
  }
}
function closeMenu() { UI.menu = false; $('menu').classList.add('hidden'); }
function openShrine() {
  const next = SHRINE_MILESTONES.find(m => !S.shrineDone[m.key]);
  const s = held();
  const intro = `Three little Moonlings — Lumi, Bram and Tess — bob around the altar.\nOffered so far: ${S.shrine}✦${next ? `  ·  next blessing at ${next.pts}✦` : '  ·  all blessings received!'}`;
  const choices = [];
  if (s && !ITEMS[s.id].tool && ITEMS[s.id].sell > 0) choices.push([`Offer ${ITEMS[s.id].icon} ${ITEMS[s.id].name} ×${s.q} (+${ITEMS[s.id].sell * s.q}✦)`, () => {
    S.shrine += ITEMS[s.id].sell * s.q; S.inv[S.sel] = null; renderHotbar(); sfx('event');
    const got = [];
    for (const m of SHRINE_MILESTONES) if (S.shrine >= m.pts && !S.shrineDone[m.key]) { S.shrineDone[m.key] = true; got.push(m.text); if (m.key.startsWith('star')) addItem('starfruit'); }
    say([{ name: '🌙 Moonlings', text: got.length ? '✨ ' + got.join('\n✨ ') : pick(['The Moonlings spin happily!', 'Lumi giggles. Bram nods. Tess does a tiny flip.']) }]);
  }]);
  choices.push(['Leave', () => { }]);
  say([{ name: '🌙 Moon Shrine', text: intro + (s && !ITEMS[s.id].tool ? '' : '\n(Hold an item to offer it.)'), choices }]);
}
function openBoard() {
  const r = S.request, n = NPCS[r.npc], it = ITEMS[r.item];
  if (r.done) return say([{ name: '📋 Request Board', text: 'No more requests today. Check again tomorrow!' }]);
  const have = countItem(r.item);
  const choices = have >= r.qty ? [[`Deliver ${it.icon}×${r.qty}`, () => { removeItem(r.item, r.qty); S.gold += r.reward; S.stats.earned += r.reward; r.done = true; addRel(r.npc, 50); sfx('event'); say([{ name: n.name, text: `You're a lifesaver! Here's ${r.reward}g. 💛` }]); }], ['Later', () => { }]] : null;
  say([{ name: '📋 Request Board', text: `${n.name} needs ${it.icon} ${it.name} ×${r.qty}.\nReward: ${r.reward}g + friendship.\n(You have ${have}.)`, choices }]);
}

// ---------------- festivals ----------------
function bestRomance() { return Object.keys(NPCS).filter(id => NPCS[id].romance).sort((a, b) => S.rel[b] - S.rel[a])[0]; }
function bestFriend() { return Object.keys(NPCS).sort((a, b) => S.rel[b] - S.rel[a])[0]; }
function startFestival(f) {
  S.festDone[`${S.year}-${S.season}`] = true;
  const go = () => fadeOut(() => {
    const finish = () => { S.minute = 22 * 60; save(); };
    const bf = S.spouse || bestRomance();
    if (f.season === 0) {
      S.player.map = 'village'; S.player.x = 14.5 * TILE; S.player.y = 11 * TILE;
      const choices = Object.keys(NPCS).filter(id => NPCS[id].romance).map(id => [`Dance with ${NPCS[id].name} ${'♥'.repeat(Math.min(10, hearts(id)))}`, () => {
        addRel(id, 100); for (const o in NPCS) if (o !== id) addRel(o, 15);
        say([{ name: NPCS[id].name, text: pick(['I was hoping you\'d ask me! Don\'t step on my feet!', 'Okay, okay! But I only know one move. It\'s the spin.', 'Everyone\'s watching… let them watch.']) }, { name: '💃 Blossom Dance', text: 'Petals swirl around the fountain as you dance until the lanterns flicker. (+♥)' }], finish);
      }]);
      say([{ name: '💃 Blossom Dance', text: 'The plaza is full of pink petals and music. Mayor Odette taps her cane: "Partners, please!"' }, { name: '💃 Blossom Dance', text: 'Who will you ask to dance?', choices }]);
    } else if (f.season === 1) {
      S.player.map = 'shore'; S.player.x = 15 * TILE; S.player.y = 12 * TILE;
      for (const id in NPCS) addRel(id, 30);
      say([{ name: '🏮 Lantern Night', text: 'Hundreds of paper lanterns rise over Starfall Shore. Each carries a wish written by someone in town.' },
        { name: NPCS[bf].name, text: `${NPCS[bf].name} stands beside you. "What did you wish for? …Actually, don't tell me. I hope it comes true." (+♥ everyone)` }], finish);
    } else if (f.season === 2) {
      S.player.map = 'village'; S.player.x = 14.5 * TILE; S.player.y = 11 * TILE;
      const crops = S.inv.filter(s => s && ITEMS[s.id].crop).sort((a, b) => ITEMS[b.id].sell - ITEMS[a.id].sell);
      if (!crops.length) return say([{ name: '🏆 Harvest Fair', text: "Tables groan under pumpkins and melons. You didn't bring a crop to enter… next year! (Tip: carry your best crop on the 10th.)" }], finish);
      const best = crops[0], it = ITEMS[best.id], v = it.sell;
      removeItem(best.id, 1);
      const [place, prize] = v >= 280 ? ['1st place 🥇', 2000] : v >= 150 ? ['2nd place 🥈', 800] : ['3rd place 🥉', 300];
      S.gold += prize; if (v >= 280) addItem('trophy');
      for (const id in NPCS) addRel(id, 20);
      say([{ name: '🏆 Harvest Fair', text: `You enter your finest ${it.icon} ${it.name}. Juniper squints at it with a magnifying glass. Sol lifts it. Pip tries to eat it.` },
        { name: 'Mayor Odette', text: `The judges have decided… ${S.name}'s ${it.name} wins ${place}! Prize: ${prize}g.` }], finish);
    } else {
      S.player.map = 'shore'; S.player.x = 15 * TILE; S.player.y = 12 * TILE;
      const who = S.spouse || bestFriend();
      addRel(who, 100); addItem('cake');
      say([{ name: '🌠 Starfall Eve', text: 'Snow falls softly on the shore. Then the sky begins to fall too — a thousand shooting stars over the sea.' },
        { name: NPCS[who].name, text: `${NPCS[who].name} hands you a warm Star Cake. "I wanted to spend tonight with you. Only you." (+♥, got 🍰)` }], finish);
    }
  });
  say([{ name: f.icon + ' ' + f.name, text: `The ${f.name} is starting! Go now?`, choices: [['Let\'s go!', go], ['Skip it', () => { }]] }]);
}

// ============================================================
//  DIALOG / TOASTS / FX
// ============================================================
function say(pages, onDone) {
  pages = pages.filter(Boolean);
  if (!pages.length) { onDone && onDone(); return; }
  keys[' '] = keys.j = keys.btnA = false;
  UI.dialog = { pages, i: 0, shown: 0, onDone };
  $('dlg').classList.remove('hidden'); renderDialog();
}
function renderDialog() {
  const d = UI.dialog, pg = d.pages[d.i];
  $('dlgName').textContent = pg.name || '';
  $('dlgHearts').textContent = pg.hearts !== undefined ? '♥'.repeat(Math.min(10, pg.hearts)) + '♡'.repeat(Math.max(0, 10 - pg.hearts)) : '';
  $('dlgText').textContent = pg.text.slice(0, Math.floor(d.shown));
  const ch = $('dlgChoices'); ch.innerHTML = '';
  if (d.shown >= pg.text.length && pg.choices) pg.choices.forEach(([label, fn], i) => {
    const b = document.createElement('button'); b.textContent = `${i + 1}. ${label}`; b.onclick = e => { e.stopPropagation(); choose(i); }; ch.appendChild(b);
  });
  $('dlgMore').style.visibility = d.shown >= pg.text.length && !pg.choices ? 'visible' : 'hidden';
}
function choose(i) {
  const d = UI.dialog, pg = d.pages[d.i]; if (!pg.choices || !pg.choices[i]) return;
  UI.dialog = null; $('dlg').classList.add('hidden'); sfx('blip');
  pg.choices[i][1]();
  const rest = d.pages.slice(d.i + 1);
  if (UI.dialog) {
    UI.dialog.pages.push(...rest);
    if (d.onDone) { const od = UI.dialog.onDone; UI.dialog.onDone = () => { od && od(); d.onDone(); }; }
  } else if (rest.length) say(rest, d.onDone);
  else if (d.onDone) d.onDone();
}
function advanceDialog() {
  const d = UI.dialog, pg = d.pages[d.i];
  if (d.shown < pg.text.length) { d.shown = pg.text.length; renderDialog(); return; }
  if (pg.choices) return;
  d.i++; sfx('blip');
  if (d.i >= d.pages.length) { UI.dialog = null; $('dlg').classList.add('hidden'); d.onDone && d.onDone(); return; }
  d.shown = 0; renderDialog();
}
let toastTimer = null;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200); }
function popup(e, rt) { const x = rt ? rt.x : S.player.x, y = rt ? rt.y - 50 : S.player.y - 50; popupAt(e, x, y); }
function popupAt(e, x, y) { fx.push({ type: 'emoji', e, x, y, t: 0, life: 1.1 }); }
function dust(tx, ty, col) { for (let i = 0; i < 6; i++) fx.push({ type: 'dot', x: tx * TILE + 16, y: ty * TILE + 20, vx: rand(-40, 40), vy: rand(-70, -20), t: 0, life: 0.5, col }); }
function fadeOut(cb) { UI.fade = 0.001; UI.fadeDir = 1; UI.fadeCb = cb; }
function fadeIn() { UI.fade = 1; UI.fadeDir = -1; UI.fadeCb = null; }

// ============================================================
//  AUDIO (tiny procedural)
// ============================================================
let AC = null;
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return AC; }
function tone(f, d = 0.1, type = 'square', v = 0.04, when = 0) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
const SFX = {
  blip: () => tone(880, 0.04, 'square', 0.02), talk: () => { tone(660, 0.06); tone(990, 0.06, 'square', 0.03, 0.06); },
  hoe: () => tone(140, 0.12, 'triangle', 0.08), water: () => tone(400, 0.2, 'sine', 0.05), hit: () => tone(110, 0.1, 'sawtooth', 0.05),
  plant: () => tone(520, 0.08, 'triangle', 0.05), pick: () => { tone(700, 0.06, 'triangle', 0.05); tone(1050, 0.08, 'triangle', 0.05, 0.06); },
  ship: () => { tone(500, 0.08, 'square', 0.03); tone(750, 0.1, 'square', 0.03, 0.08); }, buy: () => tone(1200, 0.08, 'square', 0.03),
  gift: () => [523, 659, 784].forEach((f, i) => tone(f, 0.15, 'triangle', 0.05, i * 0.08)), bad: () => tone(160, 0.2, 'sawtooth', 0.04),
  event: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.05, i * 0.1)), eat: () => tone(300, 0.1, 'triangle', 0.06),
  cast: () => tone(600, 0.15, 'sine', 0.04), bite: () => { tone(900, 0.06); tone(900, 0.06, 'square', 0.04, 0.1); },
  door: () => tone(250, 0.08, 'triangle', 0.05), cluck: () => tone(900, 0.07, 'square', 0.03), moo: () => tone(110, 0.4, 'sawtooth', 0.04),
};
function sfx(n) { if (OPTS.sfx && SFX[n]) SFX[n](); }
const SCALES = [[523, 587, 659, 784, 880], [587, 659, 740, 880, 988], [440, 494, 523, 659, 784], [392, 440, 523, 587, 659]];
let beat = 0;
setInterval(() => {
  if (!OPTS.music || !S || UI.title || !AC) return;
  const sc = SCALES[S.season], night = S.minute > 20 * 60;
  if (beat % 4 === 0) tone(sc[0] / 4, 1.4, 'sine', 0.035);
  if (Math.random() < (night ? 0.4 : 0.7)) tone(sc[Math.floor(Math.random() * sc.length)] / (night ? 2 : 1), 0.5, 'triangle', 0.018);
  beat++;
}, 420);

// ============================================================
//  UPDATE
// ============================================================
let timeAcc = 0;
function paused() { return UI.title || UI.dialog || UI.menu || UI.fade > 0; }
function update(dt) {
  // fade
  if (UI.fade > 0) {
    UI.fade += UI.fadeDir * dt * 2.5;
    if (UI.fadeDir > 0 && UI.fade >= 1) { UI.fade = 1; const cb = UI.fadeCb; UI.fadeCb = null; cb && cb(); if (UI.fade === 1 && UI.fadeDir === 1) fadeIn(); }
    if (UI.fadeDir < 0 && UI.fade <= 0) UI.fade = 0;
  }
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; if (f.vx) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 200 * dt; } if (f.t > f.life) fx.splice(i, 1); }
  if (UI.dialog) { const d = UI.dialog, pg = d.pages[d.i]; if (d.shown < pg.text.length) { d.shown += dt * 70; renderDialog(); } }
  if (!S || UI.title) return;
  updateAnimals(dt);
  if (paused()) return;
  // time
  timeAcc += dt;
  while (timeAcc >= SECONDS_PER_GAME_MINUTE) {
    timeAcc -= SECONDS_PER_GAME_MINUTE; S.minute++;
    if (S.minute >= DAY_END) { passOut(); return; }
    const f = todayFestival();
    if (f && S.minute === 18 * 60 && !S.festDone[`${S.year}-${S.season}`]) { startFestival(f); return; }
  }
  updateNPCs(dt);
  updateFishing(dt);
  // movement
  const p = S.player;
  if (!UI.fishing) {
    let mx = 0, my = 0;
    if (keys.ArrowLeft || keys.a) mx -= 1; if (keys.ArrowRight || keys.d) mx += 1;
    if (keys.ArrowUp || keys.w) my -= 1; if (keys.ArrowDown || keys.s) my += 1;
    p.moving = !!(mx || my);
    if (p.moving) {
      if (Math.abs(mx) >= Math.abs(my)) p.dir = mx > 0 ? 'right' : 'left'; else p.dir = my > 0 ? 'down' : 'up';
      if (mx && my) { mx *= 0.7071; my *= 0.7071; }
      const sp = (keys.Shift ? 200 : 150) * dt;
      tryMove(p, mx * sp, 0); tryMove(p, 0, my * sp);
      p.ph = (p.ph || 0) + dt;
      checkExit(p);
      // auto-pick forage underfoot
      const tx = Math.floor(p.x / TILE), ty = Math.floor((p.y - 6) / TILE);
      const fl = S.forage[p.map]; const fi = fl ? fl.findIndex(f => f.x === tx && f.y === ty) : -1;
      if (fi >= 0) pickForage(p.map, fi);
      if (p.map === 'mine' && UI.mine.rocks[K(tx, ty)] === 'cavecap') { delete UI.mine.rocks[K(tx, ty)]; if (addItem('cavecap')) popupAt('🍄‍🟫', tx * TILE + 16, ty * TILE); sfx('pick'); }
    }
    // hold-to-repeat action
    if (keys[' '] || keys.j || keys.btnA) { UI.actT -= dt; if (UI.actT <= 0) { UI.actT = 0.22; interact(true); } } else UI.actT = 0;
  }
}
function blocked(map, x, y) {
  const pts = [[x - 8, y - 8], [x + 8, y - 8], [x - 8, y + 2], [x + 8, y + 2]];
  return pts.some(([px, py]) => {
    const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
    if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) { const cx = clamp(tx, 0, MAP_W - 1), cy = clamp(ty, 0, MAP_H - 1); return tileAt(map, cx, cy) !== 'p'; }
    return solidAt(map, tx, ty);
  });
}
function tryMove(p, dx, dy) { if (!blocked(p.map, p.x + dx, p.y + dy)) { p.x += dx; p.y += dy; } }
function checkExit(p) {
  const m = MAPS[p.map].exits; let to = null, nx = p.x, ny = p.y;
  if (p.x > MAP_W * TILE - 6 && m.right) { to = m.right; nx = 20; }
  else if (p.x < 6 && m.left) { to = m.left; nx = MAP_W * TILE - 20; }
  else if (p.y > MAP_H * TILE - 2 && m.bottom) { to = m.bottom; ny = 26; }
  else if (p.y < 12 && m.top) { to = m.top; ny = MAP_H * TILE - 8; }
  if (to) { p.map = to; p.x = nx; p.y = ny; UI.fishing = null; UI.fade = 0.6; UI.fadeDir = -1; }
}
function updateAnimals(dt) {
  if (!S) return;
  for (const a of S.animals) {
    if (a.wait > 0) { a.wait -= dt; continue; }
    if (!a.tx) { a.tx = rand(9, 15.5) * TILE; a.ty = rand(4.6, 6.8) * TILE; }
    const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
    if (d < 2) { a.tx = 0; a.wait = rand(1, 4); continue; }
    const sp = (a.type === 'cow' ? 18 : 30) * dt; a.x += dx / d * sp; a.y += dy / d * sp; a.dir = dx >= 0 ? 1 : -1;
  }
}

// ============================================================
//  DRAW
// ============================================================
let T = 0;
function darkness() {
  const m = S.minute / 60, early = S.season === 3 ? 1 : 0;
  if (m < 7) return 0.25 * (7 - m);
  if (m < 17 - early) return 0;
  if (m < 20 - early) return (m - (17 - early)) / 3 * 0.5;
  return 0.5 + Math.min(0.12, (m - 20) * 0.03);
}
function draw() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  if (!S) return;
  if (cacheSeason !== S.season) rebuildCaches();
  const p = S.player, map = p.map;
  ctx.drawImage(caches[map], 0, 0);
  // water shimmer
  const t = MAPS[map].t;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (t[y][x] === 'w') {
    const o = Math.sin(T * 1.5 + x * 0.8 + y * 1.3); if (o > 0.6) ctx.fillRect(x * TILE + 6 + o * 6, y * TILE + 10 + (x % 3) * 6, 10, 2);
  }
  if (map === 'village') { ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 5; i++) { const a = T * 3 + i * 1.3; ctx.beginPath(); ctx.arc(15 * TILE + Math.cos(a) * (6 + i * 3), 8 * TILE + 26 + Math.sin(a) * 4, 1.6, 0, 7); ctx.fill(); } }
  if (map === 'farm') {
    for (const [k, s] of Object.entries(S.soil)) { const [x, y] = k.split(',').map(Number); drawSoil(ctx, x, y, s); }
    for (const [k, d] of Object.entries(S.debris)) { const [x, y] = k.split(',').map(Number); drawDebris(ctx, x, y, d); }
    for (const k of S.sprinklers) { const [x, y] = k.split(',').map(Number); drawEmoji(ctx, '⛲', x * TILE + 16, y * TILE + 16, 20); }
    for (const [k, s] of Object.entries(S.soil)) if (s.crop) { const [x, y] = k.split(',').map(Number); drawCrop(ctx, x, y, s.crop, T); }
    if (S.greenhouse) drawGreenhouse();
  }
  if (map === 'mine') for (const [k, r] of Object.entries(UI.mine.rocks)) { const [x, y] = k.split(',').map(Number); drawMineRock(x, y, r); }
  for (const f of S.forage[map] || []) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(f.x * TILE + 16, f.y * TILE + 26, 9, 3, 0, 0, 7); ctx.fill(); drawEmoji(ctx, ITEMS[f.id].icon, f.x * TILE + 16, f.y * TILE + 16 + Math.sin(T * 3 + f.x) * 2, 18); }
  // cursor
  const s = held();
  if (!UI.fishing && s && (ITEMS[s.id].tool || ITEMS[s.id].seedOf || s.id === 'sprinkler' || s.id === 'fertilizer')) {
    const lvl = s.id === 'hoe' ? S.tools.hoe : s.id === 'can' ? S.tools.can : 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
    for (const [x, y] of toolTiles(lvl)) ctx.strokeRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
    ctx.lineWidth = 1;
  }
  // entities
  const ents = [];
  ents.push({ y: p.y, d: () => drawPerson(ctx, p.x, p.y, S.look, p.dir, p.ph || 0, p.moving) });
  for (const id in NPCRT) { const rt = NPCRT[id]; if (rt.map !== map) continue; ents.push({ y: rt.y, d: () => { drawPerson(ctx, rt.x, rt.y, NPCS[id], rt.dir, rt.ph, rt.moving); if (Math.hypot(rt.x - p.x, rt.y - p.y) < 80) nameTag(NPCS[id].name, rt.x, rt.y - (NPCS[id].small ? 46 : 56), id); } }); }
  if (map === 'farm') for (const a of S.animals) ents.push({ y: a.y, d: () => drawAnimal(ctx, a, T) });
  if (map === 'farm' && S.child) { const c = childPos(); ents.push({ y: c.y, d: () => drawChild(c) }); }
  ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
  // moonlings
  if (map === 'shore') moonlings(6 * TILE, 2.6 * TILE, 1);
  if (map === 'farm' && (S.shrineDone.water12 || S.shrineDone.waterAll) && S.minute < 8 * 60) moonlings(14 * TILE, 12 * TILE, 4);
  // fishing
  if (UI.fishing) drawFishing();
  // weather
  if (map === 'mine') {
    const deep = Math.min(1, UI.mine.floor / 30);
    const g = ctx.createRadialGradient(p.x, p.y - 16, 50, p.x, p.y - 16, 330);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(${Math.round(8 + deep * 10)},${Math.round(6 + deep * 4)},${Math.round(14 + deep * 40)},0.93)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
  } else drawWeather();
  // night
  const dk = map === 'mine' ? 0 : darkness();
  if (dk > 0) {
    ctx.fillStyle = `rgba(16,20,60,${dk})`; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'lighter';
    for (const b of MAPS[map].buildings) { const [dx, dy] = b.door; glow(dx * TILE + 16, dy * TILE + 30, 60, dk * 0.5); }
    if (map === 'shore') { const ang = T * 0.8; glow(24.5 * TILE + Math.cos(ang) * 120, 1 * TILE + Math.sin(ang) * 40, 90, dk * 0.6); }
    if (map === 'village') glow(15 * TILE, 9 * TILE, 70, dk * 0.4);
    glow(p.x, p.y - 20, 70, dk * 0.25);
    ctx.globalCompositeOperation = 'source-over';
  }
  // fx
  for (const f of fx) {
    const a = 1 - f.t / f.life;
    ctx.globalAlpha = Math.max(0, a);
    if (f.type === 'emoji') drawEmoji(ctx, f.e, f.x, f.y - f.t * 30, 20);
    else { ctx.fillStyle = f.col; ctx.fillRect(f.x, f.y, 3, 3); }
    ctx.globalAlpha = 1;
  }
  if (UI.fade > 0) { ctx.fillStyle = `rgba(10,8,25,${Math.min(1, UI.fade)})`; ctx.fillRect(0, 0, cv.width, cv.height); }
}
function glow(x, y, r, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,200,120,${a})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
function moonlings(cx, cy, spread) {
  ['#bfe3ff', '#ffd6f5', '#d9ffc9'].forEach((c, i) => {
    const a = T * (1.2 + i * 0.3) + i * 2.1, x = cx + Math.cos(a) * 22 * spread, y = cy + Math.sin(a * 1.3) * 10 * spread - 6;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 12); g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 12, y - 12, 24, 24);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
  });
}
function nameTag(name, x, y, id) {
  ctx.font = 'bold 11px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const h = hearts(id), label = `${name} ${h ? '♥' + h : ''}`;
  const w = ctx.measureText(label).width + 10;
  ctx.fillStyle = 'rgba(30,20,50,0.7)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 8, w, 15, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(label, x, y);
}
const particles = Array.from({ length: 120 }, () => ({ x: Math.random() * 960, y: Math.random() * 576, s: Math.random() }));
function drawWeather() {
  const w = S.weather, map = S.player.map;
  if (w === 'rain' || w === 'storm') {
    ctx.strokeStyle = 'rgba(180,210,255,0.55)'; ctx.beginPath();
    for (const pt of particles) { const x = (pt.x + T * 120) % 960, y = (pt.y + T * (500 + pt.s * 300)) % 576; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12); }
    ctx.stroke(); ctx.fillStyle = 'rgba(40,50,90,0.18)'; ctx.fillRect(0, 0, 960, 576);
    if (w === 'storm' && Math.sin(T * 0.7) > 0.995) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(0, 0, 960, 576); }
  } else if (w === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const pt of particles) { const x = (pt.x + Math.sin(T + pt.s * 9) * 20) % 960, y = (pt.y + T * (30 + pt.s * 40)) % 576; ctx.beginPath(); ctx.arc(x, y, 1 + pt.s * 2, 0, 7); ctx.fill(); }
  } else if (S.season === 0 || S.season === 2) {
    ctx.fillStyle = S.season === 0 ? 'rgba(255,180,210,0.85)' : 'rgba(230,130,40,0.85)';
    for (let i = 0; i < 18; i++) { const pt = particles[i]; const x = (pt.x + T * 30 + Math.sin(T + i) * 20) % 960, y = (pt.y + T * 25) % 576; ctx.beginPath(); ctx.ellipse(x, y, 3, 1.6, T + i, 0, 7); ctx.fill(); }
  } else if (S.season === 1 && darkness() > 0.3) {
    for (let i = 0; i < 20; i++) { const pt = particles[i]; const a = 0.5 + 0.5 * Math.sin(T * 3 + i); ctx.fillStyle = `rgba(220,255,120,${a})`; ctx.beginPath(); ctx.arc((pt.x + Math.sin(T * 0.5 + i) * 30) % 960, (pt.y + Math.cos(T * 0.4 + i) * 20) % 576, 2, 0, 7); ctx.fill(); }
  }
}
function drawFishing() {
  const f = UI.fishing, p = S.player;
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.moveTo(p.x + 8, p.y - 30); ctx.quadraticCurveTo((p.x + f.x) / 2, p.y - 60, f.x, f.y); ctx.stroke();
  const bob = f.phase === 'bite' ? Math.sin(T * 30) * 3 : Math.sin(T * 3) * 1.5;
  ctx.fillStyle = '#e8303a'; ctx.beginPath(); ctx.arc(f.x, f.y + bob, 4, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.x, f.y + bob, 4, 0, Math.PI); ctx.fill();
  if (f.phase === 'bite') drawEmoji(ctx, '❗', p.x, p.y - 62, 26);
  if (f.phase === 'reel') {
    const bx = 330, by = 470, bw = 300, bh = 22;
    ctx.fillStyle = 'rgba(20,20,40,0.8)'; ctx.beginPath(); ctx.roundRect(bx - 10, by - 30, bw + 20, bh + 44, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Press ACTION when the marker is in the green!', bx + bw / 2, by - 14);
    ctx.fillStyle = '#334'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#4ade80'; ctx.fillRect(bx + (f.zone - f.w / 2) * bw, by, f.w * bw, bh);
    const pos = (Math.sin(f.t * f.speed) + 1) / 2;
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(bx + pos * bw - 3, by - 4, 6, bh + 8);
  }
}

// ============================================================
//  HUD
// ============================================================
function renderHUD() {
  if (!S) return;
  $('hDate').textContent = `${SEASON_ICONS[S.season]} ${SEASONS[S.season]} ${S.day} · ${WEEKDAYS[(S.day - 1 + S.season * 14) % 7]} · Y${S.year}`;
  $('hTime').textContent = `${S.weather === 'sunny' && S.minute >= 19 * 60 ? '🌙' : WEATHER_ICON[S.weather]} ${fmtTime(S.minute)}`;
  $('hGold').textContent = `💰 ${S.gold.toLocaleString()}g`;
  const e = clamp(S.energy / S.maxEnergy, 0, 1.25);
  $('eFill').style.width = Math.min(100, e * 100) + '%';
  $('eFill').style.background = e > 0.5 ? '#4ade80' : e > 0.2 ? '#facc15' : '#ef4444';
  $('eText').textContent = `⚡ ${Math.round(S.energy)}/${S.maxEnergy}`;
  const s = held();
  let lbl = s ? ITEMS[s.id].name : 'Empty hand';
  if (s && s.id === 'can') lbl += ` 💧${S.water}`;
  if (s && s.id === 'hoe' && S.tools.hoe > 1) lbl += ` Lv${S.tools.hoe}`;
  $('heldLabel').textContent = lbl;
  $('mapLabel').textContent = MAPS[S.player.map].name;
}
function renderHotbar() {
  if (!S) return;
  const hb = $('hotbar'); hb.innerHTML = '';
  S.inv.forEach((s, i) => {
    const d = document.createElement('div'); d.className = 'slot' + (i === S.sel ? ' sel' : '');
    if (s) { const it = ITEMS[s.id]; d.innerHTML = `<span class="ic${it.seedOf ? ' seed' : ''}">${it.icon}</span>${it.seedOf ? '<span class="sb">🌱</span>' : ''}${s.q > 1 ? `<span class="q">${s.q}</span>` : ''}`; d.title = `${it.name} — ${it.desc || ''}${it.sell ? ` (sells ${it.sell}g)` : ''}`; }
    if (i < 10) d.insertAdjacentHTML('beforeend', `<span class="k">${(i + 1) % 10}</span>`);
    d.onclick = () => { S.sel = i; renderHotbar(); };
    hb.appendChild(d);
  });
}
function openJournal() {
  if (UI.dialog || UI.title) return;
  UI.menu = true; const m = $('menu'); m.classList.remove('hidden');
  const rows = Object.entries(NPCS).map(([id, n]) => {
    const h = hearts(id), known = S.known[id].map(k => ITEMS[k].icon).join('') || '?';
    return `<div class="jrow"><div class="jn"><b>${n.name}</b> <small>${n.title}${n.romance ? ' · 💗 romance' : ''}${S.spouse === id ? ' · 💍 spouse' : ''}</small><div class="jh">${'♥'.repeat(h)}<span>${'♡'.repeat(10 - h)}</span></div></div>
      <div class="jd"><small>${n.personality}</small><small>🎂 ${SEASONS[n.birthday[0]]} ${n.birthday[1]} · ❤️ Loves: ${known}</small></div></div>`;
  }).join('');
  const next = SHRINE_MILESTONES.find(x => !S.shrineDone[x.key]);
  m.innerHTML = `<div class="mhead"><span>📔 ${S.name}'s Journal — ${S.farmName}</span><button class="x" id="mx">✕</button></div>
    <div class="jstats">💰 Earned ${S.stats.earned.toLocaleString()}g · 🌾 Harvested ${S.stats.harvested} · 🎣 Fish ${S.stats.fish} · 📦 Kinds shipped ${Object.keys(S.stats.shipped).length} · 🌙 Shrine ${S.shrine}✦${next ? ` (next ${next.pts})` : ''} · 🌤️ Tomorrow: ${WEATHER_ICON[S.tomorrow]}</div>
    <div class="mlist">${rows}</div>
    <div class="jfoot"><button id="oSfx">${OPTS.sfx ? '🔊' : '🔈'} Sound</button><button id="oMus">${OPTS.music ? '🎵' : '🔇'} Music</button><button id="oSave">💾 Save</button><button id="oHelp">❓ Controls</button></div>`;
  $('mx').onclick = closeMenu;
  $('oSfx').onclick = () => { OPTS.sfx = !OPTS.sfx; saveOpts(); openJournal(); };
  $('oMus').onclick = () => { OPTS.music = !OPTS.music; saveOpts(); openJournal(); };
  $('oSave').onclick = () => { save(); toast('💾 Saved!'); };
  $('oHelp').onclick = () => { closeMenu(); showHelp(); };
}
function showHelp() {
  say([{ name: '❓ How to play', text: 'Move: WASD / Arrows (hold Shift to run)\nACTION (Space/J): use tool · plant · harvest · gift held item\nTALK (E/K): talk · open doors · pet animals\n1–0 / Q / R / mouse wheel: choose item\nTab: Journal · Esc: close menus' },
    { name: '🌱 Farming tips', text: 'Till with ⛏️, plant seeds, water with 🚿 every day (rain does it for you). Ship goods in the 💰 bin before bed. Crops die when the season changes!' },
    { name: '💗 Friendship', text: 'Talk to villagers daily and give gifts they love. At 3♥, 6♥ and 9♥ romance candidates share special stories. At 9♥ with all 3 stories seen, give a 🌙 Moon Pendant to propose.' },
    { name: '🌙 Secrets', text: 'Offer goods at the Moon Shrine on the shore — the Moonlings will help your farm. Check the 📋 board in the plaza for daily requests. Moon Squid only bite at night…' }]);
}

// ============================================================
//  INPUT
// ============================================================
addEventListener('keydown', e => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (UI.title) return;
  audio();
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)) e.preventDefault();
  if (UI.dialog) {
    if (e.repeat) return;
    const pg = UI.dialog.pages[UI.dialog.i];
    if (pg.choices && /^[1-9]$/.test(k)) return choose(+k - 1);
    if ([' ', 'Enter', 'e', 'j', 'k', 'Escape'].includes(k)) advanceDialog();
    return;
  }
  if (UI.menu) { if (k === 'Escape' || k === 'Tab') closeMenu(); return; }
  if (k === 'Tab') return openJournal();
  keys[k] = true; if (e.shiftKey) keys.Shift = true;
  if (e.repeat) return;
  if (/^[0-9]$/.test(k)) { const i = (+k + 9) % 10; if (i < S.inv.length) { S.sel = i; renderHotbar(); } }
  if (k === 'q') { S.sel = (S.sel + S.inv.length - 1) % S.inv.length; renderHotbar(); }
  if (k === 'r') { S.sel = (S.sel + 1) % S.inv.length; renderHotbar(); }
  if (k === 'e' || k === 'k') interact(false);
  if (k === 'x') { const h = held(); if (h && !ITEMS[h.id].tool) say([{ name: '🗑️ Throw away?', text: `Throw away ${ITEMS[h.id].icon} ${ITEMS[h.id].name} ×${h.q}?`, choices: [['Throw it away', () => { S.inv[S.sel] = null; renderHotbar(); }], ['Keep it', () => { }]] }]); }
  if (k === ' ' || k === 'j') { UI.actT = 0.3; interact(true); }
});
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; if (!e.shiftKey) keys.Shift = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
cv.addEventListener('wheel', e => { if (!S || UI.title) return; e.preventDefault(); S.sel = (S.sel + (e.deltaY > 0 ? 1 : -1) + S.inv.length) % S.inv.length; renderHotbar(); }, { passive: false });
$('dlg').addEventListener('click', () => UI.dialog && advanceDialog());
// touch controls
function bindBtn(id, key, onPress) {
  const el = $(id);
  const down = e => { e.preventDefault(); audio(); if (UI.dialog) { advanceDialog(); return; } if (UI.menu) return; if (key) keys[key] = true; onPress && onPress(); };
  const up = e => { e.preventDefault(); if (key) keys[key] = false; };
  el.addEventListener('touchstart', down, { passive: false }); el.addEventListener('touchend', up); el.addEventListener('touchcancel', up);
  el.addEventListener('mousedown', down); el.addEventListener('mouseup', up); el.addEventListener('mouseleave', up);
}
bindBtn('tUp', 'ArrowUp'); bindBtn('tDown', 'ArrowDown'); bindBtn('tLeft', 'ArrowLeft'); bindBtn('tRight', 'ArrowRight');
bindBtn('tA', 'btnA', () => { UI.actT = 0.3; interact(true); });
bindBtn('tB', null, () => interact(false));
$('btnJournal').onclick = () => UI.menu ? closeMenu() : openJournal();

// ============================================================
//  TITLE
// ============================================================
const LOOKS = { hair: ['#3b2416', '#e8c15a', '#c2452d', '#1d1d2b', '#8a5cd1', '#f3f3f3'], shirt: ['#4f8ff7', '#e85d75', '#45b36b', '#f5a524', '#8b5cf6', '#2f3e46'], skin: ['#ffdcb8', '#e8b38c', '#c98b5a', '#8d5a3b'] };
const look = { hair: LOOKS.hair[0], shirt: LOOKS.shirt[0], skin: LOOKS.skin[0], hairStyle: 'cap', cap: '#e84d4d' };
function swatches(id, list, key) {
  const el = $(id); el.innerHTML = '';
  list.forEach(c => { const b = document.createElement('button'); b.className = 'sw' + (look[key] === c ? ' on' : ''); b.style.background = c; b.onclick = () => { look[key] = c; swatches(id, list, key); preview(); }; el.appendChild(b); });
}
function styles() {
  const el = $('swStyle'); el.innerHTML = '';
  ['cap', 'short', 'long', 'bun', 'curly', 'spiky'].forEach(s => { const b = document.createElement('button'); b.className = 'st' + (look.hairStyle === s ? ' on' : ''); b.textContent = s; b.onclick = () => { look.hairStyle = s; styles(); preview(); }; el.appendChild(b); });
}
function preview() { const c = $('pv').getContext('2d'); c.clearRect(0, 0, 80, 90); c.save(); c.scale(1.6, 1.6); drawPerson(c, 25, 52, look, 'down', 0, false); c.restore(); }
function startGame(fromSave) {
  audio();
  buildMaps();
  if (fromSave) { S = fromSave; if (!S.events) S.events = {}; migrate(); }
  else newGame(($('inName').value || 'Milad').slice(0, 14), ($('inFarm').value || 'Moon Farm').slice(0, 18), { ...look });
  UI.title = false; $('title').classList.add('hidden'); $('game').classList.remove('hidden');
  rebuildCaches(); placeNPCs(true); renderHotbar(); fitCanvas();
  fadeIn();
  if (!fromSave) say([
    { name: '✉️ A letter from Grandma Wren', text: `My dearest ${S.name},\nIf you're reading this, I've gone on to the great big garden in the sky. I'm leaving you the farm in Moonhollow.` },
    { name: '✉️ A letter from Grandma Wren', text: 'It\'s a mess, I know. Weeds, rocks, and a stubborn old shipping bin. But the soil remembers love, and so does the town.\nMake it bloom again. — Wren 🌙' },
    { name: 'Mayor Odette', text: `So. You're Wren's grandchild. I'm Mayor Odette. The town council wanted to sell this land.\nI've convinced them to give you ONE year. Show me this farm can live again.` },
    { name: 'Mayor Odette', text: 'The village is east, the shore is south of the village. Rafi sells seeds, Sol fixes tools, Juniper grows strange things, Noor keeps the lighthouse.\nAnd don\'t forget to rest.' },
  ], () => showHelp());
  else toast(`Welcome back, ${S.name}!`);
}
function initTitle() {
  swatches('swHair', LOOKS.hair, 'hair'); swatches('swShirt', LOOKS.shirt, 'shirt'); swatches('swSkin', LOOKS.skin, 'skin'); styles(); preview();
  const sv = loadSave();
  if (sv) { $('btnCont').classList.remove('hidden'); $('btnCont').textContent = `▶ Continue — ${sv.name}, ${SEASONS[sv.season]} ${sv.day}, Year ${sv.year}`; $('btnCont').onclick = () => startGame(sv); }
  $('btnNew').onclick = () => { if (sv && !confirm('Start a new game? Your current save will be overwritten when you sleep.')) return; startGame(null); };
}
function fitCanvas() {
  const wrap = $('stage');
  const coarse = matchMedia('(pointer:coarse)').matches;
  const maxW = Math.min(innerWidth - 8, 1280), maxH = innerHeight - (coarse ? 60 : 110);
  const sc = Math.min(maxW / cv.width, maxH / cv.height);
  wrap.style.width = Math.floor(cv.width * sc) + 'px'; wrap.style.height = Math.floor(cv.height * sc) + 'px';
}
addEventListener('resize', fitCanvas);
addEventListener('beforeunload', () => { /* progress is saved each night */ });

// ============================================================
//  LOOP
// ============================================================
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  update(dt);
  if (S && !UI.title) { draw(); renderHUD(); }
  requestAnimationFrame(loop);
}
initTitle();
requestAnimationFrame(loop);
