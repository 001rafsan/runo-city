// The Nilgonj city on the table: a grid of streets between blocks of little buildings, the river and docks on the left,
// named landmarks, small-job coins, the glowing package and the drop point, roadblocks, the crews' cars (with their
// heat on a tag) and the police cars with flashing lights. Tap a glowing corner to drive there.
import { THREE, PI, V, INK, ink, lights, slab, clock, pulse, boardRoot, ground, sign, inkText, rr, canvas, die as makeDie } from './kit3d.js';
import { toTexture } from './cards.js';
import { L } from './scene.js';
import { N, PLACES, JOBS, CHAPTERS, WANTED } from './engine.js';

export const COL = ['#e5233a', '#1f78e0', '#1a9c48', '#f2b705'];
const SP = .84, W = 5.9, D = 5.6, HOMES = [0, 35, 5, 30];
const at = i => V((i % N - (N - 1) / 2) * SP, .14, (Math.floor(i / N) - (N - 1) / 2) * SP);
const FONT = '"Anek Bangla","Hind Siliguri",sans-serif';
function car(color, police) {
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color }), add = (geo, mat, x, y, z) => { const a = new THREE.Mesh(geo, mat); a.position.set(x, y, z); const o = new THREE.Mesh(geo, ink); o.scale.setScalar(1.1); a.add(o); g.add(a); return a; };
  add(new THREE.BoxGeometry(.3, .08, .16), m, 0, .07, 0); add(new THREE.BoxGeometry(.16, .07, .14), new THREE.MeshLambertMaterial({ color: police ? '#1d2b4a' : '#2a2a2a' }), -.02, .14, 0);
  const wg = new THREE.CylinderGeometry(.035, .035, .03, 12).rotateX(PI / 2), wm = new THREE.MeshLambertMaterial({ color: '#111' }); for (const [x, z] of [[-.09, .085], [-.09, -.085], [.09, .085], [.09, -.085]]) { const w = new THREE.Mesh(wg, wm); w.position.set(x, .035, z); g.add(w); }
  if (police) { const r = new THREE.Mesh(new THREE.BoxGeometry(.04, .03, .05), new THREE.MeshBasicMaterial({ color: '#ff2a2a' })), b = new THREE.Mesh(new THREE.BoxGeometry(.04, .03, .05), new THREE.MeshBasicMaterial({ color: '#2a6aff' })); r.position.set(-.02, .195, -.03); b.position.set(-.02, .195, .03); g.add(r, b); g.userData.lights = [r, b]; }
  const ring = new THREE.Mesh(new THREE.RingGeometry(.17, .21, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#fff36a', transparent: true, opacity: .95, depthWrite: false })); ring.position.y = .01; ring.visible = false; g.add(ring); g.userData.ring = ring;
  return g;
}
export function createBoard({ scene, camera }) {
  lights(scene);
  const root = boardRoot(scene, .3), C = clock();
  const paint = (g, w, h) => {
    const k = w / W, P = v => [(v.x + W / 2) * k, (v.z + D / 2) * k];
    g.fillStyle = '#5c8f4a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f8fe0'; g.fillRect(0, 0, (W / 2 - 2.65) * k + 18, h); g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 18; i++) g.fillRect(8, i * h / 18 + 10, 30, 4);
    const e = (N - 1) / 2 * SP, rw = .2 * k;
    g.fillStyle = '#c9c4b8'; g.fillRect(...P(V(-e - .2, 0, -e - .2)), (2 * e + .4) * k, (2 * e + .4) * k);
    g.fillStyle = '#3d3f45'; for (let r = 0; r < N; r++) { const [x, y] = P(V(-e, 0, -e + r * SP)); g.fillRect(x - rw / 2, y - rw / 2, 2 * e * k + rw, rw); const [x2, y2] = P(V(-e + r * SP, 0, -e)); g.fillRect(x2 - rw / 2, y2 - rw / 2, rw, 2 * e * k + rw); }
    g.strokeStyle = 'rgba(255,230,120,.8)'; g.lineWidth = 3; g.setLineDash([12, 12]); for (let r = 0; r < N; r++) { g.beginPath(); g.moveTo(...P(V(-e, 0, -e + r * SP))); g.lineTo(...P(V(e, 0, -e + r * SP))); g.stroke(); g.beginPath(); g.moveTo(...P(V(-e + r * SP, 0, -e))); g.lineTo(...P(V(-e + r * SP, 0, e))); g.stroke(); } g.setLineDash([]);
    HOMES.forEach((i, p) => { const [x, y] = P(at(i)); g.fillStyle = COL[p]; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); });
    for (const pl of Object.values(PLACES)) { const [x, y] = P(at(pl.at)); g.fillStyle = '#fff4dc'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#7c3aed'; g.stroke(); }
    inkText(g, 'NILGONJ', w * .62, h * .035, 36, '#ffe14a'); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10);
  };
  slab(root, W, D, paint, { edge: '#2e3a28' });
  // buildings in the blocks between the streets (the same town every game)
  const town = new THREE.Group(); root.add(town); let seed = 7; const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const winTex = (() => { const [k, g] = canvas(64); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(40,60,90,.55)'; for (let y = 6; y < 64; y += 16) for (let x = 6; x < 64; x += 16) g.fillRect(x, y, 9, 9); const t = toTexture(k); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const tones = ['#e8d4b0', '#d9a99b', '#b7c9d6', '#f0e3a8', '#c7d9b5', '#d6c1e6'];
  for (let br = 0; br < N - 1; br++) for (let bc = 0; bc < N - 1; bc++) { const cx = (bc - (N - 2) / 2) * SP, cz = (br - (N - 2) / 2) * SP;
    for (const [dx, dz] of [[-.15, -.15], [.15, -.15], [-.15, .15], [.15, .15]]) { if (r() < .25) continue; const h = .12 + r() * .45, m = new THREE.MeshLambertMaterial({ color: tones[Math.floor(r() * tones.length)], map: winTex }), b = new THREE.Mesh(new THREE.BoxGeometry(.24, h, .24), m), o = new THREE.Mesh(b.geometry, ink); o.scale.setScalar(1.06); b.add(o); b.position.set(cx + dx, .14 + h / 2, cz + dz); town.add(b); } }
  const signs = Object.values(PLACES).map(pl => { const s = sign((g, w, h) => { g.fillStyle = '#fff'; rr(g, 4, 4, w - 8, h - 8, 14); g.fill(); g.lineWidth = 6; g.strokeStyle = '#7c3aed'; g.stroke(); g.fillStyle = INK; g.font = `700 ${Math.round(h * .5)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pl.name, w / 2, h / 2 + 2); }, { w: .7, h: .16, px: 300 }); s.position.copy(at(pl.at)).setY(.62); root.add(s); s.userData.at = pl.at; return s; });
  const coins = JOBS.map(i => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .025, 18), new THREE.MeshLambertMaterial({ color: '#f2b705' })), o = new THREE.Mesh(c.geometry, ink); o.scale.setScalar(1.12); c.add(o); c.position.copy(at(i)).add(V(.16, .1, -.16)); c.rotation.x = PI / 2; root.add(c); return c; });
  const pkg = new THREE.Mesh(new THREE.BoxGeometry(.16, .14, .16), new THREE.MeshLambertMaterial({ color: '#f2b705', emissive: '#5a3c00' })); { const o = new THREE.Mesh(pkg.geometry, ink); o.scale.setScalar(1.1); pkg.add(o); } root.add(pkg);
  const drop = new THREE.Group(); { const ring = new THREE.Mesh(new THREE.RingGeometry(.2, .28, 32).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#3bff6a', transparent: true, opacity: .8, depthWrite: false })); ring.position.y = .02; const pole = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .5, 6), new THREE.MeshLambertMaterial({ color: '#eee' })); pole.position.set(.2, .25, 0); const f = new THREE.Mesh(new THREE.PlaneGeometry(.2, .13), new THREE.MeshBasicMaterial({ color: '#3bff6a', side: THREE.DoubleSide })); f.position.set(.3, .42, 0); drop.add(ring, pole, f); drop.userData.ring = ring; } root.add(drop);
  const barriers = new THREE.Group(); root.add(barriers);
  const cars = COL.map(c => { const o = car(c); root.add(o); return o; }), cops = [0, 1].map(() => { const o = car('#f4f4f4', true); root.add(o); return o; });
  const tags = COL.map(() => { const s = sign(() => {}, { w: .34, h: .14, px: 150 }); root.add(s); return s; });
  const story = sign(() => {}, { w: 2.6, h: .34, px: 720 }); story.position.set(0, .95, -2.55); root.add(story);
  const marks = [...Array(N * N)].map((_, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(.1, .16, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#fff36a', transparent: true, opacity: .95, depthWrite: false })); m.position.copy(at(i)).setY(.17); m.visible = false; root.add(m); return m; });
  const dice = makeDie(root, C, { size: .3 }); dice.mesh.position.set(2.75, .3, 2.45);
  let state = null, me = 0, on = false, shown = [], told = -1, blocked = '';
  const offs = [V(-.1, 0, -.1), V(.1, 0, .1), V(.1, 0, -.1), V(-.1, 0, .1)];
  const carAt = (G, p) => { const same = [...Array(G.n).keys()].filter(q => G.pos[q] === G.pos[p]); return at(G.pos[p]).add(same.length > 1 ? offs[same.indexOf(p)] : V(0, 0, 0)).setY(.14); };
  function tag(G, p) { const key = G.heat[p] + ':' + (G.holder === p); if (shown[p] === key) return; shown[p] = key; tags[p].userData.redraw((g, w, h) => { g.fillStyle = '#fff'; rr(g, 4, 4, w - 8, h - 8, 12); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); for (let k = 0; k < 5; k++) { g.fillStyle = k < G.heat[p] ? (G.heat[p] >= WANTED ? '#ff2a2a' : '#ff9a2a') : '#ddd'; g.beginPath(); g.arc(w * (.14 + k * .14), h / 2, h * .2, 0, 7); g.fill(); } if (G.holder === p) { g.fillStyle = '#f2b705'; g.fillRect(w * .84, h * .25, h * .5, h * .5); g.strokeRect(w * .84, h * .25, h * .5, h * .5); } }); }
  function chapterSign(G) { if (told === G.ch + (G.over ? 100 : 0)) return; told = G.ch + (G.over ? 100 : 0); const c = G.chapter; story.userData.redraw((g, w, h) => { g.fillStyle = '#17161a'; rr(g, 6, 6, w - 12, h - 12, 22); g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffe14a'; g.stroke(); g.fillStyle = '#ffe14a'; g.font = `700 ${Math.round(h * .42)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const b = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]); g.fillText(G.over ? 'গল্প শেষ: নীলগঞ্জের রাজা ঠিক হলো' : `অধ্যায় ${b(G.ch + 1)}/${b(G.list.length)}: ${c.title}`, w / 2, h / 2 + 2); }); }
  function place(G) {
    for (let p = 0; p < 4; p++) { const o = cars[p]; o.visible = tags[p].visible = p < G.n; if (p >= G.n) continue; o.position.copy(carAt(G, p)); tag(G, p); tags[p].position.copy(o.position).setY(.55); }
    cops.forEach((o, k) => { o.position.copy(at(G.police[k])).add(V(0, 0, .02)).setY(.14); });
    if (G.holder >= 0) pkg.position.copy(cars[G.holder].position).setY(.36); else pkg.position.copy(at(G.pkg)).setY(.24); pkg.visible = !G.over;
    drop.position.copy(at(G.drop)).setY(.14); drop.visible = !G.over;
    coins.forEach((c, k) => { c.visible = !G.usedJobs.includes(JOBS[k]); });
    const bk = G.blocks.join(); if (bk !== blocked) { blocked = bk; barriers.clear(); for (const key of G.blocks) { const [a, b] = key.split('-').map(Number), m = at(a).add(at(b)).multiplyScalar(.5), bar = new THREE.Mesh(new THREE.BoxGeometry(.3, .08, .05), new THREE.MeshLambertMaterial({ color: '#ff7a00' })); bar.position.copy(m).setY(.22); if (Math.abs(a - b) === 1) bar.rotation.y = PI / 2; const o = new THREE.Mesh(bar.geometry, ink); o.scale.setScalar(1.1); bar.add(o); barriers.add(bar); } }
    chapterSign(G);
  }
  function glow() { const G = state; marks.forEach(m => { m.visible = false; }); cars.forEach(o => { o.userData.ring.visible = false; }); if (!G || G.over) return; cars[G.turn].userData.ring.visible = true; if (!on || G.turn !== me || G.phase !== 'move') return; for (const m of G.moves()) marks[m.to].visible = true; }
  async function drive(o, path, dur = .14) { for (let k = 1; k < path.length; k++) { const a = o.position.clone(), b = at(path[k]).setY(.14), dx = b.x - a.x, dz = b.z - a.z; o.rotation.y = Math.atan2(-dz, dx); await C.tween(dur, e => { o.position.lerpVectors(a, b, e); }); } }
  return {
    root,
    async sync(G, viewer, { instant = false, res } = {}) {
      me = viewer;
      if (!instant && res && state && res.t === 'go') {
        const p = state.turn; place(state); marks.forEach(m => { m.visible = false; });
        if (state.holder === p) pkg.visible = false;
        await drive(cars[p], res.path);
        if (res.police) await Promise.all(res.police.map((m, k) => drive(cops[k], m.path, .2)));
        if (res.busted) for (const b of res.busted) { const o = cars[b.p], a = o.position.clone(); await C.tween(.5, e => { o.position.y = a.y + Math.sin(e * PI) * .5; o.rotation.z = e * PI * 2; }); o.rotation.z = 0; }
      }
      state = G; place(G); glow();
    },
    hilite(G, viewer, v) { me = viewer; state = G; on = v; glow(); },
    pointer(type, { x, y, G, can, choose }) {
      if (!can || !on || !G || G.over || G.turn !== me || G.phase !== 'move') return type === 'move' ? '' : false;
      const p = ground(camera, root, x, y, .14); let i = -1; if (p) { let d = SP * .45; for (let k = 0; k < N * N; k++) { const q = at(k), e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; i = k; } } }
      const ok = i >= 0 && G.moves().some(m => m.to === i);
      if (type === 'move') return ok ? 'pointer' : '';
      if (type !== 'down' || !ok) return false; choose({ t: 'go', to: i }); return true;
    },
    screen(i) { const w = root.localToWorld(at(i)).project(camera); return [(w.x + 1) / 2 * innerWidth, (1 - w.y) / 2 * innerHeight]; },
    async roll(v, ms) { await dice.roll(v, ms); },
    show(v) { dice.show(v); },
    update(dt, T) {
      root.scale.setScalar(L.tall ? .84 : .98); root.position.z = L.tall ? .1 : .25; C.update(dt);
      const inv = root.quaternion.clone().invert(); [...tags, ...signs, story].forEach(s => s.quaternion.copy(inv).multiply(camera.quaternion));
      const k = 1 + Math.sin(T * 6) * .15; marks.forEach(m => { if (m.visible) m.scale.set(k, 1, k); }); drop.userData.ring.scale.set(k, 1, k); pkg.rotation.y = T; coins.forEach(c => { c.rotation.z = T * 2; });
      cops.forEach(o => { const on2 = Math.floor(T * 6) % 2; o.userData.lights[0].material.color.set(on2 ? '#ff2a2a' : '#550000'); o.userData.lights[1].material.color.set(on2 ? '#001a55' : '#2a6aff'); });
      pulse(cars, T);
    },
    clear() { on = false; glow(); },
  };
}
