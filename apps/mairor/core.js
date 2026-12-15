/* MaiRor web app: data, words, addresses and actions shared by every page.
   The look lives in a direction module (views + stylesheet); this file never writes markup for a page. */
import { T, LANGS, LANG_NAME, LANG_SHORT, WEEK, MONTH } from './i18n.js?v=94680bda59';
import { refCode, refFresh } from './rules.js?v=94680bda59';
export { LANGS, LANG_NAME, LANG_SHORT };

const here = new URL('.', import.meta.url);
/* a release adds ?v=<version> to every file; whatever this file loads later carries the same */
const V = new URL(import.meta.url).search;
/* a pick's note in the page language: four-language data is { zh, en, ms, th }; a plain string is shown as it is */
export const tx = x => (!x ? '' : typeof x === 'string' ? x : x[S.lang] || x.en || x.zh || '');
/* A deep address (a place, an order) is not a file on the site: the site's "not found" page remembers it, sends the visitor
   here, and this puts the address back before anything else reads it. The part after # never leaves the browser. */
try {
  const kept = sessionStorage.getItem('dn.app.path');
  if (kept && kept.startsWith(here.pathname)) { sessionStorage.removeItem('dn.app.path'); history.replaceState(null, '', kept); }
} catch (e) { /* no storage: the visitor lands on the first page */ }
const HOST = location.hostname;
const LOCAL = HOST === 'localhost' || HOST === '127.0.0.1';
const LIVE = HOST === 'dinamics.dev';
const W = window.MAIROR || {};
const Q0 = new URLSearchParams(location.search);

export const CFG = {
  base: here.pathname,
  api: W.api || '',
  demo: !W.api || Q0.has('demo'),
  data: W.api ? W.api + '/d' : here.href + 'd',
  clean: LOCAL || LIVE,                 /* clean addresses (History API); elsewhere one plain word after # carries the page */
  xw: W.xw || 2,                        /* how many letters of the id name a details file */
  preview: !LIVE,
  bare: Q0.has('bare'),
  apps: W.apps || ((LOCAL || LIVE) ? '/apps' : 'https://dinamics.dev/apps'),
  hub: W.apps || (LOCAL ? '/apps/' : ''),      /* preview only: where the switch bar links for the page that lists every app */
};

/* ---------- small helpers ---------- */
const mem = {};      /* where the browser keeps nothing, this page still remembers until it is closed */
const store = {
  get(k) { try { const v = localStorage.getItem(k); if (v != null) return v; } catch (e) { /* no storage */ } return k in mem ? mem[k] : null; },
  set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) { /* no storage */ } },
};
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TZ = 7 * 3600;
export function bkk(epoch) {
  const d = new Date((epoch + TZ) * 1000), p = n => String(n).padStart(2, '0');
  return { day: `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`, hm: `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`, wd: d.getUTCDay() || 7 };
}
export const now = () => Math.floor(Date.now() / 1000);
function noon(day, plus = 0) {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d + plus, 12) / 1000 - TZ;
}
const dayAdd = (day, n) => bkk(noon(day, n)).day;
const wdOf = day => bkk(noon(day)).wd;

/* ---------- state ---------- */
function firstLang() {
  const q = Q0.get('lang'), s = store.get('mr.lang');
  if (LANGS.includes(q)) return q;
  if (LANGS.includes(s)) return s;
  for (const n of navigator.languages || [navigator.language || 'en']) {
    const c = n.toLowerCase();
    if (c.startsWith('zh')) return 'zh';
    if (c.startsWith('th')) return 'th';
    if (c.startsWith('ms') || c.startsWith('id')) return 'ms';
    if (c.startsWith('en')) return 'en';
  }
  return 'en';
}
/* one look since the direction was chosen (12-14): Bangkok at night */
const firstDir = () => 'c';
export const S = {
  lang: firstLang(), dir: firstDir(), route: { name: 'home' },
  find: { g: null, near: false, open: false, q: '', limit: 30, map: false },
  book: { id: null, step: 0, day: null, eat: null, party: 2, name: '', channel: 'web', contact: '', busy: false, err: '' },
  order: { ask: false, busy: false, err: '', manual: '', copied: false },
  /* 3g: Google's photos and hours for the shop on screen (kept only while this page is open), and the dish photo page */
  dish: { code: null, agree: false, busy: false, err: '', sent: 0 },
  langOpen: false,
};

