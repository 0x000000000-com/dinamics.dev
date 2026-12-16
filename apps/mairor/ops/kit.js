/* What the queuer page and the admin page share: the back end (or the preview stand-in), words, time and money. */
import { CFG, esc, bkk, now, picks, detail } from '../core.js?v=223e5278d5';
import { t, setLang, lang, OPS_LANGS, OPS_NAME, WEEK, MONTH } from './words.js?v=223e5278d5';
import { MARK } from '../logo.js?v=223e5278d5';
import { gmaps } from '../rules.js?v=223e5278d5';
export { CFG, esc, bkk, now, picks, detail, t, lang, OPS_LANGS, OPS_NAME };

export const store = {
  get(k, session) { try { return (session ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
  set(k, v, session) { try { (session ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* private mode: kept until the page closes */ } },
  del(k, session) { try { (session ? sessionStorage : localStorage).removeItem(k); } catch (e) { /* nothing kept */ } },
};

let demo = null, standing = null;
async function stand() {
  if (!CFG.demo) return null;
  /* one stand-in for the page: calls made at the same moment share it (the promise is kept, not the finished object) */
  return (standing ||= import('../demo.js' + new URL(import.meta.url).search).then(m => (demo = m.make())));
}
/* one call to the back end; headers carry the queuer's link key or the admin key */
export async function call(method, path, body, headers = {}) {
  const d = await stand();
  if (d) return d.call(method, path, body, null, headers);
  let r;
  const raw = body instanceof Blob;
  try {
    r = await fetch(CFG.api + path, { method, headers: { ...(body && !raw ? { 'content-type': 'application/json' } : {}), ...(raw ? { 'content-type': body.type } : {}), ...headers }, body: raw ? body : body ? JSON.stringify(body) : undefined });
  } catch (e) { throw Object.assign(new Error('net'), { code: 'net' }); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw Object.assign(new Error(j.error || 'server'), { code: j.error || 'server', status: r.status, j });
  return j;
}
export const photoUrl = id => (CFG.demo && demo ? demo.photo(id) : `${CFG.api}/api/p/${id}`);
export const dishUrl = id => (CFG.demo && demo ? demo.dishPhoto(id) : `${CFG.api}/api/dp/${id}`);
export const spUrl = id => (CFG.demo && demo ? demo.shopPhoto(id) : `${CFG.api}/api/sp/${id}`);

export function pickLang(key, first) {
  const q = new URLSearchParams(location.search).get('lang');
  const l = OPS_LANGS.includes(q) ? q : OPS_LANGS.includes(store.get(key)) ? store.get(key) : first;
  setLang(l);
  document.documentElement.lang = l === 'zh' ? 'zh-Hans' : l;
  return l;
}
export function useLang(key, l) { store.set(key, l); setLang(l); document.documentElement.lang = l === 'zh' ? 'zh-Hans' : l; }

export const hm = e => bkk(e).hm;
/* a month (YYYY-MM) the way people write it: 2026 年 12 月 · Dec 2026 · ธ.ค. 2026 */
export const monthText = m => { const L = lang(), n = Number(m.slice(5)); return L === 'zh' ? `${m.slice(0, 4)} 年 ${n} 月` : `${MONTH[L][n - 1]} ${m.slice(0, 4)}`; };
export const num = n => Number(n || 0).toLocaleString('en-US');
export const baht = n => (Number(n) < 0 ? `−฿${num(-n)}` : `฿${num(n)}`);
const noon = day => { const [y, m, d] = day.split('-').map(Number); return Date.UTC(y, m - 1, d, 12) / 1000 - 7 * 3600; };
export function dayText(day) {
  const today = bkk(now()).day, tom = bkk(now() + 86400).day;
  if (day === today) return t('today');
  if (day === tom) return t('tomorrow');
  const [, m, d] = day.split('-').map(Number), wd = bkk(noon(day)).wd, L = lang();
  return L === 'zh' ? `${MONTH.zh[m - 1]} ${d} 日 ${WEEK.zh[wd - 1]}` : `${WEEK[L][wd - 1]} ${d} ${MONTH[L][m - 1]}`;
}
export const errText = e => (e && e.code === 'net' ? t('e_net') : e && (e.code === 'changed' || e.code === 'state') ? t('e_changed') : t('e_generic'));

/* the dark bar on top of both working pages */
export function bar(title, right = '') {
  return `<header class="ob"><span class="ob-mark">${MARK}</span><span class="ob-t">MaiRor <b>${esc(title)}</b></span><div class="ob-end">${right}</div></header>`;
}
export function langPicker(open) {
  const L = lang();
  return `<div class="olg"><button type="button" class="olg-b" data-act="langs" aria-expanded="${open}" aria-label="${t('lang')}">${OPS_NAME[L]}</button>${open ? `<ul class="olg-l">${OPS_LANGS.map(l => `<li><button type="button" data-act="lang:${l}" lang="${l === 'zh' ? 'zh-Hans' : l}"${l === L ? ' aria-current="true"' : ''}>${OPS_NAME[l]}</button></li>`).join('')}</ul>` : ''}</div>`;
}

/* preview only: the way back to the guest pages and across to the other working page (not on the site) */
export function previewNav() {
  if (!CFG.preview || CFG.bare) return '';
  const pg = p => (CFG.clean ? CFG.base + p : CFG.base + (p ? p + '/index.html' : 'index.html'));
  return `<nav class="opv" aria-label="预览"><span>预览</span><a href="${pg('')}">客人页</a><a href="${pg('team')}">排队员页</a><a href="${pg('admin')}">管理页</a><a href="${pg('promo')}">网红页</a></nav>`;
}

/* a shop's name and map point from the site's own files (the back end only keeps the name the admin typed) */
const where = new Map();
export async function place(id) {
  if (!where.has(id)) where.set(id, Promise.all([detail(id), call('GET', `/api/shops/${id}/info`).catch(() => null)]).then(([d, inf]) => {
    if (!d) return null;
    const b = d.base, p = d.pick;
    const la = b ? b.la : p.la, lo = b ? b.lo : p.lo;
    return { la, lo, pid: inf ? inf.pid : null, th: (b && b.th) || (p && p.th) || '', en: (b && (b.lt || b.n)) || (p && p.en) || '', zh: (p && p.zh) || (b && b.zh) || '' };
  }).catch(() => null));
  return where.get(id);
}
/* the way to the shop's door in Google Maps (its place id when we have it), the same link the guest's pages give */
export const wayUrl = p => gmaps({ lat: p.la != null ? 13 + p.la / 1e5 : null, lng: p.lo != null ? 100 + p.lo / 1e5 : null, pid: p.pid, name: p.th || p.en }, true);

/* a phone photo made small enough for the back end (under 400 kB), as a JPEG */
export async function shrink(file, max = 1280, cap = 390000) {
  const img = await new Promise((ok, no) => { const u = URL.createObjectURL(file); const i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = no; i.src = u; });
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  for (const q of [0.8, 0.7, 0.6, 0.5, 0.4]) {
    const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', q));
    if (b && b.size <= cap) return b;
  }
  throw Object.assign(new Error('photo'), { code: 'photo' });
}

/* clicks and keys: data-act="name:value" calls acts[name](value) */
export function wire(acts, root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled || b.tagName === 'SELECT' || (b.tagName === 'INPUT' && b.type !== 'button')) return;
    const [n, ...rest] = b.dataset.act.split(':');
    if (acts[n]) { e.preventDefault(); acts[n](rest.join(':'), b); }
  });
  root.addEventListener('keydown', e => {
    const el = e.target;
    if (e.key !== 'Enter' || !el.dataset || !el.dataset.enter || e.isComposing) return;
    const [n, ...rest] = el.dataset.enter.split(':');
    if (acts[n]) { e.preventDefault(); acts[n](rest.join(':'), el); }
  });
}
