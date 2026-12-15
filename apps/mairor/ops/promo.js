/* The promoter's page: one private link per person (the key after # is kept on the phone and wiped from the address).
   Top to bottom: the links to share, how the share works, this month, month by month, and the bookings they brought.
   It never shows a guest's name or contact. */
import { CFG, esc, bkk, t, call, pickLang, useLang, dayText, errText, bar, langPicker, wire, store, previewNav, baht, monthText } from './kit.js?v=94680bda59';

const KEY = 'mr.promo', LKEY = 'mr.promo.lang';
const S = { key: '', me: null, err: '', langOpen: false, copied: '', toast: '' };
let root;

function takeKey() {
  const h = location.hash.slice(1);
  if (/^[A-Za-z0-9_-]{16,64}$/.test(h)) { store.set(KEY, h); history.replaceState(null, '', location.pathname + location.search); }
  S.key = store.get(KEY) || (CFG.demo ? 'demo' : '');
}
const H = () => ({ 'x-promo': S.key });
const APPS = [['web', 'pp_l_web'], ['tg', 'Telegram'], ['line', 'LINE'], ['wa', 'WhatsApp']];
const label = ([k, w]) => (k === 'web' ? t(w) : w);
const monthName = monthText;
const stateOf = st => (st === 'seated' ? 'seated' : ['paid', 'assigned', 'accepted', 'queuing', 'ready'].includes(st) ? 'wait' : 'none');

function links() {
  const L = S.me.links;
  return `<section class="pp-sec"><h2>${t('pp_share_t')}</h2><p class="pp-d">${t('pp_share_d', { d: S.me.days })}</p>
    <ul class="pp-links">${APPS.filter(([k]) => L[k]).map(a => `<li><span class="pp-app">${label(a)}</span><code>${esc(L[a[0]])}</code><button type="button" class="obtn ${a[0] === 'web' ? 'obtn-main' : 'obtn-alt'}" data-act="copy:${a[0]}">${t(S.copied === a[0] ? 'copied' : 'copy')}</button></li>`).join('')}</ul></section>`;
}
function how() {
  return `<section class="pp-sec"><h2>${t('pp_how_t')}</h2><ul class="pp-how"><li>${t('pp_how1', { p: `<b>${S.me.me.pct}</b>` })}</li><li>${t('pp_how2')}</li><li>${t('pp_how3')}</li></ul></section>`;
}
function thisMonth() {
  const m = S.me.months.find(x => !x.done) || S.me.months[0];
  const tiles = [['pp_clicks', m.clicks], ['pp_orders', m.orders], ['pp_seated', m.seated], ['pp_earned', baht(m.earned), 'hi']];
  return `<section class="pp-sec"><h2>${t('pp_now_t')} · ${esc(monthName(m.month))}</h2>
    <dl class="tiles pp-tiles">${tiles.map(([k, v, c]) => `<div${c ? ` class="${c}"` : ''}><dt>${t(k)}</dt><dd class="num">${v}</dd></div>`).join('')}</dl>
    ${m.waiting ? `<p class="pp-wait">${t('pp_waiting', { n: m.waiting, p: baht(m.could) })}</p>` : ''}</section>`;
}
function months() {
  const T = S.me.total, owe = T.earned - T.paid;
  const state = m => (!m.done ? t('pp_open') : m.paid ? t('pp_paid', { d: esc(dayText(bkk(m.paid_at).day)) }) : m.earned ? `<b>${t('pp_to_pay')}</b>` : t('pp_zero'));
  return `<section class="pp-sec"><h2>${t('pp_months_t')}</h2>
    <table class="ot pp-ot"><thead><tr><th>${t('pp_month')}</th><th class="r">${t('pp_clicks')}</th><th class="r">${t('pp_orders')}</th><th class="r">${t('pp_seated')}</th><th class="r">${t('pp_earned')}</th><th></th></tr></thead><tbody>
    ${S.me.months.map(m => `<tr><td><b>${esc(monthName(m.month))}</b></td><td class="r num" data-l="${t('pp_clicks')}">${m.clicks}</td><td class="r num" data-l="${t('pp_orders')}">${m.orders}</td><td class="r num" data-l="${t('pp_seated')}">${m.seated}</td><td class="r num" data-l="${t('pp_earned')}">${baht(m.earned)}</td><td>${state(m)}</td></tr>`).join('')}
    </tbody></table>
    <p class="pp-total"><b>${t('pp_total')}</b> ${t('pp_total_d', { e: baht(T.earned), p: baht(T.paid), o: baht(owe) })}</p></section>`;
}
function recent() {
  const R = S.me.recent;
  const body = R.length ? `<ul class="stl pp-rec">${R.map(o => {
    const st = stateOf(o.status);
    return `<li><span><b>${esc(o.shop_name || o.shop)}</b><small>${esc(dayText(o.day))} · ${esc(o.eat)} · ${t('ppl', { n: o.party })}</small></span><span class="pp-r"><span class="chip ${st === 'seated' ? 'chip-seated' : st === 'wait' ? 'chip-paid' : ''}">${t('pp_s_' + st)}</span><b class="num${st === 'wait' ? ' pp-could' : ''}">${st === 'none' ? '—' : baht(st === 'seated' ? o.earn : o.could)}</b></span></li>`;
  }).join('')}</ul>` : `<p class="empty">${t('pp_none')}</p>`;
  return `<section class="pp-sec"><h2>${t('pp_recent_t')}</h2><p class="pp-d">${t('pp_recent_d')}</p>${body}</section>`;
}