/* ---------- words ---------- */
export function t(key, vars) {
  const row = T[key];
  if (!row) return key;
  let s = row[LANGS.indexOf(S.lang)];
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}
export const num = n => Number(n).toLocaleString('en-US');
export const thb = n => `<span class="mny"><span class="thb">฿</span><span class="num">${num(n)}</span></span>`;
export const thbText = n => '฿' + num(n);
export function dist(m) {
  const km = (m / 1000).toFixed(1);
  if (S.lang === 'zh') return m < 1000 ? `${m} 米` : `${km} 公里`;
  if (S.lang === 'th') return m < 1000 ? `${m} ม.` : `${km} กม.`;
  return m < 1000 ? `${m} m` : `${km} km`;
}
export function dayParts(day) {
  const [, m, d] = day.split('-').map(Number);
  const wd = wdOf(day);
  const today = bkk(now()).day;
  const rel = day === today ? t('today') : day === dayAdd(today, 1) ? t('tomorrow') : '';
  return { d, wd: WEEK[S.lang][wd - 1], mon: MONTH[S.lang][m - 1], rel };
}
export function dayLong(day) {
  const p = dayParts(day);
  if (S.lang === 'zh') return `${p.mon} ${p.d} 日 ${p.wd}`;
  return `${p.wd} ${p.d} ${p.mon}`;
}
export function hoursText(hr) {
  return (hr || []).map(h => {
    const d = h.d, wk = WEEK[S.lang];
    let days;
    if (d.length === 7) days = t('daily');
    else if (d.length > 1 && d.every((x, i) => i === 0 || x === d[i - 1] + 1)) days = wk[d[0] - 1] + (S.lang === 'zh' ? '至' : '–') + wk[d[d.length - 1] - 1];
    else days = d.map(x => wk[x - 1]).join(S.lang === 'zh' ? '、' : ', ');
    return { days, spans: h.t.map(([a, b]) => `${a}–${b}`) };
  });
}

