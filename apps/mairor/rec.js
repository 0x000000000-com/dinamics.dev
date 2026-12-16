/* MaiRor recommendations (2026-12-16, R1). One file for the pages, the preview stand-in and the chat bots: the same bytes
   everywhere (test/same.test.mjs). Pure functions only: nothing here reads storage, the clock or the network.

   What DSJ settled (plan v0.3): two kinds of places, ranked and shown apart: A = queue places (the ones we can queue for,
   bookable first), B = ordinary good places that need no queue. Three optional questions on first visit (what to eat,
   budget, anything not eaten). The places a visitor looked at stay on the phone and the ranking is worked out there.
   A guest who booked has the shareable part of the answers kept with the booking contact, so the chat bot can suggest one
   place the day after the meal. "Booked A, also booked B" waits for 500 seated tables (the server switches it on).
   The page never says why a place is suggested.

   Places are "items": { id, kind 'A'|'B', g group index, c category key, k district, la/lo (ints, as the data files),
   h halal mark 0/1/2, pl price marks 0-4, mi Michelin mark, q queue status, grade 0-3 (base list) or null, chain 0-2,
   open (bookable now), tier 'A'|'B'|'C'|'', boost -1/0/1 (from our own ratings), beef, spicy }. */

export const REC_V = 1;
/* the answers people can give (the filter groups of the site data, idx.g ids) */
export const EAT = ['thai', 'noodle', 'seafood', 'hotpot', 'chinese', 'japkor', 'asian', 'indme', 'western', 'cafe', 'quick', 'buffet', 'veg', 'other'];
/* per person: 0 = any, 1 = up to ฿100, 2 = ฿100-500, 3 = over ฿500 */
export const BUDGETS = [0, 1, 2, 3];
export const AVOID = ['pork', 'halal', 'veg', 'seafood', 'beef', 'spicy'];
/* the only answers that ever leave the phone: the others can tell a person's religion or health (Thai PDPA sensitive data) */
export const AVOID_SHARED = ['seafood', 'spicy'];
export const SEEN_MAX = 80;
const DAY = 86400;

/* ---------- facts about categories (base list codes and pick categories) ---------- */
const NOT_FOOD = new Set(['internet_cafe']);
const VEG_CATS = new Set(['vegan_restaurant', 'vegetarian_restaurant', 'salad_bar', 'health_food_restaurant', 'gluten_free_restaurant', 'p:Vegan']);
const BEEF_CATS = new Set(['steakhouse']);
const SPICY_CATS = new Set(['p:Isan', 'p:Southern Thai']);
/* a typical price for a kind of place, where the kind says it (1 cheap, 3 dear); 0 = the kind says nothing */
const CAT_PL = {
  food_truck_stand: 1, ramen_restaurant: 1, food_court: 1, cafeteria: 1, diner: 1, fast_food_restaurant: 1, chicken_restaurant: 1,
  bubble_tea_shop: 1, delicatessen: 1, hot_dog_restaurant: 1, sandwich_shop: 1, donut_shop: 1,
  french_restaurant: 3, molecular_gastronomy_restaurant: 3, fondue_restaurant: 3, brasserie: 3, european_restaurant: 3, steakhouse: 3,
};
const MI = { star: 0.25, bib: 0.2, bibnew: 0.15, sel: 0.1 };
const GRADE = [0.7, 0.58, 0.42, 0.3];
const CHAIN = [1, 0.85, 0.5];
/* weights of the four parts, per kind; closeness halves in about D*0.69 metres */
const W = { A: { taste: 0.4, near: 0.12, quality: 0.33, fit: 0.15 }, B: { taste: 0.36, near: 0.3, quality: 0.24, fit: 0.1 } };
const D = { A: 6000, B: 1500 };
const QUEUE = new Set(['cand', 'field']);

/* metres between two places given as data ints ((deg - 13 or 100) * 1e5), the same flat formula the data build uses */
export function metres(a, b) {
  if (!a || !b || a.la == null || b.la == null) return null;
  return Math.hypot((a.lo - b.lo) * 1.11320 * Math.cos(13.75 * Math.PI / 180), (a.la - b.la) * 1.10570);
}

