/* Direction 3 · Bangkok at night. Every restaurant is one light; the orange ones always have a queue; one light stays on for you. */
import { S, t, esc, num, go, district, idx } from './core.js?v=223e5278d5';
import * as U from './ui.js?v=223e5278d5';
import { drawDots, frameAround, frameOf, tileMap, shown } from './geo.js?v=223e5278d5';
import { FRAME } from './lights.js?v=223e5278d5';

const DOT = 'rgba(255,233,196,.9)', ORANGE = '#FF7A1A', INK = '#F3EFE7';
/* the street map at night: dark streets, warm lights, the place in orange */
const NIGHT = { land: '#0E1016', land2: '#12141B', water: '#0B1724', park: '#0F1813', build: '#1A1D25', road: '#2B2F3A', rail: '#4A5060', text: '#8C909C', dot: 'rgba(255,233,196,.8)', acc: ORANGE, ink: INK };
const mapWords = () => ({ 'CooperativeGesturesHandler.WindowsHelpText': t('map_win'), 'CooperativeGesturesHandler.MacHelpText': t('map_mac'), 'CooperativeGesturesHandler.MobileHelpText': t('map_touch') });
const px = lo => ((lo - FRAME.lo0) / (FRAME.lo1 - FRAME.lo0) * (FRAME.w - 1)).toFixed(1);
const py = la => ((FRAME.la1 - la) / (FRAME.la1 - FRAME.la0) * (FRAME.h - 1)).toFixed(1);

/* R2: a pick among this phone's suggestions stands out more, the higher it ranks (rec.js levels 1-3) */
const CITY_R = { 3: 8, 2: 7, 1: 6.5 };
function city(vm, links) {
  const lv = vm.lv || new Map();
  const dots = vm.picks.filter(p => p.la != null).map(p => { const on = vm.shops.get(p.id), l = lv.get(p.id) || 0; const c = `<circle cx="${px(p.lo)}" cy="${py(p.la)}" r="${on ? 9 : CITY_R[l] || 6}"${on ? ' class="on"' : l ? ` class="lv${l}"` : ''}/>`; return links ? `<a ${go('s/' + p.id)} aria-label="${esc(p.en)}">${c}</a>` : c; }).join('');
  return `<div class="city" data-lights><div class="city-in"><div class="city-dots"></div><svg viewBox="0 0 ${FRAME.w} ${FRAME.h}" ${links ? '' : 'aria-hidden="true"'}>${dots}</svg></div></div>`;
}
const lamp = '<i class="lamp" aria-hidden="true"></i>';