/* ---------- addresses ---------- */
export function parse(rel) {
  const p = String(rel || '').split('?')[0].replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  if (p[0] === 'find') return { name: 'find', tab: ['queue', 'halal', 'all'].includes(p[1]) ? p[1] : 'queue', k: /^\d{1,2}$/.test(p[2] || '') ? Number(p[2]) : null };
  if (p[0] === 's' && p[1]) return p[2] === 'book' ? { name: 'book', id: p[1] } : { name: 'shop', id: p[1] };
  if (p[0] === 'o' && p[1]) return p[2] === 'dish' ? { name: 'dish', code: p[1] } : { name: 'order', code: p[1] };
  return { name: 'home' };
}
export const href = rel => (CFG.clean ? CFG.base + rel : '#' + (rel ? rel.replace(/\//g, '-') : 'home'));
export const go = rel => `href="${href(rel)}" data-go="${esc(rel)}"`;
function current() {
  if (CFG.clean) return location.pathname.startsWith(CFG.base) ? location.pathname.slice(CFG.base.length) : '';
  const h = location.hash.replace(/^#/, '');
  return h === 'home' ? '' : h.replace(/-/g, '/');
}
export function navigate(rel, replace) {
  if (CFG.clean) history[replace ? 'replaceState' : 'pushState'](null, '', CFG.base + rel);
  else if (replace) history.replaceState(null, '', href(rel)); else location.hash = href(rel);
  if (CFG.clean || replace) route(true);
}

/* ---------- data files ---------- */
const cache = new Map();
function once(key, make) {
  if (!cache.has(key)) cache.set(key, make().catch(e => { cache.delete(key); throw e; }));
  return cache.get(key);
}
async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw Object.assign(new Error('data'), { code: 'net' });
  return r.json();
}
const ver = () => once('ver', async () => (await getJson(CFG.data + '/current.json')).v);
const file = rel => once('f:' + rel, async () => getJson(`${CFG.data}/${await ver()}/${rel}`));
export const idx = () => file('idx.json');
export const picks = () => once('picks', async () => {
  const rows = (await file('picks.json')).rows;
  return { rows, by: new Map(rows.map(r => [r.id, r])) };
});
const rowObj = (r, k) => ({ id: r[0], name: r[1], c: r[2], la: r[3], lo: r[4], g: r[5], h: r[6], s: r[7], m: r[8], p: r[9], k });
export const district = k => once('a:' + k, async () => (await file(`a/${k}.json`)).rows.map(r => rowObj(r, k)));
export const halal = () => once('halal', async () => {
  const h = await file('halal.json');
  const obj = r => ({ id: r[0], k: r[1], name: r[2], c: r[3], la: r[4], lo: r[5], g: r[6], s: r[7], m: r[8], hb: r[9], h: 1, p: 0 });
  return { ok: h.ok.map(r => ({ ...obj(r), h: 2 })), y: h.y.map(obj) };
});
export async function detail(id) {
  const pk = (await picks()).by.get(id);
  if (/^p\d+$/.test(id)) return pk ? { pick: pk } : null;
  const bucket = await file(`x/${id.slice(0, CFG.xw)}.json`);
  return bucket[id] ? { base: bucket[id], pick: pk || null } : null;
}

/* ---------- back end (or its stand-in for previews) ---------- */
let demoApi = null, demoOnce = null;
/* one stand-in for the whole page: two calls at the same moment must not each make their own (they would not share orders or photos) */
async function backend() {
  if (!CFG.demo) return null;
  return (demoOnce ||= import('./demo.js' + V).then(m => (demoApi = m.make({ data: CFG.data, ver, picks }))));
}
async function call(method, path, body, key, extra = {}) {
  const demo = await backend();
  if (demo) return demo.call(method, path, body, key, extra);
  let r;
  const raw = body instanceof Blob;
  try {
    r = await fetch(CFG.api + path, { method, headers: { ...(body ? { 'content-type': raw ? body.type : 'application/json' } : {}), ...(key ? { 'x-key': key } : {}), ...extra }, body: raw ? body : body ? JSON.stringify(body) : undefined });
  } catch (e) { throw Object.assign(new Error('net'), { code: 'net' }); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw Object.assign(new Error(j.error || 'server'), { code: j.error || 'server', status: r.status });
  return j;
}
export const api = {
  shops: () => once('shops', async () => { const j = await call('GET', '/api/shops'); return new Map(j.shops.map(s => [s.id, s])); }),
  health: () => once('health', () => call('GET', '/api/health')),
  avail: (id, day) => call('GET', `/api/shops/${id}/avail?day=${day}`),
  create: b => call('POST', '/api/orders', b),
  ref: code => call('POST', '/api/ref', { code }),
  order: (code, key) => call('GET', `/api/orders/${code}`, null, key),
  pay: (code, key, method) => call('POST', `/api/orders/${code}/pay`, { method }, key),
  cancel: (code, key) => call('POST', `/api/orders/${code}/cancel`, {}, key),
  rate: (code, key, stars) => call('POST', `/api/orders/${code}/rate`, { stars }, key),
  photo: id => (CFG.demo ? demoApi.photo(id) : `${CFG.api}/api/p/${id}`),
  /* 3g */
  info: id => call('GET', `/api/shops/${id}/info`),
  dishState: (code, h) => call('GET', `/api/orders/${code}/dish`, null, null, h),
  dishSend: (code, a, blob) => call('POST', `/api/orders/${code}/dish?consent=1`, blob, a.key, a.h),
  dishUrl: id => (CFG.demo ? demoApi.dishPhoto(id) : `${CFG.api}/api/dp/${id}`),
};
const shopsSafe = () => api.shops().catch(() => new Map());

/* ---------- one shape for a place, whatever file it came from ---------- */
function nameOf(o) {
  const L = S.lang;
  if (o.pick) {
    const p = o.pick;
    const main = L === 'zh' ? (p.zh || p.en) : L === 'th' ? (p.th || p.en) : p.en;
    return { main, sub: L === 'th' ? p.en : (p.th || '') };
  }
  const b = o.base;
  const main = L === 'zh' ? (b.zh || b.lt || b.n) : L === 'th' ? (b.th || b.n) : (b.lt || b.n);
  const sub = L === 'th' ? (b.lt && b.lt !== main ? b.lt : '') : (b.th && b.th !== main ? b.th : '');
  return { main, sub };
}
function stationOf(ix, i, m) {
  const s = ix.s[i];
  if (!s) return null;
  const sys = ix.sys[s.sys];
  return { name: S.lang === 'th' ? s.th : s.en, sys: sys.id === 'RAIL' ? sys[S.lang] : sys.id, sysName: sys[S.lang], m, la: s.la, lo: s.lo,
    lines: (s.l || []).map(id => ix.ln.find(l => l.id === id)).filter(Boolean).map(l => ({ id: l.id, name: l[S.lang], c: l.c })) };
}
const kName = (ix, k) => (k >= 0 && ix.k[k] ? (ix.k[k][S.lang] || ix.k[k].en) : '');
const MI = { star: 'b_star', bib: 'b_bib', bibnew: 'b_bib', sel: 'b_sel' };

/* a row of a list (district shard, halal list or pick) -> what a card shows */
function card(ix, shops, r, pk) {
  const open = shops.get(r.id);
  if (pk) {
    const n = nameOf({ pick: pk });
    return { id: pk.id, name: n.main, sub: n.sub, cat: pk.cat[S.lang] || '', k: kName(ix, pk.k), st: pk.s != null ? stationOf(ix, pk.s, pk.m) : null,
      h: pk.h, hb: '', pick: pk.no, mi: MI[pk.mi] ? t(MI[pk.mi]) : '', q: pk.q, open: open && open.status === 'on' ? open : null, la: pk.la, lo: pk.lo, price: pk.pr };
  }
  return { id: r.id, name: r.name, sub: '', cat: ix.c[r.c][S.lang], k: kName(ix, r.k), st: stationOf(ix, r.s, r.m), h: r.h, hb: r.hb || '',
    pick: r.p, mi: '', q: '', open: open && open.status === 'on' ? open : null, la: r.la, lo: r.lo, g: r.g, price: '' };
}

/* ---------- what each page needs ---------- */
const QRANK = { cand: 0, field: 1, browse: 2, noneed: 3, refuse: 4 };
async function homeVM() {
  const [ix, pk, shops] = await Promise.all([idx(), picks(), shopsSafe()]);
  const cards = pk.rows.map(p => card(ix, shops, { id: p.id }, p));
  const open = cards.filter(c => c.open);
  const queue = cards.filter(c => !c.open && c.q === 'cand' && c.la != null).slice(0, 8);
  const any = [...shops.values()].find(s => s.price) || {};
  return { n: ix.n, open, queue, picks: pk.rows, night: any.night_price || 300, prices: { A: 990, B: 1390, C: 2990 }, shops };
}
async function findVM(r) {
  const [ix, pk, shops] = await Promise.all([idx(), picks(), shopsSafe()]);
  const F = S.find, q = F.q.trim().toLowerCase();
  const hit = c => !q || (c.name + ' ' + c.sub).toLowerCase().includes(q);
  const base = { tab: r.tab, k: r.k, ix, n: ix.n, districts: ix.k.map((d, i) => ({ i, name: d[S.lang] || d.en, n: d.n.reduce((a, b) => a + b, 0), y: d.y })), groups: ix.g.map((g, i) => ({ i, name: g[S.lang] })) };
  if (r.tab === 'queue') {
    let cards = pk.rows.map(p => card(ix, shops, { id: p.id }, p)).filter(c => (r.k == null || pk.by.get(c.id).k === r.k) && (!F.open || c.open) && hit(c));
    cards.sort((a, b) => (b.open ? 1 : 0) - (a.open ? 1 : 0) || QRANK[a.q] - QRANK[b.q] || a.pick - b.pick);
    return { ...base, total: cards.length, rows: cards.slice(0, F.limit), all: cards };
  }
  if (r.tab === 'halal') {
    const h = await halal();
    const y = h.y.filter(x => r.k == null || x.k === r.k).map(x => card(ix, shops, x)).filter(hit);
    return { ...base, ok: h.ok.map(x => card(ix, shops, x)), total: y.length, rows: y.slice(0, F.limit), all: y };
  }
  if (r.k == null) return { ...base, total: 0, rows: [], all: [], needDistrict: true };
  const rows = (await district(r.k)).filter(x => (F.g == null || ix.c[x.c].g === F.g) && (!F.near || x.m <= 500));
  const cards = rows.map(x => card(ix, shops, x, x.p ? pk.rows[x.p - 1] : null)).filter(hit);
  return { ...base, total: cards.length, rows: cards.slice(0, F.limit), all: cards };
}
async function shopVM(id) {
  const [ix, shops, d, inf] = await Promise.all([idx(), shopsSafe(), detail(id), once('info:' + id, () => api.info(id)).catch(() => null)]);
  if (!d) return { missing: true };
  const ownHours = inf && inf.own && inf.own.hours ? inf.own.hours : null;
  const b = d.base, p = d.pick, n = nameOf(d);
  const o = shops.get(id);
  const st = b ? stationOf(ix, b.s, b.m) : (p.s != null ? stationOf(ix, p.s, p.m) : null);
  return {
    id, name: n.main, sub: n.sub, cat: p ? p.cat[S.lang] : ix.c[b.c][S.lang], k: kName(ix, b ? b.k : p.k), kIndex: b ? b.k : p.k,
    addr: b ? [b.ad, b.kw, b.pc].filter(Boolean).join(' ') : (p.ad || ''), st, la: b ? b.la : p.la, lo: b ? b.lo : p.lo,
    hours: hoursText(p && p.hr && p.hr.length ? p.hr : ownHours || []), hoursSrc: p && p.hr && p.hr.length ? tx(p.hs) : ownHours ? t('own_hours_src') : '',
    own: inf ? inf.own.photos.map(x => ({ url: api.dishUrl(x.id), day: bkk(x.at).day })) : [], pid: inf ? inf.pid : null, qn: (b && (b.th || b.n)) || (p && (p.th || p.en)) || n.main, dishes: p ? p.di : [], price: p ? p.pr : '', mi: p && MI[p.mi] ? t(MI[p.mi]) : '',
    h: b ? b.h : 0, hb: b ? b.hb : '', phone: (b && b.ph) || (p && p.ph) || '', web: b ? b.w : '', fb: (b && b.fb) || (p && p.fb) || '',
    pick: p ? p.no : 0, q: p ? p.q : '', qs: p ? tx(p.qs) : '', bk: p ? p.bk : '', src: p ? tx(p.src) : '', chk: p ? p.chk : ix.built,
    open: o && o.status === 'on' ? o : null, paused: !!(o && o.status === 'paused'), geo: ix.geo,
  };
}
async function bookVM(id) {
  const shop = await shopVM(id);
  if (shop.missing || !shop.open) return { shop, closed: true };
  const B = S.book, today = bkk(now()).day;
  if (B.id !== id) Object.assign(B, { id, step: 0, day: null, eat: null, err: '' });
  const days = Array.from({ length: 15 }, (_, i) => dayAdd(today, i)).filter(d => shop.open.days.includes(String(wdOf(d))) && !shop.open.closed.includes(d));
  /* nothing is chosen for the guest: the first question waits for a tap */
  if (B.day && !days.includes(B.day)) B.day = null;
  const av = B.day ? await api.avail(id, B.day) : { slots: [] };
  const slot = av.slots.find(s => s.eat === B.eat && s.ok) || null;
  if (!slot) B.eat = null;
  B.party = Math.min(Math.max(1, B.party), shop.open.max_party);
  /* a later question only once the earlier ones are answered (a slot taken meanwhile sends the guest back to the times) */
  B.step = Math.max(0, Math.min(B.step, !B.day ? 0 : !slot ? 1 : B.name.trim() && B.contact.trim() ? 4 : 3));
  const base = slot ? slot.price - (slot.night ? shop.open.night_price : 0) : shop.open.price;
  return { shop, days, day: B.day, step: B.step, slots: av.slots, slot, party: B.party, form: B, sum: slot ? { base, night: slot.night ? shop.open.night_price : 0, total: slot.price, qStart: slot.q_start } : null, hold: 32 };
}
const STEPS = ['paid', 'assigned', 'queuing', 'ready', 'seated'];
async function orderVM(code) {
  const key = store.get('mr.k.' + code);
  if (!key) return { missing: true, code };
  let j, card = false;
  try { j = await api.order(code, key); } catch (e) { return e.code === 'net' ? { offline: true, code } : { missing: true, code }; }
  try { card = !!(await api.health()).stripe; } catch (e) { /* card payments stay hidden */ }
  const o = j.order, shop = await shopVM(o.shop).catch(() => ({ missing: true }));
  const st = o.status === 'accepted' ? 'assigned' : o.status;
  const at = STEPS.indexOf(st);
  const last = kind => [...j.events].reverse().find(e => e.kind === kind);
  const photos = j.events.filter(e => e.photo).map(e => ({ kind: e.kind, url: api.photo(e.photo), at: bkk(e.at).hm }));
  return {
    code, key, o, shop, st, steps: STEPS.map((s, i) => ({ id: s, done: at > i || st === 'seated', now: at === i && st !== 'seated' })), stepAt: at,
    events: j.events.map(e => ({ ...e, hm: bkk(e.at).hm, day: bkk(e.at).day })), photos, ticket: photos.find(p => p.kind === 'arrive' || p.kind === 'progress') || null,
    qStart: bkk(o.q_start).hm, holdUntil: bkk(o.hold_until).hm, refund: (last('refund') || {}).data, pay: { stripe: card, manual: true },
    canCancel: ['hold', 'paid', 'assigned', 'accepted', 'queuing', 'ready'].includes(o.status), canRate: o.status === 'seated' && !o.rating,
    dish: o.dish || null,
  };
}
/* 3g: dish photos after the meal. From the order page the booking key opens it; from a chat, the link's own token */
const dishAuth = code => { const k = store.get('mr.k.' + code); if (k) return { key: k, h: {} }; const d = store.get('mr.d.' + code); return d ? { key: null, h: { 'x-dish': d } } : null; };
async function dishVM(code) {
  const a = dishAuth(code);
  if (!a) return { missing: true, code };
  if (S.dish.code !== code) Object.assign(S.dish, { code, agree: false, busy: false, err: '', sent: 0 });
  let j;
  try { j = a.key ? (await api.order(code, a.key)).order : await api.dishState(code, a.h); }
  catch (e) { return e.code === 'net' ? { offline: true, code } : { missing: true, code }; }
  const dish = j.dish;
  const shop = await shopVM(j.shop).catch(() => ({ missing: true }));
  return { code, shop, dish, items: dish ? dish.items.map(x => ({ ...x, url: x.status !== 'no' ? api.dishUrl(x.id) : null })) : [], form: S.dish, back: !!a.key };
}

/* ---------- drawing ---------- */
let D = null, root = null, lastOrder = '', bookAt = '';
export const ctx = () => ({ S, CFG, t, esc, thb, thbText, num, dist, dayParts, dayLong, href, go, LANGS, LANG_NAME, LANG_SHORT });
async function loadDir(id) {
  const mod = (await import(`./${id}.js${V}`)).default;
  let link = document.getElementById('dir-css');
  if (!link) { link = document.createElement('link'); link.rel = 'stylesheet'; link.id = 'dir-css'; document.head.appendChild(link); }
  await new Promise(done => { link.onload = link.onerror = done; link.href = new URL(`./${id}.css${V}`, here).href; });
  document.documentElement.dataset.dir = id;
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.content = mod.theme;
  const ico = document.querySelector('link[rel=icon]');
  if (ico) ico.href = new URL(`./img/icon-${id}.svg${V}`, here).href;
  return mod;
}
const TITLE = { home: 'h1b', find: 'find_t', shop: '', book: 'cta_book', order: 'o_code', dish: 'dish_t' };
let seq = 0;
/* Preview only: the switch sits just above whatever the page itself keeps at the bottom of the screen (also when that appears later, on scrolling),
   and the page ends a little later so nothing hides behind it. */
let pvWatch = null;
function placePreviewBar(root) {
  const pv = root.querySelector('.pv'), html = document.documentElement;
  if (pvWatch) { pvWatch.disconnect(); pvWatch = null; }
  if (!pv) { html.style.removeProperty('--pvh'); return; }
  const lows = [...root.querySelectorAll('.bar, .fab')];
  const put = () => {
    const low = lows.map(e => { const r = e.getBoundingClientRect(); return r.height && getComputedStyle(e).position === 'fixed' ? innerHeight - r.top : 0; }).filter(v => v > 0 && v < 200);
    pv.style.bottom = (12 + (low.length ? Math.max(...low) : 0)) + 'px';
  };
  put(); html.style.setProperty('--pvh', (pv.offsetHeight + 24) + 'px');
  if (lows.length && 'MutationObserver' in window) { pvWatch = new MutationObserver(put); lows.forEach(e => pvWatch.observe(e, { attributes: true, attributeFilter: ['hidden', 'class'] })); }
}

async function draw() {
  const my = ++seq, r = S.route;
  document.documentElement.lang = S.lang === 'zh' ? 'zh-Hans' : S.lang;
  let vm;
  try {
    vm = r.name === 'find' ? await findVM(r) : r.name === 'shop' ? await shopVM(r.id) : r.name === 'book' ? await bookVM(r.id) : r.name === 'order' ? await orderVM(r.code) : r.name === 'dish' ? await dishVM(r.code) : await homeVM();
  } catch (e) { vm = { failed: true, code: e.code || 'net' }; }
  if (my !== seq) return;
  if (D.before) D.before(r, root);
  root.innerHTML = vm.failed ? D.views.fail(vm) : D.views[r.name](vm);
  root.dataset.page = r.name;
  const name = r.name === 'shop' && vm.name ? vm.name : t(TITLE[r.name] || 'h1b');
  document.title = r.name === 'home' ? `MaiRor · ${t('h1a')}${t('h1b')}` : `${name} · MaiRor`;
  if (D.after) D.after(r, vm, root);
  if (r.name === 'book' && !vm.failed && !vm.closed) {
    const at = `${S.book.id}:${vm.step}`, h = root.querySelector('[data-step-h]');
    if (bookAt && bookAt !== at && h) { const top = root.querySelector('.bkw') || h; if (top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }); }
    bookAt = at;
  } else bookAt = '';
  placePreviewBar(root);
  if (r.name === 'order') lastOrder = JSON.stringify([vm.o, (vm.events || []).length]);
  document.documentElement.dataset.ready = '1';
}
/* Booking: every question is its own entry in the browser's history, so the phone's back key goes to the question before
   (and from the first one back to the place). The address does not change. */
const bkState = () => (history.state && history.state.bk != null && history.state.id === S.book.id ? history.state.bk : null);
function toStep(n) {
  const B = S.book, cur = B.step;
  B.err = '';
  if (n > cur) { B.step = n; history.pushState({ bk: n, id: B.id }, '', location.href); return draw(); }
  if (n < cur && bkState() === cur) return history.go(n - cur);      /* the popstate below draws the earlier question */
  B.step = n; history.replaceState({ bk: n, id: B.id }, '', location.href); draw();
}
function bkPop() {
  if (S.route.name !== 'book' || parse(current()).name !== 'book') return false;
  const n = bkState();
  if (n == null) return false;
  S.book.step = n; S.book.err = ''; draw();
  return true;
}
async function route(scroll) {
  S.route = parse(current());
  if (S.route.name === 'book') {
    if (S.book.id !== S.route.id) Object.assign(S.book, { id: S.route.id, step: 0, day: null, eat: null, err: '' });
    const n = bkState();
    if (n != null) S.book.step = n; else history.replaceState({ bk: S.book.step, id: S.book.id }, '', location.href);
  }
  S.find.limit = 30; S.order.ask = false; S.order.err = ''; S.langOpen = false;
  if (S.route.name === 'order') takeKey();
  if (S.route.name === 'dish') takeDish();
  await draw();
  if (scroll) window.scrollTo(0, 0);
  watch();
}
/* the key of an order arrives after # (or ?k= when # carries the page); it is kept on this device and the address is cleaned */
function takeKey() {
  const code = S.route.code;
  const key = CFG.clean ? location.hash.slice(1) : '';
  if (/^[A-Za-z0-9_-]{8,64}$/.test(key)) {
    store.set('mr.k.' + code, key); store.set('mr.last', code);
    history.replaceState(null, '', CFG.base + 'o/' + code + location.search.replace(/[?&]paid=1/, ''));
  }
}
/* the chat link for dish photos carries its token after #: kept on this phone, the address cleaned */
function takeDish() {
  const code = S.route.code, tok = CFG.clean ? location.hash.slice(1) : '';
  if (/^[0-9a-f]{16}$/.test(tok)) { store.set('mr.d.' + code, tok); history.replaceState(null, '', CFG.base + 'o/' + code + '/dish'); }
}
export const orderLink = (code, key) => `${location.origin}${CFG.base}o/${code}#${key}`;

/* an open order page follows the queue by itself */
let timer = 0;
function watch() {
  clearInterval(timer);
  if (S.route.name !== 'order') return;
  timer = setInterval(refreshOrder, CFG.demo ? 1500 : 5000);
}
async function refreshOrder() {
  if (S.route.name !== 'order' || document.hidden || S.order.ask || S.order.busy) return;
  const vm = await orderVM(S.route.code).catch(() => null);
  if (!vm || vm.missing || vm.offline || S.route.name !== 'order') return;
  const sig = JSON.stringify([vm.o, vm.events.length]);
  if (sig !== lastOrder) draw();
}
/* coming back from another app or tab (paying by card, a maps app): bring the page up to date at once */
let lastWake = 0, wasHidden = false;
function wake(force) {
  const n = Date.now();
  if (!force && n - lastWake < 500) return;
  lastWake = n;
  if (S.route.name === 'order') { lastOrder = ''; refreshOrder(); }
  if (S.route.name === 'book') { cache.delete('shops'); draw(); }
}

/* ---------- actions ---------- */
const ERR = { full: 'e_full', fields: 'e_fields', phone: 'e_phone', too_soon: 'e_too_soon', too_many_holds: 'e_holds', net: 'e_net' };
const errText = e => t(ERR[e.code] || 'e_generic');
const ACT = {
  lang(v) { S.lang = v; S.langOpen = false; store.set('mr.lang', v); draw(); },
  langs() { S.langOpen = !S.langOpen; draw(); },
  group(v) { S.find.g = v === '' ? null : Number(v); S.find.limit = 30; draw(); },
  near() { S.find.near = !S.find.near; S.find.limit = 30; draw(); },
  onlyopen() { S.find.open = !S.find.open; S.find.limit = 30; draw(); },
  more() { S.find.limit += 30; draw(); },
  map() { S.find.map = !S.find.map; draw(); },
  day(v) { Object.assign(S.book, { day: v, eat: null }); toStep(1); },
  slot(v) { S.book.eat = v; toStep(2); },
  bstep(v) {
    const B = S.book, n = Number(v);
    if (n === 4 && (!B.name.trim() || !B.contact.trim())) { B.err = t('e_fields'); return draw(); }
    toStep(n);
  },
  party(v) { S.book.party += Number(v); draw(); },
  channel(v) { S.book.channel = v; draw(); },
  async submit() {
    const B = S.book;
    if (B.busy || !B.eat) return;
    if (!B.name.trim() || !B.contact.trim()) { B.err = t('e_fields'); return draw(); }
    B.busy = true; B.err = ''; draw();
    try {
      const j = await api.create({ shop: B.id, day: B.day, eat: B.eat, party: B.party, name: B.name.trim(), channel: B.channel, contact: B.contact.trim(), phone: B.channel === 'web' ? B.contact.trim() : '', lang: S.lang, ref: refNow() });
      store.set('mr.k.' + j.code, j.key); store.set('mr.last', j.code);
      B.busy = false; B.eat = null;
      navigate('o/' + j.code);
    } catch (e) { B.busy = false; B.err = errText(e); cache.delete('shops'); draw(); }
  },
  async pay(v) {
    const O = S.order, code = S.route.code, key = store.get('mr.k.' + code);
    if (O.busy) return;
    O.busy = true; O.err = ''; draw();
    try {
      const j = await api.pay(code, key, v);
      O.busy = false;
      if (j.url) { location.href = j.url; return; }
      O.manual = j.text || ' ';
    } catch (e) { O.busy = false; O.err = errText(e); }
    lastOrder = ''; draw();
  },
  cancelask() { S.order.ask = true; draw(); },
  cancelno() { S.order.ask = false; draw(); },
  async cancelyes() {
    const O = S.order, code = S.route.code;
    O.busy = true; draw();
    try { await api.cancel(code, store.get('mr.k.' + code)); } catch (e) { O.err = errText(e); }
    O.busy = false; O.ask = false; lastOrder = ''; draw();
  },
  async rate(v) {
    const code = S.route.code;
    try { await api.rate(code, store.get('mr.k.' + code), Number(v)); } catch (e) { S.order.err = errText(e); }
    lastOrder = ''; draw();
  },
  async copy() {
    const code = S.route.code;
    try { await navigator.clipboard.writeText(orderLink(code, store.get('mr.k.' + code))); S.order.copied = true; draw(); setTimeout(() => { S.order.copied = false; if (S.route.name === 'order') draw(); }, 1800); } catch (e) { /* clipboard not allowed */ }
  },
  retry() { cache.clear(); draw(); },
  dagree() { S.dish.agree = !S.dish.agree; S.dish.err = ''; draw(); },
};
/* a photo from the phone, made small enough for the back end (400 KB): long side 1600 px, then lower quality until it fits */
async function shrink(file) {
  const img = await createImageBitmap(file).catch(() => null);
  if (!img) throw Object.assign(new Error('photo'), { code: 'photo_type' });
  let side = 1600;
  for (let i = 0; i < 8; i++) {
    const k = Math.min(1, side / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', i < 4 ? 0.82 - i * 0.08 : 0.6));
    if (b && b.size <= 390000) return b;
    side = Math.round(side * 0.8);
  }
  throw Object.assign(new Error('photo'), { code: 'photo_size' });
}
async function dishFile(el) {
  const f = el.files && el.files[0], D = S.dish, code = S.route.code, a = dishAuth(code);
  el.value = '';
  if (!f || !a || D.busy) return;
  if (!D.agree) { D.err = t('dish_e_agree'); return draw(); }
  D.busy = true; D.err = ''; draw();
  try {
    const blob = await shrink(f);
    await api.dishSend(code, a, blob);
    D.sent++;
  } catch (e) { D.err = e.code === 'enough' ? t('dish_enough') : e.code === 'too_late' ? t('dish_late') : e.code === 'net' ? t('e_net') : t('dish_e_send'); }
  D.busy = false; draw();
}
function onClick(e) {
  const a = e.target.closest('[data-go]');
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
    if (CFG.clean) { e.preventDefault(); navigate(a.dataset.go); }
    return;
  }
  const jump = e.target.closest('a[href^="#"]');       /* a link to a part of this page: scroll there, the address stays */
  if (jump && !jump.dataset.go) {
    const to = document.getElementById(jump.getAttribute('href').slice(1));
    if (to) { e.preventDefault(); to.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
    return;
  }
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled || b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
  const [name, ...rest] = b.dataset.act.split(':');
  if (ACT[name]) { e.preventDefault(); ACT[name](rest.join(':')); }
}
function onKey(e) {
  const el = e.target;
  if (e.key !== 'Enter' || !el.dataset || !el.dataset.enter || e.isComposing) return;
  const [name, ...rest] = el.dataset.enter.split(':');
  if (ACT[name]) { e.preventDefault(); ACT[name](rest.join(':')); }
}
let typing = 0;
function onInput(e) {
  const el = e.target, k = el.dataset.in;
  if (!k) return;
  if (k === 'name' || k === 'contact') { S.book[k] = el.value; return; }
  if (k === 'q') { S.find.q = el.value; clearTimeout(typing); typing = setTimeout(() => { S.find.limit = 30; drawKeepFocus(); }, 220); }
}
function onChange(e) {
  const el = e.target;
  if (el.dataset.act === 'dishfile') return dishFile(el);
  if (el.dataset.act === 'dagree') return ACT.dagree();
  if (el.dataset.act === 'district') navigate(`find/${S.route.tab || 'all'}${el.value === '' ? '' : '/' + el.value}`);
  else if (el.dataset.act === 'group') ACT.group(el.value);
}
async function drawKeepFocus() {
  const el = document.activeElement, k = el && el.dataset ? el.dataset.in : null, pos = el && el.selectionStart;
  await draw();
  if (k) { const n = root.querySelector(`[data-in="${k}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* not a text field */ } } }
}
/* a promoter's link (?r=CODE): the code stays on this phone for 30 days and goes with the next booking; a newer link wins.
   An unknown or stopped code is not kept. The address is cleaned either way. */
function takeRef() {
  if (!Q0.has('r')) return;
  const c = refCode(Q0.get('r'));
  const keep = new URLSearchParams(location.search); keep.delete('r');
  history.replaceState(history.state, '', location.pathname + (keep.toString() ? '?' + keep : '') + location.hash);
  if (!c) return;
  const save = () => store.set('mr.ref', JSON.stringify({ c, at: now() }));
  api.ref(c).then(save, e => { if (e.code === 'net' || e.code === 'server') save(); });
}
export function refNow() {
  try { const x = JSON.parse(store.get('mr.ref') || 'null'); return x && refCode(x.c) && refFresh(x.at, now()) ? x.c : ''; } catch (e) { return ''; }
}
export const lastOrderCode = () => { const c = store.get('mr.last'); return c && store.get('mr.k.' + c) ? c : ''; };

/* ---------- start ---------- */
export async function start(el) {
  root = el;
  takeRef();
  if (CFG.clean && Q0.has('lang')) { store.set('mr.lang', S.lang); }
  if (CFG.clean && (Q0.has('lang') || Q0.has('d'))) {
    const keep = new URLSearchParams(location.search); keep.delete('lang'); keep.delete('d');
    history.replaceState(null, '', location.pathname + (keep.toString() ? '?' + keep : '') + location.hash);
  }
  D = await loadDir(S.dir);
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('keydown', onKey);
  document.addEventListener('change', onChange);
  window.addEventListener('popstate', () => { if (!bkPop() && CFG.clean) route(false); });
  if (!CFG.clean) window.addEventListener('hashchange', () => route(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { wasHidden = true; return; } wake(wasHidden); wasHidden = false; });
  window.addEventListener('pageshow', e => wake(!!(e && e.persisted)));
  if (CFG.preview && !CFG.bare) window.addEventListener('resize', () => placePreviewBar(root));
  window.addEventListener('focus', () => wake(false));
  await route(false);
}
