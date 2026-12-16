/* The admin page: today's work first (payments to confirm, orders to assign, refunds owed), then shops, queuers, money,
   messages and settings. Anything that moves money asks once more, with the amount, before it is sent. */
import { CFG, esc, bkk, now, t, lang, call, photoUrl, dishUrl, spUrl, pickLang, useLang, hm, num, baht, dayText, errText, bar, langPicker, wire, store, picks, previewNav, monthText } from './kit.js?v=223e5278d5';
import * as R from '../rules.js?v=223e5278d5';

const KEY = 'mr.admin', LKEY = 'mr.admin.lang';
const S = {
  key: '', bad: '', tab: 'orders', langOpen: false, busy: false, msg: '',
  orders: null, staff: [], shops: [], filter: { todo: '', day: '', status: '' },
  open: null, edit: null, ask: null, link: null, report: null, range: null, outbox: null, bots: null, set: null, setForm: null, find: '', found: [], err: '',
  desk: { text: '', got: null, form: null, done: null, err: '' },
  pm: { month: '', data: null, form: { name: '', code: '', rate: '', contact: '' }, link: null, err: '', copied: '' },
  ph: { kind: 'dish', status: 'new', list: null, counts: {}, g: null, rec: null },
};
let root;
/* money: the last two weeks and the next two (money already taken for coming tables counts) */
S.range = { from: bkk(now() - 13 * 86400).day, to: bkk(now() + 14 * 86400).day };
const H = () => ({ authorization: 'Bearer ' + S.key });
const api = (m, p, b) => call(m, p, b, H());

const TABS = ['orders', 'desk', 'shops', 'staff', 'promo', 'photos', 'report', 'out', 'set'];
const LIVE = ['queuing', 'ready'];
const shopName = id => (S.shops.find(s => s.id === id) || {}).name || id;
const staffName = id => (S.staff.find(s => s.id === id) || {}).name || '';
const chip = st => `<span class="chip chip-${st}">${t('st_' + st)}</span>`;
const TODO = {
  pay: o => o.status === 'hold' && o.pay_method === 'manual' && o.hold_until > now(),
  assign: o => o.status === 'paid',
  refund: o => o.refund_due > 0,
  live: o => LIVE.includes(o.status),
};

/* ---------- loading ---------- */
async function guard(fn) {
  try { return await fn(); } catch (e) {
    if (e.status === 401 || e.code === 'admin_off') { S.bad = e.code === 'admin_off' ? t('ad_off') : t('ad_bad_key'); S.key = ''; store.del(KEY, true); draw(); throw e; }
    S.msg = errText(e); draw(); throw e;
  }
}
async function loadOrders() {
  const [o, st, sh] = await Promise.all([api('GET', '/api/admin/orders'), api('GET', '/api/admin/staff'), api('GET', '/api/admin/shops')]);
  S.orders = o.orders; S.staff = st.staff; S.shops = sh.shops;
}
async function loadTab() {
  S.err = '';
  await guard(async () => {
    if (S.tab === 'orders' || !S.orders) await loadOrders();
    if (S.tab === 'report') { S.report = await api('GET', `/api/admin/report?from=${S.range.from}&to=${S.range.to}`); }
    if (S.tab === 'out') { const j = await api('GET', '/api/admin/outbox?status=todo'); S.outbox = j.outbox; S.bots = j.bots || null; }
    if (S.tab === 'set') { const j = await api('GET', '/api/admin/settings'); S.set = j.settings; S.setForm = { ...j.settings }; }
    if (S.tab === 'promo') await loadPromo();
    if (S.tab === 'photos') await loadPhotos();
  });
  draw();
}

