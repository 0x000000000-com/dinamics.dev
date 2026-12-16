/* Stand-in for the back end, used only where the real one cannot be reached (previews). Same answers, same rules file;
   orders live in this page's memory. A guest's order walks through the day by itself so the progress page can be seen;
   the queuer and admin pages start from a sample day (marked as a demonstration on screen). */
import * as R from './rules.js?v=223e5278d5';
import * as P from './parse.js?v=223e5278d5';
import * as BW from './botwords.js?v=223e5278d5';
import { T } from './i18n.js?v=223e5278d5';

const TICKET = n => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#d9d4c8"/><g transform="rotate(-4 200 150)"><rect x="92" y="38" width="216" height="224" rx="6" fill="#fdfcf8"/><text x="200" y="86" text-anchor="middle" font-family="monospace" font-size="15" fill="#444">QUEUE · คิว</text><text x="200" y="176" text-anchor="middle" font-family="monospace" font-weight="700" font-size="84" fill="#111">${n}</text><path d="M108 206h184" stroke="#999" stroke-dasharray="5 5"/><text x="200" y="236" text-anchor="middle" font-family="monospace" font-size="13" fill="#666">17:02</text></g><text x="12" y="288" font-family="sans-serif" font-size="11" fill="#5d574b">示意照片 · sample</text></svg>`);
const pad = n => String(n).padStart(2, '0');
/* 3g sample pictures, drawn here and marked as samples on the picture itself: a dish (guests' photos) and a shop front (Google's) */
const DISH = (hue, label) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="hsl(${hue} 22% 22%)"/><ellipse cx="200" cy="160" rx="150" ry="104" fill="#f4efe6"/><ellipse cx="200" cy="160" rx="112" ry="76" fill="#e9e2d4"/><circle cx="176" cy="148" r="38" fill="hsl(${hue} 70% 52%)"/><circle cx="232" cy="170" r="30" fill="hsl(${(hue + 40) % 360} 60% 45%)"/><circle cx="210" cy="128" r="16" fill="#5d8a3a"/><text x="12" y="288" font-family="sans-serif" font-size="12" fill="#f3efe7">示意照片 · sample · ${label}</text></svg>`);

/* 2026-12-16 a sample shop front for the queuers' shop photos (taken upright, R2), marked as a sample on the picture itself */
const FRONT = (hue, label) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="hsl(${hue} 18% 84%)"/><rect x="24" y="96" width="252" height="270" fill="hsl(${hue} 25% 40%)"/><rect x="24" y="72" width="252" height="48" rx="4" fill="hsl(${(hue + 30) % 360} 70% 48%)"/><rect x="48" y="160" width="92" height="206" fill="#2b2620"/><rect x="160" y="160" width="96" height="84" fill="#f2e9d8"/><text x="12" y="390" font-family="sans-serif" font-size="12" fill="#2b2620">示意照片 · sample · ${label}</text></svg>`);