/* ---------- items from the site data ---------- */
/* EAT lists the groups in the order of idx.g (cats4.GROUPS), so a group's place in EAT is its index in the data */
/* a pick (picks.json row); shop = its row from /api/shops when the place takes bookings, else null */
export function fromPick(p, shop, boost = 0) {
  if (!p || p.q === 'refuse') return null;
  const open = !!(shop && shop.status === 'on');
  const zh = (p.di || []).map(d => d.zh || '').join(' ');
  const c = 'p:' + ((p.cat && p.cat.en) || '');
  return {
    id: p.id, kind: open || QUEUE.has(p.q) ? 'A' : 'B', g: Number.isInteger(p.g) ? p.g : -1, c, k: p.k == null ? -1 : p.k,
    la: p.la == null ? null : p.la, lo: p.lo == null ? null : p.lo, h: p.h || 0, pl: p.pl || 0, mi: p.mi || '', q: p.q || '',
    grade: null, chain: 0, pick: true, open, tier: open ? shop.tier || '' : '', boost,
    beef: BEEF_CATS.has(c) || /牛/.test(zh), spicy: SPICY_CATS.has(c) || /麻辣|冬阴/.test(zh),
  };
}
/* a row of a district list (core.js rowObj: id, c, la, lo, g = grade, h, k, chain) */
export function fromRow(r, ix, shop = null, boost = 0) {
  const cat = ix.c[r.c];
  if (!cat || NOT_FOOD.has(cat.id)) return null;
  const open = !!(shop && shop.status === 'on');
  return {
    id: r.id, kind: open ? 'A' : 'B', g: cat.g, c: cat.id, k: r.k == null ? -1 : r.k, la: r.la, lo: r.lo, h: r.h || 0,
    pl: CAT_PL[cat.id] || 0, mi: '', q: '', grade: r.g == null ? null : r.g, chain: r.chain || 0, pick: false, open,
    tier: open ? shop.tier || '' : '', boost, beef: BEEF_CATS.has(cat.id), spicy: SPICY_CATS.has(cat.id),
  };
}
/* a place's details file entry (x/<id>.json) when only that is at hand (a bookable place that is not a pick) */
export const fromDetail = (id, x, ix, shop, boost) => (x ? fromRow({ id, c: x.c, la: x.la, lo: x.lo, g: x.g, h: x.h, k: x.k, chain: 0 }, ix, shop, boost) : null);

/* ---------- what the phone keeps ---------- */
export function tasteIn(x) {
  const t = x && typeof x === 'object' ? x : {};
  const eat = Array.isArray(t.eat) ? [...new Set(t.eat.filter(e => EAT.includes(e)))].slice(0, 6) : [];
  const avoid = Array.isArray(t.avoid) ? [...new Set(t.avoid.filter(a => AVOID.includes(a)))] : [];
  const budget = BUDGETS.includes(t.budget) ? t.budget : 0;
  return { v: REC_V, eat, budget, avoid, at: Number.isFinite(t.at) ? t.at : 0, skip: t.skip === true };
}
/* the places looked at, newest first: [id, group, category key, district, last time, times] */
export function seenAdd(list, it, t) {
  const old = Array.isArray(list) ? list.filter(e => Array.isArray(e) && typeof e[0] === 'string') : [];
  const prev = old.find(e => e[0] === it.id);
  const row = [it.id, Number.isInteger(it.g) ? it.g : -1, String(it.c || ''), Number.isInteger(it.k) ? it.k : -1, t, Math.min(99, (prev ? prev[5] || 1 : 0) + 1)];
  return [row, ...old.filter(e => e[0] !== it.id)].slice(0, SEEN_MAX);
}
/* the district the phone looked at most lately (where to look for places when no position is given) */
export function seenArea(list, now) {
  const w = {};
  for (const e of Array.isArray(list) ? list : []) if (e[3] >= 0) w[e[3]] = (w[e[3]] || 0) + Math.pow(0.5, Math.max(0, now - e[4]) / (14 * DAY));
  const best = Object.entries(w).sort((a, b) => b[1] - a[1])[0];
  return best ? Number(best[0]) : -1;
}

/* what may be kept with the booking contact (no religion- or health-telling answers, no list of places looked at) */
export function prefOut(taste, seen, now) {
  const t = tasteIn(taste);
  const p = profile({ taste: t, seen }, now);
  const ag = Object.entries(p.ag).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([g, v]) => [EAT[g] || '', Math.round(v * 100) / 100]).filter(e => e[0] && e[1] > 0);
  return { v: REC_V, eat: t.eat, budget: t.budget, avoid: t.avoid.filter(a => AVOID_SHARED.includes(a)), ag };
}
/* the same, read back on the server (anything else is dropped) */
export function prefIn(x) {
  const t = tasteIn(x);
  const ag = Array.isArray(x && x.ag) ? x.ag.filter(e => Array.isArray(e) && EAT.includes(e[0]) && Number.isFinite(e[1]) && e[1] > 0 && e[1] <= 1).slice(0, 6).map(e => [e[0], Math.round(e[1] * 100) / 100]) : [];
  return { v: REC_V, eat: t.eat, budget: t.budget, avoid: t.avoid.filter(a => AVOID_SHARED.includes(a)), ag };
}

