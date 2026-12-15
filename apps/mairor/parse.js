/* One chat message in, the booking parts out: restaurant, day, time, party, name, phone (Chinese, English, Malay, Thai).
   Pure functions: today's Bangkok date and the restaurants that can be booked come in as arguments. */

const THD = '๐๑๒๓๔๕๖๗๘๙';
export const norm = s => String(s || '').normalize('NFKC').replace(/[๐-๙]/g, c => String(THD.indexOf(c))).replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
/* letters and digits only, lower case: how names are compared */
export const key = s => norm(s).toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu, '');

/* ---------- numbers in words ---------- */
const ZH = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
function zhNum(s) {
  if (s === '十') return 10;
  const i = s.indexOf('十');
  if (i < 0) return s.length === 1 && s in ZH ? ZH[s] : null;
  const tens = i === 0 ? 1 : ZH[s[0]], ones = i === s.length - 1 ? 0 : ZH[s[s.length - 1]];
  if (tens == null || ones == null || s.length > 3 || (i > 1)) return null;
  return tens * 10 + ones;
}
const EN = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const MS = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, lapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11 };
const TH = { หนึ่ง: 1, สอง: 2, สาม: 3, สี่: 4, ห้า: 5, หก: 6, เจ็ด: 7, แปด: 8, เก้า: 9, สิบ: 10, สิบเอ็ด: 11, สิบสอง: 12 };
const alt = o => Object.keys(o).sort((a, b) => b.length - a.length).join('|');
const N_ZH = '[零〇一二两兩三四五六七八九十]{1,3}';
const N_W = `\\d{1,2}|${alt(EN)}|${alt(MS)}|${alt(TH)}|${N_ZH}`;
export function num(s) {
  if (s == null) return null;
  s = String(s).toLowerCase().trim();
  if (/^\d+$/.test(s)) return Number(s);
  return EN[s] ?? MS[s] ?? TH[s] ?? zhNum(s);
}

/* ---------- language ---------- */
const MS_W = /\b(esok|besok|lusa|hari ini|malam|petang|pagi|tengah hari|jam|pukul|orang|untuk|nak|mahu|hendak|tempah|tempahan|saya|meja|sila|terima kasih|boleh|isnin|selasa|rabu|khamis|jumaat|sabtu|ahad|depan|setengah|batal|nama|kami|berapa|dan|ini)\b/gi;
const EN_W = /\b(tomorrow|today|tonight|people|persons|person|pax|table|for|pm|am|book|booking|please|at|my|name|cancel|next|this|monday|tuesday|wednesday|thursday|friday|saturday|sunday|hello|hi|thanks|thank|the|and|want|can|we|us)\b/gi;
export function detectLang(text) {
  const th = (text.match(/[฀-๿]/g) || []).length;
  const han = (text.match(/[㐀-鿿]/g) || []).length;
  if (th >= 2 && th >= han) return 'th';
  if (han >= 1) return 'zh';
  if (th >= 1) return 'th';
  const ms = (text.match(MS_W) || []).length, en = (text.match(EN_W) || []).length;
  if (ms > en) return 'ms';
  if (en > ms) return 'en';
  return null;
}

/* ---------- restaurants ---------- */
const GENERIC = new Set(['restaurant', 'sushi', 'seafood', 'cafe', 'café', 'bakery', 'noodle', 'noodles', 'thai', 'bangkok', 'shop', 'the', 'by', 'chef', 'and', 'bar',
  'kitchen', 'house', 'toast', 'bread', 'dimsum', 'branch', 'padthai', 'tomyum', 'katsu', 'ramen', 'coffee', 'street', 'food',
  'สาขา', 'ร้าน', 'อาหาร', 'ผัดไทย', 'ก๋วยเตี๋ยว', 'ซีฟู้ด', 'ซีฟู๊ด', 'ขนมปัง', 'ติ่มซำ', 'ซูชิ', 'ข้าวมันไก่', 'เจ้าแรก', 'ประตูผี', 'กาแฟ',
  '餐厅', '饭店', '海鲜', '点心', '面包', '烤面包', '寿司', '回转寿司', '炒粉', '泰国菜', '泡面', '店']);
