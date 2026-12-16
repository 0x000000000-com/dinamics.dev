/* MaiRor business rules. Pure functions only (no database, no network) so they can be tested alone.
   Times: epoch seconds; local time is Bangkok (UTC+7, no daylight saving). */

export const TZ = 7 * 3600;

/* settings an admin can change; prices in THB (pricing v2, 2026-12-14) */
export const DEFAULTS = {
  price_A: 990, price_B: 1390, price_C: 2990,
  night_price: 300, night_cost: 200,
  pkg_3: 600, pkg_5: 800, pkg_12: 1500, pkg_24: 2000,
  handoff_min: 15,
  hold_min: 32,
  min_lead_min: 120,
  max_days: 14,
  coupon_pct: 10, coupon_days: 180,
  photo_days: 14,
  holds_per_ip: 3,
  manual_pay: '',
  arrive_early_min: 60,
  promo_pct: 10,
  g_find_cap: 20000,
  dish_per_order: 2, dish_days: 14,
  /* recommendations (2026-12-16) */
  rec_pairs_seated: 500,   /* "booked A, also booked B" opens once this many tables were seated (DSJ) */
  rec_pair_min: 3,         /* a pair counts only when at least this many different guests booked both */
  shop_photo_min: 5,       /* our own photos a bookable shop needs (approved shop photos + approved dish photos) */
  shop_photo_pct: 80,      /* the admin is told once this share of the bookable shops has them ... */
  shop_photo_shops: 5,     /* ... and there are at least this many bookable shops */
  shop_photo_kb: 300,      /* the largest shop photo a queuer may send */
  shop_photo_per_kind: 2,  /* shop photos kept per shop and kind (new or approved): enough, and the free database stays small */
};
export const SETTING_TYPES = Object.fromEntries(Object.entries(DEFAULTS).map(([k, v]) => [k, typeof v]));

export const STATUS = ['hold', 'paid', 'assigned', 'accepted', 'queuing', 'ready', 'seated', 'failed', 'late', 'cancelled', 'expired'];
/* orders that use up a place on that day (an unpaid hold counts only until hold_until) */
export const TAKEN = ['paid', 'assigned', 'accepted', 'queuing', 'ready', 'seated', 'failed', 'late'];
export const FINAL = ['seated', 'failed', 'late', 'cancelled', 'expired'];
export const CHANNELS = ['web', 'tg', 'line', 'wa', 'wechat'];
export const LANGS = ['zh', 'en', 'ms', 'th'];
export const FAIL_REASONS = {
  shop_closed: 'shop', sold_out: 'shop', shop_limit: 'shop', shop_refused: 'shop',
  profile_late: 'profile', staff_issue: 'staff',
};

const DAY_RE = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const HM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
export const isDay = d => typeof d === 'string' && DAY_RE.test(d) && dayOk(d);
export const isHM = t => typeof t === 'string' && HM_RE.test(t);

function dayOk(d) {
  const [y, m, dd] = d.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, dd));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === dd;
}

export function bkkEpoch(day, hm) {
  const [y, m, d] = day.split('-').map(Number);
  const [hh, mm] = hm.split(':').map(Number);
  return Date.UTC(y, m - 1, d, hh, mm) / 1000 - TZ;
}

export function bkk(epoch) {
  const t = new Date((epoch + TZ) * 1000);
  const p = n => String(n).padStart(2, '0');
  const wd = t.getUTCDay() || 7; /* 1 = Monday ... 7 = Sunday */
  return {
    day: `${t.getUTCFullYear()}-${p(t.getUTCMonth() + 1)}-${p(t.getUTCDate())}`,
    hm: `${p(t.getUTCHours())}:${p(t.getUTCMinutes())}`,
    min: t.getUTCHours() * 60 + t.getUTCMinutes(),
    wd,
  };
}

export function weekday(day) {
  return bkk(bkkEpoch(day, '12:00')).wd;
}

export function daysBetween(a, b) {
  return Math.round((bkkEpoch(b, '12:00') - bkkEpoch(a, '12:00')) / 86400);
}

/* team rule (2026-12-14): +200 when the job starts or ends between 23:00 and 05:30 */
export function inNight(epoch) {
  const m = bkk(epoch).min;
  return m >= 23 * 60 || m < 5 * 60 + 30;
}
export function isNight(start, end) {
  return inNight(start) || inNight(end);
}

/* How long the queuer stays decides the team package, and the package decides the price tier.
   Pricing v2: A = up to 3 h, B = up to 5 h, 6–8 h shops are not listed (no middle package yet), C = up to 12 h. */
