/* Building blocks every direction can use: plain, labelled markup. How they look is each direction's stylesheet. */
import { S, CFG, t, esc, thb, thbText, num, dist, dayParts, dayLong, go, href, LANGS, LANG_NAME, LANG_SHORT, lastOrderCode, orderLink } from './core.js?v=223e5278d5';
import { WORD, MARK } from './logo.js?v=223e5278d5';
import { gmaps } from './rules.js?v=223e5278d5';

/* one icon set: 24 px box, 1.75 px round stroke */
const IC = {
  right: 'M5 12h14M13 6l6 6-6 6', left: 'M19 12H5M11 6l-6 6 6 6', down: 'M6 9l6 6 6-6', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.8-3.8',
  pin: 'M12 21s-7-6.1-7-11.2A7 7 0 0 1 19 9.8C19 14.9 12 21 12 21zM12 7.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5V12l3 2', check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6L6 18',
  phone: 'M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z',
  out: 'M14 5h5v5M19 5l-8 8M11 7H6.5A1.5 1.5 0 0 0 5 8.5v9A1.5 1.5 0 0 0 6.5 19h9a1.5 1.5 0 0 0 1.5-1.5V13',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.400 5.7 12 3z',
  list: 'M8 6.5h12M8 12h12M8 17.500h12M4 6.5h.01M4 12h.01M4 17.5h.01', map: 'M9 4.5L3.5 6.500v13L9 17.5l6 2 5.5-2v-13L15 6.5l-6-2zM9 4.5v13M15 6.5v13',
  minus: 'M6 12h12', plus: 'M12 6v12M6 12h12', copy: 'M9 9h10v11H9zM5 15V4h10', star: 'M12 4l2.5 5.100 5.6.8-4.050 3.950 1 5.550L12 16.800 6.950 19.4l1-5.550L3.900 9.900l5.6-.8z',
  photo: 'M4 7.5A1.5 1.5 0 0 1 5.5 6h2.2l1.5-2h5.600l1.5 2h2.2A1.5 1.5 0 0 1 20 7.5v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5zM12 9a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  walk: 'M13 4.500a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM9 21l2-6-2.500-2.500 1-4.500 3 1 2 3.500 3 1M12.500 15l2.500 6M9.500 8L6 9.500V13',
};
export const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
export const logo = { word: WORD, mark: MARK };
const lat = la => 13 + la / 1e5, lon = lo => 100 + lo / 1e5;
/* every "see it on Google" leaves for the shop's own Google Maps page (DSJ 2026-12-15: only link out); dir = the way there */
export const gLink = (v, dir = false) => gmaps({ lat: v.la != null ? lat(v.la) : null, lng: v.lo != null ? lon(v.lo) : null, pid: v.pid, name: v.qn, addr: v.addr }, dir);
const outA = (url, cls, icon, label) => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-out>${ic(icon)}<span>${label}</span>${ic('out', 'ic-out')}</a>`;
/* two buttons under the shop's little map: its Google Maps page (photos, reviews, hours) and the way there */
export function googleLinks(vm) {
  const page = gLink(vm), way = gLink(vm, true);
  if (!page && !way) return '';
  return `<div class="gm">${page ? outA(page, 'btn btn-alt gm-b', 'photo', t('gm_page')) : ''}${way ? outA(way, 'btn btn-alt gm-b', 'walk', t('gm_way')) : ''}<p class="gm-n">${t('gm_note')}</p></div>`;
}

/* ---------- frame ---------- */
export function langs() {
  const list = S.langOpen ? `<ul class="lg-list">${LANGS.map(l => `<li><button type="button" data-act="lang:${l}" lang="${l === 'zh' ? 'zh-Hans' : l}"${l === S.lang ? ' aria-current="true"' : ''}>${LANG_NAME[l]}</button></li>`).join('')}</ul>` : '';
  return `<div class="lg"><button type="button" class="lg-btn" data-act="langs" aria-expanded="${S.langOpen}" aria-label="${t('lang')}">${ic('globe')}<span>${LANG_SHORT[S.lang]}</span></button>${list}</div>`;
}
export function nav(cur) {
  const item = (rel, key, id) => `<a ${go(rel)}${cur === id ? ' aria-current="page"' : ''}>${t(key)}</a>`;
  return `<nav class="nv" aria-label="MaiRor">${item('find', 'nav_queue', 'queue')}${item('find/halal', 'nav_halal', 'halal')}${item('find/all', 'nav_all', 'all')}</nav>`;
}
export function header(cur = '') {
  const code = lastOrderCode();
  return `<a class="skip" href="#main">${t('skip')}</a><header class="hd"><a class="hd-logo" ${go('')} aria-label="MaiRor · ${t('home')}">${WORD}</a>${nav(cur)}<div class="hd-end">${code ? `<a class="hd-order" ${go('o/' + code)}>${t('nav_orders')}</a>` : ''}${langs()}</div></header>`;
}
export function footer(withMap) {
  return `<footer class="ft"><div class="ft-in"><div class="ft-brand">${MARK}<p>${t('h1a')}${t('h1b')}</p></div><p class="ft-src">${t('ft_data')}${withMap ? '<br>' + t('ft_map') : ''}</p><p class="ft-by">${t('ft_by').replace('%s', '<a href="https://dinamics.dev/">Dinamics</a>').replace('%s', '<a href="https://dsj.vc/">dsj.vc</a>')} · <a href="${CFG.apps}">${t('ft_apps')}</a></p><p class="ft-by">${t('ft_help')}<a href="mailto:support.mairor@dinamics.dev">support.mairor@dinamics.dev</a></p></div></footer>${previewBar()}`;
}
export function previewBar() {
  if (!CFG.preview || CFG.bare || !CFG.hub) return '';
  const page = p => (CFG.clean ? p + '/' : p + '/index.html');
  return `<div class="pv" role="group" aria-label="预览"><span class="pv-k">预览</span><a class="pv-hub" href="${CFG.hub}">App 总页</a><a class="pv-hub" href="${page('team')}">排队员页</a><a class="pv-hub" href="${page('admin')}">管理页</a></div>`;
}
export const back = (rel, label) => `<a class="bk" ${go(rel)}>${ic('left')}<span>${label || t('back')}</span></a>`;

/* ---------- home ---------- */
export function entrances(vm) {
  const row = (rel, n, key, d) => `<li><a ${go(rel)}><span class="ent-n num">${num(n)}</span><span class="ent-t">${t(key)}</span><span class="ent-d">${t(d, { n: num(n) })}</span>${ic('right', 'ent-go')}</a></li>`;
  return `<ul class="ent">${row('find', vm.n.picks, 'nav_queue', 'ent_queue_d')}${row('find/halal', vm.n.y + vm.n.ok, 'nav_halal', 'ent_halal_d')}${row('find/all', vm.n.all, 'nav_all', 'ent_all_d')}</ul>`;
}
export function steps() {
  return `<ol class="how">${[1, 2, 3, 4].map(i => `<li><span class="how-n num" aria-hidden="true">${i}</span><div><h3>${t(`how${i}_t`)}</h3><p>${t(`how${i}_d`)}</p></div></li>`).join('')}</ol>`;
}
export function prices(vm) {
  const row = (k, p) => `<div class="pr-row"><dt>${t(k)}</dt><dd>${thb(p)}</dd></div>`;
  return `<dl class="pr">${row('price_a', vm.prices.A)}${row('price_b', vm.prices.B)}${row('price_c', vm.prices.C)}<div class="pr-row pr-night"><dt>${t('price_night')}</dt><dd>+${thb(vm.night)}</dd></div></dl><p class="pr-note">${t('price_note')}</p>`;
}
export const rules = () => `<ul class="rules">${[1, 2, 3, 4, 5].map(i => `<li>${t('rule' + i)}</li>`).join('')}</ul>`;
export function chat() {
  return `<div class="chat"><h2>${t('chat_t')}</h2><p>${t('chat_d')}</p><ul>${['WhatsApp', 'LINE', 'Telegram'].map(n => `<li><span>${n}</span><em>${t('soon')}</em></li>`).join('')}</ul></div>`;
}

/* ---------- a place in a list ---------- */
export function station(st, withWalk) {
  if (!st) return '';
  const dots = st.lines.length ? st.lines.map(l => `<i style="--c:${l.c}" title="${esc(l.name)}"></i>`).join('') : '<i></i>';
  return `<span class="st"><span class="st-dots">${dots}</span><span class="st-name">${esc(st.sys)} ${esc(st.name)}</span><span class="st-m num">${dist(st.m)}</span></span>`;
}
export function badges(c) {
  const out = [];
  if (c.open) out.push(`<span class="bd bd-open">${t('b_open')}</span>`);
  if (c.mi) out.push(`<span class="bd bd-mi">${esc(c.mi)}</span>`);
  else if (c.pick) out.push(`<span class="bd bd-pick">${t('b_pick')}</span>`);
  if (c.h === 2) out.push(`<span class="bd bd-hok">${ic('check')}${t('b_halal_ok')}</span>`);
  if (c.h === 1) out.push(`<span class="bd bd-hself">${t('b_halal_self')}</span>`);
  return out.join('');
}
export function shopCard(c, extra = '') {
  const bd = badges(c);
  return `<li class="sc${c.open ? ' is-open' : ''}"><a ${go('s/' + c.id)}>${bd ? `<span class="sc-bd">${bd}</span>` : ''}<span class="sc-name">${esc(c.name)}</span>${c.sub ? `<span class="sc-sub" lang="${S.lang === 'th' ? 'en' : 'th'}">${esc(c.sub)}</span>` : ''}<span class="sc-meta">${[c.cat, c.k].filter(Boolean).map(esc).join(' · ')}</span>${station(c.st)}${c.open ? `<span class="sc-price">${thb(c.open.price)} <small>${t('per_table')}</small></span>` : ''}${c.h === 1 ? `<span class="sc-note">${t('halal_card_note')}</span>` : ''}${extra}</a></li>`;
}

/* ---------- find ---------- */
export function tabs(vm) {
  const k = vm.k == null ? '' : '/' + vm.k;
  const tab = (id, rel, key) => `<a ${go(rel)} role="tab" aria-selected="${vm.tab === id}">${t(key)}</a>`;
  return `<div class="tb" role="tablist">${tab('queue', 'find' + (k ? '/queue' + k : ''), 'nav_queue')}${tab('halal', 'find/halal' + k, 'nav_halal')}${tab('all', 'find/all' + k, 'nav_all')}</div>`;
}
export function filters(vm) {
  const count = d => (vm.tab === 'halal' ? d.y : d.n);
  const opts = vm.districts.filter(d => vm.tab !== 'halal' || d.y).map(d => `<option value="${d.i}"${vm.k === d.i ? ' selected' : ''}>${esc(d.name)}${vm.tab === 'queue' ? '' : ' · ' + num(count(d))}</option>`).join('');
  const sel = `<label class="fl-sel"><span class="vh">${t('f_district')}</span><select data-act="district" aria-label="${t('f_district')}"><option value="">${t('f_all_districts')}</option>${opts}</select>${ic('down')}</label>`;
  const q = `<label class="fl-q">${ic('search')}<span class="vh">${t('search_ph')}</span><input type="search" data-in="q" value="${esc(S.find.q)}" placeholder="${t('search_ph')}" autocomplete="off"></label>`;
  let more = '';
  if (vm.tab === 'queue') more = `<button type="button" class="chip" data-act="onlyopen" aria-pressed="${S.find.open}">${t('f_open')}</button>`;
  if (vm.tab === 'all' && !vm.needDistrict) {
    more = `<label class="fl-sel"><span class="vh">${t('f_group')}</span><select data-act="group" aria-label="${t('f_group')}"><option value="">${t('f_group')} · ${t('f_any')}</option>${vm.groups.map(g => `<option value="${g.i}"${S.find.g === g.i ? ' selected' : ''}>${esc(g.name)}</option>`).join('')}</select>${ic('down')}</label><button type="button" class="chip" data-act="near" aria-pressed="${S.find.near}">${t('f_near')}</button>`;
  }
  return `<div class="fl">${q}${sel}${more}</div>`;
}
export function results(vm, card = shopCard) {
  if (vm.needDistrict) return `<div class="empty"><h2>${t('pick_district_t')}</h2><p>${t('pick_district_d', { n: num(vm.n.all) })}</p></div>`;
  if (!vm.rows.length) return `<p class="empty">${t('none')}</p>`;
  const left = vm.total - vm.rows.length;
  return `<p class="rs-n" aria-live="polite">${t('n_results', { n: num(vm.total) })}</p><ul class="rs">${vm.rows.map(c => card(c)).join('')}</ul>${left > 0 ? `<button type="button" class="more" data-act="more">${t('more', { n: num(Math.min(30, left)) })}</button>` : ''}`;
}
export function halalLayers(vm, card = shopCard) {
  const ok = vm.ok.length ? `<ul class="rs">${vm.ok.map(c => card(c)).join('')}</ul>` : `<p class="hl-empty">${t('halal_ok_empty')}</p>`;
  return `<section class="hl hl-ok"><h2>${ic('check')}${t('halal_ok_t')}</h2>${ok}</section><section class="hl hl-self"><h2>${t('halal_self_t')}</h2><p class="hl-d">${t('halal_self_d')}</p>${results(vm, card)}</section>`;
}

/* ---------- place page ---------- */
export function facts(vm) {
  const row = (k, v, cls = '') => (v ? `<div class="fx-row ${cls}"><dt>${t(k)}</dt><dd>${v}</dd></div>` : '');
  const hours = vm.hours.map(h => `<span class="fx-h"><b>${esc(h.days)}</b> <span class="num">${h.spans.join(' · ')}</span></span>`).join('');
  const dishes = vm.dishes.length ? `<ul class="fx-di">${vm.dishes.map(d => `<li><span>${esc(d[S.lang] || d.zh)}</span>${S.lang !== 'th' && d.th ? `<span lang="th">${esc(d.th)}</span>` : ''}</li>`).join('')}</ul>` : '';
  const queue = vm.q && vm.q !== 'noneed' && vm.q !== 'refuse' && vm.pick ? `${t('s_queue_fact')}${vm.bk === 'stopped' ? ' · ' + t('s_book_stopped') : ''}<small>${esc(vm.qs)}</small>` : (vm.bk === 'online' ? t('s_book_online') : '');
  const link = (u, label) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${label}${ic('out')}</a>`;
  const links = [vm.phone ? `<a href="tel:${esc(vm.phone.replace(/[^+0-9]/g, ''))}" class="num">${esc(vm.phone)}</a>` : '', vm.web ? link(vm.web, t('s_web')) : '', vm.fb ? link(vm.fb, 'Facebook') : ''].filter(Boolean).join('');
  return `<dl class="fx">${row('s_queue', queue)}${row('s_addr', vm.addr ? esc(vm.addr) : (vm.la == null ? t('no_coords') : ''))}${row('s_station', vm.st ? station(vm.st) : '')}${row('s_hours', hours ? hours + (vm.hoursSrc ? `<small>${esc(vm.hoursSrc)}</small>` : '') : '')}${row('s_dishes', dishes)}${row('s_price', vm.price ? `<span class="num">${esc(vm.price)}</span>` : '')}${row('s_phone', links, 'fx-links')}${row('s_src', vm.src ? esc(vm.src) : '')}${row('s_chk', `<span class="num">${esc(vm.chk)}</span>`)}</dl>`;
}
/* ---------- 3g: photos ----------
   Our own photos (guests' dish photos we approved) show here. Google's are on the shop's Google Maps page: a link out, nothing fetched. */