function aliases(name) {
  const n = norm(name);
  const out = new Set([n]);
  for (const part of n.split(/[()（）[\]【】\-–—·,，/|]+/)) out.add(part.trim());
  for (const a of [...out]) {
    out.add(a.replace(/^ร้าน/, '').replace(/สาขา.*$/, '').trim());
    out.add(a.replace(/\s*(restaurant|branch)$/i, '').trim());
  }
  return [...out].filter(Boolean);
}
const ok = k => k && !GENERIC.has(k) && (k.length >= 4 || /[㐀-鿿]{2}/.test(k));
/* every way a guest may write a name: the whole name, the parts in brackets, runs of whole words (Latin),
   and the start of a Thai or Chinese name (those are written without spaces, people type the first part) */
function keysOf(name) {
  const out = [];
  for (const a of aliases(name)) {
    const k = key(a);
    if (ok(k)) out.push({ k, a });
    const words = norm(a).toLowerCase().split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean);
    if (/^[a-z0-9]+$/.test(words.join(''))) {
      for (let i = 0; i < words.length; i++) for (let j = i + 1; j <= words.length; j++) {
        const w = words.slice(i, j).join('');
        if ((w.length >= 5 || (j - i >= 2 && w.length === 4)) && ok(w)) out.push({ k: w, a: words.slice(i, j).join(' ') });
      }
    } else {
      const min = /[㐀-鿿]/.test(k) ? 2 : 4;
      for (let L = k.length - 1; L >= min; L--) {
        const p = k.slice(0, L);
        /* a Thai prefix must not end in the middle of a syllable (before a vowel sign or tone mark) */
        if (ok(p) && !/^[ัิ-ฺ็-๎]/.test(k.slice(L, L + 1))) out.push({ k: p, a: p });
      }
    }
  }
  return out;
}
/* shops: [{id, names: [...]}] -> what matchShops() searches */
export function shopIndex(shops) {
  return shops.map(s => {
    const seen = new Set(), list = [];
    for (const nm of s.names) for (const x of keysOf(nm)) if (!seen.has(x.k)) { seen.add(x.k); list.push(x); }
    const words = new Set();
    for (const nm of s.names) for (const w of norm(nm).toLowerCase().split(/[^a-z0-9]+/)) if (w.length >= 5 && !GENERIC.has(w)) words.add(w);
    return { id: s.id, list, words: [...words] };
  });
}
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
/* best matching restaurants for a message, best first: [{id, score, alias}] */
export function matchShops(text, index) {
  const k = key(text);
  const lw = norm(text).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 5);
  const hits = [];
  for (const s of index) {
    let best = 0, alias = '';
    for (const x of s.list) if (x.k.length > best && k.includes(x.k)) { best = x.k.length; alias = x.a; }
    if (!best) {
      for (const w of lw) for (const sw of s.words) {
        if (lev(w, sw, sw.length >= 8 ? 2 : 1) <= (sw.length >= 8 ? 2 : 1)) { best = Math.max(best, sw.length - 1); alias = alias || w; }
      }
    }
    if (best) hits.push({ id: s.id, score: best, alias });
  }
  return hits.sort((a, b) => b.score - a.score);
}

