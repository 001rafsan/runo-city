// The sound of the town: steps, doors, horns, a siren that comes nearer, coins; the engine comes from wsound.js.
import { kit, silent } from './skit.js';
import { wildSound } from './wsound.js';
const R = Math.random;
export function citySound(sfx) {
  const K = kit(sfx); if (!K) return silent(); const { hiss, tone, loop, at, hall, now, ac, G, F, bus } = K, hum = loop('lowpass', 260, .5, .5), rain = loop('highpass', 2700, .5, 1.2), W = wildSound(sfx, 'inferno'); W.mute(true); let driving = false, birds = 2, far = 4;
  // the siren: two voices that climb and fall
  const s1 = ac.createOscillator(), s2 = ac.createOscillator(), sg = G(0), sf = F('bandpass', 1100, .7), pan = ac.createStereoPanner(); s1.type = 'square'; s2.type = 'sawtooth'; s1.connect(sf); s2.connect(sf); sf.connect(sg).connect(pan).connect(hall); s1.start(); s2.start(); void bus;
  return {
    // s: { rig (null on foot), rain, tun, siren 0..1, pan, others, bird }
    tick(dt, s) { const t = now(); if (!!s.rig !== driving) { driving = !!s.rig; W.mute(!driving); } if (s.rig) W.tick(dt, s.rig, { inside: false, slow: 1, tun: s.tun || 0, sea: 0, rain: s.rain, wave: 0, quake: 0, others: s.others || [] });
      hum.g.setTargetAtTime(s.on ? .10 : 0, t, .6); rain.g.setTargetAtTime(s.on ? .055 * s.rain : 0, t, .5); const w = 560 + 420 * (.5 + .5 * Math.sin(t * 2.7)); s1.frequency.setTargetAtTime(w, t, .03); s2.frequency.setTargetAtTime(w * 1.012, t, .03); sg.gain.setTargetAtTime(.055 * (s.siren || 0) ** 1.4, t, .15); pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, s.pan || 0)), t, .1);
      if (!s.on) return; if ((far -= dt) < 0) { far = 5 + R() * 9; const o = at(R() * 1.6 - .8, .16, .72), f = 330 + R() * 160; tone(f, f, .5, .28, 'sawtooth', 0, o); if (R() < .5) tone(f, f, .5, .2, 'sawtooth', .36, o); } if (s.bird && (birds -= dt) < 0) { birds = 2 + R() * 5; const f0 = 2400 + R() * 1500; for (let i = 0; i < 3; i++) tone(f0, f0 * (.75 + R() * .6), .012, .09, 'sine', i * .12); } },
    step(run) { hiss(.12 + .06 * run, .07, 640 + R() * 260, .8); tone(92, 54, .10, .06, 'sine'); }, door(shut) { hiss(.3, .06, 900, 1.2); tone(shut ? 120 : 170, 52, .5, .12, 'sine', .03); if (shut) hiss(.4, .05, 420, .8, 'lowpass', .03); }, start() { for (let i = 0; i < 4; i++) hiss(.16, .06, 300, 1.4, 'bandpass', i * .09); },
    horn(p = 0, k = 1, big = 0) { const o = at(p, .5 * k, k < .4 ? .5 : .1), f = big ? 220 : 392; tone(f, f, .32, .34, 'square', 0, o); tone(f * 1.26, f * 1.26, .26, .34, 'square', 0, o); }, bell(p, k) { const o = at(p, .5 * k, .2); for (let i = 0; i < 3; i++) tone(1900, 1880, .3, .12, 'sine', i * .11, o); },
    thump(v) { W.thump(v); }, shift(u) { W.shift(u); }, pick() { [523, 784].forEach((f, i) => tone(f, f, .14, .2, 'triangle', i * .07, hall)); }, cash() { [784, 988, 1319, 1568].forEach((f, i) => tone(f, f, .13, .26, 'triangle', i * .06, hall)); hiss(.12, .3, 6200, 2, 'bandpass', .1); }, word() { tone(300 + R() * 90, 260, .035, .05, 'triangle'); },
    alarm() { [660, 520, 660].forEach((f, i) => tone(f, f, .15, .16, 'square', i * .18, hall)); }, chapter() { [196, 294, 392].forEach((f, i) => tone(f, f * .995, .16, 1.6, 'triangle', i * .14, hall)); }, free() { [392, 523, 659].forEach((f, i) => tone(f, f, .15, .6, 'triangle', i * .1, hall)); }, lose() { [330, 262, 196].forEach((f, i) => tone(f, f * .97, .16, .9, 'triangle', i * .22, hall)); }, win() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, .16, 1, 'triangle', i * .12, hall)); },
    mute(v) { K.mute(v); W.mute(v || !driving); }, stop() { sg.gain.setTargetAtTime(0, now(), .05); W.stop(); K.stop(); setTimeout(() => { try { s1.stop(); s2.stop(); } catch { /* already */ } }, 600); },
  };
}