export function shopPhotos(vm) {
  const place = vm.place || [];
  if (!vm.own.length && !place.length) return '';
  const more = gLink(vm);
  /* R2: the queuers' photos of the place come first (front, queue, menu), then guests' dish photos */
  const ORDER = { front: 0, line: 1, menu: 2 };
  const sp = place.length ? `<div class="gp-own gp-sp"><h3>${t('sp_photos_t')}</h3><ul class="gp-strip" data-scroll>${[...place].sort((a, b) => (ORDER[a.kind] ?? 3) - (ORDER[b.kind] ?? 3)).map(p => `<li><figure><img src="${esc(p.url)}" alt="${t('sp_alt', { k: t('spk_' + p.kind) })}" loading="lazy" decoding="async"><figcaption>${t('spk_' + p.kind)}</figcaption></figure></li>`).join('')}</ul><p class="gp-note">${t('sp_photos_note')}</p></div>` : '';
  const dish = vm.own.length ? `<div class="gp-own"><h3>${t('own_photos_t')}</h3><ul class="gp-strip" data-scroll>${vm.own.map(p => `<li><img src="${esc(p.url)}" alt="${t('own_photo_alt')}" loading="lazy" decoding="async"></li>`).join('')}</ul><p class="gp-note">${t('own_photos_note')}</p></div>` : '';
  return `<section class="gp" aria-labelledby="gp-h"><h2 id="gp-h">${t('photos_t')}</h2>${sp}${dish}${more ? `<p class="gp-more">${outA(more, 'gp-more-a', 'photo', t('gm_more'))}</p>` : ''}</section>`;
}
/* the order page, after the meal: send dish photos for a voucher */
export function orderDish(vm) {
  const d = vm.dish;
  if (!d || (!d.can && !d.items.length)) return '';
  return `<div class="ds-card"><h2>${ic('photo')}${t('dish_t')}</h2><p>${d.can ? t('dish_d', { n: d.max }) : t(d.why === 'too_late' ? 'dish_late' : 'dish_enough')}</p>${d.can ? `<a class="btn btn-alt" ${go(`o/${vm.code}/dish`)}>${t('dish_go')}${ic('right')}</a>` : ''}</div>`;
}
export function dishPage(vm) {
  const d = vm.dish, F = vm.form;
  const st = x => `<li><figure>${x.url ? `<img src="${esc(x.url)}" alt="${t('own_photo_alt')}" loading="lazy">` : '<span class="ds-gone"></span>'}<figcaption class="ds-st ds-s-${x.status}">${t('dish_st_' + x.status)}</figcaption></figure></li>`;
  const have = vm.items.length ? `<ul class="gp-strip ds-have" data-scroll>${vm.items.map(st).join('')}</ul>` : '';
  if (!d) return `<p>${t('dish_not_yet')}</p>`;
  if (!d.can) return `${have}<p class="ds-done">${t(d.why === 'too_late' ? 'dish_late' : 'dish_enough')}</p>`;
  const step = !F.agree ? 1 : 2;
  return `<ol class="ds-steps" aria-label="${t('dish_t')}"><li${step === 1 ? ' aria-current="step"' : ''}>${t('dish_s1')}</li><li${step === 2 ? ' aria-current="step"' : ''}>${t('dish_s2')}</li></ol>
    <label class="ds-agree"><input type="checkbox" data-act="dagree"${F.agree ? ' checked' : ''}><span>${t('dish_agree')}</span></label>
    <label class="btn btn-main ds-pick${F.agree && !F.busy ? '' : ' is-off'}" aria-disabled="${F.agree && !F.busy ? 'false' : 'true'}">${ic('photo')}${t(F.busy ? 'dish_sending' : vm.items.length ? 'dish_more' : 'dish_pick')}<input class="vh" type="file" accept="image/*" data-act="dishfile"${F.agree && !F.busy ? '' : ' disabled'}></label>
    <p class="ds-left">${t('dish_left', { n: d.left })}</p>${F.sent ? `<p class="ds-ok" role="status">${ic('check')}${t('dish_got')}</p>` : ''}${F.err ? `<p class="er" role="alert">${esc(F.err)}</p>` : ''}${have}`;
}
export function halalNote(vm) {
  if (vm.h === 2) return `<p class="hn hn-ok">${ic('check')}${t('b_halal_ok')}</p>`;
  if (vm.h !== 1) return '';
  const basis = [...(vm.hb || '')].map(c => t('basis_' + c)).join(' · ');
  return `<div class="hn hn-self"><b>${t('b_halal_self')}</b><p>${t('halal_card_note')}${basis ? ` <span>${basis}</span>` : ''}</p></div>`;
}
/* what the main button of a place says, in every state */
export function action(vm) {
  if (vm.open) return { kind: 'open', html: `<a class="btn btn-main" ${go(`s/${vm.id}/book`)}>${t('cta_book')}${ic('right')}</a>`, price: `${thb(vm.open.price)} <small>${t('per_table')}</small>`,
    notes: [vm.open.all_present ? t('all_present') : '', vm.open.sellout ? t('sellout', { t: esc(vm.open.sellout) }) : ''].filter(Boolean) };
  if (vm.q === 'refuse') return { kind: 'refuse', title: t('refuse_t'), text: t('refuse_d') };
  if (vm.paused) return { kind: 'closed', title: t('paused'), text: t('not_open_d') };
  return { kind: 'closed', title: t('not_open_t'), text: t('not_open_d') };
}