/* ---------- day ---------- */
function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}
const wdOf = day => (new Date(day + 'T12:00:00Z').getUTCDay() + 6) % 7; /* 0 = Monday */
function nextWd(today, wd, nextWeek) {
  const cur = wdOf(today);
  if (nextWeek) return addDays(today, 7 - cur + wd);
  return addDays(today, (wd - cur + 7) % 7);
}
function ymd(today, m, d) {
  if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null;
  let y = Number(today.slice(0, 4));
  const mk = yy => { const t = new Date(Date.UTC(yy, m - 1, d)); return t.getUTCMonth() === m - 1 ? t.toISOString().slice(0, 10) : null; };
  let out = mk(y);
  if (out && out < addDays(today, -1)) out = mk(y + 1);
  return out;
}
function dom(today, d) {
  const [y, m] = today.split('-').map(Number);
  const here = ymd(today, m, d);
  if (here && here >= today) return here;
  return ymd(today, m === 12 ? 1 : m + 1, d);
}
const MON_EN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MON_MS = ['jan', 'feb', 'mac', 'apr', 'mei', 'jun', 'jul', 'ogo', 'sep', 'okt', 'nov', 'dis'];
const MON_TH = [['ม.ค.', 'มกรา'], ['ก.พ.', 'กุมภา'], ['มี.ค.', 'มีนา'], ['เม.ย.', 'เมษา'], ['พ.ค.', 'พฤษภา'], ['มิ.ย.', 'มิถุนา'], ['ก.ค.', 'กรกฎา'], ['ส.ค.', 'สิงหา'], ['ก.ย.', 'กันยา'], ['ต.ค.', 'ตุลา'], ['พ.ย.', 'พฤศจิกา'], ['ธ.ค.', 'ธันวา']];
const WD_EN = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const WD_MS = ['isnin', 'selasa', 'rabu', 'khamis', 'jumaat', 'sabtu', 'ahad'];
const WD_TH = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์', 'อาทิตย์'];
const WD_ZH = '一二三四五六日天';
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* each rule: [regex, (match, today) -> {day, eve}] ; first match in text order wins */
const DAY_RULES = [
  [/(大后天|大後天)/, (m, t) => ({ day: addDays(t, 3) })],
  [/(后天|後天|the day after tomorrow|day after tomorrow|lusa|มะรืน(?:นี้)?)/i, (m, t) => ({ day: addDays(t, 2) })],
  [/(明晚|明天晚上|tomorrow night|esok malam)/i, (m, t) => ({ day: addDays(t, 1), eve: true })],
  [/(明天|明日|tomorrow|tmrw?|tomorow|esok|besok|พรุ่งนี้)/i, (m, t) => ({ day: addDays(t, 1) })],
  [/(今晚|今天晚上|tonight|malam ini|คืนนี้|เย็นนี้)/i, (m, t) => ({ day: t, eve: true })],
  [/(今天|今日|today|hari ini|วันนี้)/i, (m, t) => ({ day: t })],
  [/(下|这|這|本)?(?:个|個)?(?:周|週|星期|礼拜|禮拜)([一二三四五六日天])/, (m, t) => ({ day: nextWd(t, Math.min(6, WD_ZH.indexOf(m[2])), m[1] === '下') })],
  [new RegExp(`\\b(next |this )?(${WD_EN.join('|')})[a-z]*\\b`, 'i'), (m, t) => ({ day: nextWd(t, WD_EN.indexOf(m[2].toLowerCase()), /next/i.test(m[1] || '')) })],
  [new RegExp(`\\b(${WD_MS.join('|')}|minggu)\\b( depan| ini)?`, 'i'), (m, t) => ({ day: nextWd(t, m[1].toLowerCase() === 'minggu' ? 6 : WD_MS.indexOf(m[1].toLowerCase()), /depan/i.test(m[2] || '')) })],
  [new RegExp(`(?:วัน)?(${WD_TH.join('|')})(?:บดี)?(หน้า|นี้)?`), (m, t) => ({ day: nextWd(t, WD_TH.indexOf(m[1]), m[2] === 'หน้า') })],
  [/(\d{1,2})\s*月\s*(\d{1,2})\s*[日号號]?/, (m, t) => ({ day: ymd(t, +m[1], +m[2]) })],
  [new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s+)?(${MON_EN.join('|')})[a-z]*\\b`, 'i'), (m, t) => ({ day: ymd(t, MON_EN.indexOf(m[2].toLowerCase()) + 1, +m[1]) })],
  [new RegExp(`\\b(${MON_EN.join('|')})[a-z]*\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`, 'i'), (m, t) => ({ day: ymd(t, MON_EN.indexOf(m[1].toLowerCase()) + 1, +m[2]) })],
  [new RegExp(`\\b(\\d{1,2})\\s*(?:hb\\s*)?(${MON_MS.join('|')})[a-z]*\\b`, 'i'), (m, t) => ({ day: ymd(t, MON_MS.indexOf(m[2].toLowerCase().slice(0, 3)) + 1, +m[1]) })],
  [new RegExp(`(\\d{1,2})\\s*(${MON_TH.flat().map(esc).join('|')})`), (m, t) => ({ day: ymd(t, MON_TH.findIndex(p => p.includes(m[2])) + 1, +m[1]) })],
  [/\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/, (m, t, lang) => {
    const a = +m[1], b = +m[2];
    const dm = ymd(t, b, a), md = ymd(t, a, b);
    if (dm && !md) return { day: dm };
    if (md && !dm) return { day: md };
    return { day: lang === 'zh' ? md : dm };
  }],
  [/(\d{1,2})\s*[日号號](?![\d])/, (m, t) => ({ day: dom(t, +m[1]) })],
  [/วันที่\s*(\d{1,2})/, (m, t) => ({ day: dom(t, +m[1]) })],
  [/\b(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)\b/i, (m, t) => ({ day: dom(t, +m[1]) })],
];

/* ---------- time ---------- */
const NW = `(${N_W})`;
const TIME_RULES = [
  [/\b([01]?\d|2[0-3])[:.]([0-5]\d)\s*(am|pm|a\.m\.|p\.m\.|น\.?|นาฬิกา|pagi|tengah hari|petang|malam)?/i, m => ({ h: +m[1], m: +m[2], ap: /^(pagi|tengah hari|petang|malam)$/i.test(m[3] || '') ? msAp(m[3]) : ap(m[3]) })],
  [new RegExp(`(早上|早晨|上午|中午|下午|傍晚|晚上|夜里|夜晚|凌晨|今晚|明晚)?\\s*(\\d{1,2}|${N_ZH})\\s*[点點时時](?:\\s*(半|一刻|三刻)|(\\d{1,2})\\s*分|(\\d{2})(?![\\d个個人位名])|(${N_ZH})分)?`), m => {
    const h = num(m[2]);
    const mm = m[3] === '半' ? 30 : m[3] === '一刻' ? 15 : m[3] === '三刻' ? 45 : m[4] ? +m[4] : m[5] ? +m[5] : m[6] ? num(m[6]) : 0;
    const pre = m[1] || '';
    const a = /早|上午|凌晨/.test(pre) ? 'am' : /中午/.test(pre) ? (h >= 11 ? 'noon' : 'pm') : /下午|傍晚|晚|夜/.test(pre) ? 'pm' : null;
    return { h, m: mm, ap: a };
  }],
  [/\bhalf past (\d{1,2}|[a-z]+)\s*(am|pm)?/i, m => ({ h: num(m[1]), m: 30, ap: ap(m[2]) })],
  [new RegExp(`\\b(\\d{1,2}|${alt(EN)})(?:[:.]([0-5]\\d))?\\s*(?:o'?clock\\s*)?(am|pm|a\\.m\\.|p\\.m\\.)`, 'i'), m => ({ h: num(m[1]), m: m[2] ? +m[2] : 0, ap: ap(m[3]) })],
  [/\b(noon|midday|tengah hari)\b/i, () => ({ h: 12, m: 0, ap: 'noon' })],
  [/\b(midnight|tengah malam)\b/i, () => ({ h: 0, m: 0, ap: 'am' })],
  [new RegExp(`\\b(?:jam|pukul|pkl)\\s*(\\d{1,2}|${alt(MS)})(?:[.:]([0-5]\\d))?\\s*(setengah|suku)?\\s*(pagi|tengah hari|petang|malam)?`, 'i'), m => ({ h: num(m[1]), m: m[2] ? +m[2] : m[3] === 'setengah' ? 30 : m[3] === 'suku' ? 15 : 0, ap: msAp(m[4]) })],
  [new RegExp(`\\b(\\d{1,2}|${alt(MS)})(?:[.:]([0-5]\\d))?\\s*(setengah\\s*)?(pagi|petang|malam)\\b`, 'i'), m => ({ h: num(m[1]), m: m[2] ? +m[2] : m[3] ? 30 : 0, ap: msAp(m[4]) })],
  [/เที่ยงคืน/, () => ({ h: 0, m: 0, ap: 'am' })],
  [/เที่ยง(?:วัน)?(ครึ่ง)?/, m => ({ h: 12, m: m[1] ? 30 : 0, ap: 'noon' })],
  [new RegExp(`ตี\\s*(\\d|${alt(TH)})(ครึ่ง)?`), m => ({ h: num(m[1]), m: m[2] ? 30 : 0, ap: 'am' })],
  [new RegExp(`บ่าย\\s*(\\d{1,2}|${alt(TH)})?\\s*(?:โมง)?\\s*(ครึ่ง)?`), m => ({ h: 12 + (num(m[1]) || 1), m: m[2] ? 30 : 0, ap: 'pm' })],
  [new RegExp(`(\\d{1,2}|${alt(TH)})?\\s*ทุ่ม\\s*(ครึ่ง)?`), m => ({ h: 18 + (num(m[1]) || 1), m: m[2] ? 30 : 0, ap: 'pm' })],
  [new RegExp(`(\\d{1,2}|${alt(TH)})\\s*โมง\\s*(เช้า|เย็น)?\\s*(ครึ่ง)?`), m => {
    const n = num(m[1]);
    if (m[2] === 'เย็น') return { h: n < 12 ? n + 12 : n, m: m[3] ? 30 : 0, ap: 'pm' };
    if (m[2] === 'เช้า') return { h: n, m: m[3] ? 30 : 0, ap: 'am' };
    if (n >= 1 && n <= 5) return { h: n + 12, m: m[3] ? 30 : 0, ap: 'pm' };
    return { h: n, m: m[3] ? 30 : 0, ap: n >= 7 && n <= 11 ? 'am' : null };
  }],
  [/\b(?:at|@)\s*(\d{1,2})(?![\d:.\/])/i, m => ({ h: +m[1], m: 0, ap: null })],
];
function ap(s) {
  if (!s) return null;
  s = s.toLowerCase().replace(/\./g, '');
  return s === 'am' ? 'am' : s === 'pm' ? 'pm' : null;
}
function msAp(s) {
  if (!s) return null;
  s = s.toLowerCase();
  return s === 'pagi' ? 'am' : s === 'tengah hari' ? 'noon' : 'pm';
}

/* ---------- party ---------- */
const PARTY_RULES = [
  [new RegExp(`(\\d{1,2}|${N_ZH})\\s*大\\s*(\\d{1,2}|${N_ZH})\\s*小`), m => num(m[1]) + num(m[2])],
  [new RegExp(`(\\d{1,2}|${N_ZH})\\s*(?:位|个人|個人|人|名|大人)`), m => num(m[1])],
  [new RegExp(`\\b(\\d{1,2}|${alt(EN)})\\s*(?:people|persons?|pax|guests?|adults?|ppl|of us)\\b`, 'i'), m => num(m[1])],
  [new RegExp(`\\b(?:table|party|booking|reservation) (?:for|of)\\s*(\\d{1,2}|${alt(EN)})\\b`, 'i'), m => num(m[1])],
  [new RegExp(`\\bfor\\s*(\\d{1,2}|${alt(EN)})\\b(?!\\s*(?:pm|am|p\\.m|a\\.m|o'?clock|[:.]\\d|th|st|nd|rd|days?|hours?|mins?))`, 'i'), m => num(m[1])],
  [new RegExp(`\\b(\\d{1,2}|${alt(MS)})\\s*orang\\b`, 'i'), m => num(m[1])],
  [new RegExp(`\\buntuk\\s*(\\d{1,2}|${alt(MS)})\\b(?!\\s*(?:pagi|petang|malam|[:.]\\d))`, 'i'), m => num(m[1])],
  [new RegExp(`(\\d{1,2}|${alt(TH)})\\s*(?:คน|ท่าน|ที่นั่ง|ที่)`), m => num(m[1])],
];

/* ---------- the rest ---------- */
const NAME_RULES = [
  /(?:我叫|我是|名字(?:是|写|寫)?[:：]?|姓名[:：]?|称呼[:：]?)\s*([^\s,，。.!！?？、]{1,20})/,
  /\b(?:my name is|under the name(?: of)?|name)\s*[:=]?\s+([a-z][a-z .'-]{0,30}?)(?=\s*(?:[,.!?;]|$|\bat\b|\bfor\b|\btomorrow\b|\btoday\b|\btonight\b))/i,
  /\b(?:nama saya|atas nama|nama)\s*[:=]?\s+([a-z][a-z .'-]{0,30}?)(?=\s*(?:[,.!?;]|$|\bjam\b|\buntuk\b|\besok\b))/i,
  /(?:ชื่อ|คุณ)\s*[:：]?\s*([^\s,]{1,30})/,
];
const PHONE = /(\+?\d[\d -]{7,16}\d)/;
const CODE = /\bMR[A-Z0-9]{6}\b/i;

/* blank out what one rule used so the next rule does not read it again */
function take(text, rules, extra) {
  let best = null;
  for (const [re, fn] of rules) {
    const m = text.match(re);
    if (!m) continue;
    const v = fn(m, ...extra);
    if (v === null || v === undefined || (typeof v === 'object' && (v.day === null || Number.isNaN(v.h) || v.h === null))) continue;
    if (!best || m.index < best.m.index) best = { m, v };
  }
  if (!best) return { v: null, text };
  const { m } = best;
  return { v: best.v, text: text.slice(0, m.index) + ' '.repeat(m[0].length) + text.slice(m.index + m[0].length) };
}

const INTENTS = [
  ['my', /我的订单|查订单|订单状态|我的单|\bmy (?:bookings?|orders?|reservations?)\b|\btempahan saya\b|การจองของฉัน|ดูการจอง/i],
  ['cancel', /取消|\bcancel\b|\bbatal|ยกเลิก/i],
  ['list', /有哪些店|能订(?:哪些|什么)|可以订(?:哪些|什么)|店的?列表|\b(?:which|what) (?:restaurants|places|shops)\b|\blist\b|\bsenarai\b|ร้านอะไร|มีร้านไหน/i],
  ['help', /帮助|怎么用|怎么订|\bhelp\b|\bhow (?:do|to)\b|\bbantuan\b|\bcara\b|ช่วยด้วย|วิธีใช้|ใช้ยังไง/i],
  ['hello', /^\s*(?:hi|hello|hey|你好|您好|哈喽|嗨|在吗|สวัสดี\S*|หวัดดี|hai|helo|salam|assalamualaikum|start)\s*[!！.。]*\s*$/i],
];
const LANG_WORDS = [['zh', /^(中文|华语|華語|chinese)$/i], ['en', /^(english|英文|英语)$/i], ['ms', /^(bahasa melayu|melayu|malay|bm)$/i], ['th', /^(ไทย|ภาษาไทย|thai)$/i]];

/* parse one message. opts: {today: 'YYYY-MM-DD', index: shopIndex(...)} */
export function parse(raw, opts) {
  const text0 = norm(raw).slice(0, 500);
  const out = { lang: null, shop: null, shops: [], day: null, eve: false, time: null, party: null, name: null, phone: null, code: null, intent: null, setLang: null };
  for (const [l, re] of LANG_WORDS) if (re.test(text0)) out.setLang = l;
  let text = text0;
  const code = text.match(CODE);
  if (code) { out.code = code[0].toUpperCase(); text = text.replace(code[0], ' '); }
  const hits = opts.index ? matchShops(text, opts.index) : [];
  out.shops = hits;
  if (hits.length && (hits.length === 1 || hits[0].score > hits[1].score)) out.shop = hits[0].id;
  if (hits.length) {
    /* take the name out so its letters and digits are not read as a time or a number */
    const a = norm(hits[0].alias);
    const i = text.toLowerCase().indexOf(a.toLowerCase());
    if (i >= 0) text = text.slice(0, i) + ' '.repeat(a.length) + text.slice(i + a.length);
  }
  out.lang = detectLang(text) || detectLang(text0);
  for (const [name, re] of INTENTS) if (re.test(text0)) { out.intent = name; break; }
  let r = take(text, NAME_RULES.map(re => [re, m => m[1].trim()]), []);
  out.name = r.v; text = r.text;
  r = take(text, [[PHONE, m => (m[1].replace(/\D/g, '').length >= 9 ? m[1].replace(/[ -]/g, '') : null)]], []);
  out.phone = r.v; text = r.text;
  r = take(text, DAY_RULES, [opts.today, out.lang]);
  if (r.v) { out.day = r.v.day; out.eve = !!r.v.eve; }
  text = r.text;
  r = take(text, TIME_RULES, []);
  if (r.v && r.v.h >= 0 && r.v.h <= 24 && r.v.m >= 0 && r.v.m < 60) out.time = { h: r.v.h % 24, m: r.v.m, ap: r.v.ap || (out.eve ? 'pm' : null) };
  text = r.text;
  r = take(text, PARTY_RULES, []);
  if (r.v >= 1 && r.v <= 99) out.party = r.v;
  text = r.text;
  out.rest = text.replace(/\s+/g, ' ').trim();
  return out;
}

/* which of a restaurant's eat times a parsed time means ("7" can be 07:00 or 19:00) */
export function pickSlot(time, slots) {
  if (!time) return null;
  const hm = (h, m) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  const cands = [];
  const { h, m, ap: a } = time;
  if (a === 'noon') cands.push(hm(h >= 1 && h <= 6 ? h + 12 : h, m)); /* "1 at midday" is 13:00 */
  else if (h > 12 || h === 0) cands.push(hm(h, m));
  else if (a === 'am') cands.push(hm(h === 12 ? 0 : h, m));
  else if (a === 'pm') cands.push(hm(h === 12 ? 12 : h + 12, m));
  else cands.push(hm(h, m), hm(h + 12, m));
  const exact = cands.find(c => slots.includes(c));
  return { want: exact || cands[cands.length > 1 && h < 7 ? 1 : 0], exact: !!exact };
}