function draw() {
  let main;
  if (!S.key) main = `<div class="oops"><h1>${t('pp_nolink_t')}</h1><p>${t('pp_nolink_d')}</p></div>`;
  else if (!S.me) main = S.err ? `<div class="oops"><h1>${esc(S.err)}</h1><button type="button" class="obtn obtn-main" data-act="reload">${t('retry')}</button></div>` : '<p class="loading" aria-busy="true"></p>';
  else {
    main = `<div class="hello"><h1>${t('pp_hi', { n: esc(S.me.me.name) })}</h1><p>${t('pp_code')} <b class="pp-code">${esc(S.me.me.code)}</b></p><p class="pp-priv">${t('pp_private')}</p></div>
      ${CFG.demo ? `<p class="odemo">${t('demo')}</p>` : ''}${links()}${how()}${thisMonth()}${months()}${recent()}`;
  }
  root.innerHTML = `${bar(t('pp_title'), langPicker(S.langOpen))}<main class="tm pp" id="main">${main}${previewNav()}</main>${S.toast ? `<p class="toast" role="status">${esc(S.toast)}</p>` : ''}`;
  document.documentElement.dataset.ready = '1';
}

async function load() {
  if (!S.key) return draw();
  try {
    S.me = await call('GET', '/api/promo/me', null, H());
    S.err = '';
  } catch (e) {
    if (e.status === 401) { S.key = ''; store.del(KEY); } else S.err = errText(e);
  }
  draw();
}

const A = {
  langs() { S.langOpen = !S.langOpen; draw(); },
  lang(l) { useLang(LKEY, l); S.langOpen = false; draw(); },
  reload() { S.err = ''; draw(); load(); },
  async copy(k) {
    try { await navigator.clipboard.writeText(S.me.links[k]); S.copied = k; } catch (e) { S.copied = ''; }
    draw();
  },
};

export function start(el) {
  root = el;
  const nav = (navigator.language || '').toLowerCase();
  pickLang(LKEY, nav.startsWith('zh') ? 'zh' : nav.startsWith('th') ? 'th' : 'en');
  takeKey();
  wire(A, root);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.key) load(); });
  draw();
  load();
}
export const _state = S;
