// RUNO Nilgonj (নীলগঞ্জ): a story of courier crews in a city that never sleeps, told in chapters. Pure rules: no screen, no network.
// Every chapter is one job: a package waits at one landmark and must reach another. On your turn pick how you drive
// (steady: one die + 1 blocks; fast: one die + 4 but more police heat; lie low: lose heat and move one block), then drive along
// the streets. Grab the package, snatch it from a rival on the same corner (higher die wins), and deliver it for the
// chapter's pay. Police cars hunt the hottest crew; caught with heat, you drop the package, lose some cash and restart
// at your hideout (heat 1 is only suspicion; from 2 they hunt you). Small jobs around town pay a little. Most cash after the last chapter wins. 2 to 4 players.
export function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const N = 6;
// landmarks on the 6 x 6 street corners (row * 6 + column); corners 0, 5, 30, 35 are the crews' hideouts
export const PLACES = { garage: { at: 7, name: 'পুরনো গ্যারেজ' }, docks: { at: 12, name: 'বন্দর' }, market: { at: 15, name: 'কাঁচাবাজার' }, hill: { at: 4, name: 'টিলার ওপর' },
  cinema: { at: 22, name: 'পুরনো সিনেমা হল' }, hall: { at: 20, name: 'পৌরসভা' }, press: { at: 27, name: 'পত্রিকা অফিস' }, tower: { at: 32, name: 'ঘড়ি টাওয়ার' }, station: { at: 17, name: 'রেলস্টেশন' } };
export const JOBS = [9, 14, 25, 29, 2, 33];
export const CHAPTERS = [
  { title: 'শহরে আগমন', text: 'নীলগঞ্জে নতুন এসেছ। পুরনো গ্যারেজের মিস্ত্রি বলল: এই প্যাকেটটা কাঁচাবাজারে পৌঁছে দাও, কেউ যেন না দেখে।', from: 'garage', to: 'market', pay: 100 },
  { title: 'বন্দরের রহস্য', text: 'বন্দরে একটা বাক্স এসেছে, ভেতরে কী কেউ জানে না। টিলার ওপরের বাড়িতে কেউ অপেক্ষা করছে।', from: 'docks', to: 'hill', pay: 120 },
  { title: 'সোনালি ঘড়ি', text: 'সিনেমা হলের প্রজেক্টর রুমে লুকানো এক সোনালি ঘড়ি। ঘড়ি টাওয়ারের বুড়ো ঘড়িওয়ালা বলছে, ওটা তারই। পুলিশও এখন সতর্ক।', from: 'cinema', to: 'tower', pay: 140, police: 1 },
  { title: 'রাতের দৌড়', text: 'রেলস্টেশনের লকারে একটা চাবি। আজ রাতে শহরের কয়েকটা রাস্তা বন্ধ, ঘুরপথে পত্রিকা অফিসে যেতে হবে।', from: 'station', to: 'press', pay: 160, blocks: 4 },
  { title: 'মেয়রের ফাইল', text: 'পৌরসভার এক ফাইলে শহরের সব গোপন কথা। পত্রিকা ওটা ছাপতে চায়, আর মেয়রের লোকেরা চায় না। ফাইলটা বন্দরে এক সাংবাদিকের হাতে দাও।', from: 'hall', to: 'docks', pay: 180, police: 1 },
  { title: 'শেষ চাল', text: 'সব সুতো এক জায়গায়: গ্যারেজের মিস্ত্রিই আসল কারিগর। তার শেষ প্যাকেটটা ঘড়ি টাওয়ারের চূড়ায় পৌঁছালেই নীলগঞ্জের রাজা ঠিক হবে।', from: 'garage', to: 'tower', pay: 250, police: 1 },
];
export const RULES = { classic: { chapters: [0, 1, 2, 3, 4, 5], rounds: 60 }, quick: { chapters: [0, 2, 3, 5], rounds: 50 } };
const HOMES = [0, 35, 5, 30];
export const WANTED = 2; // heat at which the police chase and catch a crew
export const MODES = { steady: 'স্থির গতি', fast: 'স্পিড', low: 'গা ঢাকা' };
const rc = i => [Math.floor(i / N), i % N];
export const dist = (a, b) => { const [r1, c1] = rc(a), [r2, c2] = rc(b); return Math.abs(r1 - r2) + Math.abs(c1 - c2); };
const edgeKey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
function nbrs(i) { const [r, c] = rc(i), out = []; if (r > 0) out.push(i - N); if (r < N - 1) out.push(i + N); if (c > 0) out.push(i - 1); if (c < N - 1) out.push(i + 1); return out; }