/* ---------- a person's leanings ---------- */
/* taste = answers; seen = places looked at; booked = [[id, time]] of their own bookings; ag0 = group leanings kept on the server */
export function profile({ taste, seen = [], booked = [], ag0 = [] } = {}, now = 0) {
  const t = tasteIn(taste);
  const ag = {}, ac = {}, seenMap = new Map();
  let n = 0;
  for (const e of Array.isArray(seen) ? seen : []) {
    if (!Array.isArray(e)) continue;
    const w = Math.pow(0.5, Math.max(0, now - (e[4] || 0)) / (14 * DAY)) * Math.min(3, e[5] || 1);
    if (e[1] >= 0) ag[e[1]] = (ag[e[1]] || 0) + w;
    if (e[2]) ac[e[2]] = (ac[e[2]] || 0) + w;
    seenMap.set(e[0], e[5] || 1);
    n++;
  }
  for (const [gid, v] of Array.isArray(ag0) ? ag0 : []) {
    const gi = EAT.indexOf(gid);
    if (gi >= 0 && v > 0) { ag[gi] = (ag[gi] || 0) + v * 2; n++; }
  }
  const norm = o => { const m = Math.max(0, ...Object.values(o)); if (m > 0) for (const k of Object.keys(o)) o[k] /= m; return o; };
  const bookedMap = new Map((Array.isArray(booked) ? booked : []).filter(b => Array.isArray(b)).map(b => [b[0], b[1] || 0]));
  return { eat: t.eat, eatIdx: new Set(t.eat.map(e => EAT.indexOf(e))), budget: t.budget, avoid: new Set(t.avoid),
    ag: norm(ag), ac: norm(ac), n, seen: seenMap, booked: bookedMap };
}

/* ---------- scores ---------- */
/* false when an answer rules the place out */
export const isVeg = it => it.g === VEG_G || VEG_CATS.has(it.c);
export function allowed(it, p) {
  if (!it) return false;
  const a = p.avoid;
  const veg = isVeg(it);
  if (a.has('halal') && !(it.h >= 1)) return false;
  if (a.has('pork') && !(it.h >= 1 || veg)) return false;
  if (a.has('veg') && !veg) return false;
  if (a.has('seafood') && it.g === SEA_G) return false;
  if (a.has('beef') && it.beef) return false;
  return true;
}
const VEG_G = EAT.indexOf('veg'), SEA_G = EAT.indexOf('seafood');
const clamp = x => Math.max(0, Math.min(1, x));

/* a small steady shuffle among near-equal places: same order for one phone all day, a new one tomorrow */
export function jitter(seed, id) {
  let h = 2166136261;
  const s = seed + '|' + id;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 1000) / 1000;
}

