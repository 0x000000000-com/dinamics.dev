/* The queuer's page: one link per person (the key after # is kept on the phone and wiped from the address).
   Every job shows one big button for the next thing to do; each action asks one thing at a time. */
import { CFG, esc, bkk, now, t, lang, call, photoUrl, pickLang, useLang, hm, dayText, errText, bar, langPicker, place, wayUrl, shrink, wire, store, previewNav } from './kit.js?v=223e5278d5';

const KEY = 'mr.team', LKEY = 'mr.team.lang';
const S = { key: '', me: null, err: '', langOpen: false, sheet: null, toast: '', places: {} };
let root;

/* the key arrives once, after #; it stays on this phone and the address is cleaned */
function takeKey() {
  const h = location.hash.slice(1);
  if (/^[A-Za-z0-9_-]{16,64}$/.test(h)) { store.set(KEY, h); history.replaceState(null, '', location.pathname + location.search); }
  S.key = store.get(KEY) || (CFG.demo ? 'demo' : '');
}
const H = () => ({ 'x-staff': S.key });

const FLOW = { accept: ['ok'], arrive: ['photo', 'ahead', 'eta', 'ok'], progress: ['photo', 'ahead', 'eta', 'ok'], ready: ['ok'], seated: ['photo', 'ok'], late: ['photo', 'ok'], fail: ['reason', 'photo', 'ok'],
  shop_front: ['photo', 'ok'], shop_line: ['photo', 'ok'], shop_menu: ['photo', 'ok'] };
/* 2026-12-16: photos of the shop itself for our own pages, taken while at the shop: once each per job, while the shop needs them */
const SPK = ['front', 'line', 'menu'];
const isShop = act => act.startsWith('shop_');
const REASONS = ['shop_closed', 'sold_out', 'shop_limit', 'shop_refused', 'profile_late', 'staff_issue'];
const FINAL = ['seated', 'failed', 'late', 'cancelled', 'expired'];
const steps = sh => FLOW[sh.act].filter(s => !(s === 'photo' && sh.act === 'fail' && sh.reason === 'staff_issue'));
const job = code => (S.me ? S.me.jobs.find(j => j.code === code) : null);
const earliest = j => j.q_start - (S.me.arrive_early_min || 60) * 60;

/* what can be done next with a job: one main button, the rest small */
function moves(j) {
  switch (j.status) {
    case 'assigned': return { main: 'accept', more: ['fail'] };
    case 'accepted': return { main: 'arrive', more: ['fail'] };
    case 'queuing': return { main: 'progress', more: ['ready', 'seated', 'fail'] };
    case 'ready': return { main: 'seated', more: ['late', 'fail'] };
    default: return { main: null, more: [] };
  }
}