/* ---------- booking ---------- */
export function bookForm(vm) {
  const B = vm.form;
  const days = vm.days.map(d => { const p = dayParts(d); return `<button type="button" class="dy" data-act="day:${d}" aria-pressed="${d === vm.day}"><span class="dy-w">${p.rel || p.wd}</span><span class="dy-d num">${p.d}</span><span class="dy-m">${p.mon}</span></button>`; }).join('');
  const why = { full: 'slot_full', too_soon: 'slot_soon', closed_day: 'slot_closed', too_far: 'slot_closed' };
  const slots = vm.slots.map(s => `<button type="button" class="sl" data-act="slot:${s.eat}" aria-pressed="${s.eat === B.eat}"${s.ok ? '' : ' disabled'}><span class="sl-t num">${s.eat}</span><span class="sl-s">${s.ok ? (s.night ? `${t('slot_night')} +${thbText(vm.shop.open.night_price)}` : t('slot_ok')) : t(why[s.why] || 'slot_full')}</span></button>`).join('');
  const ch = [['web', t('ch_web')], ['wa', 'WhatsApp'], ['line', 'LINE'], ['tg', 'Telegram'], ['wechat', t('ch_wechat')]];
  const chs = ch.map(([id, label]) => `<button type="button" class="chip" data-act="channel:${id}" aria-pressed="${B.channel === id}">${label}</button>`).join('');
  const sum = vm.sum ? `<dl class="sm"><div><dt>${t('sum_fee')}</dt><dd>${thb(vm.sum.base)}</dd></div>${vm.sum.night ? `<div><dt>${t('sum_night')}</dt><dd>+${thb(vm.sum.night)}</dd></div>` : ''}<div class="sm-total"><dt>${t('sum_total')}</dt><dd>${thb(vm.sum.total)}</dd></div></dl><p class="sm-q">${ic('clock')}${t('q_start', { t: `<b class="num">${vm.sum.qStart}</b>` })}</p>` : '';
  const btn = `<button type="button" class="btn btn-main" data-act="submit"${vm.sum && !B.busy ? '' : ' disabled'}>${vm.sum ? t('bk_pay', { p: thbText(vm.sum.total) }) : t('bk_choose')}${vm.sum ? ic('right') : ''}</button>`;
  const notes = `${CFG.demo ? `<p class="bf-note bf-demo">${t('demo_note')}</p>` : ''}<p class="bf-note">${t('bk_hold', { n: vm.hold })} ${t('price_note')}</p>${vm.shop.open.all_present ? `<p class="bf-note">${t('all_present')}</p>` : ''}`;
  return wizard(vm, { days, slots, chs, sum, btn, notes });
}