/* the score of one place for one person at one spot (loc = { la, lo } data ints, or null); null = ruled out */
export function score(it, p, loc, o = {}) {
  if (!allowed(it, p)) return null;
  const K = it.kind === 'A' ? 'A' : 'B', w = W[K];
  const eatSet = p.eatIdx;
  const exp = eatSet.size ? (eatSet.has(it.g) ? 1 : 0.15) : 0.5;
  const imp = p.n ? clamp(0.7 * (p.ag[it.g] || 0) + 0.3 * (p.ac[it.c] || 0)) : 0.5;
  const taste = eatSet.size ? 0.6 * exp + 0.4 * imp : imp;
  const m = metres(loc, it);
  /* no spot given: distance says nothing (0.5 for all). A place whose point we do not know yet is not "near" anything: an
     ordinary place drops out of nearby lists, a queue place counts as somewhere in town (about 8 km) */
  const near = !loc ? 0.5 : m == null ? (K === 'A' ? 0.25 : 0) : Math.exp(-m / D[K]);
  let quality = K === 'A'
    ? 0.55 + (MI[it.mi] || 0) + (it.q === 'cand' ? 0.1 : 0)
    : (it.grade == null ? 0.7 : GRADE[it.grade] || 0.3) * (CHAIN[it.chain] || 1) + (MI[it.mi] || 0) + (it.pick ? 0.15 : 0);
  quality = clamp(quality + 0.15 * (it.boost || 0));
  const food = !p.budget || !it.pl ? 0.6 : it.pl === p.budget ? 1 : Math.abs(it.pl - p.budget) === 1 ? 0.6 : 0.25;
  const TIER = { 1: { A: 1, B: 0.6, C: 0.3 }, 2: { A: 1, B: 1, C: 0.6 }, 3: { A: 1, B: 1, C: 1 } };
  const fit = K === 'A' && it.tier && p.budget ? 0.5 * TIER[p.budget][it.tier] + 0.5 * food : food;
  let s = w.taste * taste + w.near * near + w.quality * quality + w.fit * fit;
  const seen = Math.min(3, p.seen.get(it.id) || 0);
  s += K === 'A' ? 0.06 * seen : -0.08 * seen;
  if (K === 'A' && p.booked.has(it.id) && (o.now || 0) - p.booked.get(it.id) < 30 * DAY) s -= 0.25;
  if (p.avoid.has('spicy') && it.spicy) s -= 0.2;
  if (K === 'A' && o.pairs) {
    let add = 0;
    for (const id of new Set([...p.booked.keys(), ...p.seen.keys()])) for (const [y, wt] of o.pairs[id] || []) if (y === it.id) add += 0.05 * wt;
    s += Math.min(0.15, add);
  }
  if (K === 'A' && it.open) s += 1;
  return s + 0.02 * jitter(o.seed || '', it.id);
}

/* the best n places of one kind, kept varied: each pick lowers the others of the same group, kind and district */
export function rank(items, p, loc, o = {}) {
  const n = o.n || 10, kind = o.kind || null;
  const pool = [];
  const seenIds = new Set();
  for (const it of items) {
    if (!it || seenIds.has(it.id) || (kind && it.kind !== kind) || (o.exclude && o.exclude.has(it.id))) continue;
    seenIds.add(it.id);
    const s = score(it, p, loc, o);
    if (s != null) pool.push({ it, s });
  }
  pool.sort((a, b) => b.s - a.s || (a.it.id < b.it.id ? -1 : 1));
  const out = [], cg = {}, cc = {}, ck = {};
  while (out.length < n && pool.length) {
    let bi = 0, bv = -Infinity;
    for (let i = 0; i < pool.length && i < 400; i++) {
      const { it, s } = pool[i];
      const v = s - 0.1 * (cg[it.g] || 0) - 0.05 * (cc[it.c] || 0) - (it.kind === 'B' ? 0.04 * (ck[it.k] || 0) : 0);
      if (v > bv) { bv = v; bi = i; }
    }
    const [pick] = pool.splice(bi, 1);
    cg[pick.it.g] = (cg[pick.it.g] || 0) + 1; cc[pick.it.c] = (cc[pick.it.c] || 0) + 1; ck[pick.it.k] = (ck[pick.it.k] || 0) + 1;
    out.push(pick);
  }
  /* how much a place stands out on the map: a place we can queue for now 3; the others by their rank among themselves,
     the strongest third 3, the next 2, the rest 1 */
  const level = new Array(out.length);
  const rest = out.map((x, i) => i).filter(i => !(out[i].it.kind === 'A' && out[i].it.open));
  for (let i = 0; i < out.length; i++) if (out[i].it.kind === 'A' && out[i].it.open) level[i] = 3;
  rest.forEach((i, r) => { level[i] = r < Math.ceil(rest.length * 0.3) ? 3 : r < Math.ceil(rest.length * 0.7) ? 2 : 1; });
  return out.map((x, i) => ({ id: x.it.id, it: x.it, s: Math.round(x.s * 1000) / 1000, level: level[i] }));
}

/* the chat bot's one suggestion after a meal: a bookable queue place, never the one just eaten at nor one booked lately;
   a halal or vegetarian meal keeps the suggestion halal or vegetarian (worked out from that meal, never stored) */
export function pickOne(items, p, loc, o = {}) {
  const need = o.need || {};
  const list = items.filter(it => it && it.open && it.kind === 'A' && (!need.h || it.h >= 1) && (!need.veg || isVeg(it)));
  const exclude = new Set([...(o.exclude || []), ...[...p.booked.entries()].filter(([, at]) => (o.now || 0) - at < 30 * DAY).map(([id]) => id)]);
  const r = rank(list, p, loc, { ...o, exclude, n: 1, kind: 'A' });
  return r.length ? r[0].it : null;
}