export function plan(startBefore, s) {
  if (!Number.isInteger(startBefore) || startBefore < 15 || startBefore > 720 - s.handoff_min) return { err: 'start_before' };
  const mins = startBefore + s.handoff_min;
  const pkg = [3, 5, 12].find(h => h * 60 >= mins);
  if (pkg === 3) return { tier: 'A', pkg, mins };
  if (pkg === 5) return { tier: 'B', pkg, mins };
  if (mins <= 480) return { err: 'mid_gap' };
  return { tier: 'C', pkg, mins };
}

export function shopProblems(shop, s) {
  const out = [];
  const p = plan(shop.start_before, s);
  if (p.err) out.push(p.err);
  let slots = [];
  try { slots = JSON.parse(shop.slots || '[]'); } catch { out.push('slots'); }
  if (!Array.isArray(slots) || !slots.every(isHM) || new Set(slots).size !== slots.length) out.push('slots');
  if (!/^[1-7]{1,7}$/.test(shop.days || '') || new Set(shop.days).size !== shop.days.length) out.push('days');
  for (const k of ['daily_cap', 'slot_cap', 'max_party', 'lead_notify']) {
    if (!Number.isInteger(shop[k]) || shop[k] < 0 || shop[k] > 99) out.push(k);
  }
  if (shop.status === 'on' && (!slots.length || shop.daily_cap < 1 || shop.slot_cap < 1 || shop.max_party < 1)) out.push('not_ready');
  return { problems: out, plan: p };
}

/* price and timing of one booking; closed dates and capacity are checked by the caller (they need the database) */
export function quote(shop, s, req, now, coupon) {
  if (!shop || shop.status !== 'on') return { err: 'shop_off' };
  if (!isDay(req.day) || !isHM(req.eat)) return { err: 'bad_time' };
  let slots;
  try { slots = JSON.parse(shop.slots || '[]'); } catch { return { err: 'shop_off' }; }
  if (!slots.includes(req.eat)) return { err: 'no_slot' };
  const p = plan(shop.start_before, s);
  if (p.err) return { err: 'shop_off' };
  if (!shop.days.includes(String(weekday(req.day)))) return { err: 'closed_day' };
  if (!Number.isInteger(req.party) || req.party < 1 || req.party > shop.max_party) return { err: 'party' };
  const eat = bkkEpoch(req.day, req.eat);
  const qStart = eat - shop.start_before * 60;
  const qEnd = eat + s.handoff_min * 60;
  if (qStart < now + s.min_lead_min * 60) return { err: 'too_soon' };
  if (daysBetween(bkk(now).day, req.day) > s.max_days) return { err: 'too_far' };
  const night = isNight(qStart, qEnd);
  const base = s['price_' + p.tier];
  const discount = coupon ? Math.round(base * coupon.pct / 100) : 0;
  const nightFee = night ? s.night_price : 0;
  return {
    tier: p.tier, pkg: p.pkg, base, discount, night: nightFee,
    price: base - discount + nightFee,
    cost: s['pkg_' + p.pkg] + (night ? s.night_cost : 0),
    q_start: qStart, q_end: qEnd, eat_at: eat,
  };
}

/* guest cancels: 24 h or more before the queue starts -> all back; less than 24 h -> half; queue already started -> nothing */
export function refundOnCancel(o, now) {
  if (!(o.paid > 0)) return 0;
  const left = o.paid - o.refunded;
  if (now >= o.q_start) return 0;
  if (o.q_start - now >= 24 * 3600) return Math.max(0, left);
  return Math.max(0, Math.min(left, Math.floor(o.paid / 2) - o.refunded));
}

/* we (or the shop) could not get the table: everything back */
export function refundOnFail(o) {
  return Math.max(0, o.paid - o.refunded);
}

/* what the team is owed for one order (draft terms 2026-12-14):
   team's own fault -> 0; shop closed / sold out / our timing wrong -> paid; guest late -> paid;
   guest cancelled after the queue started -> paid; cancelled before -> 0 */
export function teamCost(o) {
  if (o.status === 'seated' || o.status === 'late') return o.cost;
  if (o.status === 'failed') return o.fail_cause === 'staff' ? 0 : o.cost;
  if (o.status === 'cancelled') return o.started ? o.cost : 0;
  return 0;
}

/* failure rate per shop over a window; fewer than minN valid orders -> no verdict */
export function failStats(orders, minN = 20) {
  const out = {};
  for (const o of orders) {
    const r = (out[o.shop_id] ||= { valid: 0, seated: 0, failed: 0, late: 0, cancelled: 0, by: { staff: 0, profile: 0, shop: 0 } });
    if (o.status === 'seated') { r.seated++; r.valid++; }
    else if (o.status === 'failed') { r.failed++; r.valid++; if (r.by[o.fail_cause] !== undefined) r.by[o.fail_cause]++; }
    else if (o.status === 'late') r.late++;
    else if (o.status === 'cancelled') r.cancelled++;
  }
  for (const r of Object.values(out)) {
    r.enough = r.valid >= minN;
    r.rate = r.enough ? r.failed / r.valid : null;
  }
  return out;
}