/* The booking walks the guest through one question at a time: day → time → how many → who → check and pay.
   Answers already given stay on screen as small buttons that lead back to that question. */
const BK = ['day', 'time', 'party', 'who', 'pay'];
function wizard(vm, x) {
  const B = vm.form, n = vm.step, ch = { web: t('ch_web'), wa: 'WhatsApp', line: 'LINE', tg: 'Telegram', wechat: t('ch_wechat') };
  const q = (key, tip) => `<h2 class="bk-q" data-step-h tabindex="-1">${t(key)}</h2>${tip ? `<p class="bk-tip">${t(tip)}</p>` : ''}`;
  const prog = `<div class="bk-prog"><p class="bk-n">${t('bk_step', { n: n + 1, m: BK.length })}</p><ol aria-hidden="true">${BK.map((id, i) => `<li class="${i < n ? 'is-done' : i === n ? 'is-now' : ''}"></li>`).join('')}</ol></div>`;
  const got = [];
  if (n > 0 && B.day) got.push([0, t('bk_got_day'), esc(dayLong(B.day))]);
  if (n > 1 && B.eat) got.push([1, t('bk_got_time'), `<span class="num">${esc(B.eat)}</span>`]);
  if (n > 2) got.push([2, t('bk_got_party'), t('bk_ppl', { n: vm.party })]);
  if (n > 3) got.push([3, t('bk_got_who'), `${esc(B.name.trim())} · ${B.channel === 'web' ? '' : (ch[B.channel] || '') + ' '}${esc(B.contact.trim())}`]);
  const picked = got.length ? `<ul class="bk-got">${got.map(([i, k, v]) => `<li><button type="button" data-act="bstep:${i}" aria-label="${esc(k)}: ${t('bk_change')}"><span class="bk-k">${k}</span><span class="bk-v">${v}</span><span class="bk-c">${t('bk_change')}</span></button></li>`).join('')}</ul>` : '';
  const next = `<button type="button" class="btn btn-main bk-next" data-act="bstep:${n + 1}">${t('bk_next')}${ic('right')}</button>`;
  const none = vm.slots.length && !vm.slots.some(s => s.ok);
  let body = '';
  if (n === 0) body = `${q('bk_day', 'bk_tap')}<div class="dys bk-days">${x.days}</div>`;
  else if (n === 1) body = `${q('bk_time', none ? '' : 'bk_tap')}${none ? `<p class="bk-none">${t('bk_none')}</p>` : ''}<div class="sls">${x.slots}</div>`;
  else if (n === 2) body = `${q('bk_party')}<div class="pt"><button type="button" data-act="party:-1" aria-label="−"${vm.party <= 1 ? ' disabled' : ''}>${ic('minus')}</button><output class="num" aria-live="polite">${vm.party}</output><button type="button" data-act="party:1" aria-label="+"${vm.party >= vm.shop.open.max_party ? ' disabled' : ''}>${ic('plus')}</button></div><p class="bk-tip">${t('bk_party_max', { n: vm.shop.open.max_party })}</p>${next}`;
  else if (n === 3) body = `${q('bk_who', 'bk_who_tip')}<label class="fd"><span>${t('bk_name')}</span><input data-in="name" data-enter="bstep:4" value="${esc(B.name)}" maxlength="40" autocomplete="name"><small>${t('bk_name_hint')}</small></label><fieldset class="bf-ch"><legend>${t('bk_contact')}</legend><div class="chs">${x.chs}</div></fieldset><label class="fd"><span>${B.channel === 'web' ? t('bk_contact_phone') : t('bk_contact_id')}</span><input data-in="contact" data-enter="bstep:4" value="${esc(B.contact)}" maxlength="64" ${B.channel === 'web' || B.channel === 'wa' ? 'inputmode="tel" autocomplete="tel"' : 'autocomplete="off"'}></label>${B.err ? `<p class="er" role="alert">${esc(B.err)}</p>` : ''}${next}`;
  else body = `${q('bk_check')}<div class="bk-sum">${x.sum}</div>${B.err ? `<p class="er" role="alert">${esc(B.err)}</p>` : ''}${x.btn}<p class="bk-after">${t('bk_after')}</p>${x.notes}`;
  const prev = n > 0 ? `<button type="button" class="bk-prev" data-act="bstep:${n - 1}">${ic('left')}<span>${t('bk_prev')}</span></button>` : '';
  return { prog, picked, step: body, prev, at: BK[n] };
}

