// What RUNO Nilgonj shows: the chapter and its story, cash, heat (police sirens) and the package; three driving buttons,
// then tap a glowing corner on the map. Toasts for pickups, snatches, small jobs, busts and deliveries.
import { CHAPTERS, PLACES, WANTED, MODES } from './engine.js';
import { COL } from './board.js';
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]), CN = ['লাল', 'নীল', 'সবুজ', 'হলুদ'], tk = n => '৳' + bn(n);
const KEYS = ['steady', 'fast', 'low'];
export default {
  tapRolls: false,
  badge: (G, p) => tk(G.cash[p]),
  made: (G, p) => G.holder === p,
  color: (G, p) => COL[p],
  status(G, p, me, on) { if (on && !G.over) return G.phase === 'move' ? 'গাড়ি চালাচ্ছে' : 'ভাবছে'; return `${tk(G.cash[p])} · সাইরেন ${bn(G.heat[p])}${G.holder === p ? ' · প্যাকেট' : ''}`; },
  score(G, name, me) {
    const c = G.chapter;
    let h = `<b>অধ্যায় ${bn(G.ch + 1)}/${bn(G.list.length)}: ${c.title}</b> · রাউন্ড ${bn(Math.min(G.round, G.maxRounds))}/${bn(G.maxRounds)}<br>তুমি (${CN[me]}) ${tk(G.cash[me])} · সাইরেন ${bn(G.heat[me])}/৫${G.heat[me] >= WANTED ? ' <b>পুলিশ খুঁজছে!</b>' : ''}`;
    h += G.holder === me ? `<br>প্যাকেট তোমার কাছে: <b>${PLACES[c.to].name}</b>-এ পৌঁছাও (${tk(c.pay)})` : G.holder >= 0 ? `<br>প্যাকেট ${CN[G.holder]} দলের কাছে: একই মোড়ে গিয়ে ছিনিয়ে নাও` : `<br>প্যাকেট আছে <b>${PLACES[c.from].name}</b>-এ`;
    if (!G.over && G.turn === me) h += G.phase === 'mode' ? '<br>কীভাবে চালাবে বেছে নাও' : `<br>${bn(G.steps)} ব্লক পর্যন্ত যাওয়া যায়: জ্বলা মোড় ছুঁয়ে দাও`;
    return h;
  },
  info(G) { if (G.over) return null; const c = G.chapter; return `<h4>${c.title}</h4>${c.text}<br><small>${PLACES[c.from].name} → ${PLACES[c.to].name} · মজুরি ${tk(c.pay)}${c.police ? ' · পুলিশ সতর্ক' : ''}${c.blocks ? ' · রাস্তা বন্ধ' : ''}</small>`; },
  buttons(G, me) {
    if (G.over || G.turn !== me || G.phase !== 'mode') return [];
    return [
      { html: `${MODES.steady}<small>ছক্কা + ১ ব্লক</small>`, a: { t: 'drive', k: 'steady' }, cls: 'green' },
      { html: `${MODES.fast}<small>ছক্কা+৪ · সাইরেন+১</small>`, a: { t: 'drive', k: 'fast' }, cls: 'red' },
      { html: `${MODES.low}<small>১ ব্লক · সাইরেন−১</small>`, a: { t: 'drive', k: 'low' }, cls: 'alt' },
    ];
  },
  key(G, me, k) { const i = +k - 1; return KEYS[i] && G.turn === me && G.phase === 'mode' && !G.over ? { t: 'drive', k: KEYS[i] } : null; },
  botWait: () => 600,
  why: G => G.phase === 'move' ? 'জ্বলা মোড়গুলোর একটা ছুঁয়ে দাও' : 'এখন তোমার পালা নয়',
  async show(ctx, p, a, res) {
    const { sfx } = ctx; if (!res) return;
    if (res.t === 'drive') { if (res.k === 'fast') { sfx.whoosh?.() ?? sfx.tick(); ctx.say(p, `স্পিড! ${bn(res.steps)} ব্লক`, 'joy'); } else if (res.k === 'low') { sfx.tick(); ctx.say(p, 'গা ঢাকা দিলাম', ''); } return; }
    if (res.duel) { sfx.boom(); ctx.say(p, res.snatch ? `ছিনিয়ে নিলাম! (${bn(res.duel.a)} বনাম ${bn(res.duel.b)})` : `পারলাম না (${bn(res.duel.a)} বনাম ${bn(res.duel.b)})`, res.snatch ? 'joy' : 'cry'); if (res.snatch) ctx.burst('ছিনতাই!', COL[p]); }
    if (res.pick) { sfx.special(); ctx.say(p, 'প্যাকেট পেলাম!', 'joy'); }
    if (res.job) { sfx.card?.() ?? sfx.tick(); ctx.say(p, `ছোট কাজ: ${tk(res.job)}`, 'joy'); }
    if (res.deliver) { sfx.special(); ctx.burst(`${tk(res.deliver)}!`, COL[p]); ctx.say(p, `${CHAPTERS[res.chapter].title}: কাজ শেষ!`, 'joy'); }
    if (res.next != null) { await ctx.sleep(500); ctx.toast(`নতুন অধ্যায়: ${CHAPTERS[res.next].title}`); }
    for (const b of res.busted || []) { sfx.no(); ctx.say(b.p, `পুলিশ ধরল! ${tk(b.lost)} জরিমানা, আস্তানায় ফেরা`, 'cry'); ctx.burst('ধরা!', '#2a6aff'); }
    await ctx.sleep(120);
  },
  end(G) { const rows = [...Array(G.n).keys()].sort((a, b) => G.cash[b] - G.cash[a]).map(p => [p, G.winners.includes(p) ? 'নীলগঞ্জের রাজা' : tk(G.cash[p]), `${tk(G.cash[p])} · ${bn(G.delivered[p])} ডেলিভারি · ${bn(G.busts[p])} বার ধরা`]); return { rows, goal: 'গল্প শেষে সবচেয়ে বেশি টাকা' }; },
};