/* which status may follow which, and who may do it */
export const MOVES = {
  guest: { cancel: ['hold', 'paid', 'assigned', 'accepted', 'queuing', 'ready'] },
  staff: {
    accept: ['assigned'],
    arrive: ['assigned', 'accepted'],
    progress: ['queuing'],
    ready: ['queuing'],
    seated: ['queuing', 'ready'],
    fail: ['assigned', 'accepted', 'queuing', 'ready'],
    late: ['ready'],
  },
  admin: {
    assign: ['paid', 'assigned', 'accepted'],
    fail: ['paid', 'assigned', 'accepted', 'queuing', 'ready'],
    late: ['queuing', 'ready'],
    cancel: ['hold', 'paid', 'assigned', 'accepted', 'queuing', 'ready'],
  },
};
export const NEXT = { accept: 'accepted', arrive: 'queuing', progress: 'queuing', ready: 'ready', seated: 'seated', fail: 'failed', late: 'late', assign: 'assigned', cancel: 'cancelled' };
export const NEEDS_PHOTO = ['arrive', 'progress', 'seated', 'late'];

/* ---------- promoters (3f, 2026-12-15) ----------
   A promoter shares a link or a code; a guest who came through it within REF_DAYS books under the promoter's name.
   Only a seated table earns: cancelled, refunded, not seated or late guests earn nothing. One level only.
   The share is on the base price the guest really paid (after a coupon), never on the night fee. */
export const REF_DAYS = 30;
const REF_RE = /^[A-Z0-9]{3,12}$/;
/* a code as people type it: letters and digits only; never one that looks like an order (MR...) */
export function refCode(s) {
  const c = String(s == null ? '' : s).trim().toUpperCase();
  return REF_RE.test(c) && !c.startsWith('MR') ? c : '';
}
/* a code kept on a phone or in a chat still counts this long after the visit */
export const refFresh = (at, now) => Number.isFinite(at) && at > 0 && at <= now + 300 && now - at <= REF_DAYS * 86400;
export const refPct = (rate, s) => (Number.isInteger(rate) && rate >= 0 && rate <= 50 ? rate : s.promo_pct);
export function commission(status, base, discount, pct) {
  if (status !== 'seated' || !(pct > 0)) return 0;
  return Math.floor(Math.max(0, base - (discount || 0)) * pct / 100);
}
export const monthOf = day => String(day).slice(0, 7);
/* a month can be settled once it is over (Bangkok calendar) */
export const monthDone = (month, now) => /^20\d\d-(0[1-9]|1[0-2])$/.test(month) && month < monthOf(bkk(now).day);

/* results per promoter and month, from the referred orders (ref, day, status, base_price, discount, ref_rate, paid),
   the visits ({pid, month, n}) and what was paid ({pid, month, amount, at}).
   orders = guests who paid; seated = tables that earned; waiting = paid tables not eaten yet (could = what they would earn) */
const WAITING = ['paid', 'assigned', 'accepted', 'queuing', 'ready'];
const blank = () => ({ clicks: 0, orders: 0, seated: 0, earned: 0, waiting: 0, could: 0, paid: 0, paid_at: null });
export function promoTable(orders, visits = [], payouts = []) {
  const out = {};
  const at = (pid, m) => ((out[pid] ||= { months: {}, total: blank() }).months[m] ||= blank());
  for (const v of visits) at(v.pid, v.month).clicks += v.n;
  for (const o of orders) {
    if (!o.ref) continue;
    const r = at(o.ref, monthOf(o.day));
    if (o.paid > 0) r.orders++;
    if (o.status === 'seated') r.seated++;
    r.earned += commission(o.status, o.base_price, o.discount, o.ref_rate);
    if (WAITING.includes(o.status)) { r.waiting++; r.could += commission('seated', o.base_price, o.discount, o.ref_rate); }
  }
  for (const p of payouts) { const r = at(p.pid, p.month); r.paid += p.amount; r.paid_at = p.at; }
  for (const p of Object.values(out)) {
    for (const r of Object.values(p.months)) for (const k of Object.keys(p.total)) if (k !== 'paid_at') p.total[k] += r[k];
  }
  return out;
}
export const promoBlank = blank;