/* ---------- order ---------- */
export function orderHead(vm) {
  const o = vm.o, name = esc(o.staff || t('step_assigned'));
  const back = o.refunded + o.refund_due;
  switch (vm.st) {
    case 'hold': return [t('st_hold'), t('st_hold_d', { t: `<b class="num">${vm.holdUntil}</b>` })];
    case 'paid': return [t('st_paid'), t('st_paid_d')];
    case 'assigned': return [t('st_assigned'), t('st_assigned_d', { name, t: `<b class="num">${vm.qStart}</b>` })];
    case 'queuing': return [t('st_queuing'), t('st_queuing_d', { name })];
    case 'ready': return [t('st_ready'), t('st_ready_d')];
    case 'seated': return [t('st_seated'), t('st_seated_d')];
    case 'failed': return [t('st_failed'), t('st_failed_d', { p: thbText(back) })];
    case 'late': return [t('st_late'), t('st_late_d')];
    case 'cancelled': return [t('st_cancelled'), o.refunded > 0 ? t('refund_line', { p: thbText(o.refunded) }) : o.refund_due > 0 ? t('refund_due', { p: thbText(o.refund_due) }) : (o.paid > 0 ? t('no_refund') : '')];
    default: return [t('st_expired'), t('st_expired_d')];
  }
}
export const orderWhen = vm => t('o_when', { d: dayLong(vm.o.day), t: `<span class="num">${vm.o.eat}</span>`, n: vm.o.party });
export function orderSteps(vm) {
  if (vm.stepAt < 0) return '';
  return `<ol class="os">${vm.steps.map(s => `<li class="${s.done ? 'is-done' : s.now ? 'is-now' : ''}"${s.now ? ' aria-current="step"' : ''}><i></i><span>${t('step_' + s.id)}</span></li>`).join('')}</ol>`;
}
export function orderLog(vm) {
  const text = e => {
    const d = e.data || {};
    if (e.kind === 'progress') return t('ev_progress', { n: d.ahead });
    if (e.kind === 'arrive') return t('ev_arrive') + (d.ahead != null ? ' · ' + t('ev_progress', { n: d.ahead }) : '');
    if (e.kind === 'refund' || e.kind === 'refund_due') return t('ev_' + e.kind, { p: thbText(d.amount || 0) });
    if (e.kind === 'rate') return t('ev_rate', { n: d.stars });
    return t('ev_' + e.kind);
  };
  return `<section class="lg-box"><h2>${t('log_t')}</h2><ol class="ol">${[...vm.events].reverse().map(e => `<li><time class="num">${e.hm}</time><span>${text(e)}${e.data && e.data.eta && (e.kind === 'progress' || e.kind === 'arrive') ? ` <small>${t('eta', { t: e.data.eta })}</small>` : ''}</span></li>`).join('')}</ol></section>`;
}
export function orderPhoto(vm) {
  const p = vm.photos[vm.photos.length - 1];
  if (!p) return '';
  return `<figure class="ph"><img src="${esc(p.url)}" alt="${t(p.kind === 'seated' ? 'photo_seat' : 'photo_ticket')}" loading="lazy"><figcaption>${t(p.kind === 'seated' ? 'photo_seat' : 'photo_ticket')} · <span class="num">${p.at}</span></figcaption></figure>`;
}
export function orderPay(vm) {
  if (vm.st !== 'hold') return '';
  const O = S.order;
  if (O.manual || vm.o.pay_method === 'manual') return `<div class="py"><p class="py-wait">${ic('clock')}${t('pay_manual_wait')}</p>${O.manual.trim() ? `<pre class="py-how">${esc(O.manual)}</pre>` : ''}</div>`;
  return `<div class="py"><p class="py-total"><span>${t('sum_total')}</span>${thb(vm.o.price)}</p><div class="py-btns">${vm.pay.stripe ? `<button type="button" class="btn btn-main" data-act="pay:stripe"${O.busy ? ' disabled' : ''}>${t('pay_card')}</button>` : ''}<button type="button" class="btn ${vm.pay.stripe ? 'btn-alt' : 'btn-main'}" data-act="pay:manual"${O.busy ? ' disabled' : ''}>${t('pay_manual')}</button></div>${O.err ? `<p class="er" role="alert">${esc(O.err)}</p>` : ''}</div>`;
}
export function orderExtras(vm) {
  const o = vm.o, O = S.order, out = [];
  if (o.coupon) out.push(`<p class="cp">${t('coupon_line', { c: `<b class="num">${esc(o.coupon.code)}</b>`, d: dayLong(new Date((o.coupon.expires_at + 7 * 3600) * 1000).toISOString().slice(0, 10)) })}</p>`);
  if (vm.canRate) out.push(`<div class="rt"><h2>${t('rate_t')}</h2><div class="rt-s">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-act="rate:${n}" aria-label="${t('rate_n', { n })}">${ic('star')}</button>`).join('')}</div></div>`);
  if (o.rating) out.push(`<p class="rt-ok">${t('rate_thanks')}</p>`);
  if (vm.canCancel) {
    out.push(O.ask ? `<div class="cx" role="alertdialog" aria-label="${t('o_cancel')}"><p>${o.cancel_refund > 0 ? t('o_cancel_now', { p: thbText(o.cancel_refund) }) : (o.paid > 0 ? t('o_cancel_none') : t('o_cancel'))}</p><div><button type="button" class="btn btn-alt" data-act="cancelno">${t('keep')}</button><button type="button" class="btn btn-danger" data-act="cancelyes"${O.busy ? ' disabled' : ''}>${t('confirm_cancel')}</button></div></div>`
      : `<button type="button" class="lk" data-act="cancelask">${t('o_cancel')}</button>`);
  }
  if (o.chat) {
    const apps = [['tg', 'Telegram'], ['line', 'LINE'], ['wa', 'WhatsApp']].filter(([k]) => o.chat[k]);
    const on = o.chat.linked || [];
    if (apps.length) out.push(`<div class="cl"><h2>${t('o_chat_t')}</h2><p>${t('o_chat_d')}</p><div class="cl-b">${apps.map(([k, n]) => `<a class="chip" href="${esc(o.chat[k])}" target="_blank" rel="noopener noreferrer">${on.includes(k) ? ic('check') : ''}${n}${on.includes(k) ? ` · ${t('o_chat_on')}` : ''}</a>`).join('')}</div></div>`);
  }
  if (!CFG.demo) out.push(`<div class="ln"><p>${t('o_link')}</p><button type="button" class="chip" data-act="copy">${ic(O.copied ? 'check' : 'copy')}${t(O.copied ? 'copied' : 'copy_link')}</button></div>`);
  return out.join('');
}
/* the way to the door, from the moment the booking is paid until the guest is seated */
export const orderDirections = vm => {
  const u = vm.shop && !vm.shop.missing ? gLink(vm.shop, true) : '';
  return u ? outA(u, `btn ${vm.st === 'ready' ? 'btn-main' : 'btn-alt'} o-way`, 'walk', t('o_directions')) : '';
};

/* ---------- when something is not there ---------- */
export const fail = () => `<main id="main" class="oops"><h1>${t('e_net')}</h1><button type="button" class="btn btn-main" data-act="retry">${t('retry')}</button></main>`;
export const noOrder = vm => `<main id="main" class="oops"><h1>${t(vm.offline ? 'e_net' : 'o_missing')}</h1><p>${vm.offline ? '' : t('o_missing_d')}</p>${vm.offline ? `<button type="button" class="btn btn-main" data-act="retry">${t('retry')}</button>` : `<a class="btn btn-main" ${go('find')}>${t('cta_pick')}</a>`}</main>`;
export const noShop = () => `<main id="main" class="oops"><h1>${t('none')}</h1><a class="btn btn-main" ${go('find')}>${t('cta_pick')}</a></main>`;
export { orderLink, href };

/* ---------- R2 (2026-12-16): suggestions on the home page ----------
   The heading stays neutral and no card says why it is there (DSJ). Two lists apart: queue places (bookable first) and
   good places with no queue near the spot. */
export function ask(a) {
  const n = a.step, m = 3;
  const prog = `<div class="bk-prog"><p class="bk-n">${t('bk_step', { n: n + 1, m })}</p><ol class="ask-prog" aria-hidden="true">${[0, 1, 2].map(i => `<li class="${i < n ? 'is-done' : i === n ? 'is-now' : ''}"></li>`).join('')}</ol></div>`;
  const chip = (act, on, label) => `<button type="button" class="chip" data-act="tq:${act}" aria-pressed="${on}">${label}</button>`;
  let q;
  if (n === 0) q = `<h3 class="bk-q" tabindex="-1" data-ask-h>${t('tq1')}</h3><p class="bk-tip">${t('tq1_tip')}</p><div class="ask-ch">${a.groups.map(g => chip('eat:' + g.id, a.eat.includes(g.id), esc(g.name))).join('')}</div>
    <div class="ask-go"><button type="button" class="btn btn-main" data-act="tq:next">${t('tq_next')}${ic('right')}</button></div>`;
  else if (n === 1) q = `<h3 class="bk-q" tabindex="-1" data-ask-h>${t('tq2')}</h3><div class="ask-bu">${a.budgets.map(b => `<button type="button" class="sl" data-act="tq:budget:${b}" aria-pressed="${a.budget === b}"><span class="sl-t">${t('tq2_' + b)}</span></button>`).join('')}</div>`;
  else q = `<h3 class="bk-q" tabindex="-1" data-ask-h>${t('tq3')}</h3><p class="bk-tip">${t('tq3_tip')}</p><div class="ask-ch">${a.avoids.map(v => chip('avoid:' + v, a.avoid.includes(v), t('av_' + v))).join('')}</div>
    <div class="ask-go"><button type="button" class="btn btn-main" data-act="tq:done">${t('tq_done')}${ic('check')}</button></div>`;
  const back = n > 0 ? `<button type="button" class="lk ask-back" data-act="tq:back">${ic('left')}<span>${t('tq_back')}</span></button>` : '';
  return `<div class="ask" role="group" aria-labelledby="rec-h">${a.first && n === 0 ? `<p class="ask-in">${t('tq_intro')}</p>` : ''}<div class="ask-top">${prog}<button type="button" class="lk ask-skip" data-act="tq:skip">${t(a.first ? 'tq_skip' : 'tq_keep')}</button></div>
    <div class="ask-now">${back}${q}</div><p class="rec-pv">${t('rec_privacy')}</p></div>`;
}
export function spot(r) {
  const where = r.kind === 'all' ? t('rec_all') : t('rec_near', { p: esc(r.label) });
  const btn = `<button type="button" class="rc-where" data-act="rloc:open" aria-expanded="${r.open}">${ic('pin')}<span class="rc-wl">${where}</span><span class="rc-wc">${t('rec_change')}</span></button>`;
  if (!r.open) return `<div class="rc-spot">${btn}</div>`;
  const kOpts = r.districts.map(d => `<option value="${d.i}"${r.kind === 'k' && r.k === d.i ? ' selected' : ''}>${esc(d.name)}</option>`).join('');
  const sOpts = r.stations.map(g => `<optgroup label="${esc(g.name)}">${g.list.map(s => `<option value="${s.i}"${r.st === s.i ? ' selected' : ''}>${esc(g.id === 'RAIL' ? s.name : g.id + ' ' + s.name)}</option>`).join('')}</optgroup>`).join('');
  const sel = (act, label, opts) => `<label class="fl-sel"><span class="vh">${label}</span><select data-act="${act}" aria-label="${label}"><option value="">${label}</option>${opts}</select>${ic('down')}</label>`;
  const msg = r.msg ? `<p class="rc-msg" role="status">${t(r.msg)}</p>` : '';
  return `<div class="rc-spot">${btn}<div class="rc-pick"><button type="button" class="chip" data-act="rloc:me" aria-pressed="${r.kind === 'me'}">${ic('pin')}${t('rec_me')}</button>${sel('rlk', t('rec_k'), kOpts)}${sel('rlst', t('rec_st'), sOpts)}${r.kind !== 'all' ? `<button type="button" class="chip" data-act="rloc:all">${t('rec_all')}</button>` : ''}${msg}</div></div>`;
}
const recCard = c => shopCard(c, c.kind === 'B' && c.far != null ? `<span class="sc-far">${t('rec_far', { d: dist(c.far) })}</span>` : '');
export function recLists(r) {
  const lst = (id, title, sub, rows, more) => `<div class="rc-l" id="${id}"><div class="blk-h"><h3>${title}</h3>${more || ''}</div><p class="rc-d">${sub}</p>${rows.length ? `<ul class="rs rs-row" data-scroll>${rows.map(recCard).join('')}</ul>` : `<p class="rc-none">${t('rec_none')}</p>`}</div>`;
  const map = r.A.length + r.B.length ? `<figure class="klights rc-map"><canvas data-rmap></canvas><figcaption><span class="rc-key"><i class="rc-ka"></i>${t('rec_key_a')}</span><span class="rc-key"><i class="rc-kb"></i>${t('rec_key_b')}</span><span class="rc-key rc-ks">${t('rec_key_s')}</span></figcaption></figure>` : '';
  return `${map}${lst('rec-a', t('rec_a'), t('rec_a_d'), r.A, `<a class="lk" ${go('find')}>${t('see_all')}</a>`)}${lst('rec-b', t('rec_b'), r.kind === 'all' ? t('rec_b_all') : t('rec_b_d'), r.B, '')}`;
}
export function recBlock(vm) {
  const head = `<div class="blk-h"><h2 id="rec-h" tabindex="-1">${t('rec_t')}</h2>${vm.rec ? `<button type="button" class="lk" data-act="tq:edit">${t('rec_edit')}</button>` : ''}</div>`;
  if (vm.ask) return `<section class="blk rec" aria-labelledby="rec-h">${head}${ask(vm.ask)}</section>`;
  if (!vm.rec) return '';
  return `<section class="blk rec" aria-labelledby="rec-h">${head}${spot(vm.rec)}${recLists(vm.rec)}<p class="rec-pv">${t('rec_privacy')}</p></section>`;
}