/* ---------- drawing ---------- */
function spRow(j) {
  const sp = j.sp || [], open = j.spopen || [];
  if (!sp.length && !open.length) return '';
  const item = k => {
    const got = sp.find(x => x.kind === k);
    if (got) return `<span class="spk spk-${got.status}">${t('sp_' + k)} · ${t('sp_st_' + got.status)}</span>`;
    return open.includes(k) ? `<button type="button" class="obtn obtn-alt spk-b" data-act="open:${j.code}:shop_${k}">${t('sp_' + k)}</button>` : '';
  };
  return `<div class="jb-sp"><p class="jb-sp-t">${t('sp_t')}</p><div class="jb-sp-r">${SPK.map(item).join('')}</div></div>`;
}
function card(j) {
  const p = S.places[j.shop_id], L = lang();
  const name = p ? (L === 'th' ? p.th || p.en : L === 'zh' ? p.zh || p.en : p.en) || j.shop_name : j.shop_name;
  const m = moves(j), early = j.status === 'accepted' && now() < earliest(j);
  const due = j.status === 'queuing' && j.last_at ? j.last_at + 1800 : 0;
  const tips = [j.ticket ? t('t_ticket_' + j.ticket) : '', j.all_present ? t('t_all_present') : '', !FINAL.includes(j.status) && j.lead_notify ? t('t_lead', { n: j.lead_notify }) : ''].filter(Boolean);
  const btn = a => `<button type="button" class="${a === m.main ? 'obtn obtn-main' : 'obtn obtn-alt'}${a === 'fail' ? ' obtn-quiet' : ''}" data-act="open:${j.code}:${a}"${a === 'arrive' && early ? ' disabled' : ''}>${t('a_' + a)}</button>`;
  return `<li class="jb st-${j.status}">
    <p class="jb-top"><span class="chip chip-${j.status}">${t('st_' + j.status)}</span><span class="jb-code">${t('t_code')} <b>${esc(j.code)}</b></span></p>
    <h3 class="jb-name">${esc(name)}</h3>
    ${p && name !== j.shop_name ? `<p class="jb-sub">${esc(j.shop_name)}</p>` : ''}
    <p class="jb-when">${j.day !== bkk(now()).day ? `<b>${esc(dayText(j.day))}</b> · ` : ''}${t('t_eat', { t: `<b>${esc(j.eat)}</b>`, n: t('ppl', { n: j.party }) })}</p>
    <p class="jb-start">${t('t_start', { t: `<b>${hm(j.q_start)}</b>` })}</p>
    ${j.status === 'queuing' && j.ahead != null ? `<p class="jb-ahead">${t('q_tables', { n: `<b>${j.ahead}</b>` })}${j.eta ? ` · <b>${esc(j.eta)}</b>` : ''}</p>` : ''}
    ${due ? `<p class="jb-due${now() > due ? ' is-late' : ''}">${now() > due ? t('t_overdue') : t('t_last', { t: hm(j.last_at), n: hm(due) })}</p>` : ''}
    ${tips.length ? `<ul class="jb-tips">${tips.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
    ${m.main ? `<div class="jb-act">${btn(m.main)}${early ? `<p class="jb-early">${t('t_early', { t: hm(earliest(j)) })}</p>` : ''}${m.more.length ? `<div class="jb-more">${m.more.map(btn).join('')}</div>` : ''}</div>` : ''}
    ${spRow(j)}
    ${p && p.la != null && !FINAL.includes(j.status) ? `<a class="jb-map" href="${esc(wayUrl(p))}" target="_blank" rel="noopener noreferrer" data-out>${t('t_map')}</a>` : ''}
  </li>`;
}
function list() {
  if (!S.me.jobs.length) return `<p class="empty">${t('t_none')}</p>`;
  const today = bkk(now()).day, js = S.me.jobs;
  /* "today" is the queuer's working day: a queue that starts today, or within six hours (a table after midnight) */
  const soon = j => bkk(j.q_start).day <= today || j.q_start - now() < 6 * 3600;
  const groups = [
    ['t_sec_now', js.filter(j => ['queuing', 'ready'].includes(j.status))],
    ['t_sec_today', js.filter(j => ['assigned', 'accepted'].includes(j.status) && soon(j))],
    ['t_sec_later', js.filter(j => ['assigned', 'accepted'].includes(j.status) && !soon(j))],
    ['t_sec_done', js.filter(j => FINAL.includes(j.status))],
  ];
  return groups.filter(g => g[1].length).map(([k, g]) => `<section class="jsec"><h2>${t(k)}</h2><ul class="jbs">${g.map(card).join('')}</ul></section>`).join('');
}

function sheet() {
  const sh = S.sheet, j = job(sh.code), st = steps(sh), at = st[sh.step], n = st.length;
  if (!j) return '';
  const head = `<div class="sh-top"><button type="button" class="sh-x" data-act="${sh.step ? 'sback' : 'sclose'}">${sh.step ? '‹ ' + t('back') : t('cancel')}</button><p class="sh-n">${n > 1 ? t('q_step', { n: sh.step + 1, m: n }) : ''}</p></div>
    <p class="sh-job">${esc(j.shop_name)} · ${esc(j.eat)} · ${t('ppl', { n: j.party })}</p><h2 class="sh-t">${t('a_' + sh.act)}</h2>`;
  let body = '';
  if (at === 'photo') {
    const what = { arrive: j.ticket === 'line' ? 'q_photo_line' : 'q_photo_ticket', progress: 'q_photo_line', seated: 'q_photo_seat', late: 'q_photo_late', fail: 'q_photo_fail', shop_front: 'q_sp_front', shop_line: 'q_sp_line', shop_menu: 'q_sp_menu' }[sh.act];
    body = `<h3 class="sh-q" tabindex="-1" data-q>${t(what)}</h3><p class="sh-tip">${t(isShop(sh.act) ? 'q_sp_tip' : 'q_photo_tip')}</p>
      ${sh.url ? `<img class="sh-img" src="${sh.url}" alt="">` : ''}${sh.err ? `<p class="oer" role="alert">${esc(sh.err)}</p>` : ''}
      <label class="obtn ${sh.url ? 'obtn-alt' : 'obtn-main'} sh-cam"><input type="file" accept="image/*" capture="environment" data-photo hidden>${t(sh.url ? 'q_retake' : 'q_take')}</label>
      ${sh.url ? `<button type="button" class="obtn obtn-main" data-act="snext">${t('next')}</button>` : ''}`;
  } else if (at === 'ahead') {
    body = `<h3 class="sh-q" tabindex="-1" data-q>${t('q_ahead')}</h3><div class="step"><button type="button" data-act="ahead:-1" aria-label="−"${sh.ahead <= 0 ? ' disabled' : ''}>−</button><output aria-live="polite">${sh.ahead}</output><button type="button" data-act="ahead:1" aria-label="+">+</button></div>
      <div class="step-q">${[0, 1, 3, 5, 10, 20].map(v => `<button type="button" class="ochip" data-act="aheadset:${v}" aria-pressed="${sh.ahead === v}">${v}</button>`).join('')}</div>
      <button type="button" class="obtn obtn-main" data-act="snext">${t('next')}</button>`;
  } else if (at === 'eta') {
    body = `<h3 class="sh-q" tabindex="-1" data-q>${t('q_eta')}</h3><p class="sh-tip">${t('q_eta_tip')}</p>
      <input class="sh-time" type="time" data-eta data-enter="snext" value="${esc(sh.eta)}" step="300">
      ${sh.err ? `<p class="oer" role="alert">${esc(sh.err)}</p>` : ''}<button type="button" class="obtn obtn-main" data-act="snext">${t('next')}</button>`;
  } else if (at === 'reason') {
    body = `<h3 class="sh-q" tabindex="-1" data-q>${t('q_reason')}</h3><p class="sh-tip">${t('q_reason_tip')}</p><div class="rsn">${REASONS.map(r => `<button type="button" class="rsn-b" data-act="reason:${r}" aria-pressed="${sh.reason === r}">${t('r_' + r)}</button>`).join('')}</div>`;
  } else {
    const lines = [];
    if (sh.url) lines.push(`<img class="sh-img sh-img-s" src="${sh.url}" alt="">`);
    if (sh.act === 'arrive' || sh.act === 'progress') lines.push(`<p class="sh-sum">${t('q_tables', { n: `<b>${sh.ahead}</b>` })} · <b>${esc(sh.eta)}</b></p>`);
    if (sh.reason) lines.push(`<p class="sh-sum">${t('r_' + sh.reason)}</p>`);
    if (sh.act === 'accept') lines.push(`<p class="sh-tip">${t('q_accept_d')}</p>`);
    if (sh.act === 'ready') lines.push(`<p class="sh-tip">${t('q_ready_d')}</p>`);
    if (isShop(sh.act)) lines.push(`<p class="sh-tip">${t('q_sp_d')}</p>`);
    body = `${n > 1 ? `<h3 class="sh-q" tabindex="-1" data-q>${t('q_check')}</h3>` : ''}${lines.join('')}${sh.err ? `<p class="oer" role="alert">${esc(sh.err)}</p>` : ''}
      <button type="button" class="obtn obtn-main" data-act="send"${sh.busy ? ' disabled' : ''}>${sh.busy ? t('q_sending') : t('q_send')}</button>`;
  }
  return `<div class="sh" role="dialog" aria-modal="true" aria-label="${t('a_' + sh.act)}"><div class="sh-in">${head}<div class="sh-prog" aria-hidden="true">${n > 1 ? st.map((_, i) => `<i class="${i <= sh.step ? 'on' : ''}"></i>`).join('') : ''}</div>${body}</div></div>`;
}

function draw(focusQ) {
  const right = langPicker(S.langOpen);
  let main;
  if (!S.key) main = `<div class="oops"><h1>${t('t_nolink_t')}</h1><p>${t('t_nolink_d')}</p></div>`;
  else if (!S.me) main = S.err ? `<div class="oops"><h1>${esc(S.err)}</h1><button type="button" class="obtn obtn-main" data-act="reload">${t('retry')}</button></div>` : '<p class="loading" aria-busy="true"></p>';
  else main = `<div class="hello"><h1>${t('t_hi', { n: esc(S.me.staff.name.split(' ')[0]) })}</h1><p>${esc(dayText(bkk(now()).day))} · ${hm(now())}</p></div>${CFG.demo ? `<p class="odemo">${t('demo')}</p>` : ''}${list()}`;
  root.innerHTML = `${bar(t('t_title'), right)}<main class="tm" id="main">${main}${previewNav()}</main>${S.sheet ? sheet() : ''}${S.toast ? `<p class="toast" role="status">${esc(S.toast)}</p>` : ''}`;
  document.documentElement.classList.toggle('lock', !!S.sheet);
  if (focusQ) { const q = root.querySelector('[data-q]') || root.querySelector('.sh-t'); if (q) q.focus({ preventScroll: true }); }
  document.documentElement.dataset.ready = '1';
}

async function load() {
  if (!S.key) return draw();
  try {
    S.me = await call('GET', '/api/staff/me', null, H());
    S.err = '';
    S.me.jobs.forEach(j => { if (!(j.shop_id in S.places)) { S.places[j.shop_id] = null; place(j.shop_id).then(p => { S.places[j.shop_id] = p; if (!S.sheet) draw(); }); } });
  } catch (e) {
    if (e.status === 401) { S.key = ''; store.del(KEY); } else S.err = errText(e);
  }
  if (!S.sheet || !S.me) draw();
}

/* a short notice that never blocks a tap and leaves by itself, whatever is open meanwhile */
function toast(msg) { S.toast = msg; draw(); setTimeout(() => { S.toast = ''; const el = root.querySelector('.toast'); if (el) el.remove(); }, 2600); }
const pad = n => String(n).padStart(2, '0');
function guessEta(ahead) {
  const m = Math.ceil((bkk(now()).hm.split(':').reduce((h, x) => h * 60 + Number(x), 0) + Math.max(5, ahead * 6)) / 5) * 5 % 1440;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}

const A = {
  langs() { S.langOpen = !S.langOpen; draw(); },
  lang(l) { useLang(LKEY, l); S.langOpen = false; draw(); },
  reload() { S.err = ''; draw(); load(); },
  open(v) {
    const [code, act] = v.split(':'), j = job(code);
    if (!j) return;
    S.sheet = { code, act, step: 0, ahead: j.ahead != null ? j.ahead : act === 'arrive' ? 10 : 5, eta: '', etaSet: false, reason: '', blob: null, url: '', busy: false, err: '' };
    draw(true);
  },
  sclose() { if (S.sheet && S.sheet.url) URL.revokeObjectURL(S.sheet.url); S.sheet = null; draw(); },
  sback() { S.sheet.step = Math.max(0, S.sheet.step - 1); S.sheet.err = ''; draw(true); },
  snext() {
    const sh = S.sheet, st = steps(sh);
    if (st[sh.step] === 'eta' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(sh.eta)) { sh.err = t('e_eta'); return draw(); }
    sh.err = '';
    sh.step = Math.min(st.length - 1, sh.step + 1);
    if (st[sh.step] === 'eta' && !sh.etaSet) sh.eta = guessEta(sh.ahead);
    draw(true);
  },
  ahead(v) { const sh = S.sheet; sh.ahead = Math.max(0, Math.min(999, sh.ahead + Number(v))); draw(); },
  aheadset(v) { S.sheet.ahead = Number(v); draw(); },
  reason(r) { S.sheet.reason = r; A.snext(); },
  async send() {
    const sh = S.sheet;
    if (sh.busy) return;
    sh.busy = true; sh.err = ''; draw();
    try {
      if (isShop(sh.act)) {
        await call('POST', `/api/staff/orders/${sh.code}/shopphoto?kind=${sh.act.slice(5)}`, sh.blob, H());
        if (sh.url) URL.revokeObjectURL(sh.url);
        S.sheet = null;
        await load();
        return toast(t('sp_sent'));
      }
      let photo;
      if (sh.blob) photo = (await call('POST', `/api/staff/orders/${sh.code}/photo?kind=${sh.act}`, sh.blob, H())).photo;
      const body = { act: sh.act, ...(photo ? { photo } : {}) };
      if (sh.act === 'arrive' || sh.act === 'progress') Object.assign(body, { ahead: sh.ahead, eta: sh.eta });
      if (sh.act === 'fail') body.reason = sh.reason;
      await call('POST', `/api/staff/orders/${sh.code}/act`, body, H());
      if (sh.url) URL.revokeObjectURL(sh.url);
      S.sheet = null;
      await load();
      toast(t(sh.act === 'accept' ? 'q_ok_accept' : 'q_ok'));
    } catch (e) {
      sh.busy = false;
      if (e.code === 'too_early') sh.err = t('e_too_early', { t: hm(e.j.from) });
      else if (e.code === 'photo' || e.code === 'photo_size' || e.code === 'photo_type') sh.err = t('e_photo');
      else if (e.code === 'photo_needed') sh.err = t('e_photo_needed');
      else if (e.code === 'taken' || e.code === 'enough') { S.sheet = null; await load(); return toast(t('sp_enough')); }
      else if (e.code === 'state' || e.code === 'changed' || e.code === 'not_found' || e.code === 'too_late') { S.sheet = null; await load(); return toast(t('e_changed')); }
      else sh.err = errText(e);
      draw();
    }
  },
};

export function start(el) {
  root = el;
  pickLang(LKEY, 'th');
  takeKey();
  wire(A, root);
  root.addEventListener('change', async e => {
    if (!e.target.matches('[data-photo]') || !S.sheet) return;
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const sh = S.sheet;
    try {
      const b = await shrink(f, 1280, isShop(sh.act) ? ((S.me && S.me.sp_kb) || 300) * 1000 - 8000 : 390000);
      if (sh.url) URL.revokeObjectURL(sh.url);
      Object.assign(sh, { blob: b, url: URL.createObjectURL(b), err: '' });
    } catch (x) { sh.err = t('e_photo'); }
    draw(true);
  });
  root.addEventListener('input', e => { if (e.target.matches('[data-eta]') && S.sheet) { S.sheet.eta = e.target.value; S.sheet.etaSet = true; } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.sheet) A.sclose(); });
  setInterval(() => { if (!document.hidden && !S.sheet && S.key) load(); }, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !S.sheet && S.key) load(); });
  draw();
  load();
}
export const _state = S;