/* ---------- recommendations: our own figures, shop photos, "booked A also booked B" (2026-12-16) ---------- */
/* a shop's lift from our own ratings: only with 5 ratings or more; never shown, only used to order suggestions */
export function boostOf(ratings, avg) {
  if (!(ratings >= 5)) return 0;
  return avg >= 4.3 ? 1 : avg <= 3.2 ? -1 : 0;
}
export const pairsOn = (seated, s) => seated >= s.rec_pairs_seated;
/* rows { x, y, n } (n = different guests who were seated at both) -> { x: [[y, weight 1..3], ... five at most] }; counts never leave */
export function pairTable(rows, min) {
  const out = {};
  for (const r of rows) {
    if (!(r.n >= min) || r.x === r.y) continue;
    const l = (out[r.x] ||= []);
    if (l.length < 5) l.push([r.y, r.n >= 10 ? 3 : r.n >= 5 ? 2 : 1]);
  }
  return out;
}
/* the queuer's shop photos: front, the queue, the menu; once each per job, while at the shop or soon after */
export const SHOP_PHOTO_KINDS = ['front', 'line', 'menu'];
export function shopPhotoOpen(o, staffId, kind, now) {
  if (!o || o.staff_id !== staffId) return { ok: false, why: 'not_found' };
  if (!SHOP_PHOTO_KINDS.includes(kind)) return { ok: false, why: 'kind' };
  if (!['queuing', 'ready', 'seated'].includes(o.status)) return { ok: false, why: 'state' };
  if (now > o.q_end + 6 * 3600) return { ok: false, why: 'too_late' };
  return { ok: true };
}
/* how far the bookable shops are with our own photos; ready = the admin may switch on browsing by photos */
export function photoProgress(shops, counts, s) {
  const by = k => Object.fromEntries((counts[k] || []).map(r => [r.shop_id, r.n]));
  const d = by('dish'), p = by('place'), q = by('pending');
  const rows = shops.map(x => {
    const own = (d[x.id] || 0) + (p[x.id] || 0);
    return { id: x.id, name: x.name, own, dish: d[x.id] || 0, place: p[x.id] || 0, pending: q[x.id] || 0, enough: own >= s.shop_photo_min };
  });
  const n = rows.length, enough = rows.filter(r => r.enough).length;
  return { n, enough, pct: n ? Math.floor(enough * 100 / n) : 0, ready: n >= s.shop_photo_shops && enough * 100 >= s.shop_photo_pct * n,
    need: { min: s.shop_photo_min, pct: s.shop_photo_pct, shops: s.shop_photo_shops }, shops: rows };
}

/* ---------- shop photos, opening hours and Google Maps links (3g, 2026-12-15) ----------
   Google is never shown inside our pages (DSJ 2026-12-15: "只用跳出去"): every "see it on Google" is a link out to the shop's
   own Google Maps page. Maps URLs are free and need no key. With the place id the link opens that very place (photos,
   reviews, hours); without it, the name and address find it; directions go to the exact point.
   Our own photos (guests' dish photos the admin approved) and our own hours are shown on the shop page itself. */
const fix = n => Number(n).toFixed(5);
export function gmaps({ lat, lng, pid, name, addr } = {}, dir = false) {
  const e = encodeURIComponent, pt = lat != null && lng != null ? `${fix(lat)},${fix(lng)}` : '';
  const id = pid && /^[A-Za-z0-9_-]{10,300}$/.test(pid) ? pid : '';
  if (dir) return pt || id || name ? `https://www.google.com/maps/dir/?api=1&destination=${e(pt || name || '')}${id ? `&destination_place_id=${e(id)}` : ''}` : '';
  const q = [name, addr].filter(Boolean).join(', ') || pt;
  return q ? `https://www.google.com/maps/search/?api=1&query=${e(q)}${id ? `&query_place_id=${e(id)}` : ''}` : '';
}
/* opening hours as we keep them: [{ d: [weekday 1..7, Monday = 1], t: [["HH:MM", "HH:MM"], ...] }]; a day once at most */
export function hoursProblems(hr) {
  if (!Array.isArray(hr) || hr.length < 1 || hr.length > 7) return ['shape'];
  const bad = [], seen = new Set();
  for (const h of hr) {
    if (!h || !Array.isArray(h.d) || !Array.isArray(h.t) || !h.d.length || !h.t.length || h.t.length > 3) { bad.push('shape'); continue; }
    for (const d of h.d) {
      if (!Number.isInteger(d) || d < 1 || d > 7) bad.push('day');
      else if (seen.has(d)) bad.push('twice');
      else seen.add(d);
    }
    for (const sp of h.t) if (!Array.isArray(sp) || sp.length !== 2 || !isHM(sp[0]) || !isHM(sp[1]) || sp[0] === sp[1]) bad.push('time');
  }
  return [...new Set(bad)];
}
/* a seated guest may send dish photos for dish_days after the meal, dish_per_order of them (refused ones do not count) */
export function dishOpen(o, kept, now, s) {
  if (!o || o.status !== 'seated') return { ok: false, why: 'state' };
  if (now > (o.q_end || o.updated_at) + s.dish_days * 86400) return { ok: false, why: 'too_late' };
  if (kept >= s.dish_per_order) return { ok: false, why: 'enough' };
  return { ok: true, left: s.dish_per_order - kept };
}
