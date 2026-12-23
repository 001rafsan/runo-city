// RUNO Nilgonj in 3D: the courier story told in chapters, in a city you can walk and drive. On foot: WASD / stick to walk,
// Shift to run, drag to turn the camera. E (or the car button) gets you into the nearest car and out again; in a car W/S
// (stick up/down) is gas and brake, A/D steer. Each chapter: find the package (yellow light), bring it to the drop (green
// light). In some chapters the police chase you while you carry it: stay away from their cars or you are caught and the
// package goes back. Pay for every delivery; after the last chapter your cash is your score.
import * as THREE from 'three';
import { createAct, bn, outline, lam, dir } from './act.js';
import { hero } from './hero.js';
import { CHAPTERS, PLACES, RULES } from './engine.js';

const CAST_COLOR = c => ({ monster: '#5fb4e6', shark: '#ffc93a', gecko: '#9ccf4e', cat: '#ff9a2e', dragon: '#b66bf0', panda: '#ff7b6b', bunny: '#ff8fc0' }[c] || '#e5233a');
const NN = 6, S = 44, RW = 11, E = (NN - 1) / 2 * S; // intersections every 44 units, roads 11 wide
const node = i => ({ x: (i % NN - (NN - 1) / 2) * S, z: (Math.floor(i / NN) - (NN - 1) / 2) * S });
export function start(o) {
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches, quick = o.rules === 'quick', list = (RULES[o.rules] || RULES.classic).chapters;
  const A = createAct({ back: o.back, sfx: o.sfx, map: true, bg: '#f2b98a', fog: [70, 230], buttons: [{ id: 'car', label: 'গাড়ি', cls: 'blue' }, { id: 'run', label: 'দৌড়', cls: 'green' }], help: touch ? 'স্টিক: হাঁটো/চালাও · গাড়ি বোতাম: ওঠো/নামো · স্ক্রিন টেনে ক্যামেরা' : 'WASD হাঁটো/চালাও · E গাড়িতে ওঠো/নামো · Shift দৌড় · মাউস টেনে ক্যামেরা' });
  const { scene, camera, input } = A;
  A.hemi.color.set('#fff0dc'); A.sun.color.set('#ffd9a8');
  A.sun.shadow.camera.left = A.sun.shadow.camera.bottom = -50; A.sun.shadow.camera.right = A.sun.shadow.camera.top = 50; A.sun.shadow.camera.updateProjectionMatrix();
  // ---- the city
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), lam('#6fae58')); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(70, 900), lam('#3a8fd0')); river.rotation.x = -Math.PI / 2; river.position.set(-E - 62, .05, 0); scene.add(river);
  const pave = new THREE.Mesh(new THREE.PlaneGeometry(2 * E + RW + 8, 2 * E + RW + 8), lam('#c9c4b8')); pave.rotation.x = -Math.PI / 2; pave.position.y = .02; pave.receiveShadow = true; scene.add(pave);
  const roadM = lam('#3d3f45'), lineM = new THREE.MeshBasicMaterial({ color: '#ffe27a' });
  for (let k = 0; k < NN; k++) { const c = (k - (NN - 1) / 2) * S; for (const v of [0, 1]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(v ? RW : 2 * E + RW, v ? 2 * E + RW : RW), roadM); r.rotation.x = -Math.PI / 2; r.position.set(v ? c : 0, .04, v ? 0 : c); r.receiveShadow = true; scene.add(r);
    for (let d = -E; d < E; d += 6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(v ? .3 : 3, v ? 3 : .3), lineM); l.rotation.x = -Math.PI / 2; l.position.set(v ? c : d + 3, .06, v ? d + 3 : c); scene.add(l); } } }
  const boxes = [];
  const winTex = (() => { const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); for (let y = 6; y < 64; y += 16) for (let x = 6; x < 64; x += 16) { g.fillStyle = Math.random() < .3 ? 'rgba(255,220,120,.9)' : 'rgba(40,60,90,.55)'; g.fillRect(x, y, 9, 10); } const t = new THREE.CanvasTexture(k); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const tones = ['#e8d4b0', '#d9a99b', '#b7c9d6', '#f0e3a8', '#c7d9b5', '#d6c1e6', '#f2b5a0'];
  function building(x, z, w, d, h, color) { const t = winTex.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(h / 4))); const m = outline(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, map: t })), 1.01); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; scene.add(m); boxes.push({ x, z, w, d }); return m; }
  const landmarkAt = {}; for (const [k, p] of Object.entries(PLACES)) landmarkAt[p.at] = { key: k, ...p };
  for (let br = 0; br < NN - 1; br++) for (let bc = 0; bc < NN - 1; bc++) { const cx = (bc - (NN - 2) / 2) * S, cz = (br - (NN - 2) / 2) * S, inner = S - RW - 4;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { if (Math.random() < .15) { const tr = outline(new THREE.Mesh(new THREE.IcosahedronGeometry(3, 0), lam('#3f9a4a')), 1.03); tr.position.set(cx + dx * inner / 4, 4, cz + dz * inner / 4); scene.add(tr); boxes.push({ x: tr.position.x, z: tr.position.z, w: 2, d: 2 }); continue; }
      const w = inner / 2 - 2 - Math.random() * 3, d = inner / 2 - 2 - Math.random() * 3; building(cx + dx * inner / 4, cz + dz * inner / 4, w, d, 8 + Math.random() * 26, tones[Math.floor(Math.random() * tones.length)]); } }
  // landmark signs over their corners
  const signs = []; function signTex(text, color) { const k = document.createElement('canvas'); k.width = 512; k.height = 128; const g = k.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(6, 6, 500, 116, 30); g.fill(); g.lineWidth = 10; g.strokeStyle = color; g.stroke(); g.fillStyle = '#17161a'; g.font = '700 60px "Anek Bangla","Hind Siliguri",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t; }
  for (const p of Object.values(PLACES)) { const n = node(p.at), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTex(p.name, '#7c3aed'), depthTest: true })); s.scale.set(12, 3, 1); s.position.set(n.x + 8, 12, n.z + 8); scene.add(s); signs.push(s); const post = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, 11, 6), lam('#555')); post.position.set(n.x + 8, 5.5, n.z + 8); scene.add(post); }
  // ---- cars
  function carModel(color, police) { const g = new THREE.Group(), m = lam(color), add = (geo, mat, x, y, z) => { const a = outline(new THREE.Mesh(geo, mat), 1.04); a.position.set(x, y, z); a.castShadow = true; g.add(a); return a; };
    add(new THREE.BoxGeometry(2.2, .9, 4.4), m, 0, .85, 0); add(new THREE.BoxGeometry(1.9, .75, 2.2), police ? lam('#1d2b4a') : lam('#9ad7ff'), 0, 1.65, -.2);
    const wg = new THREE.CylinderGeometry(.48, .48, .4, 12).rotateZ(Math.PI / 2), wm = lam('#111'); for (const [x, z] of [[-1.1, 1.4], [1.1, 1.4], [-1.1, -1.4], [1.1, -1.4]]) { const w = new THREE.Mesh(wg, wm); w.position.set(x, .48, z); g.add(w); }
    if (police) { const r = new THREE.Mesh(new THREE.BoxGeometry(.5, .3, .5), new THREE.MeshBasicMaterial({ color: '#ff2a2a' })), b = new THREE.Mesh(new THREE.BoxGeometry(.5, .3, .5), new THREE.MeshBasicMaterial({ color: '#2a6aff' })); r.position.set(-.4, 2.2, -.2); b.position.set(.4, 2.2, -.2); g.add(r, b); g.userData.lights = [r, b]; }
    scene.add(g); return g; }
  const CARC = ['#e5233a', '#1f78e0', '#1a9c48', '#f2b705', '#ff7a00', '#7c3aed', '#ffffff'];
  const parked = []; for (let k = 0; k < 14; k++) { const i = Math.floor(Math.random() * NN * NN), n = node(i), side = Math.random() < .5; const c = { x: n.x + (side ? 10 : 3.2), z: n.z + (side ? 3.2 : 10), h: side ? Math.PI / 2 : 0, v: 0, steer: 0 }; c.mesh = carModel(CARC[k % CARC.length]); parked.push(c); }
  // traffic: cars that wander the road grid
  { const c = { x: node(0).x + 9, z: node(0).z + 3.2, h: Math.PI / 2, v: 0, steer: 0, home: true }; c.mesh = carModel(CAST_COLOR(o.char)); parked.push(c); } // your own car, parked by the hideout
  const traffic = []; for (let k = 0; k < 8; k++) { const i = Math.floor(Math.random() * NN * NN), n = node(i); traffic.push({ x: n.x, z: n.z, at: i, to: i, h: 0, mesh: carModel(CARC[(k + 3) % CARC.length]) }); }
  function nbrs(i) { const r = Math.floor(i / NN), c = i % NN, out = []; if (r > 0) out.push(i - NN); if (r < NN - 1) out.push(i + NN); if (c > 0) out.push(i - 1); if (c < NN - 1) out.push(i + 1); return out; }
  const nearestNode = (x, z) => { let b = 0, bd = Infinity; for (let i = 0; i < NN * NN; i++) { const n = node(i), d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
  function nextStep(from, goal) { if (from === goal) return goal; const prev = new Map([[from, -1]]), q = [from]; while (q.length) { const x = q.shift(); if (x === goal) break; for (const y of nbrs(x)) if (!prev.has(y)) { prev.set(y, x); q.push(y); } } let x = goal; while (prev.get(x) !== from && prev.get(x) !== -1 && prev.has(x)) x = prev.get(x); return x; }
  const hit = (x, z, r) => boxes.find(b => Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r);
  const inCity = (x, z) => Math.abs(x) < E + RW / 2 + 3 && Math.abs(z) < E + RW / 2 + 3;
  // ---- markers and the arrow
  function beam(color) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 60, 20, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false })); c.position.y = 30; const ring = new THREE.Mesh(new THREE.RingGeometry(3, 4, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9 })); ring.position.y = .1; g.add(c, ring); scene.add(g); return g; }
  const pickM = beam('#ffd84a'), dropM = beam('#3bff6a'), box = outline(new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 1.2), new THREE.MeshLambertMaterial({ color: '#f2b705', emissive: '#5a3c00' })), 1.06); scene.add(box);
  const arrow = outline(new THREE.Mesh(new THREE.ConeGeometry(.7, 1.8, 4).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd84a' })), 1.1); scene.add(arrow);
  // ---- you and the police
  const me = hero(o.char, { scale: 1.1 }); scene.add(me);
  const cops = [], copLevel = Math.max(1, o.mode - 1);
  let P, car, ch, cash, holding, wanted, lostT, bustT, over, started, paused, T0, yaw, pitch, chapterT, chaseOn, busts;
  const HIDE = node(0);
  function placeMarkers() { const C = CHAPTERS[list[ch]], a = node(PLACES[C.from].at), b = node(PLACES[C.to].at); pickM.position.set(a.x, 0, a.z); dropM.position.set(b.x, 0, b.z); pickM.visible = !holding; dropM.visible = holding; box.visible = !holding; box.position.set(a.x, 1.2, a.z); }
  function story() { const C = CHAPTERS[list[ch]]; paused = true; const d = document.createElement('div'); d.className = 'a-end'; d.innerHTML = `<div class="a-card"><h2></h2><p style="font:500 19px/1.55 'Anek Bangla',sans-serif;margin:0 0 6px"></p><div class="row"><span>কাজ</span><b></b></div><div class="row"><span>মজুরি</span><b></b></div><div class="go"><button class="main">চলো!</button></div></div>`;
    d.querySelector('h2').textContent = `অধ্যায় ${bn(ch + 1)}/${bn(list.length)}: ${C.title}`; d.querySelector('p').textContent = C.text; const b = d.querySelectorAll('.row b'); b[0].textContent = `${PLACES[C.from].name} → ${PLACES[C.to].name}`; b[1].textContent = '৳' + bn(C.pay) + (C.police ? ' · পুলিশ সতর্ক' : '');
    d.querySelector('button').onclick = () => { d.remove(); paused = false; chapterT = 0; o.sfx?.special?.(); }; A.el.append(d); if (import.meta.env.DEV && localStorage.getItem('runo-auto')) setTimeout(() => d.isConnected && d.querySelector('button').click(), 600); }
  function reset() {
    P = { x: HIDE.x + 6, z: HIDE.z + 6, face: 0, vy: 0 }; if (car) { car.v = 0; parked.push(car); car = null; } { const mine = parked.find(c => c.home); if (mine) Object.assign(mine, { x: HIDE.x + 9, z: HIDE.z + 3.2, h: Math.PI / 2, v: 0 }); } car = null; ch = 0; cash = 0; holding = false; wanted = 0; lostT = 0; bustT = 0; over = false; started = false; paused = false; T0 = 0; yaw = Math.PI * .75; pitch = .45; chapterT = 0; chaseOn = false; busts = 0;
    for (const c of cops.splice(0)) scene.remove(c.mesh); me.visible = true; placeMarkers();
    A.countdown().then(() => { started = true; story(); setTimeout(() => !over && A.toast(touch ? 'পাশেই তোমার গাড়ি: "গাড়ি" বোতামে ওঠো' : 'পাশেই তোমার গাড়ি: E চাপলেই ওঠো', 3000), 2500); });
  }
  function spawnCops() { const n = copLevel + (CHAPTERS[list[ch]].police ? 1 : 0); for (let k = 0; k < n; k++) { const i = Math.floor(Math.random() * NN * NN), nd = node(i); if (Math.hypot(nd.x - P.x, nd.z - P.z) < 60) { k--; if (Math.random() < .2) break; continue; } const m = carModel('#f4f4f4', true); cops.push({ x: nd.x, z: nd.z, h: 0, v: 0, at: i, mesh: m }); } chaseOn = true; A.toast('পুলিশ পিছু নিয়েছে! ধরা পড়ো না', 2200); o.sfx?.no?.(); }
  function clearCops() { for (const c of cops.splice(0)) scene.remove(c.mesh); chaseOn = false; wanted = 0; }
  // ---- input: drag turns the camera on foot
  let drag = null; const cv = A.el.querySelector('canvas.view');
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; });
  const onMove = e => { if (!drag) return; yaw -= (e.clientX - drag.x) * .006; pitch = Math.max(.15, Math.min(1.1, pitch + (e.clientY - drag.y) * .004)); drag.x = e.clientX; drag.y = e.clientY; }, onUp = () => { drag = null; };
  addEventListener('pointermove', onMove); addEventListener('pointerup', onUp);
  function drive(c, dt, gas, brake, steer) { const max = 34; if (gas) c.v += 22 * dt; else if (!brake) c.v -= Math.sign(c.v) * 6 * dt; if (brake) c.v -= 30 * dt; c.v = Math.max(-9, Math.min(max, c.v)); if (Math.abs(c.v) < .2 && !gas && !brake) c.v = 0;
    c.steer += (steer - c.steer) * Math.min(1, dt * 8); c.h += c.steer * 1.9 * Math.min(1, Math.abs(c.v) / 8) * dt * Math.sign(c.v || 1);
    const nx = c.x + Math.sin(c.h) * c.v * dt, nz = c.z + Math.cos(c.h) * c.v * dt; if (hit(nx, nz, 1.6) || !inCity(nx, nz)) { c.v *= -.3; if (Math.abs(c.v) > 3) o.sfx?.hit?.(3); } else { c.x = nx; c.z = nz; } }
  A.loop((dt, t) => {
    const d = dir(input), auto = import.meta.env.DEV && localStorage.getItem('runo-auto');
    if (started && !over && !paused) {
      T0 += dt; chapterT += dt;
      // get in and out of cars
      if (input.pressed.e || input.pressed.car) { if (car) { car.v = 0; P.x = car.x + Math.cos(car.h) * 2.6; P.z = car.z - Math.sin(car.h) * 2.6; if (hit(P.x, P.z, .5)) { P.x = car.x - Math.cos(car.h) * 2.6; P.z = car.z + Math.sin(car.h) * 2.6; } parked.push(car); car = null; me.visible = true; o.sfx?.tick?.(); }
        else { const c = parked.filter(c => Math.hypot(c.x - P.x, c.z - P.z) < 6).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (c) { car = c; parked.splice(parked.indexOf(c), 1); me.visible = false; yaw = c.h + Math.PI; o.sfx?.whoosh?.(); A.toast('গাড়িতে উঠলে!', 900); } else A.toast('কাছে গাড়ি নেই: পার্ক করা গাড়ির পাশে যাও', 1400); } }
      if (auto) { const C = CHAPTERS[list[ch]], tg = node(PLACES[holding ? C.to : C.from].at), want = Math.atan2(tg.x - P.x, tg.z - P.z); P.face = want; P.x += Math.sin(want) * 30 * dt; P.z += Math.cos(want) * 30 * dt; }
      else if (car) { const gas = touch ? d.y > .25 : d.y > 0, brake = d.y < -.1; drive(car, dt, gas, brake, -d.x); P.x = car.x; P.z = car.z; P.face = car.h; }
      else { const run = input.keys.has('shift') || input.held.run, sp = run ? 9 : 5.2, fx = -Math.sin(yaw), fz = -Math.cos(yaw), mx = fx * d.y - fz * d.x, mz = fz * d.y + fx * d.x, mag = Math.min(1, Math.hypot(d.x, d.y));
        if (mag > .1) { P.face = Math.atan2(mx, mz); const nx = P.x + mx * sp * dt, nz = P.z + mz * sp * dt; if (!hit(nx, P.z, .6) && inCity(nx, P.z)) P.x = nx; if (!hit(P.x, nz, .6) && inCity(P.x, nz)) P.z = nz; } P.moving = mag > .1 ? (run ? 1.4 : 1) : 0; }
      // the job
      const C = CHAPTERS[list[ch]], a = node(PLACES[C.from].at), b = node(PLACES[C.to].at);
      if (!holding && Math.hypot(a.x - P.x, a.z - P.z) < 5) { holding = true; placeMarkers(); o.sfx?.special?.(); A.toast(`প্যাকেট পেলে! এবার ${PLACES[C.to].name}`, 2000); if (C.police || ch >= 2 || o.mode >= 3) spawnCops(); }
      if (holding && Math.hypot(b.x - P.x, b.z - P.z) < 5) { holding = false; const bonus = Math.max(0, Math.round((90 - chapterT) / 3)); cash += C.pay + bonus; clearCops(); o.sfx?.win?.(); A.big('৳' + bn(C.pay + bonus), 1100); A.toast(`ডেলিভারি! মজুরি ৳${bn(C.pay)}${bonus ? ` + তাড়াতাড়ির বোনাস ৳${bn(bonus)}` : ''}`, 2200);
        ch++; if (ch >= list.length) { over = true; setTimeout(() => A.result({ title: 'গল্প শেষ: তুমি নীলগঞ্জের রাজা!', win: true, rows: [['মোট টাকা', '৳' + bn(cash)], ['অধ্যায়', bn(list.length) + '/' + bn(list.length)], ['ধরা পড়েছ', bn(busts) + ' বার'], ['সময়', bn(Math.round(T0)) + ' সেকেন্ড']], again: reset }), 1300); } else { placeMarkers(); setTimeout(() => !over && story(), 1400); } }
      // police chase
      for (const c of cops) { const tgt = nearestNode(P.x, P.z), here = nearestNode(c.x, c.z), dd = Math.hypot(P.x - c.x, P.z - c.z); let gx, gz;
        if (dd < 26) { gx = P.x; gz = P.z; } else { const n = node(nextStep(here, tgt)), nh = node(here); if (Math.hypot(nh.x - c.x, nh.z - c.z) > 3 && c.to == null) { gx = nh.x; gz = nh.z; } else { gx = n.x; gz = n.z; } }
        const want = Math.atan2(gx - c.x, gz - c.z), diff = Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h)); c.h += Math.max(-1, Math.min(1, diff * 3)) * 2.4 * dt; c.v = Math.min(car ? 31 : 16, c.v + 18 * dt) * (Math.abs(diff) > 1.2 ? .96 : 1);
        const nx = c.x + Math.sin(c.h) * c.v * dt, nz = c.z + Math.cos(c.h) * c.v * dt; if (hit(nx, nz, 1.5)) { c.v *= .5; c.h += .6 * dt * 10; } else { c.x = nx; c.z = nz; }
        if (dd < 4.5 && (!car || Math.abs(car.v) < 10)) bustT += dt; }
      if (cops.length) { const near = Math.min(...cops.map(c => Math.hypot(P.x - c.x, P.z - c.z))); if (near > 75) { lostT += dt; if (lostT > 7) { clearCops(); A.toast('পুলিশকে ফাঁকি দিলে!', 1500); o.sfx?.special?.(); } } else lostT = 0;
        if (bustT > 1.2) { bustT = 0; busts++; const fine = Math.round(cash / 4); cash -= fine; holding = false; clearCops(); if (car) { car.v = 0; parked.push(car); car = null; me.visible = true; } P.x = HIDE.x + 6; P.z = HIDE.z + 6; placeMarkers(); A.big('ধরা!', 1000); o.sfx?.boom?.(); A.toast(`পুলিশ ধরল! জরিমানা ৳${bn(fine)}, প্যাকেট ফেরত গেল`, 2600); } } else bustT = 0;
    }
    // traffic
    for (const c of traffic) { const n = node(c.to); if (Math.hypot(n.x - c.x, n.z - c.z) < 1) { c.at = c.to; const ns = nbrs(c.at); c.to = ns[Math.floor(Math.random() * ns.length)]; } const m = node(c.to), dx = m.x - c.x, dz = m.z - c.z, dd = Math.hypot(dx, dz) || 1; const lane = 2.6, ox = dz / dd * lane, oz = -dx / dd * lane; c.h = Math.atan2(dx, dz); const blocked = Math.hypot(P.x - c.x, P.z - c.z) < 6; if (!paused && !blocked) { c.x += dx / dd * 12 * dt; c.z += dz / dd * 12 * dt; } c.mesh.position.set(c.x + ox, 0, c.z + oz); c.mesh.rotation.y = c.h; }
    for (const c of [...parked, ...(car ? [car] : [])]) { c.mesh.position.set(c.x, 0, c.z); c.mesh.rotation.y = c.h; }
    for (const c of cops) { c.mesh.position.set(c.x, 0, c.z); c.mesh.rotation.y = c.h; const on = Math.floor(t * 6) % 2; c.mesh.userData.lights[0].material.color.set(on ? '#ff2a2a' : '#550000'); c.mesh.userData.lights[1].material.color.set(on ? '#001a55' : '#2a6aff'); }
    // you
    me.position.set(P.x, 0, P.z); me.rotation.y += Math.atan2(Math.sin(P.face - me.rotation.y), Math.cos(P.face - me.rotation.y)) * Math.min(1, dt * 12);
    me.pose(P.moving || auto ? 'run' : 'idle', t, P.moving || 1);
    box.position.y = holding ? -10 : 1.2 + Math.sin(t * 3) * .3; box.rotation.y = t; if (holding && !car) { box.position.set(P.x, 2.6, P.z); }
    for (const m of [pickM, dropM]) m.children[1].scale.setScalar(1 + Math.sin(t * 5) * .1);
    // arrow over your head toward the goal
    if (ch < list.length) { const C = CHAPTERS[list[ch]], g = node(PLACES[holding ? C.to : C.from].at); arrow.position.set(P.x, car ? 4.6 : 3.8, P.z); arrow.lookAt(g.x, arrow.position.y, g.z); arrow.material.color.set(holding ? '#3bff6a' : '#ffd84a'); }
    // camera
    const tall = innerWidth / innerHeight < .9;
    if (car) { const back = tall ? 15 : 12; camera.position.lerp(new THREE.Vector3(car.x - Math.sin(car.h) * back, 6.5, car.z - Math.cos(car.h) * back), Math.min(1, dt * 5)); camera.lookAt(car.x, 1.6, car.z); yaw = car.h + Math.PI; }
    else { let dist = tall ? 13 : 10; for (let k = 1.5; k < dist; k += .5) if (hit(P.x + Math.sin(yaw) * Math.cos(pitch) * k, P.z + Math.cos(yaw) * Math.cos(pitch) * k, .3)) { dist = Math.max(2.5, k - .8); break; } camera.position.set(P.x + Math.sin(yaw) * Math.cos(pitch) * dist, 1.6 + Math.sin(pitch) * dist, P.z + Math.cos(yaw) * Math.cos(pitch) * dist); camera.lookAt(P.x, 1.6, P.z); }
    A.sun.position.set(P.x + 30, 60, P.z + 20); A.sun.target.position.set(P.x, 0, P.z);
    // hud and map
    const C = CHAPTERS[list[Math.min(ch, list.length - 1)]];
    A.hud(`<b>অধ্যায় <i>${bn(Math.min(ch + 1, list.length))}/${bn(list.length)}</i></b><b>৳<i>${bn(cash)}</i></b><b>${holding ? `প্যাকেট → <i>${PLACES[C.to].name}</i>` : `প্যাকেট <i>${PLACES[C.from].name}</i>-এ`}</b>${cops.length ? `<b><i>পুলিশ ${'★'.repeat(Math.min(3, cops.length))}</i></b>` : ''}${car ? `<b><i>${bn(Math.round(Math.abs(car.v) * 3.6))}</i> কিমি/ঘ</b>` : ''}`);
    const g = A.map.getContext('2d'), s = 125 / (E + 20), mx = x => 150 + x * s, mz = z => 150 + z * s; g.clearRect(0, 0, 300, 300); g.strokeStyle = '#ffffff66'; g.lineWidth = 10;
    for (let k = 0; k < NN; k++) { const c = (k - (NN - 1) / 2) * S; g.beginPath(); g.moveTo(mx(-E), mz(c)); g.lineTo(mx(E), mz(c)); g.moveTo(mx(c), mz(-E)); g.lineTo(mx(c), mz(E)); g.stroke(); }
    if (ch < list.length) { const tg = node(PLACES[holding ? C.to : C.from].at); g.fillStyle = holding ? '#3bff6a' : '#ffd84a'; g.beginPath(); g.arc(mx(tg.x), mz(tg.z), 12, 0, 7); g.fill(); }
    g.fillStyle = '#2a6aff'; for (const c of cops) { g.beginPath(); g.arc(mx(c.x), mz(c.z), 8, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(mx(P.x), mz(P.z), 9, 0, 7); g.fill(); g.strokeStyle = '#17161a'; g.lineWidth = 3; g.stroke();
  });
  reset();
  return { stop: () => { removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); A.stop(); } };
}