export class Game {
  constructor({ n = 2, rnd = Math.random, rules = 'classic' } = {}) {
    n = Math.max(2, Math.min(4, n | 0)); const R = RULES[rules] || RULES.classic;
    Object.assign(this, { n, rnd, rules, list: R.chapters, maxRounds: R.rounds, ch: 0, round: 1, over: false, winner: -1, winners: [], gained: 0, prize: 0, phase: 'mode', die: 0, steps: 0, last: null, blocks: [], police: [14, 21], level: 0 });
    this.pos = HOMES.slice(0, n); this.cash = Array(n).fill(0); this.heat = Array(n).fill(0); this.busts = Array(n).fill(0); this.delivered = Array(n).fill(0); this.usedJobs = [];
    this.startChapter(); this.turn = Math.floor(rnd() * n); this.first = this.turn;
  }
  get chapter() { return CHAPTERS[this.list[this.ch]]; }
  startChapter() { const C = this.chapter; this.pkg = PLACES[C.from].at; this.holder = -1; this.drop = PLACES[C.to].at; this.usedJobs = []; this.level = (C.police ? 1 : 0) + (this.ch >= 3 ? 1 : 0);
    this.blocks = []; if (C.blocks) { let tries = 0; while (this.blocks.length < C.blocks && tries++ < 100) { const a = Math.floor(this.rnd() * N * N), ns = nbrs(a), b = ns[Math.floor(this.rnd() * ns.length)], k = edgeKey(a, b); if (!this.blocks.includes(k) && ![this.pkg, this.drop].includes(a) && ![this.pkg, this.drop].includes(b)) this.blocks.push(k); } } }
  open(a, b) { return !this.blocks.includes(edgeKey(a, b)); }
  reach(p, steps) { const seen = new Map([[this.pos[p], 0]]), q = [this.pos[p]]; while (q.length) { const x = q.shift(), d = seen.get(x); if (d >= steps) continue; for (const y of nbrs(x)) if (!seen.has(y) && this.open(x, y)) { seen.set(y, d + 1); q.push(y); } } return [...seen.keys()]; }
  road(a, b) { const prev = new Map([[a, -1]]), q = [a]; while (q.length) { const x = q.shift(); if (x === b) break; for (const y of nbrs(x)) if (!prev.has(y) && this.open(x, y)) { prev.set(y, x); q.push(y); } } const out = []; let x = b; if (!prev.has(b)) return [a, b]; while (x !== -1) { out.unshift(x); x = prev.get(x); } return out; }
  gap(a, b) { return this.road(a, b).length - 1; }
  moves() {
    if (this.over) return []; const p = this.turn;
    if (this.phase === 'mode') return Object.keys(MODES).map(k => ({ t: 'drive', k }));
    return this.reach(p, this.steps).map(to => ({ t: 'go', to }));
  }
  act(p, a) {
    if (this.over || p !== this.turn || !a) return false;
    if (a.t === 'drive' && this.phase === 'mode' && MODES[a.k]) {
      const res = { t: 'drive', k: a.k };
      if (a.k === 'low') { this.heat[p] = Math.max(0, this.heat[p] - 1); this.steps = 1; }
      else { const d = 1 + Math.floor(this.rnd() * 6); this.die = d; res.die = d; this.steps = d + (a.k === 'fast' ? 4 : 1); if (a.k === 'fast') this.heat[p] = Math.min(5, this.heat[p] + 1); }
      res.steps = this.steps; this.phase = 'move'; this.last = { p, ...res }; return res;
    }
    if (a.t !== 'go' || this.phase !== 'move' || !this.reach(p, this.steps).includes(a.to | 0)) return false;
    const to = a.to | 0, res = { t: 'go', from: this.pos[p], to, path: this.road(this.pos[p], to) }; this.pos[p] = to;
    // a rival with the package on the same corner: a die each, higher takes it (ties stay)
    if (this.holder >= 0 && this.holder !== p && this.pos[this.holder] === to) { const a1 = 1 + Math.floor(this.rnd() * 6), b1 = 1 + Math.floor(this.rnd() * 6); res.duel = { a: a1, b: b1, q: this.holder }; if (a1 > b1) { this.holder = p; res.snatch = true; this.heat[p] = Math.min(5, this.heat[p] + 1); } }
    if (this.holder < 0 && to === this.pkg) { this.holder = p; res.pick = true; this.heat[p] = Math.min(5, this.heat[p] + 1); }
    if (JOBS.includes(to) && !this.usedJobs.includes(to)) { const c = 10 + Math.floor(this.rnd() * 4) * 10; this.cash[p] += c; this.usedJobs.push(to); res.job = c; }
    if (this.policeHere(to) && this.heat[p] >= WANTED) this.bust(p, res);
    else if (this.holder === p && to === this.drop) { const pay = this.chapter.pay; this.cash[p] += pay; this.delivered[p]++; res.deliver = pay; res.chapter = this.list[this.ch]; this.heat[p] = Math.min(5, this.heat[p] + 1);
      if (this.ch + 1 >= this.list.length) { this.last = { p, ...res }; this.end(res); return res; }
      this.ch++; this.startChapter(); res.next = this.list[this.ch]; }
    this.last = { p, ...res }; this.pass(res); return res;
  }
  policeHere(i) { return this.police.includes(i); }
  bust(p, res) { const lost = Math.round(this.cash[p] / 4); this.cash[p] -= lost; if (this.holder === p) { this.holder = -1; this.pkg = PLACES[this.chapter.from].at; res.dropped = true; } this.heat[p] = 0; this.pos[p] = HOMES[p]; this.busts[p]++; (res.busted = res.busted || []).push({ p, lost }); }
  pass(res) {
    this.phase = 'mode'; this.steps = 0; this.turn = (this.turn + 1) % this.n;
    if (this.turn === this.first) { this.round++; this.policeMove(res); if (this.round > this.maxRounds) this.end(res); }
  }
  // the police: each car drives toward the hottest crew it can find (two blocks, more in later chapters)
  policeMove(res) {
    const moves = [], speed = 1 + this.level;
    this.police = this.police.map((c, k) => {
      const hot = [...Array(this.n).keys()].filter(p => this.heat[p] >= WANTED).sort((a, b) => this.heat[b] - this.heat[a] || this.gap(c, this.pos[a]) - this.gap(c, this.pos[b]));
      let to = c; if (hot.length) { const target = this.pos[hot[Math.min(k, hot.length - 1)]], path = this.road(c, target); to = path[Math.min(speed, path.length - 1)]; }
      else { const ns = nbrs(c).filter(y => this.open(c, y)); to = ns[Math.floor(this.rnd() * ns.length)] ?? c; }
      moves.push({ from: c, to, path: this.road(c, to) }); return to; });
    res.police = moves;
    for (let p = 0; p < this.n; p++) if (this.heat[p] >= WANTED && this.police.includes(this.pos[p])) this.bust(p, res);
    // heat cools a little every round for crews that keep out of sight
    for (let p = 0; p < this.n; p++) if (this.heat[p] > 0 && Math.min(...this.police.map(c => dist(c, this.pos[p]))) > 3) this.heat[p]--;
  }
  end(res) { const top = Math.max(...this.cash); this.finish([...Array(this.n).keys()].filter(p => this.cash[p] === top)); res.end = true; }
  finish(w) { this.phase = 'over'; this.over = true; this.winners = w; this.winner = w[0]; this.turn = this.winner; this.gained = 30 + Math.round(this.cash[this.winner] / 10); this.prize = this.gained; }
  snapshot() { const { rnd, ...s } = this; return JSON.parse(JSON.stringify(s)); }
  static fromSnapshot(s, rnd = Math.random) { const g = Object.create(Game.prototype); Object.assign(g, JSON.parse(JSON.stringify(s)), { rnd }); return g; }
}
export const viewFor = g => g.snapshot();
export const adopt = s => Game.fromSnapshot(s);
export function legal(g, p) { return g.over || p !== g.turn ? [] : g.moves(); }
// where a crew wants to go now: the package, the drop, or the rival who has it
export function goal(g, p) { return g.holder === p ? g.drop : g.holder >= 0 ? g.pos[g.holder] : g.pkg; }
// bots: lie low when hot and the police are close, speed up for long trips, and drive to the goal around the police
export function think(g, rnd = Math.random) {
  if (g.over) return null; const p = g.turn, target = goal(g, p), copNear = Math.min(...g.police.map(c => g.gap(c, g.pos[p])));
  if (g.phase === 'mode') {
    if (g.heat[p] >= WANTED && copNear <= 3 && rnd() < .7) return { t: 'drive', k: 'low' };
    const far = g.gap(g.pos[p], target); return { t: 'drive', k: far > 5 && g.heat[p] < 3 && rnd() < .7 ? 'fast' : 'steady' };
  }
  const heat = g.heat[p]; let best = null, s = -Infinity;
  for (const m of g.moves()) { let v = -g.gap(m.to, target) * 2 + rnd() * .5;
    if (m.to === target) v += 6; if (JOBS.includes(m.to) && !g.usedJobs.includes(m.to)) v += 2.5;
    const cop = Math.min(...g.police.map(c => g.gap(c, m.to))); if (heat + 1 >= WANTED || m.to === target) { if (cop === 0) v -= 30; else if (cop <= 2 + g.level) v -= (4 - Math.min(3, cop)) * 2.5; }
    if (v > s) { s = v; best = m; } }
  return best;
}
export function applyMove(g, p, a) { if (!a || !['drive', 'go'].includes(a.t)) return false; return g.act(p, a); }
export function sanitize(m) { const t = String(m?.t || ''); if (t === 'drive' && MODES[m.k]) return { t, k: m.k }; if (t === 'go') return { t, to: Math.max(0, Math.min(N * N - 1, m.to | 0)) }; return null; }
export function waitFor(g, a, res) { if (a.t === 'deal') return 1500; if (a.t === 'drive') return res?.die ? 1300 : 500; return 900 + (res?.police ? 900 : 0) + (res?.deliver ? 1500 : 0); }
export const GAME = { id: 'city', min: 2, max: 4, modes: [2, 3, 4], mode: 2 };
export const VARIANTS = ['classic', 'quick'];
export const create = ({ n, rnd, rules }) => new Game({ n, rnd, rules });
