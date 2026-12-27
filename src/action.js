// Opens a story. The town is built behind the menu while the player still looks at it; one click, and one stands in the
// street. A film of the town stands in until it is ready.
import { WORLDS } from './meta.js';
const KEY = { 5: 'dhaka', 6: 'japan', 7: 'sera' }, menu = import.meta.glob('./menu/*', { query: '?url', import: 'default', eager: true }), pic = f => menu['./menu/' + f];
export const modes = WORLDS.map(w => w.n);
export const show = { home: 'গ্যারেজ', label: 'শহর:', level: 'ধরন', list: Object.fromEntries(WORLDS.map(({ n, ride: name }) => [n, { name, img: pic(KEY[n] + '.webp'), film: pic(KEY[n] + '.mp4') }])), cars: Object.keys(menu).filter(k => /\/car\d/.test(k)).sort().map(k => menu[k]) };
let code = null; const load = () => code ??= import('./cgame.js').catch(e => { code = null; throw e; });
export const early = m => { load().then(g => g.warm?.(KEY[m])).catch(() => {}); };
const small = matchMedia('(hover: none), (pointer: coarse)').matches && (navigator.deviceMemory || 4) < 6 || navigator.deviceMemory < 4;
let slot = null, inside = false, window_ = null; const wake = () => {}, rest = () => {}; // behind the menu the full-HD film goes on; the finished world sleeps until the click
function drop() { const s = slot; slot = null; if (s) { s.live = false; s.game?.stop(); s.game = null; } }
function build(o) {
  if (o.show && !window_) { window_ = o.show; window_.hook = v => v ? wake() : rest(); } const k = String(o.mode); if (slot?.k === k) return slot; drop(); const s = slot = { k, live: true, hurry: false, v: 0, on: null, game: null };
  s.job = load().then(g => s.live ? g.game(o, { key: KEY[o.mode] || 'dhaka', park: true, alive: () => s.live, hurry: () => s.hurry, progress: v => { s.v = v; s.on?.(v); } }) : null).then(g => { if (!s.live) { g?.stop(); return null; } s.game = g; setTimeout(wake, 30); return g; }); s.job.catch(() => { if (slot === s) slot = null; }); return s;
}
if (import.meta.env.DEV) globalThis.slot_ = () => slot;
export const preload = (m, o) => { if (inside) return; if (!small && o) build(o).job.catch(() => {}); load().then(q => q.warm?.(KEY[m])).catch(() => {}).then(() => o?.show?.free(m)); }; // the menu's film comes after the game's own files
export function open(o) { const s = build(o); inside = s.hurry = true; if (s.game) { s.in = true; s.game.enter(o); } }
export function start(o) {
  let live = true; const s = build(o), S = o.show; inside = s.hurry = true; const go = g => { if (!live || !g) return; if (!s.in) { s.in = true; g.enter(o); } g.begin(); S?.leave(); };
  if (s.game) go(s.game); else { s.on = v => { if (live) S?.wait(v); }; S?.wait(Math.max(.02, s.v)); s.job.then(go).catch(e => { console.error(e); if (live) { o.note?.('শহরটা খোলা গেল না। পাতাটা আবার খুলে দেখো।'); setTimeout(() => { if (live) o.back(); }, 1800); } }); }
  return { stop() { live = inside = false; s.on = null; s.in = false; s.hurry = false; if (s.game && !small && !s.game.stale()) s.game.leave(); else { drop(); if (!small) setTimeout(() => { if (!inside && !slot) build(o); }, 900); } } };
}
export const car = c => slot?.game?.car?.(c);