/* ---------- orders ---------- */
function todos() {
  const n = k => S.orders.filter(TODO[k]).length;
  return `<div class="todo">${['pay', 'assign', 'refund', 'live'].map(k => `<button type="button" class="todo-b${n(k) ? ' has' : ''}" data-act="todo:${k}" aria-pressed="${S.filter.todo === k}"><b>${n(k)}</b><span>${t('todo_' + k)}</span></button>`).join('')}</div>`;
}
function orders() {
  if (!S.orders) return '<p class="loading" aria-busy="true"></p>';
  const F = S.filter;
  const days = [...new Set(S.orders.map(o => o.day))].sort();
  const rows = S.orders.filter(o => (!F.todo || TODO[F.todo](o)) && (!F.day || o.day === F.day) && (!F.status || o.status === F.status))
    .sort((a, b) => (F.todo === 'live' || !F.todo ? a.q_start - b.q_start : 0) || a.q_start - b.q_start);
  const sel = `<div class="ofl"><label><span>${t('f_day')}</span><select data-ch="day"><option value="">${t('f_any_day')}</option>${days.map(d => `<option value="${d}"${F.day === d ? ' selected' : ''}>${esc(dayText(d))} · ${d.slice(5)}</option>`).join('')}</select></label>
    <label><span>${t('f_status')}</span><select data-ch="status"><option value="">${t('f_all')}</option>${R.STATUS.map(s => `<option value="${s}"${F.status === s ? ' selected' : ''}>${t('st_' + s)}</option>`).join('')}</select></label>
    ${F.todo || F.day || F.status ? `<button type="button" class="olk" data-act="clear">${t('f_all')}</button>` : ''}</div>`;
  const table = rows.length ? `<p class="on">${t('o_n', { n: rows.length })}</p><table class="ot"><thead><tr><th>${t('col_when')}</th><th>${t('col_shop')}</th><th>${t('col_guest')}</th><th class="r">${t('col_price')}</th><th>${t('col_status')}</th><th>${t('col_staff')}</th></tr></thead><tbody>${rows.map(o => `
    <tr data-act="open:${o.code}" tabindex="0" data-enter="open:${o.code}"><td><b>${esc(dayText(o.day))}</b> ${esc(o.eat)}<small>${esc(o.code)}</small></td><td data-l="${t('col_shop')}">${esc(shopName(o.shop_id))}</td><td data-l="${t('col_guest')}">${esc(o.name)}<small>${t('ppl', { n: o.party })}</small></td><td class="r num" data-l="${t('col_price')}">${baht(o.price)}${o.refund_due > 0 ? `<small class="warn">${t('todo_refund')} ${baht(o.refund_due)}</small>` : ''}</td><td>${chip(o.status)}${o.status === 'hold' && o.pay_method === 'manual' ? `<small>${t('d_pay_manual')}</small>` : ''}</td><td data-l="${t('col_staff')}">${esc(staffName(o.staff_id))}</td></tr>`).join('')}</tbody></table>` : `<p class="empty">${t('o_none')}</p>`;
  return todos() + sel + table;
}
function detail() {
  const D = S.open;
  if (!D.order) return `<div class="sh sh-side" role="dialog" aria-modal="true"><div class="sh-in"><p class="loading" aria-busy="true"></p></div></div>`;
  const o = D.order, M = R.MOVES.admin;
  const ch = { web: t('d_contact'), wa: 'WhatsApp', line: 'LINE', tg: 'Telegram', wechat: 'WeChat' }[o.channel] || o.channel;
  const acts = [];
  if (['hold', 'expired'].includes(o.status)) acts.push(`<button type="button" class="obtn obtn-main" data-act="ask:paid">${t('do_paid', { p: baht(o.price) })}</button>`);
  if (M.assign.includes(o.status)) {
    const on = S.staff.filter(s => s.active);
    acts.push(`<div class="arow"><label><span>${t('do_assign')}</span><select data-ch="assign">${on.map(s => `<option value="${s.id}"${s.id === (D.pickStaff || o.staff_id) ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label><button type="button" class="obtn ${o.status === 'paid' ? 'obtn-main' : 'obtn-alt'}" data-act="assign"${on.length ? '' : ' disabled'}>${t('do_assign_btn')}</button></div>`);
  }
  if (M.fail.includes(o.status)) acts.push(`<div class="arow"><label><span>${t('do_fail')}</span><select data-ch="reason">${Object.keys(R.FAIL_REASONS).map(r => `<option value="${r}"${D.reason === r ? ' selected' : ''}>${t('r_' + r)}</option>`).join('')}</select></label><button type="button" class="obtn obtn-alt" data-act="ask:fail">${t('do_fail')}</button></div>`);
  if (M.late.includes(o.status)) acts.push(`<button type="button" class="obtn obtn-alt" data-act="ask:late">${t('do_late')}</button>`);
  if (o.status === 'failed') acts.push(`<div class="arow"><label><span>${t('d_cause')}</span><select data-ch="cause">${['staff', 'profile', 'shop'].map(c => `<option value="${c}"${(D.cause || o.fail_cause) === c ? ' selected' : ''}>${t('cause_' + c)}</option>`).join('')}</select></label><button type="button" class="obtn obtn-alt" data-act="cause">${t('do_cause')}</button></div>`);
  if (o.refund_due > 0) {
    acts.push(`<div class="arow arow-wrap"><label><span>${t('do_refunded_amt', { p: baht(o.refund_due) })}</span><input type="number" inputmode="numeric" min="1" max="${o.refund_due}" data-in="ramt" value="${esc(D.ramt ?? o.refund_due)}"></label><label><span>${t('do_refunded_ref')}</span><input data-in="rref" value="${esc(D.rref || '')}" maxlength="80"></label><button type="button" class="obtn obtn-main" data-act="ask:refunded">${t('do_refunded')}</button></div>`);
    if (o.pay_method === 'stripe') acts.push(`<button type="button" class="obtn obtn-alt" data-act="ask:refund_retry">${t('do_retry')}</button>`);
  }
  if (M.cancel.includes(o.status)) acts.push(`<button type="button" class="olk olk-danger" data-act="ask:cancel">${t('do_cancel')}</button>`);
  const ev = e => {
    let d = e.data || {};
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch (x) { d = {}; } }
    const txt = e.kind === 'progress' ? t('ev_progress', { n: d.ahead }) : ['refund', 'refund_due', 'extra_refund'].includes(e.kind) ? t('ev_' + e.kind, { p: baht(d.amount) }) : e.kind === 'rate' ? t('ev_rate', { n: d.stars }) : t('ev_' + e.kind);
    const extra = [d.reason && t('r_' + d.reason) !== 'r_' + d.reason ? t('r_' + d.reason) : '', e.kind === 'arrive' && d.ahead != null ? t('ev_progress', { n: d.ahead }) : '', d.eta ? d.eta : '', d.method ? t(d.method === 'manual' ? 'd_pay_manual' : d.method === 'stripe' ? 'd_pay_stripe' : 'd_pay_none') : '', d.from && d.to ? `${t('cause_' + d.from)} → ${t('cause_' + d.to)}` : '', d.ref ? esc(d.ref) : ''].filter(Boolean).join(' · ');
    return `<li><time>${hm(e.at)}<small>${esc(bkk(e.at).day.slice(5))}</small></time><span>${esc(txt)}${extra ? `<small>${extra}</small>` : ''}<small>${esc(e.who || '')}</small></span>${e.photo ? `<a href="${photoUrl(e.photo)}" target="_blank" rel="noopener"><img src="${photoUrl(e.photo)}" alt="" loading="lazy"></a>` : ''}</li>`;
  };
  return `<div class="sh sh-side" role="dialog" aria-modal="true" aria-label="${esc(o.code)}"><div class="sh-in">
    <div class="sh-top"><button type="button" class="sh-x" data-act="close">${t('close')}</button></div>
    <p class="sh-job">${esc(o.code)}</p><h2 class="sh-t">${esc(shopName(o.shop_id))}</h2><p>${chip(o.status)}</p>
    <dl class="dl">
      <div><dt>${t('col_when')}</dt><dd><b>${esc(dayText(o.day))}</b> ${esc(o.eat)} · ${t('ppl', { n: o.party })}<small>${t('d_qstart', { t: hm(o.q_start), n: esc(o.eat) })}</small></dd></div>
      <div><dt>${t('col_guest')}</dt><dd>${esc(o.name)}<small>${esc(ch)} · ${esc(o.contact)} · ${esc(o.lang)}</small></dd></div>
      <div><dt>${t('d_pay')}</dt><dd>${baht(o.price)} · ${t(o.pay_method === 'manual' ? 'd_pay_manual' : o.pay_method === 'stripe' ? 'd_pay_stripe' : 'd_pay_none')}<small>${t('d_money', { p: baht(o.paid), r: baht(o.refunded), d: baht(o.refund_due) })}</small><small>${t('d_team', { p: baht(D.team_cost) })}</small></dd></div>
      ${o.staff_id ? `<div><dt>${t('col_staff')}</dt><dd>${esc(staffName(o.staff_id))}</dd></div>` : ''}
      ${o.fail_cause ? `<div><dt>${t('d_cause')}</dt><dd>${t('cause_' + o.fail_cause)}</dd></div>` : ''}
      ${D.promoter ? `<div><dt>${t('d_promo')}</dt><dd>${esc(D.promoter.name)} · <b>${esc(D.promoter.code)}</b><small>${o.status === 'seated' ? t('d_promo_earn', { p: baht(D.commission) }) : `${t('d_promo_wait')} · ${o.ref_rate}%`}</small></dd></div>` : ''}
    </dl>
    ${D.err ? `<p class="oer" role="alert">${esc(D.err)}</p>` : ''}
    ${acts.length ? `<div class="acts">${acts.join('')}</div>` : ''}
    <h3 class="sh-h3">${t('d_log')}</h3><ol class="evs">${D.events.map(ev).reverse().join('')}</ol>
    ${D.outbox.length ? `<h3 class="sh-h3">${t('d_out')}</h3><ul class="obx">${D.outbox.map(x => `<li><b>${esc(x.kind)}</b> · ${esc(x.channel)} · ${esc(x.status)}<small>${hm(x.created_at)}</small></li>`).join('')}</ul>` : ''}
  </div></div>`;
}
function askText(kind, o) {
  if (kind === 'paid') return t('do_paid_ask', { p: baht(o.price) });
  if (kind === 'fail') return t('do_fail_ask', { p: baht(R.refundOnFail(o)) });
  if (kind === 'late') return t('do_late_ask');
  if (kind === 'cancel') return t('do_cancel_ask', { p: baht(R.refundOnCancel(o, now())) });
  if (kind === 'refunded') return `${t('do_refunded')}: ${baht(Number(S.open.ramt ?? o.refund_due))}${S.open.rref ? ' · ' + esc(S.open.rref) : ''}`;
  if (kind === 'refund_retry') return `${t('do_retry')}: ${baht(o.refund_due)}`;
  if (kind === 'newlink') return t('st_newlink_ask');
  if (kind === 'pnewlink') return t('pr_newlink_ask');
  if (kind === 'ppaid') { const x = S.pm.data.promoters.find(z => z.id === S.ask.id); return t('pr_pay_ask', { p: baht(x.m.earned), n: esc(x.name), m: esc(monthLabel(S.pm.data.month)) }); }
  if (kind === 'settings') return t('set_ask');
  return '';
}
function confirmBox() {
  const A = S.ask;
  return `<div class="ask" role="alertdialog" aria-modal="true" aria-label="${esc(A.text)}"><div class="ask-in"><p>${A.text}</p>${A.list ? `<ul>${A.list}</ul>` : ''}<div class="ask-b"><button type="button" class="obtn obtn-alt" data-act="askno">${t('cancel')}</button><button type="button" class="obtn obtn-main" data-act="askyes"${S.busy ? ' disabled' : ''}>${t('do_yes')}</button></div></div></div>`;
}

/* ---------- shops ---------- */
const TICKETS = ['paper', 'machine', 'line', 'name', ''];
function shops() {
  const add = `<div class="sadd"><label><span>${t('s_add')}</span><input type="search" data-in="find" value="${esc(S.find)}" placeholder="${t('s_find')}" autocomplete="off"></label>${S.found.length ? `<ul class="sfound">${S.found.map(f => `<li><button type="button" data-act="newshop:${f.id}">${esc(f.name)}<small>${esc(f.id)}</small></button></li>`).join('')}</ul>` : ''}</div>`;
  if (!S.shops.length) return add + `<p class="empty">${t('s_none')}</p>`;
  const plan = s => { const p = R.plan(s.start_before, S.set || R.DEFAULTS); return p.err ? '' : `${p.tier} · ${p.pkg}h`; };
  const rank = { on: 0, paused: 1, off: 2, banned: 3 };
  const list = [...S.shops].sort((a, b) => rank[a.status] - rank[b.status] || a.name.localeCompare(b.name));
  return add + `<p class="on">${t('s_listed', { n: list.filter(s => s.status === 'on').length, m: list.length })}</p><table class="ot"><thead><tr><th>${t('col_shop')}</th><th>${t('s_status')}</th><th>${t('s_before')}</th><th>${t('s_slots')}</th><th class="r">${t('s_daily')}</th></tr></thead><tbody>${list.map(s => `
    <tr data-act="editshop:${s.id}" tabindex="0" data-enter="editshop:${s.id}"><td>${esc(s.name)}<small>${esc(s.id)}</small>${s.problems.length ? `<small class="warn">${s.problems.map(p => t('p_' + p)).join(' · ')}</small>` : ''}</td><td><span class="chip chip-s-${s.status}">${t('s_' + s.status)}</span></td><td class="num">${s.start_before}′<small>${plan(s)}</small></td><td class="num">${s.slots.join(' · ')}</td><td class="r num">${s.daily_cap} / ${s.slot_cap}</td></tr>`).join('')}</tbody></table>`;
}
function shopForm() {
  const E = S.edit, f = E.form;
  const p = R.plan(Number(f.start_before), S.set || R.DEFAULTS);
  const planText = p.err === 'mid_gap' ? t('s_plan_gap') : p.err ? t('s_plan_bad') : t('s_plan', { t: p.tier, h: p.pkg, p: baht((S.set || R.DEFAULTS)['price_' + p.tier]) });
  const n = (k, label, tip = '') => `<label class="fd"><span>${t(label)}</span><input type="number" inputmode="numeric" data-sf="${k}" value="${esc(f[k])}" min="0" max="${k === 'start_before' ? 705 : 99}">${tip}</label>`;
  const wk = ['1', '2', '3', '4', '5', '6', '7'];
  const closed = (S.shops.find(s => s.id === E.id) || {}).closed || [];
  return `<div class="sh sh-side" role="dialog" aria-modal="true" aria-label="${esc(f.name)}"><div class="sh-in">
    <div class="sh-top"><button type="button" class="sh-x" data-act="close">${t('close')}</button></div>
    <p class="sh-job">${esc(E.id)}</p><h2 class="sh-t">${esc(f.name || t('s_add'))}</h2>
    <form class="sf" onsubmit="return false">
      ${E.isNew ? `<label class="fd"><span>${t('s_new_name')}</span><input data-sf="name" value="${esc(f.name)}" maxlength="80"></label>` : ''}
      <fieldset class="fd"><legend>${t('s_status')}</legend><div class="ochips">${['on', 'off', 'paused', 'banned'].map(s => `<button type="button" class="ochip" data-act="sfset:status:${s}" aria-pressed="${f.status === s}">${t('s_' + s)}</button>`).join('')}</div></fieldset>
      ${n('start_before', 's_before', `<small>${t('s_before_tip')}</small><small class="plan${p.err ? ' warn' : ''}">${planText}</small>`)}
      <label class="fd"><span>${t('s_slots')}</span><input data-sf="slots" value="${esc(f.slots)}" inputmode="numeric" autocomplete="off"><small>${t('s_slots_tip')}</small></label>
      <fieldset class="fd"><legend>${t('s_days')}</legend><div class="ochips">${wk.map((d, i) => `<button type="button" class="ochip" data-act="sfday:${d}" aria-pressed="${f.days.includes(d)}">${esc(dayName(i))}</button>`).join('')}</div></fieldset>
      <div class="sf-3">${n('daily_cap', 's_daily')}${n('slot_cap', 's_slotcap')}${n('max_party', 's_party')}</div>
      <fieldset class="fd"><legend>${t('s_ticket')}</legend><div class="ochips">${TICKETS.map(k => `<button type="button" class="ochip" data-act="sfset:ticket:${k}" aria-pressed="${f.ticket === k}">${t('tk_' + k)}</button>`).join('')}</div></fieldset>
      ${n('lead_notify', 's_lead')}
      <label class="fd fd-check"><input type="checkbox" data-sf="all_present"${f.all_present ? ' checked' : ''}><span>${t('s_allp')}</span></label>
      <label class="fd"><span>${t('s_sellout')}</span><input data-sf="sellout" value="${esc(f.sellout)}" maxlength="80"></label>
      <label class="fd"><span>${t('s_note')}</span><textarea data-sf="note" rows="3" maxlength="500">${esc(f.note)}</textarea></label>
      <label class="fd"><span>${t('s_hours_t')}</span><textarea data-sf="hours" rows="3" maxlength="300" placeholder="12345 10:00-14:00, 17:00-22:00&#10;67 09:00-22:00" autocomplete="off">${esc(f.hours || '')}</textarea><small>${t('s_hours_tip')}</small></label>
      ${E.problems && E.problems.length ? `<p class="oer" role="alert">${E.problems.map(x => t('p_' + x)).join(' · ')}</p>` : ''}${E.err ? `<p class="oer" role="alert">${esc(E.err)}</p>` : ''}
      <button type="button" class="obtn obtn-main" data-act="saveshop"${S.busy ? ' disabled' : ''}>${t('save')}</button>
    </form>
    ${E.isNew ? '' : `<h3 class="sh-h3">${t('s_closed')}</h3><div class="arow"><input type="date" data-in="cday" value="${esc(E.cday || '')}" min="${bkk(now()).day}"><button type="button" class="obtn obtn-alt" data-act="closeday"${E.cday ? '' : ' disabled'}>${t('s_closed_add')}</button></div>
      <ul class="cdays">${closed.length ? closed.map(d => `<li>${esc(dayText(d))} · ${d}<button type="button" class="olk" data-act="openday:${d}">${t('cancel')}</button></li>`).join('') : `<li>${t('s_closed_none')}</li>`}</ul>`}
  </div></div>`;
}
function dayName(i) { const L = lang(); return { zh: ['一', '二', '三', '四', '五', '六', '日'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], th: ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'] }[L][i]; }

/* ---------- queuers ---------- */
function staff() {
  const link = S.link ? `<div class="olink" role="status"><h3>${t('st_link_t', { n: esc(S.link.name) })}</h3><p>${t('st_link_d')}</p><code>${esc(S.link.url)}</code><div class="arow"><button type="button" class="obtn obtn-main" data-act="copylink">${t(S.link.copied ? 'copied' : 'copy')}</button><a class="obtn obtn-alt" href="https://wa.me/?text=${encodeURIComponent(t('st_msg') + ' ' + S.link.url)}" target="_blank" rel="noopener noreferrer">${t('st_wa')}</a></div></div>` : '';
  const add = `<div class="arow arow-wrap sadd"><label><span>${t('st_name')}</span><input data-in="sname" maxlength="40" autocomplete="off" value="${esc(S.sname || '')}" data-enter="addstaff"></label><label><span>${t('st_phone')}</span><input data-in="sphone" maxlength="24" inputmode="tel" value="${esc(S.sphone || '')}" data-enter="addstaff"></label><button type="button" class="obtn obtn-main" data-act="addstaff"${S.busy ? ' disabled' : ''}>${t('st_add')}</button></div>`;
  const rows = S.staff.length ? `<ul class="stl">${S.staff.map(s => `<li${s.active ? '' : ' class="off"'}><span><b>${esc(s.name)}</b><small>${esc(s.phone)} · ${esc(s.id)}${s.active ? '' : ' · ' + t('st_inactive')}</small></span><span class="stl-b"><button type="button" class="obtn obtn-alt" data-act="ask:newlink:${s.id}">${t('st_newlink')}</button><button type="button" class="olk" data-act="active:${s.id}:${s.active ? 0 : 1}">${t(s.active ? 'st_off' : 'st_on')}</button></span></li>`).join('')}</ul>` : `<p class="empty">${t('st_none')}</p>`;
  return link + add + rows;
}

/* ---------- money ---------- */
function report() {
  const r = S.report, R0 = S.range;
  const head = `<div class="ofl"><label><span>${t('rp_from')}</span><input type="date" data-in="from" value="${R0.from}"></label><label><span>${t('rp_to')}</span><input type="date" data-in="to" value="${R0.to}"></label><button type="button" class="obtn obtn-alt" data-act="report">${t('rp_show')}</button></div>`;
  if (!r) return head + '<p class="loading" aria-busy="true"></p>';
  const ids = Object.keys(r.shops);
  if (!ids.length) return head + `<p class="empty">${t('rp_none')}</p>`;
  const T0 = r.total, k = ['received', 'refunded', 'refund_due', 'team', 'margin'], lab = { received: 'rp_received', refunded: 'rp_refunded', refund_due: 'rp_due', team: 'rp_team', margin: 'rp_margin' };
  const tiles = `<dl class="tiles">${k.map(x => `<div${x === 'margin' ? ' class="hi"' : ''}><dt>${t(lab[x])}</dt><dd class="num">${baht(T0[x])}</dd></div>`).join('')}</dl>`;
  const table = `<table class="ot"><thead><tr><th>${t('col_shop')}</th><th class="r">${t('rp_orders')}</th>${k.map(x => `<th class="r">${t(lab[x])}</th>`).join('')}</tr></thead><tbody>${ids.map(id => `<tr><td><b>${esc(shopName(id))}</b></td><td class="r num" data-l="${t('rp_orders')}">${r.shops[id].orders}</td>${k.map(x => `<td class="r num" data-l="${t(lab[x])}">${baht(r.shops[id][x])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const fail = `<h3 class="sh-h3">${t('rp_fail')}</h3><ul class="fl">${Object.entries(r.fail).map(([id, f]) => `<li><b>${esc(shopName(id))}</b><span>${t('rp_valid', { n: f.valid })} · ${f.enough ? t('rp_rate', { r: Math.round(f.rate * 100) + '%' }) : t('rp_few')}</span><small>${t('rp_by', { a: f.by.staff, b: f.by.profile, c: f.by.shop })}</small></li>`).join('')}</ul>`;
  return head + tiles + table + fail;
}
function outbox() {
  const B = S.bots;
  const bots = B ? `<p class="obots">${t('ob_bots')}: ${[['tg', 'Telegram'], ['line', 'LINE'], ['wa', 'WhatsApp']].map(([k, n]) => `<span class="${B[k] ? 'on' : ''}">${n} ${t(B[k] ? 'ob_on' : 'ob_off')}</span>`).join(' · ')}</p>` : '';
  const tip = `${bots}<p class="otip">${t('ob_tip')}</p>`;
  if (!S.outbox) return tip + '<p class="loading" aria-busy="true"></p>';
  if (!S.outbox.length) return tip + `<p class="empty">${t('ob_none')}</p>`;
  const who = x => (x.channel === 'wechat' ? 'WeChat ' : x.channel === 'wa' ? 'WhatsApp ' : x.channel === 'line' ? 'LINE ' : x.channel === 'tg' ? 'Telegram ' : '') + x.contact;
  /* a notice for the admin (2026-12-16): only to read, then "got it" */
  const mine = x => `<li><div class="mg-h"><b>${t('obk_' + x.kind)}</b><span class="mg-why mg-why-admin">${t('ob_why_admin')}</span></div><p class="mg-m">${hm(x.created_at)}</p><p class="mg-t mg-note">${esc(x.text)}</p>
    <div class="mg-b"><button type="button" class="obtn obtn-main" data-act="ob:${x.id}:sent">${t('ob_ack')}</button></div></li>`;
  return tip + `<ul class="obl obl-msg">${S.outbox.map(x => x.why === 'admin' ? mine(x) : `<li><div class="mg-h"><b>${t('obk_' + x.kind)}</b><span class="mg-why mg-why-${esc(x.why)}">${t('ob_why_' + x.why)}</span></div>
    <p class="mg-m">${esc(x.code)} · ${t('ob_to', { x: esc(who(x)) })} · ${hm(x.created_at)}</p><pre class="mg-t">${esc(x.text)}</pre>${x.err ? `<p class="mg-err">${esc(x.err)}</p>` : ''}
    <div class="mg-b"><button type="button" class="obtn obtn-main" data-act="obcopy:${x.id}">${t(S.copied === x.id ? 'copied' : 'copy')}</button><button type="button" class="obtn obtn-alt" data-act="ob:${x.id}:sent">${t('ob_sent')}</button>${x.why === 'failed' ? `<button type="button" class="obtn obtn-alt" data-act="ob:${x.id}:retry">${t('ob_retry')}</button>` : ''}<button type="button" class="olk" data-act="ob:${x.id}:skip">${t('ob_skip')}</button></div></li>`).join('')}</ul>`;
}

/* ---------- the WeChat desk ---------- */
const DLANG = [['zh', '中文'], ['en', 'English'], ['ms', 'Melayu'], ['th', 'ไทย']];
function desk() {
  const D = S.desk, G = D.got, F = D.form;
  if (D.done) {
    return `<section class="dk"><p class="dk-ok" role="status">${t('desk_done', { c: `<b>${esc(D.done.code)}</b>`, t: hm(D.done.hold_until) })}</p>
      <h3 class="sh-h3">${t('desk_reply')}</h3><pre class="mg-t dk-reply">${esc(D.done.reply)}</pre>
      <div class="mg-b"><button type="button" class="obtn obtn-main" data-act="dcopy">${t(D.copied ? 'copied' : 'copy')}</button><button type="button" class="obtn obtn-alt" data-act="dnext">${t('desk_next')}</button></div></section>`;
  }
  const head = `<p class="otip">${t('desk_tip')}</p><label class="fd"><span>${t('desk_paste')}</span><textarea data-in="dtext" rows="3" maxlength="1000" placeholder="${esc(t('desk_paste_ph'))}">${esc(D.text)}</textarea></label>
    <button type="button" class="obtn obtn-alt" data-act="dread"${S.busy || !D.text.trim() ? ' disabled' : ''}>${t('desk_read')}</button>`;
  if (!G) return `<section class="dk">${head}${D.err ? `<p class="oer" role="alert">${esc(D.err)}</p>` : ''}</section>`;
  const open = S.shops.filter(x => x.status === 'on');
  const opt = (v, label, on, dis) => `<option value="${esc(v)}"${on ? ' selected' : ''}${dis ? ' disabled' : ''}>${esc(label)}</option>`;
  const shopSel = `<select data-dk="shop"><option value="">${t('desk_pick')}</option>${open.map(x => opt(x.id, x.name, x.id === F.shop)).join('')}</select>`;
  const daySel = `<select data-dk="day"${G.days.length ? '' : ' disabled'}><option value="">${t('desk_pick')}</option>${G.days.map(d => opt(d.day, dayText(d.day) + (d.ok ? '' : ' · ' + t('desk_full')), d.day === F.day, !d.ok)).join('')}</select>`;
  const timeSel = `<select data-dk="eat"${G.slots.length ? '' : ' disabled'}><option value="">${t('desk_pick')}</option>${G.slots.map(x => opt(x.eat, x.eat + (x.ok ? (x.night ? ' · +' + baht(x.night) : '') : ' · ' + t('desk_full')), x.eat === F.eat, !x.ok)).join('')}</select>`;
  const miss = deskMissing(F);
  const closed = F.shop && !open.some(x => x.id === F.shop);
  return `<section class="dk">${head}<h3 class="sh-h3">${t('desk_got')}</h3>
    <div class="dk-f"><label class="fd"><span>${t('desk_shop')}</span>${shopSel}${closed ? `<small class="dk-warn">${t('desk_closed')}</small>` : ''}</label>
    <label class="fd"><span>${t('desk_day')}</span>${daySel}</label><label class="fd"><span>${t('desk_time')}</span>${timeSel}</label>
    <label class="fd"><span>${t('desk_party')}</span><input type="number" inputmode="numeric" min="1" max="${G.max_party || 8}" data-dk="party" value="${esc(F.party || '')}"></label>
    <label class="fd"><span>${t('desk_name')}</span><input data-dk="name" maxlength="40" value="${esc(F.name || '')}"></label>
    <label class="fd"><span>${t('desk_contact')}</span><input data-dk="contact" maxlength="64" autocomplete="off" value="${esc(F.contact || '')}"></label>
    <label class="fd"><span>${t('desk_lang')}</span><select data-dk="lang">${DLANG.map(([v, n]) => opt(v, n, v === F.lang)).join('')}</select></label>
    <label class="fd"><span>${t('desk_ref')}</span><input data-dk="ref" maxlength="12" autocomplete="off" autocapitalize="characters" value="${esc(F.ref || '')}"></label></div>
    <p class="otip dk-miss"${miss.length ? '' : ' hidden'}>${miss.length ? t('desk_missing', { x: miss.join('、') }) : ''}</p>${D.err ? `<p class="oer" role="alert">${esc(D.err)}</p>` : ''}
    <button type="button" class="obtn obtn-main" data-act="dorder"${miss.length || S.busy ? ' disabled' : ''}>${t('desk_order')}</button></section>`;
}
const DESK_NEED = [['shop', 'desk_shop'], ['day', 'desk_day'], ['eat', 'desk_time'], ['party', 'desk_party'], ['name', 'desk_name'], ['contact', 'desk_contact']];
const deskMissing = F => DESK_NEED.filter(([k]) => !String(F[k] || '').trim()).map(([, w]) => t(w));
async function deskRead(want = {}) {
  const D = S.desk;
  S.busy = true; D.err = ''; draw();
  try {
    if (!S.shops.length) await loadOrders();
    const j = await api('POST', '/api/admin/desk/read', { text: D.text, ...want });
    const F = D.form || {};
    D.got = j;
    D.form = { shop: j.shop || '', day: j.day || '', eat: j.eat || '', party: j.party || F.party || '', name: j.name || F.name || '', contact: F.contact || '', lang: j.lang || 'zh', ref: F.ref || '' };
    if (j.eat && !j.slots.some(x => x.eat === j.eat && x.ok)) D.form.eat = '';
    if (j.day && !j.days.some(d => d.day === j.day && d.ok)) D.form.day = '';
  } catch (e) { D.err = errText(e); }
  S.busy = false; draw();
}

const SET_GROUPS = [['g_price', ['price_A', 'price_B', 'price_C', 'night_price', 'coupon_pct', 'coupon_days']], ['g_team', ['pkg_3', 'pkg_5', 'pkg_12', 'pkg_24', 'night_cost', 'handoff_min']],
  ['g_time', ['hold_min', 'min_lead_min', 'max_days', 'arrive_early_min', 'photo_days', 'holds_per_ip']], ['g_promo', ['promo_pct']],
  ['g_photos', ['g_find_cap', 'dish_per_order', 'dish_days']],
  ['g_rec', ['shop_photo_min', 'shop_photo_pct', 'shop_photo_shops', 'shop_photo_per_kind', 'shop_photo_kb', 'rec_pairs_seated', 'rec_pair_min']]];
function settings() {
  if (!S.setForm) return '<p class="loading" aria-busy="true"></p>';
  const f = S.setForm;
  return `<p class="otip">${t('set_tip')}</p>${SET_GROUPS.map(([g, ks]) => `<fieldset class="sg"><legend>${t(g)}</legend>${ks.map(k => `<label class="fd"><span>${t('k_' + k)}</span><input type="number" inputmode="numeric" min="0" max="100000" data-set="${k}" value="${esc(f[k])}"></label>`).join('')}</fieldset>`).join('')}
    <fieldset class="sg sg-1"><legend>${t('g_pay')}</legend><label class="fd"><span class="vh">${t('k_manual_pay')}</span><textarea data-set="manual_pay" rows="5" maxlength="4000">${esc(f.manual_pay)}</textarea></label></fieldset>
    ${S.err ? `<p class="oer" role="alert">${esc(S.err)}</p>` : ''}<button type="button" class="obtn obtn-main" data-act="saveset"${S.busy ? ' disabled' : ''}>${t('save')}</button>`;
}

/* ---------- page ---------- */
function draw() {
  const right = `${S.key ? `<button type="button" class="olk olk-inv" data-act="signout">${t('ad_out')}</button>` : ''}${langPicker(S.langOpen)}`;
  let body;
  if (!S.key) {
    body = `<div class="login"><h1>${t('ad_title')}</h1><label class="fd"><span>${t('ad_key')}</span><input type="password" data-in="key" data-enter="signin" autocomplete="current-password"><small>${CFG.demo ? t('ad_key_demo') : t('ad_key_tip')}</small></label>${S.bad ? `<p class="oer" role="alert">${esc(S.bad)}</p>` : ''}<button type="button" class="obtn obtn-main" data-act="signin">${t('ad_enter')}</button></div>`;
  } else {
    const view = { orders, desk, shops, staff, promo, photos, report, out: outbox, set: settings }[S.tab]();
    body = `<nav class="otabs" aria-label="${t('ad_title')}">${TABS.map(k => `<button type="button" data-act="tab:${k}" aria-current="${S.tab === k ? 'page' : 'false'}">${t('tab_' + k)}</button>`).join('')}</nav>${CFG.demo ? `<p class="odemo">${t('demo')}</p>` : ''}<div class="ov">${view}</div>`;
  }
  root.innerHTML = `${bar(t('ad_title'), right)}<main class="ad" id="main">${body}${previewNav()}</main>${S.open ? detail() : ''}${S.edit ? shopForm() : ''}${S.ask ? confirmBox() : ''}${S.msg ? `<p class="toast" role="status">${esc(S.msg)}</p>` : ''}`;
  document.documentElement.classList.toggle('lock', !!(S.open || S.edit || S.ask));
  document.documentElement.dataset.ready = '1';
}
function toast(m) { S.msg = m; draw(); setTimeout(() => { S.msg = ''; const el = root.querySelector('.toast'); if (el) el.remove(); }, 2400); }

async function openOrder(code) {
  S.open = { code };
  draw();
  try { Object.assign(S.open, await api('GET', `/api/admin/orders/${code}`)); } catch (e) { S.open = null; S.msg = errText(e); }
  draw();
}
async function orderAct(body) {
  const code = S.open.code;
  S.busy = true; draw();
  try { await api('POST', `/api/admin/orders/${code}/act`, body); S.busy = false; S.ask = null; await loadOrders(); await openOrder(code); toast(t('done')); }
  catch (e) { S.busy = false; S.ask = null; if (S.open) S.open.err = e.code === 'amount' ? t('do_refunded_amt', { p: baht(S.open.order.refund_due) }) : errText(e); draw(); }
}
const formOf = s => ({ name: s.name || '', status: s.status || 'off', start_before: s.start_before ?? 120, slots: (s.slots || []).join(', '), days: s.days || '1234567', daily_cap: s.daily_cap ?? 2, slot_cap: s.slot_cap ?? 1, max_party: s.max_party ?? 6, all_present: !!s.all_present, lead_notify: s.lead_notify ?? 20, ticket: s.ticket || '', sellout: s.sellout || '', note: s.note || '' });

const A = {
  langs() { S.langOpen = !S.langOpen; draw(); },
  lang(l) { useLang(LKEY, l); S.langOpen = false; draw(); },
  async signin() {
    const v = (root.querySelector('[data-in="key"]') || {}).value || '';
    if (!v && !CFG.demo) return;
    S.key = v || 'demo'; S.bad = '';
    try { await loadOrders(); store.set(KEY, S.key, true); } catch (e) { if (e.status === 401 || e.code === 'admin_off') { S.bad = e.code === 'admin_off' ? t('ad_off') : t('ad_bad_key'); S.key = ''; } else S.bad = errText(e); }
    draw();
  },
  signout() { store.del(KEY, true); Object.assign(S, { key: '', orders: null, open: null, edit: null, ask: null }); draw(); },
  tab(k) { S.tab = k; S.open = S.edit = S.ask = null; S.link = null; S.pm.link = null; S.pm.copied = ''; draw(); loadTab(); },
  todo(k) { S.filter.todo = S.filter.todo === k ? '' : k; draw(); },
  clear() { S.filter = { todo: '', day: '', status: '' }; draw(); },
  open(code) { openOrder(code); },
  close() { S.open = S.edit = null; draw(); },
  ask(v) {
    const [kind, id] = v.split(':');
    if (kind === 'newlink' || kind === 'pnewlink') { S.ask = { kind, id, text: askText(kind) }; return draw(); }
    if (kind === 'ppaid') { S.ask = { kind, id }; S.ask.text = askText(kind); return draw(); }
    if (kind === 'fail' && !S.open.reason) S.open.reason = Object.keys(R.FAIL_REASONS)[0];
    S.ask = { kind, text: askText(kind, S.open.order) };
    draw();
  },
  askno() { S.ask = null; draw(); },
  async askyes() {
    const k = S.ask.kind, D = S.open;
    if (k === 'paid') return orderAct({ act: 'paid' });
    if (k === 'fail') return orderAct({ act: 'fail', reason: D.reason });
    if (k === 'late') return orderAct({ act: 'late' });
    if (k === 'cancel') return orderAct({ act: 'cancel' });
    if (k === 'refunded') return orderAct({ act: 'refunded', amount: Number(D.ramt ?? D.order.refund_due), ref: D.rref || '' });
    if (k === 'refund_retry') return orderAct({ act: 'refund_retry' });
    if (k === 'newlink') return staffLink(S.ask.id, { new_token: true });
    if (k === 'pnewlink') return promoSet(S.ask.id, { new_token: true });
    if (k === 'ppaid') return promoPaid(S.ask.id, false);
    if (k === 'settings') return saveSettings();
  },
  assign() { const D = S.open; orderAct({ act: 'assign', staff: D.pickStaff || (root.querySelector('[data-ch="assign"]') || {}).value }); },
  cause() { const D = S.open; orderAct({ act: 'cause', cause: D.cause || D.order.fail_cause }); },
  newshop(id) {
    const pk = S.found.find(f => f.id === id);
    S.edit = { id, isNew: !S.shops.some(s => s.id === id), form: formOf({ name: pk ? pk.name : '' }) };
    if (!S.edit.isNew) S.edit.form = formOf(S.shops.find(s => s.id === id));
    S.find = ''; S.found = []; draw();
  },
  editshop(id) { const s = S.shops.find(x => x.id === id); S.edit = { id, isNew: false, form: formOf(s), problems: s.problems }; draw(); loadHours(id); },
  sfset(v) { const [k, val] = v.split(':'); S.edit.form[k] = val || ''; draw(); },
  sfday(d) { const f = S.edit.form; f.days = f.days.includes(d) ? f.days.replace(d, '') : [...f.days + d].sort().join(''); draw(); },
  async saveshop() {
    const E = S.edit, f = E.form;
    const body = { ...f, slots: f.slots.split(/[,\s，、]+/).filter(Boolean).map(x => x.replace(/^(\d):/, '0$1:')), all_present: f.all_present ? 1 : 0 };
    for (const k of ['start_before', 'daily_cap', 'slot_cap', 'max_party', 'lead_notify']) body[k] = Number(f[k]);
    const hr = hoursParse(f.hours || '');
    if (hr === false) { E.err = t('s_hours_bad'); return draw(); }
    delete body.hours;
    S.busy = true; E.err = ''; draw();
    try {
      if ((f.hours || '').trim() !== (E.hours0 || '').trim()) await api('PUT', `/api/admin/hours/${E.id}`, { hours: hr });
      const j = await api('PUT', `/api/admin/shops/${E.id}`, body);
      S.busy = false; S.edit = null; await loadOrders(); toast(t('s_saved'));
      if (j.problems && j.problems.length) A.editshop(E.id);
    } catch (e) { S.busy = false; E.problems = e.j && e.j.problems; E.err = e.code === 'banned' ? t('p_banned') : E.problems ? '' : errText(e); draw(); }
  },
  async closeday() { await dayClosed(S.edit.cday, true); },
  async openday(d) { await dayClosed(d, false); },
  async addstaff() {
    const name = (S.sname || '').trim();
    if (!name || S.busy) return;
    S.busy = true; draw();
    try {
      const j = await api('POST', '/api/admin/staff', { name, phone: (S.sphone || '').trim() });
      S.busy = false; S.sname = S.sphone = '';
      S.link = { name, url: teamUrl(j.token) };
      S.staff = (await api('GET', '/api/admin/staff')).staff;
    } catch (e) { S.busy = false; S.msg = errText(e); }
    draw();
  },
  async active(v) { const [id, on] = v.split(':'); await staffLink(id, { active: on === '1' }); },
  async copylink() { try { await navigator.clipboard.writeText(S.link.url); S.link.copied = true; draw(); } catch (e) { /* not allowed: the link stays on screen to copy by hand */ } },
  async report() { S.report = null; draw(); await loadTab(); },
  async ob(v) { const [id, st] = v.split(':'); try { await api('POST', `/api/admin/outbox/${id}`, { status: st }); S.outbox = S.outbox.filter(x => String(x.id) !== id); if (st === 'retry') toast(t('done')); } catch (e) { S.msg = errText(e); } draw(); },
  async obcopy(id) { const x = S.outbox.find(z => String(z.id) === String(id)); try { await navigator.clipboard.writeText(x.text); S.copied = x.id; } catch (e) { /* not allowed: the text stays on screen to copy by hand */ } draw(); },
  dread() { if (S.desk.text.trim()) deskRead(); },
  async dorder() {
    const D = S.desk, F = D.form;
    S.busy = true; D.err = ''; draw();
    try {
      const j = await api('POST', '/api/admin/desk/order', { shop: F.shop, day: F.day, eat: F.eat, party: Number(F.party), name: F.name.trim(), contact: F.contact.trim(), lang: F.lang, ref: (F.ref || '').trim() });
      D.done = j; D.copied = false;
      loadOrders().then(draw).catch(() => {});
    } catch (e) { D.err = e.code === 'full' || e.code === 'too_soon' || e.code === 'no_slot' ? t('desk_full') + ' · ' + errText(e) : errText(e); }
    S.busy = false; draw();
  },
  async dcopy() { try { await navigator.clipboard.writeText(S.desk.done.reply); S.desk.copied = true; } catch (e) { /* the reply stays on screen */ } draw(); },
  pmonth(v) { S.pm.month = v; S.pm.data = null; draw(); loadPromo().then(draw); },
  async padd() {
    const F = S.pm.form;
    if (!F.name.trim() || S.busy) return;
    if (F.code.trim() && !R.refCode(F.code)) { S.pm.err = t('e_code'); return draw(); }
    S.busy = true; S.pm.err = ''; draw();
    try {
      const j = await api('POST', '/api/admin/promoters', { name: F.name.trim(), code: F.code.trim(), rate: F.rate === '' ? null : Number(F.rate), contact: F.contact.trim() });
      S.pm.link = { name: F.name.trim(), guest: j.links.web, page: promoUrl(j.token) };
      S.pm.form = { name: '', code: '', rate: '', contact: '' };
      await loadPromo();
    } catch (e) { S.pm.err = e.code === 'code_taken' ? t('e_code_taken') : e.code === 'code' ? t('e_code') : errText(e); }
    S.busy = false; draw();
  },
  async pactive(v) { const [id, on] = v.split(':'); await promoSet(id, { active: on === '1' }); },
  async pundo(id) { await promoPaid(id, true); },
  async pcopy(k) { try { await navigator.clipboard.writeText(k === 'tab' ? promoTsv() : S.pm.link[k]); S.pm.copied = k; } catch (e) { /* stays on screen */ } draw(); },
  dnext() { S.desk = { text: '', got: null, form: null, done: null, err: '' }; draw(); const el = root.querySelector('[data-in="dtext"]'); if (el) el.focus(); },
  phst(v) { S.ph.status = v; S.ph.list = null; draw(); loadPhotos().then(draw); },
  phkind(v) { S.ph.kind = v === 'shop' ? 'shop' : 'dish'; S.ph.status = 'new'; S.ph.list = null; draw(); loadPhotos().then(draw); },
  async phset(v) {
    const [id, ok] = v.split(':');
    if (S.busy) return;
    S.busy = true; draw();
    try {
      const j = await api('POST', `/api/admin/${S.ph.kind === 'shop' ? 'shopphoto' : 'dish'}/${id}`, { ok: ok === '1' });
      toast(j.coupon ? t('ph_coupon_sent', { c: j.coupon }) : t('done'));
      await loadPhotos();
    } catch (e) { S.msg = errText(e); }
    S.busy = false; draw();
  },
  saveset() {
    const ch = Object.keys(S.setForm).filter(k => String(S.setForm[k]) !== String(S.set[k]));
    if (!ch.length) return toast(t('set_nochange'));
    for (const k of ch) if (R.SETTING_TYPES[k] === 'number' && !(Number(S.setForm[k]) >= 0 && Number(S.setForm[k]) <= 100000 && String(S.setForm[k]).trim() !== '')) { S.err = `${t('k_' + k)}: ${t('set_bad')}`; return draw(); }
    S.err = '';
    S.ask = { kind: 'settings', text: askText('settings'), list: ch.map(k => `<li>${t('k_' + k)}: <s>${esc(String(S.set[k]).slice(0, 40))}</s> → <b>${esc(String(S.setForm[k]).slice(0, 40))}</b></li>`).join('') };
    draw();
  },
};
/* ---------- photos (3g) ---------- */
/* our own hours as the admin types them: one line per group of days, "12345 10:00-14:00, 17:00-22:00" (1 = Monday) */
const hoursText = hr => (hr || []).map(h => `${h.d.join('')} ${h.t.map(x => x.join('-')).join(', ')}`).join('\n');
function hoursParse(text) {
  const lines = String(text).split(/\n+/).map(x => x.trim()).filter(Boolean);
  if (!lines.length) return null;
  const out = [];
  for (const ln of lines) {
    const m = ln.match(/^([1-7]+)\s+(.+)$/);
    if (!m) return false;
    const t2 = m[2].split(/[,，;、]+/).map(x => x.trim()).filter(Boolean).map(x => x.match(/^(\d{1,2}):(\d\d)\s*[-–~]\s*(\d{1,2}):(\d\d)$/));
    if (!t2.length || t2.some(x => !x)) return false;
    out.push({ d: [...new Set([...m[1]].map(Number))], t: t2.map(x => [`${x[1].padStart(2, '0')}:${x[2]}`, `${x[3].padStart(2, '0')}:${x[4]}`]) });
  }
  return R.hoursProblems(out).length ? false : out;
}
async function loadHours(id) {
  try {
    const j = await call('GET', `/api/shops/${id}/info`);
    if (!S.edit || S.edit.id !== id) return;
    S.edit.hours0 = S.edit.form.hours = hoursText(j.own && j.own.hours);
    drawKeep();
  } catch (e) { /* not in the list or not reachable: the field starts empty */ }
}
async function loadPhotos() {
  const P = S.ph, shop = P.kind === 'shop';
  const [d, g, r] = await Promise.all([api('GET', `/api/admin/${shop ? 'shopphoto' : 'dish'}?status=${P.status}`), api('GET', '/api/admin/google'), api('GET', '/api/admin/rec')]);
  P.list = shop ? d.photos : d.dish; P.counts = d.counts || {}; P.g = g; P.rec = r;
}
/* 2026-12-16: how far the bookable shops are with our own photos (queuers' shop photos + approved dish photos), and when
   "booked A also booked B" opens; the admin is told once in the messages list when the photos are enough */
function recUse(r) {
  if (!r) return '';
  const p = r.photos, q = r.pairs, mb = n => num(Math.round(n / 1e6));
  const lead = p.ready ? t('sp_prog_ready', { e: p.enough, n: p.n, p: p.pct, m: p.need.min })
    : t('sp_prog_d', { e: p.enough, n: p.n, p: p.pct, m: p.need.min, need: p.need.pct, s: p.need.shops });
  /* the shops short of photos first */
  const rows = [...p.shops].sort((a, b) => a.own - b.own || String(shopName(a.id)).localeCompare(String(shopName(b.id)))).map(x => `<tr><td><b>${esc(shopName(x.id) || x.name)}</b></td><td class="r num" data-l="${t('sp_col_own')}">${x.own} / ${p.need.min}</td><td class="r num" data-l="${t('sp_col_split')}">${x.place} + ${x.dish}</td><td class="r num" data-l="${t('sp_col_wait')}">${x.pending}</td><td data-l="${t('sp_col_ok')}"${x.enough ? ' class="sp-ok"' : ''}>${x.enough ? t('sp_yes') : t('sp_short', { n: p.need.min - x.own })}</td></tr>`).join('');
  return `<h2 class="oh2">${t('sp_prog_t')}</h2><p class="otip${p.ready ? ' sp-ready' : ''}">${lead}</p>
    ${p.shops.length ? `<table class="ot sp-ot"><thead><tr><th>${t('col_shop')}</th><th class="r">${t('sp_col_own')}</th><th class="r">${t('sp_col_split')}</th><th class="r">${t('sp_col_wait')}</th><th>${t('sp_col_ok')}</th></tr></thead><tbody>${rows}</tbody></table>` : `<p class="empty">${t('sp_prog_none')}</p>`}
    <div class="kvs sp-kvs"><div class="kv"><span>${t('sp_store')}</span><b class="num">${mb(p.bytes)} / ${mb(p.cap)} MB</b></div><div class="kv"><span>${t('sp_pairs')}</span><b class="num">${num(q.seated)} / ${num(q.need)} · ${t(q.on ? 'sp_pairs_on' : 'sp_pairs_off')}</b></div></div>`;
}
function photos() {
  const P = S.ph, shop = P.kind === 'shop';
  if (!P.list) return '<p class="loading" aria-busy="true"></p>';
  const kinds = `<div class="ochips ph-f ph-k">${['dish', 'shop'].map(k => `<button type="button" class="ochip" data-act="phkind:${k}" aria-pressed="${P.kind === k}">${t('ph_k_' + k)}</button>`).join('')}</div>`;
  const tabs = `<div class="ochips ph-f">${['new', 'ok', 'no'].map(k => `<button type="button" class="ochip" data-act="phst:${k}" aria-pressed="${P.status === k}">${t('ph_' + k)} <b class="num">${P.counts[k] || 0}</b></button>`).join('')}</div>`;
  const btns = d => d.status === 'new' ? `<button type="button" class="obtn obtn-main" data-act="phset:${d.id}:1"${S.busy ? ' disabled' : ''}>${t(shop ? 'ph_sp_approve' : d.coupon_given ? 'ph_approve_only' : 'ph_approve')}</button><button type="button" class="obtn obtn-alt" data-act="phset:${d.id}:0"${S.busy ? ' disabled' : ''}>${t('ph_refuse')}</button>`
    : d.status === 'ok' ? `<button type="button" class="obtn obtn-alt" data-act="phset:${d.id}:0"${S.busy ? ' disabled' : ''}>${t('ph_takedown')}</button>` : `<button type="button" class="obtn obtn-alt" data-act="phset:${d.id}:1"${S.busy ? ' disabled' : ''}>${t('ph_restore')}</button>`;
  const pic = d => d.status === 'no' ? '<span class="ph-gone"></span>' : shop ? `<img src="${esc(spUrl(d.id))}" alt="${t('ph_sp_alt', { s: esc(d.shop_name || d.shop_id), k: t('sp_' + d.kind) })}" loading="lazy">`
    : `<img src="${esc(dishUrl(d.id))}" alt="${t('ph_alt', { s: esc(d.shop_name || d.shop_id) })}" loading="lazy">`;
  const list = P.list.length ? `<ul class="ph-list">${P.list.map(d => `<li class="ph-c">${pic(d)}<div class="ph-b"><p class="ph-s">${esc(d.shop_name || d.shop_id)}${shop ? ` · ${t('sp_' + d.kind)}` : ''}</p><p class="ph-m"><button type="button" class="olk" data-act="open:${d.code}">${esc(d.code)}</button> · ${esc(dayText(bkk(d.at).day))} ${hm(d.at)}${d.consent ? ` · ${t('ph_consent')}` : ''}</p><div class="arow">${btns(d)}</div></div></li>`).join('')}</ul>` : `<p class="empty">${t('ph_none')}</p>`;
  return `${recUse(P.rec)}<h2 class="oh2">${t(shop ? 'ph_sp_t' : 'ph_t')}</h2>${kinds}<p class="otip">${t(shop ? 'ph_sp_tip' : 'ph_tip')}</p>${tabs}${list}${googleUse(P.g)}`;
}
function googleUse(g) {
  if (!g) return '';
  const row = (k, v) => `<div class="kv"><span>${t(k)}</span><b class="num">${v}</b></div>`;
  return `<h2 class="oh2">${t('ph_g_t', { m: monthText(g.month) })}</h2>${g.key ? '' : `<p class="otip warn">${t('ph_g_nokey')}</p>`}
    <div class="kvs ph-gkv">${row('ph_g_find', `${num(g.find)} / ${num(g.cap)}`)}${row('ph_g_shops', `${num(g.shops.found)} / ${num(g.shops.asked)}`)}</div>
    <p class="otip">${t('ph_g_tip')}</p>`;
}

/* ---------- promoters (3f) ---------- */
const promoUrl = token => `${location.origin}${CFG.base}promo#${token}`;
const monthLabel = monthText;
function monthList() {
  const out = [];
  let [y, m] = bkk(now()).day.slice(0, 7).split('-').map(Number);
  for (let i = 0; i < 13; i++) { out.push(`${y}-${String(m).padStart(2, '0')}`); if (--m < 1) { m = 12; y--; } }
  return out;
}
async function loadPromo() {
  if (!S.pm.month) S.pm.month = monthList()[0];
  try { S.pm.data = await api('GET', `/api/admin/promoters?month=${S.pm.month}`); } catch (e) { S.pm.err = errText(e); }
}
async function promoSet(id, body) {
  S.busy = true; draw();
  try {
    const j = await api('POST', `/api/admin/promoters/${id}`, body);
    const x = S.pm.data.promoters.find(z => z.id === id);
    if (j.token) S.pm.link = { name: x.name, guest: x.links.web, page: promoUrl(j.token) };
    await loadPromo();
  } catch (e) { S.msg = errText(e); }
  S.busy = false; S.ask = null; draw();
}
async function promoPaid(id, undo) {
  const x = S.pm.data.promoters.find(z => z.id === id);
  S.busy = true; draw();
  try { await api('POST', `/api/admin/promoters/${id}/paid`, undo ? { month: S.pm.data.month, undo: true } : { month: S.pm.data.month, amount: x.m.earned }); await loadPromo(); S.msg = ''; }
  catch (e) { S.msg = e.code === 'month_open' ? t('pr_open') : errText(e); }
  S.busy = false; S.ask = null; draw();
}
function promoTsv() {
  const P = S.pm.data, head = [t('pr_col'), 'Code', '%', t('pp_clicks'), t('pp_orders'), t('pp_seated'), t('pp_earned'), t('pp_to_pay')];
  return [monthLabel(P.month), head.join('\t'), ...P.promoters.map(x => [x.name, x.code, x.pct, x.m.clicks, x.m.orders, x.m.seated, x.m.earned, x.m.earned - x.m.paid].join('\t'))].join('\n');
}
const RATES = [0, 5, 10, 15, 20, 25, 30];
function promo() {
  const P = S.pm.data, F = S.pm.form, L = S.pm.link;
  const link = L ? `<div class="olink" role="status"><h3>${t('pr_link_t', { n: esc(L.name) })}</h3>
    <p><b>${t('pr_guest_link')}</b></p><code>${esc(L.guest)}</code>
    <p><b>${t('pr_page_link')}</b></p><code>${esc(L.page)}</code>
    <div class="arow arow-wrap"><button type="button" class="obtn obtn-main" data-act="pcopy:page">${t(S.pm.copied === 'page' ? 'copied' : 'copy')}</button><a class="obtn obtn-alt" href="https://wa.me/?text=${encodeURIComponent(t('pr_msg', { g: L.guest, p: L.page }))}" target="_blank" rel="noopener noreferrer">${t('pr_send_wa')}</a></div></div>` : '';
  if (!P) return `${link}<p class="loading" aria-busy="true"></p>`;
  const rateSel = (v, id) => `<select ${id ? `data-ch="prate" data-id="${id}"` : 'data-pf="rate"'} aria-label="${t('pr_rate')}"><option value=""${v === '' || v == null ? ' selected' : ''}>${t('pr_rate_def', { p: P.pct })}</option>${RATES.map(r => `<option value="${r}"${String(v) === String(r) ? ' selected' : ''}>${r}%</option>`).join('')}</select>`;
  const add = `<fieldset class="sg sg-1 padd"><legend>${t('pr_add_t')}</legend><div class="arow arow-wrap">
    <label><span>${t('pr_name')}</span><input data-pf="name" maxlength="40" autocomplete="off" value="${esc(F.name)}" data-enter="padd"></label>
    <label><span>${t('pr_code')}</span><input data-pf="code" maxlength="12" autocomplete="off" autocapitalize="characters" value="${esc(F.code)}" data-enter="padd"></label>
    <label><span>${t('pr_rate')}</span>${rateSel(F.rate)}</label>
    <label><span>${t('pr_contact')}</span><input data-pf="contact" maxlength="64" autocomplete="off" value="${esc(F.contact)}" data-enter="padd"></label>
    <button type="button" class="obtn obtn-main" data-act="padd"${S.busy || !F.name.trim() ? ' disabled' : ''}>${t('pr_add')}</button></div>${S.pm.err ? `<p class="oer" role="alert">${esc(S.pm.err)}</p>` : ''}</fieldset>`;
  const head = `<div class="ofl"><label><span>${t('pr_month')}</span><select data-ch="pmonth">${monthList().map(m => `<option value="${m}"${m === P.month ? ' selected' : ''}>${esc(monthLabel(m))}</option>`).join('')}</select></label>
    ${P.promoters.length ? `<button type="button" class="obtn obtn-alt" data-act="pcopy:tab">${t(S.pm.copied === 'tab' ? 'copied' : 'pr_copy_tab')}</button>` : ''}</div>${P.done ? '' : `<p class="otip">${t('pr_open')}</p>`}`;
  const settle = x => (x.m.paid ? `${t('pr_paid', { p: baht(x.m.paid), d: esc(dayText(bkk(x.m.paid_at).day)) })} <button type="button" class="olk" data-act="pundo:${x.id}">${t('pr_undo')}</button>`
    : !(x.m.earned > 0) ? `<small>${t('pr_nothing')}</small>` : P.done ? `<button type="button" class="obtn obtn-main" data-act="ask:ppaid:${x.id}">${t('pr_pay', { p: baht(x.m.earned) })}</button>` : `<small>${t('pp_open')}</small>`);
  const rows = P.promoters.length ? `<table class="ot pr-ot"><thead><tr><th>${t('pr_col')}</th><th>${t('pr_rate')}</th><th class="r">${t('pp_clicks')}</th><th class="r">${t('pp_orders')}</th><th class="r">${t('pp_seated')}</th><th class="r">${t('pp_earned')}</th><th>${t('pr_settle')}</th><th></th></tr></thead><tbody>${[...P.promoters].sort((a, b) => b.active - a.active || b.created_at - a.created_at).map(x => `
    <tr${x.active ? '' : ' class="off"'}><td><b>${esc(x.name)}</b><small><b>${esc(x.code)}</b>${x.contact ? ' · ' + esc(x.contact) : ''}${x.active ? '' : ' · ' + t('pr_stopped')}</small></td>
    <td data-l="${t('pr_rate')}">${rateSel(x.rate, x.id)}</td><td class="r num" data-l="${t('pp_clicks')}">${x.m.clicks}</td><td class="r num" data-l="${t('pp_orders')}">${x.m.orders}</td><td class="r num" data-l="${t('pp_seated')}">${x.m.seated}</td><td class="r num" data-l="${t('pp_earned')}">${baht(x.m.earned)}${x.m.waiting ? `<small>${t('pp_s_wait')} +${baht(x.m.could)}</small>` : ''}</td>
    <td data-l="${t('pr_settle')}">${settle(x)}</td><td class="pr-b"><button type="button" class="olk" data-act="ask:pnewlink:${x.id}">${t('pr_newlink')}</button><button type="button" class="olk${x.active ? ' olk-danger' : ''}" data-act="pactive:${x.id}:${x.active ? 0 : 1}">${t(x.active ? 'pr_off' : 'pr_on')}</button></td></tr>`).join('')}</tbody></table>` : `<p class="empty">${t('pr_none')}</p>`;
  return `<p class="otip">${t('pr_tip', { d: R.REF_DAYS })}</p>${link}${add}${head}${rows}`;
}

const teamUrl = token => `${location.origin}${CFG.base}team#${token}`;
async function staffLink(id, body) {
  S.busy = true; draw();
  try {
    const j = await api('POST', `/api/admin/staff/${id}`, body);
    S.staff = (await api('GET', '/api/admin/staff')).staff;
    if (j.token) S.link = { name: staffName(id), url: teamUrl(j.token) };
  } catch (e) { S.msg = errText(e); }
  S.busy = false; S.ask = null; draw();
}
async function dayClosed(day, closed) {
  try { await api('POST', `/api/admin/shops/${S.edit.id}/closed`, { day, closed }); S.shops = (await api('GET', '/api/admin/shops')).shops; S.edit.cday = ''; } catch (e) { S.edit.err = errText(e); }
  draw();
}
async function saveSettings() {
  const body = {};
  for (const k of Object.keys(S.setForm)) if (String(S.setForm[k]) !== String(S.set[k])) body[k] = R.SETTING_TYPES[k] === 'number' ? Number(S.setForm[k]) : S.setForm[k];
  S.busy = true; draw();
  try { const j = await api('PUT', '/api/admin/settings', body); S.set = j.settings; S.setForm = { ...j.settings }; S.busy = false; S.ask = null; toast(t('s_saved')); }
  catch (e) { S.busy = false; S.ask = null; S.err = errText(e); draw(); }
}

let finding = 0;
async function find(q) {
  const my = ++finding, s = q.trim().toLowerCase();
  if (!s) { S.found = []; return draw(); }
  const rows = (await picks()).rows;
  if (my !== finding) return;
  const hit = /^[a-z0-9]{6,20}$/i.test(q.trim()) && !rows.some(p => p.id === q.trim()) ? [{ id: q.trim(), name: '' }] : [];
  S.found = hit.concat(rows.filter(p => [p.en, p.th, p.zh, p.id].some(x => x && x.toLowerCase().includes(s))).slice(0, 8).map(p => ({ id: p.id, name: p.en || p.th })));
  drawKeep();
}
function drawKeep() {
  const el = document.activeElement, k = el && el.dataset && el.dataset.in, pos = el && el.selectionStart;
  draw();
  if (k) { const n = root.querySelector(`[data-in="${k}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* not text */ } } }
}

export function start(el) {
  root = el;
  pickLang(LKEY, 'zh');
  S.key = store.get(KEY, true) || '';
  // one-click deploy opens /admin/#k=<key>: take it once, keep it for this tab, wash it out of the address bar
  if (location.hash.startsWith('#k=')) { S.key = decodeURIComponent(location.hash.slice(3)); store.set(KEY, S.key, true); history.replaceState(null, '', location.pathname + location.search); }
  wire(A, root);
  root.addEventListener('input', e => {
    const el = e.target, d = el.dataset;
    if (d.sf && S.edit) S.edit.form[d.sf] = el.type === 'checkbox' ? el.checked : el.value;
    if (d.sf === 'start_before') { const p = root.querySelector('.plan'); if (p) { const x = R.plan(Number(el.value), S.set || R.DEFAULTS); p.textContent = x.err === 'mid_gap' ? t('s_plan_gap') : x.err ? t('s_plan_bad') : t('s_plan', { t: x.tier, h: x.pkg, p: baht((S.set || R.DEFAULTS)['price_' + x.tier]) }); p.classList.toggle('warn', !!x.err); } }
    if (d.set && S.setForm) S.setForm[d.set] = el.value;
    if (d.in === 'find') { S.find = el.value; find(el.value); }
    if (d.in === 'sname') S.sname = el.value;
    if (d.pf && d.pf !== 'rate') { S.pm.form[d.pf] = el.value; if (d.pf === 'name') { const b = root.querySelector('[data-act="padd"]'); if (b) b.disabled = S.busy || !el.value.trim(); } }
    if (d.in === 'sphone') S.sphone = el.value;
    if (d.in === 'ramt' && S.open) S.open.ramt = el.value;
    if (d.in === 'rref' && S.open) S.open.rref = el.value;
    if (d.in === 'cday' && S.edit) { S.edit.cday = el.value; const b = root.querySelector('[data-act="closeday"]'); if (b) b.disabled = !el.value; }
    if (d.in === 'from' || d.in === 'to') S.range[d.in] = el.value;
    if (d.in === 'dtext') { S.desk.text = el.value; const b = root.querySelector('[data-act="dread"]'); if (b) b.disabled = !el.value.trim(); }
    if (d.dk === 'ref' && S.desk.form) { S.desk.form.ref = el.value; return; }
    if (d.dk && S.desk.form && !['shop', 'day', 'lang'].includes(d.dk)) {
      S.desk.form[d.dk] = el.value;
      const miss = deskMissing(S.desk.form), b = root.querySelector('[data-act="dorder"]'), p = root.querySelector('.dk-miss');
      if (b) b.disabled = miss.length > 0 || S.busy;
      if (p) { p.hidden = !miss.length; p.textContent = miss.length ? t('desk_missing', { x: miss.join('、') }) : ''; }
    }
  });
  root.addEventListener('change', e => {
    const el = e.target, c = el.dataset.ch;
    if (c === 'day' || c === 'status') { S.filter[c] = el.value; draw(); }
    if (c === 'assign' && S.open) S.open.pickStaff = el.value;
    if (c === 'reason' && S.open) S.open.reason = el.value;
    if (c === 'cause' && S.open) S.open.cause = el.value;
    if (el.dataset.pf === 'rate') S.pm.form.rate = el.value;
    if (c === 'pmonth') A.pmonth(el.value);
    if (c === 'prate') promoSet(el.dataset.id, { rate: el.value === '' ? null : Number(el.value) });
    const k = el.dataset.dk;
    if (k && S.desk.form) {
      const F = S.desk.form;
      F[k] = el.value;
      /* a different restaurant or day changes the days and times that can be offered: read again with the choice kept */
      if (k === 'shop') deskRead({ shop: el.value, day: '', party: F.party, name: F.name, lang: F.lang });
      else if (k === 'day') deskRead({ shop: F.shop, day: el.value, party: F.party, name: F.name, lang: F.lang });
      else if (k === 'eat' || k === 'lang') drawKeep();
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (S.ask) A.askno(); else if (S.open || S.edit) A.close(); } });
  setInterval(() => { if (S.key && S.tab === 'orders' && !S.open && !S.ask && !document.hidden) loadOrders().then(draw).catch(() => {}); }, 30000);
  draw();
  if (S.key) loadTab();
}
export const _state = S;
