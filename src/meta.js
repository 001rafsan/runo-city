// What the menu, the rules page and the cards of RUNO Nilgonj say and look like
import { GARAGE, KEY } from './garage.js';
const BIG = { D: 'DRIVE', P: 'PACKAGE', H: 'HEAT', C: 'CASH', S: 'STORY' }, SUB = { D: 'চালাও', P: 'প্যাকেট', H: 'সাইরেন', C: 'টাকা', S: 'গল্প' };
// the three stories; action.js knows which place runs each one
export const WORLDS = [
  { n: 5, label: 'নীলগঞ্জ', ride: 'সোনালি কাঁটা', title: 'NILGONJ', en: 'Metro City', chip: 'বৃষ্টির শহর, মেট্রো, ফ্লাইওভার আর লেকের ঘাট', light: ['#ff5ac8', '#2a7de0'], facts: [['গল্প', 'লেক বাঁচানোর এক গোপন ফাইল'], ['রাস্তা', '২.৬ কিমি, ভিড়, রিকশা আর বাস']] },
  { n: 6, label: 'সাকুরা পাহাড়', ride: 'নিভে যাওয়া লণ্ঠন', title: 'SAKURA', en: 'Lantern Hills', chip: 'ফুলের রাস্তা, লাল তোরণ, পাহাড়ি সুড়ঙ্গ', light: ['#ff8ab0', '#3f8fd0'], facts: [['গল্প', 'উৎসবের লণ্ঠন কে নিল?'], ['রাস্তা', 'পাহাড়ি বাঁক, সুড়ঙ্গ, দুটি গ্রাম']] },
  { n: 7, label: 'সূর্যাস্তের হ্রদ', ride: 'হারানো দলিল', title: 'TRAMONTO', en: 'Lake Road', chip: 'হ্রদ, সাইপ্রেস, পাথরের গ্রাম, সোনালি আলো', light: ['#ff9a3a', '#7a4ad0'], facts: [['গল্প', 'সূর্য ডোবার আগে নানার বাগান'], ['রাস্তা', 'হ্রদের ধার, সুড়ঙ্গ, আঙুর বাগান']] },
];
const look = q => Object.fromEntries(WORLDS.map((w, i) => [w.n, { ...w, facts: [...w.facts, ['অধ্যায়', ['৬টি', '৫টি', '৫টি'][i]]].map(f => q && f[0] === 'অধ্যায়' ? ['অধ্যায়', ['৪টি', '৩টি', '৩টি'][i]] : f) }]));
export default {
  // the menu's mood (vibe.js)
  vibe: { name: 'city', motif: 'dust', start: 'শহরে নামো', order: WORLDS.map(w => w.n), vars: { hot: '#ff5ac8', ink: '#22051a', r: '10px', skew: '0deg', track: '-.01em' }, garage: { key: KEY, title: 'তোমার গাড়ি', bars: ['গতি', 'গ্রিপ', 'বাঁক'], list: GARAGE }, keys: [['WASD', 'হাঁটা, চালানো'], ['E', 'গাড়িতে ওঠা-নামা'], ['Shift', 'দৌড়, বুস্ট'], ['Space', 'হ্যান্ডব্রেক'], ['H', 'হর্ন'], ['P', 'বিরতি']] },
  key: 'city', tag: 'CITY', top: 'DRIVE · DELIVER · ESCAPE', piece: 'গল্প',
  showcase: [['r', 'D'], ['y', 'P'], ['b', 'H'], ['g', 'C'], ['p', 'S'], ['o', 'D'], ['r', 'P'], ['b', 'C'], ['y', 'S'], ['x', 'back']],
  toss: [['r', 'D'], ['y', 'P'], ['b', 'H'], ['g', 'C'], ['p', 'S'], ['o', 'P'], ['r', 'C'], ['b', 'D']],
  face(g, c, v, K) { K.card(c, BIG[v] || v, v, SUB[v] || ''); },
  labels: Object.fromEntries(WORLDS.map(w => [w.n, w.label])), foe: Object.fromEntries(WORLDS.map(w => [w.n, [1]])), modes: Object.fromEntries(WORLDS.map(w => [w.n, w.ride])),
  look: { classic: look(false), quick: look(true) },
  variants: {
    classic: { name: 'পুরো গল্প', cards: 'সব অধ্যায়।', last: ['জয়', 'গল্প শেষে শহরটা তোমার।'], word: 'CITY' },
    quick: { name: 'ছোট গল্প', cards: '৩-৪ অধ্যায়।', last: ['জয়', 'গল্প শেষে শহরটা তোমার।'], word: 'CITY' },
  },
  rules: `<li>তিনটা শহর, তিনটা আলাদা গল্প: <b>নীলগঞ্জ</b>, <b>সাকুরা পাহাড়</b>, <b>সূর্যাস্তের হ্রদ</b>। তুমি পার্সেল পৌঁছে দাও, আর গল্প এগোয়।</li>
<li><b>কম্পিউটারে</b>: WASD হাঁটা আর চালানো, <b>E</b> গাড়িতে ওঠা-নামা আর কথা বলা, Shift দৌড় বা বুস্ট, Space হ্যান্ডব্রেক, H হর্ন, মাউস টেনে তাকানো, P বিরতি।</li>
<li><b>ফোনে</b>: বাঁয়ে স্টিক (গাড়িতে ওপরে গ্যাস, নিচে ব্রেক), ডানে গাড়ি, দৌড়, বুস্ট, ড্রিফট আর হর্ন, স্ক্রিন টেনে তাকানো।</li>
<li><b>আলোর স্তম্ভ</b> যেখানে, সেখানে কেউ দাঁড়িয়ে আছে। হলুদ আলোয় পার্সেল নাও, সবুজ আলোয় পৌঁছে দাও। মানচিত্রের গোলাপি দাগটা পথ দেখায়।</li>
<li>তাড়াতাড়ি পৌঁছালে ভাড়ার সঙ্গে <b>বোনাস</b>। রাস্তার অন্য গাড়ি, বাস আর রিকশা বাঁচিয়ে চালাও।</li>
<li>কিছু অধ্যায়ে <b>পুলিশ</b> পিছু নেয়। ওদের পাশে থেমে থাকলে ধরা: টাকার চার ভাগের এক ভাগ জরিমানা, অধ্যায় আবার শুরু। দূরে পালালে ওরা হাল ছাড়ে, বাড়তি ৪০ টাকা পাও।</li>
<li>নিচের <b>গ্যারেজ</b> থেকে চার গাড়ির একটা বেছে নাও। রাস্তায় দাঁড়ানো অন্য গাড়িতেও ওঠা যায়।</li>
<li class="rm">পুরো গল্প: সব অধ্যায়।</li><li class="rc">ছোট গল্প: ৩-৪ অধ্যায়।</li>`,
};