export function make(opts = {}) {
  const s = { ...R.DEFAULTS, manual_pay: 'Demo: bank transfer details appear here.' };
  const orders = new Map(), photos = new Map(), outbox = [];
  /* 3g: dish photos (status new / ok / no), our own hours, and how many "Google" looks the preview made */
  const dishes = [], hours = new Map(), gcount = { find: 0 }, gplace = new Set();
  /* 2026-12-16: the queuers' shop photos (status new / ok / no) */
  const sphotos = [];
  /* promoters (3f): two sample people; any private link opens the first one's page */
  const promoters = [], visits = [], payouts = [];
  let conf = null, seq = 0, seeded = false, obId = 0;
  const now = () => Math.floor(Date.now() / 1000);
  /* the rules file reads a shop the way the database keeps it: eat times as text */
  const row = sh => ({ ...sh, slots: JSON.stringify(sh.slots) });
  /* read once: calls made at the same moment wait for the same read (a second read would replace the seeded copy) */
  let loading = null;
  const load = () => (loading ||= fetch(new URL('./demo.json' + new URL(import.meta.url).search, import.meta.url)).then(r => r.json()).then(j => (conf = j)));
  /* the sample restaurants' names in the four languages, from the place data the pages use (English only if it cannot be read) */
  const DATA = opts.data || (globalThis.MAIROR && globalThis.MAIROR.api ? globalThis.MAIROR.api + '/d' : new URL('./d', import.meta.url).href);
  let IX = null, PK = null;
  /* the guest's order page, the way the pages address it here: clean on the site and on this computer, one word after # in a preview */
  const ROOT = new URL('./', import.meta.url);
  const orderLink = o => ['localhost', '127.0.0.1', 'dinamics.dev'].includes(location.hostname) ? `${ROOT.origin}${ROOT.pathname}o/${o.code}#${o.key}` : `${ROOT.origin}${ROOT.pathname}#o-${o.code}`;
  /* the same one read for every caller (a caller that came while it was loading would get an empty list) */
  function pickRows() {
    return (PK ||= (async () => {
      try { const v = (await (await fetch(DATA + '/current.json')).json()).v; return new Map((await (await fetch(`${DATA}/${v}/picks.json`)).json()).rows.map(r => [r.id, r])); } catch (e) { return new Map(); /* English names only */ }
    })());
  }
  async function deskNames() {
    const pk = await pickRows();
    return (await load()).shops.map(sh => { const q = pk.get(sh.id); return { id: sh.id, names: [sh.name, ...(q ? [q.en, q.th, q.zh] : [])].filter(Boolean) }; });
  }
  const err = (code, status = 400, j = {}) => Object.assign(new Error(code), { code, status, j: { ok: false, error: code, ...j } });
  const taken = (id, day, eat) => [...orders.values()].filter(o => o.shop === id && o.day === day && (!eat || o.eat === eat) && (R.TAKEN.includes(o.status) || (o.status === 'hold' && o.hold_until > now()))).length;
  const pub = sh => { const p = R.plan(sh.start_before, s); return { id: sh.id, name: sh.name, status: sh.status, tier: p.tier, price: s['price_' + p.tier], night_price: s.night_price, slots: sh.slots, days: sh.days, closed: sh.closed || [], max_party: sh.max_party, all_present: !!sh.all_present, sellout: sh.sellout, lead_notify: sh.lead_notify }; };
  const ev = (o, kind, data = {}, photo = null, who = 'system') => o.events.push({ id: o.events.length + 1, at: now(), kind, data, photo, who });
  const tell = (o, kind, data = {}) => { if (o.channel !== 'web') outbox.push({ id: ++obId, code: o.code, channel: o.channel, contact: o.contact, lang: o.lang, kind, data: JSON.stringify(data), status: 'new', created_at: now() }); };
  /* the demonstration keeps to the table time that was booked: "about 19:27" for a 19:30 table, whatever the clock says now */
  const near = (o, min) => { const [h, m] = o.eat.split(':').map(Number), t = (h * 60 + m + min + 1440) % 1440; return pad(Math.floor(t / 60)) + ':' + pad(t % 60); };
  const staffList = () => conf.staffList;

  function walk(o) {
    const steps = [
      [2500, () => { o.status = 'assigned'; o.staff = conf.staff; o.staff_id = 'SDEMO1'; ev(o, 'assign'); }],
      [3500, () => { o.status = 'queuing'; o.ahead = 9; o.eta = near(o, -3); ev(o, 'arrive', { ahead: 9, eta: o.eta }, 'A047'); }],
      [4000, () => { o.ahead = 6; o.eta = near(o, -2); ev(o, 'progress', { ahead: 6, eta: o.eta }, 'A047'); }],
      [4000, () => { o.ahead = 3; o.eta = near(o, 0); ev(o, 'progress', { ahead: 3, eta: o.eta }, 'A047'); }],
      [4000, () => { o.ahead = 1; o.eta = near(o, -1); ev(o, 'progress', { ahead: 1, eta: o.eta }, 'A047'); }],
      [4000, () => { o.status = 'ready'; ev(o, 'ready'); }],
      [6000, () => { o.status = 'seated'; ev(o, 'seated', {}, 'A047'); }],
    ];
    let wait = 0;
    for (const [ms, fn] of steps) { wait += ms; setTimeout(() => { if (!R.FINAL.includes(o.status) && !o.manualDemo) fn(); }, wait); }
  }
  const view = o => ({ ok: true, order: { code: o.code, shop: o.shop, day: o.day, eat: o.eat, party: o.party, name: o.name, channel: o.channel, lang: o.lang,
    status: o.status === 'hold' && o.hold_until <= now() ? 'expired' : o.status, hold_until: o.hold_until, base: o.base, discount: 0, night: o.night, price: o.price, paid: o.paid,
    refunded: o.refunded, refund_due: o.refund_due || 0, q_start: o.q_start, ahead: o.ahead ?? null, eta: o.eta ?? null, rating: o.rating ?? null, staff: o.staff || null, coupon: o.dishCoupon ? { code: o.dishCoupon, pct: s.coupon_pct, expires_at: now() + s.coupon_days * 86400 } : null,
    pay_method: o.pay_method || null, cancel_refund: R.refundOnCancel(o, now()), dish: dishInfo(o) }, events: o.events });
  function dishInfo(o) {
    if (o.status !== 'seated') return null;
    const items = dishes.filter(d => d.code === o.code).map(d => ({ id: d.id, status: d.status }));
    const st = R.dishOpen({ status: o.status, q_end: o.q_start + 3600 }, items.filter(d => d.status !== 'no').length, now(), s);
    return { can: st.ok, why: st.why || null, left: st.left || 0, max: s.dish_per_order, pct: s.coupon_pct, items };
  }
  const ownOf = id => ({ photos: dishes.filter(d => d.shop_id === id && d.status === 'ok' && d.consent).map(d => ({ id: d.id, at: d.at })), hours: hours.get(id) || null,
    place: sphotos.filter(x => x.shop_id === id && x.status === 'ok').map(x => ({ id: x.id, kind: x.kind, at: x.at })) });
  /* the queuer's shop photos for one job: what it has and what it may still take (the back end's rules) */
  function spOf(o, me) {
    const sp = sphotos.filter(x => x.code === o.code && x.status !== 'no').map(x => ({ kind: x.kind, status: x.status }));
    if (!['queuing', 'ready', 'seated'].includes(o.status)) return { sp, spopen: [] };
    const spopen = R.SHOP_PHOTO_KINDS.filter(k => R.shopPhotoOpen({ staff_id: o.staff_id, status: o.status, q_end: o.q_start + 3600 }, me, k, now()).ok && !sp.some(x => x.kind === k)
      && sphotos.filter(x => x.shop_id === o.shop && x.kind === k && x.status !== 'no').length < s.shop_photo_per_kind);
    return { sp, spopen };
  }
  /* an order the way the admin page gets it from the database */
  const dbRow = o => ({ code: o.code, shop_id: o.shop, day: o.day, eat: o.eat, party: o.party, name: o.name, channel: o.channel, contact: o.contact, phone: o.channel === 'web' ? o.contact : '', lang: o.lang,
    status: o.status === 'hold' && o.hold_until <= now() ? 'expired' : o.status, hold_until: o.hold_until, base: o.base, night: o.night, price: o.price, paid: o.paid, refunded: o.refunded, refund_due: o.refund_due || 0,
    q_start: o.q_start, q_end: o.q_start + 3600, cost: o.cost, started: o.started ? 1 : 0, staff_id: o.staff_id || null, pay_method: o.pay_method || null, fail_cause: o.fail_cause || null, ahead: o.ahead ?? null, eta: o.eta ?? null, rating: o.rating ?? null, created_at: o.events[0].at,
    base_price: o.base, discount: o.discount || 0, ref: o.ref || null, ref_rate: o.ref_rate || 0 });
  const evRow = (o, e) => ({ ...e, code: o.code, data: JSON.stringify(e.data || {}) });

  /* a sample day for the queuer and admin pages: one queue running, one about to start, tomorrow's, a transfer to confirm, one to assign, one failed */
  function seed() {
    if (seeded) return;
    seeded = true;
    conf.staffList = [{ id: 'SDEMO1', name: `${conf.staff} T`, phone: '+66 81 000 0000', active: 1, created_at: now() - 86400 * 20 }, { id: 'SDEMO2', name: 'Niran P', phone: '+66 81 222 3333', active: 1, created_at: now() - 86400 * 9 }];
    const sh = conf.shops, t0 = now();
    const at = (min, shop) => { const e = Math.ceil((t0 + min * 60) / 300) * 300; const b = R.bkk(e); return { day: b.day, eat: b.hm, q_start: e - shop.start_before * 60 }; };
    const mk = (shop, when, extra) => {
      const code = 'MR' + 'DEMO' + pad(++seq), p = R.plan(shop.start_before, s), price = s['price_' + p.tier];
      const o = { code, key: 'demo' + seq, shop: shop.id, party: 2 + (seq % 3), name: ['Nadia K', 'Wei L', 'Ploy S', 'Ken T', 'Aisha R', 'Tom B', 'Mei C'][seq % 7], channel: ['wa', 'line', 'web', 'tg'][seq % 4], contact: ['+66 92 345 6789', 'mei.line', '+66 89 111 2222', '@ken_t'][seq % 4], lang: ['zh', 'en', 'th', 'ms'][seq % 4],
        status: 'paid', hold_until: t0 - 60, base: price, night: 0, price, paid: price, refunded: 0, refund_due: 0, cost: s['pkg_' + p.pkg], pay_method: 'stripe', manualDemo: true, events: [], ...when, ...extra };
      o.events.push({ id: 1, at: t0 - 7200, kind: 'created', data: { price }, photo: null, who: 'guest' });
      if (o.paid) o.events.push({ id: 2, at: t0 - 7000, kind: 'paid', data: { method: o.pay_method }, photo: null, who: 'stripe' });
      orders.set(code, o);
      return o;
    };
    const a = mk(sh[0], at(sh[0].start_before - 60, sh[0]), { status: 'queuing', staff_id: 'SDEMO1', staff: conf.staff, ahead: 4, eta: '', started: 1 });
    a.eta = near(a, -8);
    a.events.push({ id: 3, at: t0 - 3600, kind: 'assign', data: { staff: 'SDEMO1' }, who: 'admin' }, { id: 4, at: t0 - 3000, kind: 'accept', data: {}, who: 'staff:SDEMO1' },
      { id: 5, at: t0 - 2400, kind: 'arrive', data: { ahead: 9, eta: near(a, -5) }, photo: 'A031', who: 'staff:SDEMO1' }, { id: 6, at: t0 - 1100, kind: 'progress', data: { ahead: 4, eta: a.eta }, photo: 'A031', who: 'staff:SDEMO1' });
    const b = mk(sh[2], at(sh[2].start_before + 40, sh[2]), { status: 'accepted', staff_id: 'SDEMO1', staff: conf.staff });
    b.events.push({ id: 3, at: t0 - 5000, kind: 'assign', data: { staff: 'SDEMO1' }, who: 'admin' }, { id: 4, at: t0 - 4000, kind: 'accept', data: {}, who: 'staff:SDEMO1' });
    mk(sh[4], at(24 * 60 + 120, sh[4]), { status: 'assigned', staff_id: 'SDEMO1', staff: conf.staff }).events.push({ id: 3, at: t0 - 900, kind: 'assign', data: { staff: 'SDEMO1' }, who: 'admin' });
    const d = mk(sh[1], at(24 * 60 + 360, sh[1]), { status: 'hold', paid: 0, pay_method: 'manual', hold_until: t0 + 1500 });
    d.events.push({ id: 2, at: t0 - 400, kind: 'pay_start', data: { method: 'manual' }, who: 'guest' });
    mk(sh[3], at(2 * 24 * 60 + 300, sh[3]), { status: 'paid' });
    const f = mk(sh[5], at(-20 * 60, sh[5]), { status: 'failed', staff_id: 'SDEMO2', fail_cause: 'shop', pay_method: 'manual', refund_due: 0, started: 1 });
    f.refund_due = f.paid;
    f.events.push({ id: 3, at: t0 - 30000, kind: 'fail', data: { reason: 'sold_out' }, photo: 'SOLD', who: 'staff:SDEMO2' }, { id: 4, at: t0 - 29990, kind: 'refund_due', data: { amount: f.paid }, who: 'system' });
    const g = mk(sh[0], at(-26 * 60, sh[0]), { status: 'seated', staff_id: 'SDEMO1', rating: 5, started: 1 });
    g.events.push({ id: 3, at: t0 - 90000, kind: 'seated', data: {}, photo: 'A012', who: 'staff:SDEMO1' });
    dishes.push({ id: 'd' + '1'.repeat(31), code: g.code, shop_id: g.shop, at: t0 - 80000, consent: 1, status: 'ok', reviewed_at: t0 - 70000, url: DISH(18, 'MaiRor') },
      { id: 'd' + '2'.repeat(31), code: g.code, shop_id: g.shop, at: t0 - 79000, consent: 1, status: 'new', url: DISH(140, 'MaiRor') });
    sphotos.push({ id: 's' + '1'.repeat(31), code: g.code, shop_id: g.shop, staff_id: 'SDEMO1', kind: 'front', at: t0 - 88000, status: 'ok', reviewed_at: t0 - 70000, url: FRONT(20, 'MaiRor') },
      { id: 's' + '2'.repeat(31), code: a.code, shop_id: a.shop, staff_id: 'SDEMO1', kind: 'front', at: t0 - 2300, status: 'new', url: FRONT(200, 'MaiRor') });
    tell(a, 'progress', { ahead: 4, eta: a.eta });
    tell(b, 'assigned', { staff: conf.staff });
    seedPromo(sh, at, mk);
  }
  function people() {
    if (promoters.length) return;
    promoters.push({ id: 'PDEMO1', name: 'May Eats BKK', code: 'MAYEATS', rate: null, contact: '@mayeats', active: 1, created_at: now() - 86400 * 50 },
      { id: 'PDEMO2', name: 'Ben Bangkok', code: 'BENBKK', rate: 15, contact: '+66 82 000 1111', active: 1, created_at: now() - 86400 * 12 });
  }
  function seedPromo(sh, at, mk) {
    people();
    const tag = (o, pid) => { o.ref = pid; o.ref_rate = R.refPct((promoters.find(x => x.id === pid) || {}).rate, s); return o; };
    for (const o of orders.values()) if (['seated', 'queuing'].includes(o.status)) tag(o, 'PDEMO1');
    /* last month: four tables through May, one not seated; one through Ben */
    for (const [i, st, pid] of [[30, 'seated', 'PDEMO1'], [33, 'seated', 'PDEMO1'], [36, 'seated', 'PDEMO1'], [38, 'failed', 'PDEMO1'], [40, 'seated', 'PDEMO1'], [34, 'seated', 'PDEMO2']]) {
      const x = sh[i % sh.length], d = R.bkk(now() - i * 86400).day;
      if (d.slice(0, 7) === R.bkk(now()).day.slice(0, 7)) continue;
      tag(mk(x, at(-i * 24 * 60, x), { status: st, staff_id: 'SDEMO1', started: 1, ...(st === 'failed' ? { fail_cause: 'shop', refunded: s['price_' + R.plan(x.start_before, s).tier] } : {}) }), pid);
    }
    const day = n => R.bkk(now() - n * 86400).day;
    for (let i = 0; i < 46; i++) visits.push({ pid: 'PDEMO1', day: day(i % 40), who: 'v' + i });
    for (let i = 0; i < 9; i++) visits.push({ pid: 'PDEMO2', day: day(i * 3), who: 'w' + i });
  }
  /* the same numbers as the back end (same rules file) */
  const promoTab = pid => {
    const rows = [...orders.values()].map(dbRow).filter(o => o.ref && (!pid || o.ref === pid) && !['hold', 'expired'].includes(o.status));
    const vs = {};
    for (const v of visits) if (!pid || v.pid === pid) { const k = v.pid + '|' + v.day.slice(0, 7); vs[k] = (vs[k] || 0) + 1; }
    return { rows, table: R.promoTable(rows, Object.entries(vs).map(([k, n]) => ({ pid: k.split('|')[0], month: k.split('|')[1], n })), payouts.filter(p => !pid || p.pid === pid)) };
  };
  const promoLinks = code => ({ web: `${ROOT.origin}${ROOT.pathname}?r=${code}` });
  function promoAdmin(method, p, q, body) {
    let g;
    if (p === '/api/admin/promoters' && method === 'GET') {
      const month = q.get('month') || R.monthOf(R.bkk(now()).day), { table } = promoTab(null);
      return { ok: true, month, done: R.monthDone(month, now()), pct: s.promo_pct, promoters: promoters.map(r => {
        const x = table[r.id] || { months: {}, total: R.promoBlank() };
        return { ...r, pct: R.refPct(r.rate, s), m: x.months[month] || R.promoBlank(), total: x.total, links: promoLinks(r.code) };
      }) };
    }
    if (p === '/api/admin/promoters') {
      const code = body.code ? R.refCode(body.code) : 'D' + Math.random().toString(36).slice(2, 7).toUpperCase();
      if (!String(body.name || '').trim()) throw err('fields');
      if (!code) throw err('code');
      if (promoters.some(x => x.code === code)) throw err('code_taken', 409);
      const id = 'PDEMO' + (promoters.length + 1);
      promoters.push({ id, name: String(body.name).trim(), code, rate: body.rate ?? null, contact: body.contact || '', active: 1, created_at: now() });
      return { ok: true, id, code, token: 'demo-promo-' + id.toLowerCase(), links: promoLinks(code) };
    }
    if ((g = p.match(/^\/api\/admin\/promoters\/(\w+)\/paid$/))) {
      if (body.undo) { const i = payouts.findIndex(x => x.pid === g[1] && x.month === body.month); if (i < 0) throw err('not_found', 404); payouts.splice(i, 1); return { ok: true }; }
      if (!R.monthDone(body.month, now())) throw err('month_open', 409);
      const due = ((promoTab(g[1]).table[g[1]] || { months: {} }).months[body.month] || R.promoBlank()).earned;
      if (!(due > 0) || Number(body.amount) !== due) throw err('amount', 400, { due });
      if (payouts.some(x => x.pid === g[1] && x.month === body.month)) throw err('already', 409);
      payouts.push({ pid: g[1], month: body.month, amount: due, at: now(), note: body.note || '' });
      return { ok: true, amount: due };
    }
    if ((g = p.match(/^\/api\/admin\/promoters\/(\w+)$/))) {
      const x = promoters.find(z => z.id === g[1]);
      if (!x) throw err('not_found', 404);
      if (typeof body.active === 'boolean') x.active = body.active ? 1 : 0;
      if (body.rate !== undefined) x.rate = body.rate;
      if (typeof body.name === 'string' && body.name.trim()) x.name = body.name.trim();
      return { ok: true, token: body.new_token ? 'demo-promo-' + Math.random().toString(36).slice(2, 10) : undefined };
    }
    throw err('not_found', 404);
  }

  function staffAct(o, b, st) {
    const act = b.act, t = now();
    if (!R.MOVES.staff[act]) throw err('act');
    if (!R.MOVES.staff[act].includes(o.status)) throw err('state', 409);
    if (act === 'arrive' && t < o.q_start - s.arrive_early_min * 60) throw err('too_early', 409, { from: o.q_start - s.arrive_early_min * 60 });
    const ph = b.photo && photos.has(b.photo) ? b.photo : null;
    if (b.photo && !ph) throw err('photo');
    if ((R.NEEDS_PHOTO.includes(act) || (act === 'fail' && b.reason !== 'staff_issue')) && !ph) throw err('photo_needed');
    const data = {};
    if (act === 'progress' || act === 'arrive') {
      if (!Number.isInteger(b.ahead) || !R.isHM(b.eta || '')) throw err('progress');
      o.ahead = b.ahead; o.eta = b.eta; data.ahead = b.ahead; data.eta = b.eta;
    }
    if (act === 'arrive') o.started = 1;
    if (act === 'fail') { o.fail_cause = R.FAIL_REASONS[b.reason]; data.reason = b.reason; const back = R.refundOnFail(o); if (back) { o.refund_due = (o.refund_due || 0) + back; ev(o, 'refund_due', { amount: back }); } }
    o.status = R.NEXT[act];
    ev(o, act, data, ph, `staff:${st}`);
    tell(o, { arrive: 'arrived', progress: 'progress', ready: 'come_now', seated: 'seated', fail: 'failed', late: 'late' }[act] || act, data);
    return { ok: true, status: o.status };
  }
  function adminAct(o, b) {
    const M = R.MOVES.admin, st = dbRow(o).status;
    switch (b.act) {
      case 'paid': if (!['hold', 'expired'].includes(st)) throw err('state', 409); o.status = 'paid'; o.paid = o.price; ev(o, 'paid', { method: 'manual' }, null, 'admin'); tell(o, 'confirmed'); break;
      case 'assign': { if (!M.assign.includes(st)) throw err('state', 409); const x = staffList().find(z => z.id === b.staff && z.active); if (!x) throw err('staff'); o.status = 'assigned'; o.staff_id = x.id; o.staff = x.name.split(' ')[0]; ev(o, 'assign', { staff: x.id }, null, 'admin'); tell(o, 'assigned', { staff: o.staff }); break; }
      case 'fail': { if (!M.fail.includes(st)) throw err('state', 409); o.status = 'failed'; o.fail_cause = R.FAIL_REASONS[b.reason]; const back = R.refundOnFail(o); ev(o, 'fail', { reason: b.reason }, null, 'admin'); if (back) { o.refund_due = (o.refund_due || 0) + back; ev(o, 'refund_due', { amount: back }); } tell(o, 'failed', { refund: back }); break; }
      case 'late': if (!M.late.includes(st)) throw err('state', 409); o.status = 'late'; ev(o, 'late', {}, null, 'admin'); tell(o, 'late'); break;
      case 'cancel': { if (!M.cancel.includes(st)) throw err('state', 409); const back = R.refundOnCancel(o, now()); o.status = 'cancelled'; ev(o, 'cancel', { refund: back }, null, 'admin'); if (back) { o.refund_due = (o.refund_due || 0) + back; ev(o, 'refund_due', { amount: back }); } tell(o, 'cancelled', { refund: back }); break; }
      case 'cause': if (o.status !== 'failed') throw err('state', 409); ev(o, 'cause', { from: o.fail_cause, to: b.cause }, null, 'admin'); o.fail_cause = b.cause; break;
      case 'refunded': { const a = Number(b.amount); if (!Number.isInteger(a) || a < 1 || a > (o.refund_due || 0)) throw err('amount', 400, { due: o.refund_due }); o.refund_due -= a; o.refunded += a; ev(o, 'refund', { amount: a, why: 'manual', ref: b.ref || '' }, null, 'admin'); break; }
      case 'refund_retry': { const a = o.refund_due || 0; if (!a) throw err('state', 409); o.refund_due = 0; o.refunded += a; ev(o, 'refund', { amount: a }, null, 'admin'); break; }
      default: throw err('act');
    }
    return { ok: true };
  }

  async function call(method, path, body, key, headers = {}) {
    const c = await load();
    const shop = id => c.shops.find(x => x.id === id);
    const url = new URL(path, 'http://demo'), p = url.pathname, q = url.searchParams;
    let g;
    if (p === '/api/health') return { ok: true, stripe: false };
    /* recommendations: the preview has no seated tables, so no lift from ratings and "booked A also B" stays off */
    if (p === '/api/rec') return { ok: true, v: 1, pairs_on: false, boost: {}, pairs: {} };
    if (p === '/api/shops') return { ok: true, shops: c.shops.filter(x => ['on', 'paused'].includes(x.status)).map(pub) };
    if ((g = p.match(/^\/api\/shops\/(\w+)\/avail$/))) {
      const sh = shop(g[1]), day = q.get('day');
      if (!sh) throw err('not_found', 404);
      return { ok: true, day, slots: sh.slots.map(eat => {
        const qq = R.quote(row(sh), s, { day, eat, party: 1 }, now(), null);
        const left = Math.max(0, Math.min(sh.slot_cap - taken(sh.id, day, eat), sh.daily_cap - taken(sh.id, day)));
        const why = qq.err || ((sh.closed || []).includes(day) ? 'closed_day' : left ? '' : 'full');
        return { eat, left, ok: !why, why, price: qq.err ? null : qq.price, night: qq.err ? null : qq.night > 0, q_start: qq.err ? null : R.bkk(qq.q_start).hm };
      }) };
    }
    if ((g = p.match(/^\/api\/shops\/(\w+)\/info$/))) {
      seed();
      /* no Google key in the preview: no place id, so the Google Maps links find the shop by its name and address */
      if (!gplace.has(g[1])) { gplace.add(g[1]); gcount.find++; }
      return { ok: true, own: ownOf(g[1]), pid: null };
    }
    if (p === '/api/orders' && method === 'POST') {
      const sh = shop(body.shop);
      const qq = R.quote(row(sh), s, { day: body.day, eat: body.eat, party: Number(body.party) }, now(), null);
      if (qq.err) throw err(qq.err);
      if (taken(sh.id, body.day, body.eat) >= sh.slot_cap || taken(sh.id, body.day) >= sh.daily_cap) throw err('full', 409);
      const code = 'MR' + (Date.now().toString(36).toUpperCase() + 'DEMO').slice(-4) + pad(++seq);
      people();
      const pr = promoters.find(x => x.active && x.code === R.refCode(body.ref));
      const k = 'demo' + Math.random().toString(36).slice(2, 12);
      orders.set(code, { code, key: k, shop: sh.id, day: body.day, eat: body.eat, party: Number(body.party), name: body.name, channel: body.channel, contact: body.contact, lang: body.lang, status: 'hold',
        hold_until: now() + s.hold_min * 60, base: qq.base, night: qq.night, price: qq.price, paid: 0, refunded: 0, refund_due: 0, q_start: qq.q_start, cost: qq.cost, ref: pr ? pr.id : null, ref_rate: pr ? R.refPct(pr.rate, s) : 0, events: [{ id: 1, at: now(), kind: 'created', data: { price: qq.price }, photo: null, who: 'guest' }] });
      return { ok: true, code, key: k, status: 'hold', price: qq.price };
    }
    if ((g = p.match(/^\/api\/orders\/(\w+)(\/\w+)?$/))) {
      const o = orders.get(g[1]);
      if (g[2] === '/dish' && o && (o.key === key || headers['x-dish'])) {
        if (method === 'GET') return { ok: true, shop: o.shop, day: o.day, lang: o.lang, dish: dishInfo(o) };
        if (!q.get('consent')) throw err('consent');
        const st = dishInfo(o);
        if (!st || !st.can) throw err(st ? st.why : 'state', 409);
        const id = 'd' + Math.random().toString(16).slice(2).padEnd(31, '0').slice(0, 31);
        dishes.push({ id, code: o.code, shop_id: o.shop, at: now(), consent: 1, status: 'new', url: body instanceof Blob ? URL.createObjectURL(body) : DISH(30, 'new') });
        ev(o, 'dish', { id }, null, 'guest');
        return { ok: true, id, left: st.left - 1 };
      }
      if (!o || o.key !== key) throw err('not_found', 404);
      if (!g[2]) return view(o);
      if (g[2] === '/pay') { o.status = 'paid'; o.paid = o.price; o.pay_method = body.method; ev(o, 'paid', { method: body.method }); walk(o); return { ok: true, method: body.method, text: '' }; }
      if (g[2] === '/cancel') { const back = R.refundOnCancel(o, now()); o.status = 'cancelled'; o.refunded = back; ev(o, 'cancel', { refund: back }); if (back) ev(o, 'refund', { amount: back }); return { ok: true, status: 'cancelled', refund: back }; }
      if (g[2] === '/rate') { o.rating = Number(body.stars); ev(o, 'rate', { stars: o.rating }); return { ok: true }; }
    }

    if (p === '/api/ref') {
      people();
      const pr = promoters.find(x => x.active && x.code === R.refCode(body && body.code));
      if (!pr) throw err('ref', 404);
      const day = R.bkk(now()).day;
      if (!visits.some(v => v.pid === pr.id && v.day === day && v.who === 'me')) visits.push({ pid: pr.id, day, who: 'me' });
      return { ok: true, code: pr.code, days: R.REF_DAYS };
    }
    if (p === '/api/promo/me') {
      seed();
      const pr = promoters[0];
      if (!headers['x-promo'] || !pr.active) throw err('promo_only', 401);
      const { rows, table } = promoTab(pr.id), mine = table[pr.id] || { months: {}, total: R.promoBlank() }, m0 = R.monthOf(R.bkk(now()).day);
      mine.months[m0] ||= R.promoBlank();
      return { ok: true, t: now(), days: R.REF_DAYS, me: { name: pr.name, code: pr.code, pct: R.refPct(pr.rate, s) }, links: promoLinks(pr.code),
        months: Object.entries(mine.months).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 13).map(([month, r]) => ({ month, ...r, done: R.monthDone(month, now()) })),
        total: mine.total,
        recent: rows.sort((a, b) => b.created_at - a.created_at).slice(0, 30).map(o => ({ day: o.day, eat: o.eat, shop: o.shop_id, shop_name: (shop(o.shop_id) || {}).name || '', party: o.party, status: o.status,
          earn: R.commission(o.status, o.base_price, o.discount, o.ref_rate), could: R.commission('seated', o.base_price, o.discount, o.ref_rate) })) };
    }

    /* the queuer: in the demonstration every link is Somchai's */
    if (p.startsWith('/api/staff/')) {
      seed();
      if (!headers['x-staff']) throw err('staff_only', 401);
      const me = 'SDEMO1', t = now();
      if (p === '/api/staff/me') {
        const jobs = [...orders.values()].filter(o => o.staff_id === me && (['assigned', 'accepted', 'queuing', 'ready'].includes(o.status) || o.q_start > t - 86400)).sort((a, b) => a.q_start - b.q_start).map(o => {
          const sh = shop(o.shop), last = [...o.events].reverse().find(e => e.kind === 'arrive' || e.kind === 'progress');
          return { code: o.code, shop_id: o.shop, shop_name: sh.name, day: o.day, eat: o.eat, party: o.party, name: o.name, phone: o.channel === 'web' ? o.contact : '', status: o.status, q_start: o.q_start, ahead: o.ahead ?? null, eta: o.eta ?? null,
            all_present: sh.all_present, lead_notify: sh.lead_notify, ticket: sh.ticket, start_before: sh.start_before, last_at: last ? last.at : null, q_end: o.q_start + 3600, ...spOf(o, me) };
        });
        return { ok: true, staff: { id: me, name: staffList()[0].name }, jobs, t, arrive_early_min: s.arrive_early_min, sp_kb: s.shop_photo_kb };
      }
      if ((g = p.match(/^\/api\/staff\/orders\/(\w+)\/(photo|act|shopphoto)$/))) {
        const o = orders.get(g[1]);
        if (!o || o.staff_id !== me) throw err('not_found', 404);
        if (g[2] === 'shopphoto') {
          const kind = q.get('kind') || '', open = R.shopPhotoOpen({ staff_id: o.staff_id, status: o.status, q_end: o.q_start + 3600 }, me, kind, now());
          if (!open.ok) throw err(open.why, 409);
          if (!spOf(o, me).spopen.includes(kind)) throw err(sphotos.some(x => x.code === o.code && x.kind === kind && x.status !== 'no') ? 'taken' : 'enough', 409);
          const id = 's' + Math.random().toString(16).slice(2, 12).padEnd(31, '0');
          sphotos.push({ id, code: o.code, shop_id: o.shop, staff_id: me, kind, at: now(), status: 'new', url: body instanceof Blob ? URL.createObjectURL(body) : FRONT(90, 'new') });
          ev(o, 'shop_photo', { kind, id }, null, 'staff:' + me);
          return { ok: true, id, kind };
        }
        if (g[2] === 'photo') { const id = 'P' + Math.random().toString(36).slice(2, 10); photos.set(id, body instanceof Blob ? URL.createObjectURL(body) : TICKET('?')); return { ok: true, photo: id }; }
        return staffAct(o, body, me);
      }
      throw err('not_found', 404);
    }

    /* the admin: in the demonstration any key opens it */
    if (p.startsWith('/api/admin/')) {
      seed();
      if (!headers.authorization || headers.authorization === 'Bearer ') throw err('admin_only', 401);
      if (p === '/api/admin/orders') return { ok: true, orders: [...orders.values()].map(dbRow).sort((a, b) => b.q_start - a.q_start) };
      if ((g = p.match(/^\/api\/admin\/orders\/(\w+)$/))) { const o = orders.get(g[1]); if (!o) throw err('not_found', 404); const pr = promoters.find(x => x.id === o.ref); return { ok: true, order: dbRow(o), events: o.events.map(e => evRow(o, e)), outbox: outbox.filter(x => x.code === o.code), team_cost: R.teamCost(dbRow(o)), promoter: pr ? { id: pr.id, name: pr.name, code: pr.code } : null, commission: R.commission(o.status, o.base, o.discount || 0, o.ref_rate || 0) }; }
      if (p.startsWith('/api/admin/promoters')) return promoAdmin(method, p, q, body || {});
      if ((g = p.match(/^\/api\/admin\/orders\/(\w+)\/act$/))) { const o = orders.get(g[1]); if (!o) throw err('not_found', 404); return adminAct(o, body); }
      if (p === '/api/admin/shops' && method === 'GET') return { ok: true, shops: c.shops.map(x => ({ ...x, closed: x.closed || [], problems: R.shopProblems(row(x), s).problems })) };
      if ((g = p.match(/^\/api\/admin\/shops\/(\w+)\/closed$/))) { const x = shop(g[1]); x.closed = (x.closed || []).filter(d => d !== body.day); if (body.closed) x.closed.push(body.day); x.closed.sort(); return { ok: true }; }
      if ((g = p.match(/^\/api\/admin\/shops\/(\w+)$/))) {
        let x = shop(g[1]);
        if (!x) { x = { id: g[1], name: body.name || g[1], status: 'off', start_before: 120, slots: [], days: '1234567', daily_cap: 2, slot_cap: 1, max_party: 8, all_present: 0, lead_notify: 20, ticket: '', sellout: '', note: '' }; c.shops.push(x); }
        const next = { ...x, ...body };
        const { problems, plan } = R.shopProblems(row(next), s);
        if (problems.length && next.status === 'on') throw err('shop_problems', 400, { problems });
        Object.assign(x, next);
        return { ok: true, tier: plan.tier || '', pkg: plan.pkg || 0, problems };
      }
      if (p === '/api/admin/staff' && method === 'GET') return { ok: true, staff: staffList() };
      if (p === '/api/admin/staff') { const id = 'SDEMO' + (staffList().length + 1); staffList().push({ id, name: body.name, phone: body.phone || '', active: 1, created_at: now() }); return { ok: true, id, token: 'demo-link-' + id.toLowerCase() }; }
      if ((g = p.match(/^\/api\/admin\/staff\/(\w+)$/))) { const x = staffList().find(z => z.id === g[1]); if (typeof body.active === 'boolean') x.active = body.active ? 1 : 0; return { ok: true, token: body.new_token ? 'demo-link-' + Math.random().toString(36).slice(2, 10) : undefined }; }
      if (p === '/api/admin/dish') {
        const st = q.get('status') || 'new', cnt = {};
        for (const d of dishes) cnt[d.status] = (cnt[d.status] || 0) + 1;
        return { ok: true, dish: dishes.filter(d => d.status === st).sort((a, b) => b.at - a.at).map(({ url, ...d }) => ({ ...d, size: 52000, shop_name: (shop(d.shop_id) || {}).name || '', coupon_given: !!(orders.get(d.code) || {}).dishCoupon })), counts: cnt };
      }
      if ((g = p.match(/^\/api\/admin\/dish\/(\w+)$/))) {
        const d = dishes.find(x => x.id === g[1]);
        if (!d) throw err('not_found', 404);
        const to = body.ok ? 'ok' : 'no';
        if (d.status === to) throw err('same', 409);
        d.status = to; d.reviewed_at = now();
        const o = orders.get(d.code);
        let coupon = null;
        if (to === 'ok' && o && !o.dishCoupon) { coupon = o.dishCoupon = 'MRC' + Math.random().toString(36).slice(2, 8).toUpperCase(); ev(o, 'coupon', { code: coupon }); tell(o, 'dish_ok', { coupon }); }
        if (o) ev(o, to === 'ok' ? 'dish_ok' : 'dish_no', { id: d.id }, null, 'admin');
        return { ok: true, status: to, coupon };
      }
      /* 2026-12-16: the queuers' shop photos and how far the bookable shops are with our own photos */
      if (p === '/api/admin/shopphoto') {
        const st = q.get('status') || 'new', cnt = {};
        if (!['new', 'ok', 'no'].includes(st)) throw err('status', 400);
        for (const x of sphotos) cnt[x.status] = (cnt[x.status] || 0) + 1;
        return { ok: true, photos: sphotos.filter(x => x.status === st).sort((a, b) => b.at - a.at).map(({ url, ...x }) => ({ ...x, size: 48000, shop_name: (shop(x.shop_id) || {}).name || '' })), counts: cnt };
      }
      if ((g = p.match(/^\/api\/admin\/shopphoto\/(\w+)$/))) {
        const x = sphotos.find(z => z.id === g[1]);
        if (!x) throw err('not_found', 404);
        const to = body.ok ? 'ok' : 'no';
        if (x.status === to) throw err('same', 409);
        x.status = to; x.reviewed_at = now();
        const o = orders.get(x.code);
        if (o) ev(o, to === 'ok' ? 'shop_photo_ok' : 'shop_photo_no', { id: x.id }, null, 'admin');
        return { ok: true, status: to };
      }
      if (p === '/api/admin/rec') {
        const open = c.shops.filter(x => x.status === 'on').map(x => ({ id: x.id, name: x.name }));
        const by = (list, st) => Object.entries(list.filter(x => x.status === st && (x.consent === undefined || x.consent)).reduce((m, x) => ((m[x.shop_id] = (m[x.shop_id] || 0) + 1), m), {})).map(([shop_id, n]) => ({ shop_id, n }));
        const pend = [...by(sphotos, 'new'), ...by(dishes, 'new')].reduce((m, x) => ((m[x.shop_id] = (m[x.shop_id] || 0) + x.n), m), {});
        const photos = R.photoProgress(open, { dish: by(dishes, 'ok'), place: by(sphotos, 'ok'), pending: Object.entries(pend).map(([shop_id, n]) => ({ shop_id, n })) }, s);
        const seated = [...orders.values()].filter(o => o.status === 'seated').length;
        return { ok: true, photos: { ...photos, bytes: (dishes.length + sphotos.length) * 64000, cap: 500e6 }, pairs: { on: R.pairsOn(seated, s), seated, need: s.rec_pairs_seated, shops: 0 } };
      }
      if (p === '/api/admin/google') return { ok: true, month: R.monthOf(R.bkk(now()).day), key: false, cap: s.g_find_cap, find: gcount.find, months: [{ month: R.monthOf(R.bkk(now()).day), find: gcount.find }], shops: { asked: gplace.size, found: 0 } };
      if ((g = p.match(/^\/api\/admin\/hours\/(\w+)$/))) {
        if (body.hours === null) { hours.delete(g[1]); return { ok: true }; }
        const bad = R.hoursProblems(body.hours);
        if (bad.length) throw err('hours', 400, { problems: bad });
        hours.set(g[1], body.hours.map(h => ({ d: [...h.d].sort((x, y) => x - y), t: h.t })));
        return { ok: true };
      }
      if (p === '/api/admin/settings' && method === 'GET') return { ok: true, settings: { ...s }, defaults: R.DEFAULTS };
      if (p === '/api/admin/settings') { Object.assign(s, body); return { ok: true, settings: { ...s } }; }
      if (p === '/api/admin/report') {
        const from = q.get('from'), to = q.get('to'), rows = [...orders.values()].map(dbRow).filter(o => o.day >= from && o.day <= to && !['hold', 'expired'].includes(o.status));
        const per = {};
        for (const o of rows) { const r = (per[o.shop_id] ||= { orders: 0, received: 0, refunded: 0, refund_due: 0, team: 0 }); r.orders++; r.received += o.paid; r.refunded += o.refunded; r.refund_due += o.refund_due; r.team += R.teamCost(o); }
        for (const r of Object.values(per)) r.margin = r.received - r.refunded - r.refund_due - r.team;
        const total = Object.values(per).reduce((a, r) => { for (const k of Object.keys(r)) a[k] = (a[k] || 0) + r[k]; return a; }, {});
        return { ok: true, from, to, shops: per, total, fail: R.failStats(rows) };
      }
      if (p === '/api/admin/outbox' && (q.get('status') || 'todo') === 'todo') {
        /* the preview has no chat bots: every update waits for a person, with the words ready to copy */
        const word = { confirmed: 'ev_paid', assigned: 'ev_assign', arrived: 'ev_arrive', progress: 'ev_progress', come_now: 'ev_ready', seated: 'ev_seated', failed: 'ev_fail', late: 'ev_late', cancelled: 'ev_cancel', rate: 'rate_t' };
        const text = x => { const o = orders.get(x.code), li = ['zh', 'en', 'ms', 'th'].indexOf(x.lang); const w = (T[word[x.kind]] || T.ev_paid)[li < 0 ? 1 : li].replace('{n}', JSON.parse(x.data || '{}').ahead ?? ''); return `${o ? shop(o.shop).name : ''} · ${x.code}\n${w}`; };
        return { ok: true, bots: { tg: false, line: false, wa: false }, outbox: outbox.filter(x => x.status === 'new').map(x => ({ ...x, why: x.channel === 'wechat' ? 'wechat' : 'bot_off', text: text(x) })) };
      }
      if (p === '/api/admin/outbox') return { ok: true, outbox: outbox.filter(x => x.status === (q.get('status') || 'new')) };
      if (p === '/api/admin/desk/read') {
        /* the same reading as the back end (same file), on the sample restaurants */
        if (!IX) IX = P.shopIndex(await deskNames());
        const today = R.bkk(now()).day, pr = P.parse(String(body.text || '').slice(0, 1000), { today, index: IX });
        const id = body.shop || (pr.shops.length && (pr.shops.length === 1 || pr.shops[0].score > pr.shops[1].score) ? pr.shops[0].id : null);
        const sh = id ? shop(id) : null, day = body.day || pr.day;
        const free = (d, eat) => Math.min(sh.slot_cap - taken(sh.id, d, eat), sh.daily_cap - taken(sh.id, d));
        const days = sh && sh.status === 'on' ? Array.from({ length: s.max_days + 1 }, (_, i) => R.bkk(now() + i * 86400).day)
          .map(d => ({ day: d, ok: sh.slots.some(eat => !R.quote(row(sh), s, { day: d, eat, party: 1 }, now(), null).err && free(d, eat) > 0) })) : [];
        const slots = days.some(x => x.day === day) ? sh.slots.map(eat => { const qq = R.quote(row(sh), s, { day, eat, party: 1 }, now(), null), left = free(day, eat); return { eat, ok: !qq.err && left > 0, why: qq.err || (left > 0 ? '' : 'full'), night: qq.err ? 0 : qq.night }; }) : [];
        const eat = body.eat || (pr.time && slots.length ? P.pickSlot(pr.time, slots.map(x => x.eat)).want : null);
        return { ok: true, lang: R.LANGS.includes(body.lang) ? body.lang : pr.lang || 'zh', shop: id, open: c.shops.filter(x => x.status === 'on').map(x => x.id),
          shops: pr.shops.slice(0, 6).map(h => ({ id: h.id, name: (shop(h.id) || {}).name || h.id, status: (shop(h.id) || {}).status || 'none' })),
          day, eat, party: body.party || pr.party, name: body.name || pr.name, phone: pr.phone, max_party: sh ? sh.max_party : null, days, slots };
      }
      if (p === '/api/admin/desk/order') {
        const r = await call('POST', '/api/orders', { ...body, channel: 'wechat' });
        const o = orders.get(r.code);
        o.pay_method = 'manual';
        const sh = shop(o.shop);
        /* the same reply as the back end's, in the guest's language */
        const L = R.LANGS.includes(o.lang) ? o.lang : 'zh', q = (await pickRows()).get(sh.id);
        const nm = (q ? { zh: q.zh || q.en, en: q.en, ms: q.en, th: q.th || q.en }[L] : '') || sh.name;
        const reply = [`MaiRor · ${o.code}`, `${BW.t(L, 'l_shop')}: ${nm}`, `${BW.t(L, 'l_when')}: ${BW.longDay(L, o.day)} ${o.eat}`, `${BW.t(L, 'l_party')}: ${BW.ppl(L, o.party)}`,
          `${BW.t(L, 'l_name')}: ${o.name}`, `${BW.t(L, 'l_total')}: ${BW.thb(o.price)}`, BW.t(L, 'held', { t: R.bkk(o.hold_until).hm }), '',
          BW.t(L, 'transfer_t', { p: BW.thb(o.price) }), (s.manual_pay || '').trim() || BW.t(L, 'transfer_none'), '', BW.t(L, 'transfer_wait'), '', BW.t(L, 'order_page'), orderLink(o)].join('\n');
        return { ok: true, code: o.code, key: o.key, price: o.price, hold_until: o.hold_until, link: '', reply };
      }
      if ((g = p.match(/^\/api\/admin\/outbox\/(\d+)$/))) { const x = outbox.find(z => z.id === Number(g[1])); if (x) x.status = body.status; return { ok: true }; }
      throw err('not_found', 404);
    }
    throw err('not_found', 404);
  }
  return { call, photo: id => photos.get(id) || TICKET(id === 'SOLD' ? '—' : id), dishPhoto: id => { const d = dishes.find(x => x.id === id); return d && d.status !== 'no' ? d.url : DISH(0, '—'); },
    shopPhoto: id => { const x = sphotos.find(z => z.id === id); return x && x.status !== 'no' ? x.url : FRONT(0, '—'); } };
}