const views = {
  fail: U.fail,
  home(vm) {
    return `${U.header()}<main id="main" class="home">
      <section class="hero">${city(vm, true)}<div class="hero-t"><h1><span>${t('h1a')}</span><span>${t('h1b')}</span></h1><p class="lead">${t('hero_sub')}</p>
        <div class="hero-cta"><a class="btn btn-main" ${go('find')}>${t('cta_pick')}${U.ic('right')}</a><a class="lk" href="#how">${t('cta_how')}</a></div>
        <p class="cap">${lamp}${t('lights_cap', { n: num(vm.n.all), p: num(vm.n.picks) })}</p></div></section>
      <div class="wrap">
        ${U.recBlock(vm)}
        <section class="blk" aria-label="${t('find_t')}">${U.entrances(vm)}</section>
        ${vm.open.length && !vm.rec ? `<section class="blk"><div class="blk-h"><h2>${t('open_now_t')}</h2><a class="lk" ${go('find')}>${t('see_all')}</a></div><ul class="rs rs-row" data-scroll>${vm.open.map(c => U.shopCard(c)).join('')}</ul></section>` : ''}
        <section class="blk" id="how"><h2>${t('how_t')}</h2>${U.steps()}</section>
        <section class="blk two"><div><h2>${t('price_t')}</h2>${U.prices(vm)}</div><div><h2>${t('rule_t')}</h2>${U.rules()}</div></section>
        <section class="blk">${U.chat()}</section>
      </div>
    </main>${U.footer()}`;
  },
  find(vm) {
    const k = vm.k != null ? vm.districts[vm.k] : null;
    const top = vm.tab === 'all' && k ? `<figure class="klights"><canvas data-klights></canvas><figcaption>${lamp}${t('lights_k', { k: esc(k.name), n: num(vm.total) })}</figcaption></figure>` : '';
    return `${U.header(vm.tab)}<main id="main" class="find wrap"><h1>${t('find_t')}</h1>${U.tabs(vm)}${U.filters(vm)}${top}${vm.tab === 'halal' ? U.halalLayers(vm) : U.results(vm)}</main>${U.footer()}`;
  },
  shop(vm) {
    if (vm.missing) return U.header() + U.noShop() + U.footer();
    const a = U.action(vm), bd = U.badges(vm);
    const act = a.kind === 'open'
      ? `<div class="act"><p class="act-p">${a.price}</p>${a.html}${a.notes.map(n => `<p class="act-n">${n}</p>`).join('')}</div>`
      : `<div class="act act-off"><h2>${a.title}</h2><p>${a.text}</p></div>`;
    return `${U.header()}<main id="main" class="shop wrap">${U.back('find')}
      <div class="shop-g"><div class="shop-h">${bd ? `<p class="sc-bd">${bd}</p>` : ''}<h1>${esc(vm.name)}</h1>${vm.sub ? `<p class="shop-sub" lang="${S.lang === 'th' ? 'en' : 'th'}">${esc(vm.sub)}</p>` : ''}
        <p class="shop-meta">${[vm.cat, vm.k].filter(Boolean).map(esc).join(' · ')}</p>${U.halalNote(vm)}</div>
        <aside class="shop-s">${act}${vm.la != null ? `<figure class="klights near"><div class="near-m"><canvas data-near></canvas><div class="nmap" data-nmap></div></div><figcaption>${vm.st ? U.station(vm.st) : ''}</figcaption></figure>` : ''}${U.googleLinks(vm)}</aside>
        <div class="shop-f"><h2 class="vh">${t('s_about')}</h2>${U.facts(vm)}${U.shopPhotos(vm)}</div></div>
      ${a.kind === 'open' ? `<div class="bar" data-bar hidden><span>${a.price}</span>${a.html}</div>` : ''}
    </main>${U.footer()}`;
  },
  book(vm) {
    if (vm.closed) return views.shop(vm.shop);
    const f = U.bookForm(vm);
    return `${U.header()}<main id="main" class="book wrap"><div class="bkw">${f.prev || U.back('s/' + vm.shop.id, vm.shop.name)}
      <p class="book-shop">${esc(vm.shop.name)}</p><h1 class="vh">${t('cta_book')}</h1>${f.prog}${f.picked}<section class="bk-now bk-${f.at}">${f.step}</section></div>
    </main>${U.footer()}`;
  },
  dish(vm) {
    if (vm.missing || vm.offline) return U.header() + U.noOrder(vm) + U.footer();
    return `${U.header()}<main id="main" class="dish wrap"><div class="bkw">${vm.back ? U.back('o/' + vm.code, t('o_code') + ' ' + vm.code) : ''}
      <p class="book-shop">${esc(vm.shop.name || '')}</p><h1>${t('dish_t')}</h1><p class="ds-why">${t('dish_why', { n: vm.dish ? vm.dish.max : 2 })}</p>${U.dishPage(vm)}</div>
    </main>${U.footer()}`;
  },
  order(vm) {
    if (vm.missing || vm.offline) return U.header() + U.noOrder(vm) + U.footer();
    const [title, desc] = U.orderHead(vm), o = vm.o;
    const big = vm.st === 'queuing' && o.ahead != null ? `<p class="big-l">${t('ahead')}</p><p class="big"><strong class="num">${o.ahead}</strong><span>${t('tables')}</span></p>${o.eta ? `<p class="big-eta">${t('eta', { t: `<b class="num">${esc(o.eta)}</b>` })}</p>` : ''}` : '';
    const live = ['paid', 'assigned', 'queuing', 'ready'].includes(vm.st);
    return `${U.header()}<main id="main" class="order wrap"><div class="order-g">
      <section class="now st-${vm.st}" aria-live="polite"><p class="ord-code">${t('o_code')} <b class="num">${esc(vm.code)}</b></p><p class="ord-shop">${esc(vm.shop.name || '')}</p><p class="ord-when">${U.orderWhen(vm)}</p>
        <h1>${live ? lamp : ''}${title}</h1>${desc ? `<p class="now-d">${desc}</p>` : ''}${big}${U.orderSteps(vm)}${['paid', 'assigned', 'queuing', 'ready'].includes(vm.st) ? U.orderDirections(vm) : ''}${U.orderPay(vm)}</section>
      <div class="order-s">${U.orderDish(vm)}${U.orderPhoto(vm)}${U.orderLog(vm)}${U.orderExtras(vm)}</div></div>
    </main>${U.footer()}`;
  },
};

/* R2: the suggestions as lights, over the whole city's lights kept faint (the same picture as the opening one). Queue places
   orange, no-queue places warm white; the higher a place ranks, the bigger its dot (rec.js levels: a place we can queue for
   now is always 3). Only the spot (near me, a district, a station) has a ring. */
const LV_R = { 3: 6.5, 2: 4.5, 1: 3.2 };
let cityImg = null;
function faintCity() {
  if (!cityImg) cityImg = new Promise(done => {
    const im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
      x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#FFE9C4'; x.fillRect(0, 0, c.width, c.height); done(c); };
    im.onerror = () => done(null);
    im.src = new URL('./img/lights-800.webp' + new URL(import.meta.url).search, import.meta.url).href;
  });
  return cityImg;
}
function drawRec(canvas, rec) {
  const marks = [...rec.B.map(c => ({ ...c, col: INK })), ...rec.A.map(c => ({ ...c, col: ORANGE }))].filter(c => c.la != null);
  if (!marks.length) return;
  const pts = rec.spot && rec.spot.mine ? [...marks, rec.spot] : marks;
  const out = [];
  for (const l of [1, 2, 3]) for (const m of marks) if (m.level === l) out.push({ id: m.id, la: m.la, lo: m.lo, color: m.col, r: LV_R[l], level: l });
  /* a dark edge under every mark keeps it apart from the lights around it */
  const halo = out.map(m => ({ la: m.la, lo: m.lo, color: '#0B0C11', r: m.r + 2 }));
  const spot = rec.spot && rec.spot.mine ? [{ la: rec.spot.la, lo: rec.spot.lo, color: INK, r: 9, ring: 2 }] : [];
  const base = rec.base.length ? rec.base : marks;
  const P = drawDots(canvas, base.filter(c => c.la != null), { frame: frameOf(pts, 0.12), dot: DOT, size: 1.1, alpha: 0.42, marks: out.flatMap((m, i) => [halo[i], m]).concat(spot) });
  canvas.dataset.lv = out.map(m => `${m.id}:${m.level}:${m.r}`).join(',');
  if (P) faintCity().then(img => {
    if (!img || !canvas.isConnected) return;
    const g = canvas.getContext('2d'), x0 = P.x(FRAME.lo0), y0 = P.y(FRAME.la1);
    g.save(); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = 0.13;
    g.drawImage(img, x0, y0, P.x(FRAME.lo1) - x0, P.y(FRAME.la0) - y0); g.restore();
  });
}
let see = null, live = null;
export default {
  id: 'c', theme: '#0B0C11', views,
  before() { if (see) { see.disconnect(); see = null; } if (live) { live.remove(); live = null; } },
  after(r, vm, root) {
    const rc = root.querySelector('[data-rmap]');
    if (rc && vm.rec) drawRec(rc, vm.rec);
    const kc = root.querySelector('[data-klights]');
    if (kc && vm.all && vm.all.length) drawDots(kc, vm.all.filter(c => c.la != null), { frame: frameOf(vm.all, 0.04), dot: DOT, size: 1.3, marks: vm.all.filter(c => c.pick && c.la != null).map(c => ({ la: c.la, lo: c.lo, color: ORANGE, r: c.open ? 5 : 3.5 })) });
    const nc = root.querySelector('[data-near]');
    if (nc && vm.la != null && vm.kIndex >= 0) {
      const f = frameAround(vm.la, vm.lo, vm.st ? Math.max(700, Math.min(2600, vm.st.m * 1.5)) : 900);
      const draw = rows => { if (nc.isConnected) drawDots(nc, rows, { frame: f, dot: DOT, size: 1.2, alpha: 0.72, marks: [...(vm.st ? [{ la: vm.st.la, lo: vm.st.lo, color: INK, r: 7, ring: 2.5 }] : []), { la: vm.la, lo: vm.lo, color: ORANGE, r: 8 }, { la: vm.la, lo: vm.lo, color: ORANGE, r: 15, ring: 1.5 }] }); };
      /* the place's own district first, then every other district the box shows (a place near a district edge would
         otherwise sit on a black half) */
      district(vm.kIndex).then(own => {
        draw(own);
        return idx().then(ix => {
          const v = shown(f, nc.clientWidth, nc.clientHeight);
          const more = ix.k.map((d, k) => (k !== vm.kIndex && d.bb && d.bb[0] <= v.la1 && d.bb[2] >= v.la0 && d.bb[1] <= v.lo1 && d.bb[3] >= v.lo0 ? k : -1)).filter(k => k >= 0);
          return more.length ? Promise.all(more.map(k => district(k).catch(() => []))).then(lists => draw(own.concat(...lists))) : null;
        });
      }).catch(() => {});
    }
    /* the lights stay underneath: where the street map cannot load, they are what the guest sees */
    const nm = root.querySelector('[data-nmap]');
    if (nm && vm.la != null) tileMap(nm, { center: [vm.la, vm.lo], zoom: 15, pal: NIGHT, pick: vm, station: vm.st, fit: vm.st ? [vm, vm.st] : null, gentle: true, pad: 40, locale: mapWords() }).then(x => { if (x && nm.isConnected) live = x; else if (x) x.remove(); });
    const bar = root.querySelector('[data-bar]'), cta = root.querySelector('.act .btn');
    if (bar && cta && 'IntersectionObserver' in window) { see = new IntersectionObserver(([e]) => { bar.hidden = e.isIntersecting; }); see.observe(cta); }
  },
};
