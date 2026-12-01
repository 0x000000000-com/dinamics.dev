/* Dinamics · the agent desk at /partners/<code> (2026-12-01): set it up once on a phone (the 8-digit set-up code, or the long link sent before,
   a 6-digit PIN and a face scan), then get in with a face scan every time; the desk shows the agent's clients, deals and commission. */
(() => {
  const { $, h, put, t, tf, api, store, copy, mark, toast } = window.Desk, DN = window.DN;
  const root = $('#desk'), prog = $('#program'), cta = document.querySelector('.top .btn');
  // Thai (2026-11-30): the server writes places and commission lines in Chinese and English only; the page puts them together in Thai from its own lists
  const R = (window.DESK || {}).regions || { countries: [], regions: {} };
  const placeTh = a => { const c = R.countries.find(x => x[0] === a.country), r = (R.regions[a.country] || []).find(x => x[0] === a.region);
    return [c ? Desk.cname(c[0], c[1], c[2]) : '', r ? r[2] || r[1] : a.region_text || ''].filter(Boolean).join(' · '); };
  const lineTh = l => { const m = l.label && /^(DN-\S+) (.+)$/.exec(l.label.en || ''), w = m && Desk.own(m[2]); return w ? m[1] + ' ' + w : null; };
  const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(s).length + 3) % 4)), c => c.charCodeAt(0));
  const canFace = !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create);
  // an app's own browser (Telegram, WeChat, Line, Facebook, Instagram, TikTok; on an iPhone any browser that does not call itself Safari;
  // on Android a WebView) cannot keep a passkey and says no at once: the same test as the e-card (th/card/card_tpl.html)
  const UA = navigator.userAgent || '', IOS = /iP(hone|od|ad)/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), AND = /Android/i.test(UA),
    WX = /MicroMessenger/i.test(UA), INAPP = WX || /Telegram/i.test(UA) || typeof window.TelegramWebviewProxy !== 'undefined'
      || /\b(Line|FBAN|FBAV|Instagram|BytedanceWebview|musical_ly|TikTok)\b/.test(UA) || (IOS && !/Safari\//.test(UA)) || (AND && /;\s?wv\)/.test(UA));
  const device = () => { const u = navigator.userAgent; return [/iPhone|iPad/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : '', /Edg\//.test(u) ? 'Edge' : /CriOS|Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : ''].filter(Boolean).join(' · '); };
  // on this device: the sign-in {code, token}; a long link from before 2026-12-01 (until it is used); the set-up code from the join page {code, sc, until}
  const IN = 'dn-partner-in', OLD = 'dn-partner', SET = 'dn-partner-set';
  const addr = c => 'dinamics.dev/partners/' + String(c).toLowerCase();
  const here = c => { if (location.pathname + location.search + location.hash !== '/partners/' + c.toLowerCase()) history.replaceState(null, '', '/partners/' + c.toLowerCase()); };
  let code = '', token = '', M = null, devs = null, note = null, view = '', moveM = '', mv = null, keep = null, again = () => {};

  const ERR = { pin: 'e_pin6', pin_easy: 'e_pin_easy', locked: 'e_locked', setup_code: 'e_sc_gone', code: 'in_code', face: 'in_none', not_verified: 'in_none',
    challenge: 'in_cancel', key_exists: 'e_here', move: 'mv_used', slow_down: 'e_slow', network: 'e_net' };
  const noScan = () => t(INAPP ? 'app_fail' : IOS ? 'in_noscan_ios' : 'in_noscan');
  const why = x => x && x.name === 'NotAllowedError' ? (x.ms < 1500 && (x.step === 'scan' || INAPP) ? noScan() : t('in_cancel')) : x && x.name === 'InvalidStateError' ? t('e_here')
    : x && x.error === 'sc_wrong' ? tf('e_sc_wrong', { n: x.left }) : x && x.error === 'pin_wrong' ? tf('e_pin_wrong', { n: x.left })
    : x && x.error === 'setup_link' ? (code ? tf('su_used', { addr: addr(code) }) : t('need_link')) : t(ERR[x && x.error] || 'e_server');
  const showErr = (el, x) => put(el, why(x), x && x.name && x.step ? h('small', { style: 'display:block;margin-top:6px;font-size:12px;opacity:.7' },
    [x.name, (x.ms / 1000).toFixed(1) + ' s', device(), INAPP ? 'app' : ''].filter(Boolean).join(' · ')) : null);
  // inside an app: say so before the scan, with a way out to the phone's own browser (the set-up code and PIN are typed again there)
  function appNote(hash = '') {
    if (!INAPP) return null;
    const url = location.origin + '/partners/' + String(code).toLowerCase() + hash;
    const out = IOS && !WX ? h('button', { cls: 'btn', type: 'button', onclick: () => { location.href = 'x-safari-' + url; } }, t('app_safari'))
      : AND && !WX && !hash ? h('a', { cls: 'btn', href: 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=' + location.protocol.slice(0, -1) + ';end' }, t('app_open')) : null;
    return h('div', { cls: 'dk-msg bad dk-app', style: 'margin-bottom:18px' }, h('b', {}, t('app_t')), h('p', { style: 'margin:6px 0 12px' }, t(WX ? 'app_wx' : AND ? 'app_and' : 'app_ios')),
      h('div', { cls: 'tools' }, out, h('button', { cls: 'btn ghost', type: 'button', onclick: () => copy(url) }, t('app_copy'))));
  }
  const easy = p => /^(\d)\1{5}$/.test(p) || '01234567890'.includes(p) || '09876543210'.includes(p);   // the server also turns away the last 6 digits of the agent's phone
  const field = (key, input) => h('label', { cls: 'fld' }, h('span', {}, t(key)), input);
  const pinBox = (name, ac = 'new-password') => h('input', { name, type: 'password', inputmode: 'numeric', pattern: '[0-9]*', autocomplete: ac, maxlength: 6 });

  // ---------- face keys ----------
  async function newKey(path, body) {   // setup, or move: options → this device makes a key → the server keeps it and signs in
    const o = await api('/api/partner/' + path + '/options', { method: 'POST', body }); if (!o.ok) throw o;
    const t0 = performance.now();
    const c = await navigator.credentials.create({ publicKey: { challenge: unb64u(o.challenge), rp: o.rp, user: { id: unb64u(o.user.id), name: o.user.name, displayName: o.user.displayName },
      pubKeyCredParams: o.pubKeyCredParams, timeout: o.timeout, attestation: 'none', authenticatorSelection: o.authenticatorSelection,
      excludeCredentials: (o.excludeCredentials || []).map(x => ({ type: 'public-key', id: unb64u(x.id) })) } })
      .catch(x => { throw { name: (x && x.name) || 'Error', ms: performance.now() - t0, step: 'scan' }; });   // a refusal before any window: the phone cannot keep a key now
    const r = c.response;
    const d = await api('/api/partner/' + path, { method: 'POST', body: { ...body, passkey: { id: c.id, alg: r.getPublicKeyAlgorithm(), publicKey: b64u(r.getPublicKey()),
      authenticatorData: b64u(r.getAuthenticatorData()), clientDataJSON: b64u(r.clientDataJSON), name: device() } } });
    if (!d.ok) throw d; return d;
  }
  async function faceIn(c) {   // only the keys this code has set up are asked for
    const o = await api('/api/partner/login/options', { method: 'POST', body: { code: c } }); if (!o.ok) throw o;
    const t0 = performance.now();
    const a = await navigator.credentials.get({ publicKey: { challenge: unb64u(o.challenge), rpId: o.rpId, timeout: o.timeout, userVerification: 'required',
      allowCredentials: o.allowCredentials.map(x => ({ type: 'public-key', id: unb64u(x.id) })) } })
      .catch(x => { throw { name: (x && x.name) || 'Error', ms: performance.now() - t0, step: 'face' }; });
    const r = a.response;
    const d = await api('/api/partner/login', { method: 'POST', body: { code: c, id: a.id, authenticatorData: b64u(r.authenticatorData), clientDataJSON: b64u(r.clientDataJSON), signature: b64u(r.signature) } });
    if (!d.ok) throw d; return d;
  }
  function signedIn(tok, c, msg) {
    code = c || code; token = tok; store.set(IN, { code, token }); store.del(OLD);
    const st = store.get(SET, null); if (st && st.code === code) store.del(SET);
    here(code); note = msg ? h('p', { cls: 'dk-msg good' }, msg) : null; M = null; load();
  }

  // ---------- the screens before the desk ----------
  function show() { root.hidden = false; prog.hidden = true; if (cta) cta.hidden = true; document.title = t('desk_title'); }
  function showProgram(msg) {
    view = 'program'; root.hidden = true; prog.hidden = false; if (cta) cta.hidden = false; document.title = t('title');
    put($('#desk-note'), msg ? h('p', { cls: 'dk-msg bad', style: 'margin-bottom:24px' }, msg) : null);
  }
  const head = name => [h('p', { cls: 'num' }, t('desk_h')), h('h1', { style: 'margin-top:12px' }, code), name ? h('p', { cls: 'lede' }, name) : null];
  const bad = msg => msg ? h('p', { cls: 'dk-msg bad', style: 'margin-top:16px' }, msg) : null;
  const safe = () => h('div', { cls: 'dk-safe', role: 'note' }, h('h3', {}, t('safe_h')),
    h('ul', {}, h('li', { html: t('safe_1') }), h('li', { html: t('safe_url') }), h('li', { html: t('safe_2') }), h('li', { html: t('safe_4') }), h('li', { html: t('safe_3') })));

  // first time on a phone: the set-up code (or the long link, or the code the join page kept), a 6-digit PIN twice, then the face
  function setupForm(p) {
    const err = h('p', { cls: 'err', role: 'alert' });
    const f = h('form', { cls: 'dk-form dk-setup', novalidate: true }, appNote(p.t ? '#t=' + p.t : ''),
      p.ask ? field('su_sc', h('input', { name: 'sc', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 11, placeholder: t('su_sc_ph') })) : null,
      h('div', { cls: 'two' }, field('su_pin', pinBox('pin')), field('su_pin2', pinBox('pin2'))),
      err, h('button', { cls: 'btn', type: 'submit' }, t('su_go')));
    f.addEventListener('submit', async e => {
      e.preventDefault(); err.textContent = '';
      const v = Object.fromEntries(new FormData(f)), sc = String(v.sc ?? p.sc ?? '').replace(/[\s-]/g, ''), pin = v.pin || '';
      if (p.ask && !/^\d{8}$/.test(sc)) return void (err.textContent = mark(f, { sc: t('e_sc8') }));
      if (!/^\d{6}$/.test(pin)) return void (err.textContent = mark(f, { pin: t('e_pin6') }));
      if (pin !== v.pin2) return void (err.textContent = mark(f, { pin2: t('e_pin_same') }));
      if (easy(pin)) return void (err.textContent = mark(f, { pin: t('e_pin_easy') }));
      mark(f, {});
      if (!canFace) return void (err.textContent = t('in_noface'));
      const b = f.querySelector('button[type=submit]'); b.disabled = true;
      try { const r = await newKey('setup', { ...(p.t ? { t: p.t } : { code: p.code, sc }), pin }); signedIn(r.token, r.code, tf('su_ok', { addr: addr(r.code) })); }
      catch (x) { showErr(err, x); if (x && (x.error === 'pin' || x.error === 'pin_easy')) mark(f, { pin: err.textContent }); else if (x && x.error === 'sc_wrong') mark(f, { sc: err.textContent }); }
      b.disabled = false;
    });
    return f;
  }
  async function showIn(msg, idle) {
    view = 'in'; again = () => showIn(msg, idle); token = ''; M = null; show();
    put(root, head(), h('p', { cls: 'lede' }, t('loading')));
    const s = await api('/api/partner/state', { method: 'POST', body: { code } });
    if (view !== 'in') return;
    if (!s.ok) return put(root, head(), bad(s.error === 'code' ? t('in_code') : s.error === 'network' ? t('e_net') : t('e_server')));
    if (!s.ready) return showSetup(idle ? '' : msg);   // the faces were reset by Dinamics: the set-up screen says what to do, not "15 minutes away"
    const err = h('p', { cls: 'err', role: 'alert' });
    const btn = h('button', { cls: 'btn wide', type: 'button', onclick: async () => {
      err.textContent = ''; if (!canFace) return void (err.textContent = t('in_noface'));
      btn.disabled = true;
      try { const r = await faceIn(code); signedIn(r.token, r.code); } catch (x) { showErr(err, x); }
      btn.disabled = false;
    } }, t('in_btn'));
    put(root, head(), bad(msg), h('p', { cls: 'lede', style: 'margin-top:14px' }, t('in_p')), h('div', { cls: 'dk-panel dk-in', style: 'margin-top:18px' }, appNote(), btn, err),
      h('p', { cls: 'note', style: 'margin-top:14px' }, t('in_other')), h('p', { cls: 'note', style: 'margin-top:6px' }, t('in_lost')), safe());
  }
  function showSetup(msg) {
    view = 'setup'; again = () => showSetup(msg); show();
    const st = store.get(SET, null), mine = st && st.code === code && st.sc;   // set-up code kept by the join page on this device
    put(root, head(), bad(msg), h('h2', {}, t('su_h')), h('p', { cls: 'note' }, mine ? t('su_here_p') : t('su_p')),
      h('div', { cls: 'dk-panel', style: 'margin-top:14px' }, setupForm({ code, sc: mine ? st.sc : '', ask: !mine })), h('p', { cls: 'note', style: 'margin-top:14px' }, t('in_lost')), safe());
  }
  async function showLink(old) {   // the long link sent before 2026-12-01: it sets up this phone once, then stops working
    view = 'link'; again = () => showLink(old); show(); put(root, h('p', { cls: 'lede' }, t('loading')));
    const r = await api('/api/partner/setup/check', { method: 'POST', body: { t: old } });
    if (view !== 'link') return;
    if (!r.ok) {
      if (r.error !== 'setup_link') return put(root, h('h1', {}, t('desk_h')), bad(why(r)));
      store.del(OLD);
      if (code) return showIn(why(r));
      return showProgram(t('need_link'));
    }
    code = r.code; here(code);
    put(root, head(r.name), h('h2', {}, t('su_h')), h('p', { cls: 'note' }, tf('su_p_link', { code, addr: addr(code) })),
      h('div', { cls: 'dk-panel', style: 'margin-top:14px' }, setupForm({ t: old, code, ask: false })), safe());
  }
  async function showMove() {   // opened from another phone's QR code: the PIN, then this device's face
    view = 'move'; again = showMove; show(); put(root, head(), h('p', { cls: 'lede' }, t('loading')));
    const r = await api('/api/partner/move/check', { method: 'POST', body: { code, m: moveM } });
    if (view !== 'move') return;
    if (!r.ok) { moveM = ''; return showIn(r.error === 'network' ? t('e_net') : r.error === 'code' ? t('in_code') : t('mv_used')); }
    const err = h('p', { cls: 'err', role: 'alert' });
    const f = h('form', { cls: 'dk-form dk-addme', novalidate: true }, appNote(moveM ? '#m=' + moveM : ''), field('su_pin', pinBox('pin', 'current-password')), err, h('button', { cls: 'btn', type: 'submit' }, t('mv_go')));
    f.addEventListener('submit', async e => {
      e.preventDefault(); err.textContent = ''; const pin = new FormData(f).get('pin') || '';
      if (!/^\d{6}$/.test(pin)) return void (err.textContent = mark(f, { pin: t('e_pin6') }));
      mark(f, {}); if (!canFace) return void (err.textContent = t('in_noface'));
      const b = f.querySelector('button'); b.disabled = true;
      try { const d = await newKey('move', { code, m: moveM, pin }); moveM = ''; signedIn(d.token, d.code, tf('mv_ok', { addr: addr(d.code) })); }
      catch (x) { showErr(err, x); if (x && x.error === 'move') moveM = ''; }
      b.disabled = false;
    });
    put(root, head(), h('h2', {}, t('mv_h')), h('p', { cls: 'note' }, tf('mv_p', { code })), h('div', { cls: 'dk-panel', style: 'margin-top:14px' }, f), safe());
  }

  // ---------- the desk ----------
  function expired() { store.del(IN); token = ''; M = null; showIn(t('in_again'), true); }   // 15 minutes without a move, or 12 hours: the face again
  let lastPing = Date.now();
  const bump = () => { if (view !== 'desk' || !token || Date.now() - lastPing < 3 * 60000) return; lastPing = Date.now();   // still here: keep the sign-in going while typing
    api('/api/partner/ping', { method: 'POST', token, body: {} }).then(r => { if (r.status === 401) expired(); }); };
  root.addEventListener('input', bump); root.addEventListener('click', bump);

  const TIER = { agent: 'tier_agent', area: 'tier_area', state: 'tier_state' };
  const LS = { active: 'ls_active', won: 'ls_won', expired: 'ls_expired', lost: 'ls_lost', void: 'ls_void' };
  const DS = { quoted: 'ds_quoted', accepted: 'ds_accepted', building: 'ds_building', finished: 'ds_finished', paid: 'ds_paid', live: 'ds_live', cancelled: 'ds_cancelled', expired: 'ds_expired', request: 'ds_request' };
  function moveTo() {   // a new phone (or a computer) scans this screen, then types the PIN and scans its own face
    if (mv && mv.until <= Date.now()) mv = null;
    const box = h('div', { cls: 'rowc dk-move' });
    if (!mv) put(box, h('p', { style: 'margin:0' }, t('move_p')), h('div', { cls: 'tools', style: 'margin-top:12px' }, h('button', { cls: 'btn', type: 'button', onclick: async e => {
      const b = e.currentTarget; b.disabled = true; const r = await api('/api/partner/move/new', { method: 'POST', token, body: {} }); b.disabled = false;
      if (r.status === 401) return expired();
      if (!r.ok) return toast(why(r));
      mv = { m: r.m, until: Date.now() + 600000 }; setTimeout(() => { if (view === 'desk') draw(); }, 600500); draw();   // 10 minutes, as the server says
    } }, t('move_btn'))));
    else {
      const link = `https://dinamics.dev/partners/${code.toLowerCase()}#m=${mv.m}`;
      const qr = h('div', { cls: 'dk-qr', role: 'img', 'aria-label': t('move_h') }); qr.innerHTML = window.QR.svg(link, { fit: Math.min(240, Math.max(150, (root.clientWidth || 300) - 60)) });
      put(box, h('p', { style: 'margin:0' }, t('move_p')), qr, h('p', { cls: 'dk-msg bad', style: 'margin-top:14px' }, t('move_warn')), h('p', { cls: 'note', style: 'margin-top:10px' }, t('move_pc')),
        h('div', { cls: 'tools' }, h('button', { cls: 'btn ghost', type: 'button', onclick: () => copy(link) }, t('move_copy')),
          h('button', { cls: 'btn ghost', type: 'button', onclick: () => { mv = null; draw(); } }, t('move_hide'))));
    }
    return [h('h2', {}, t('move_h')), box, h('p', { cls: 'note', style: 'margin-top:10px' }, t('in_lost'))];
  }
  function devices() {
    if (!devs) return null;
    const rows = devs.map(d => {
      const del = devs.length > 1 ? h('button', { cls: 'btn ghost', type: 'button', style: 'height:38px', onclick: async e => {
        const b = e.currentTarget;
        if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = t('dev_del2'); return; }   // a second tap to be sure (no browser dialog)
        b.disabled = true; const r = await api('/api/partner/devices/delete', { method: 'POST', token, body: { id: d.id } }); b.disabled = false;
        if (r.status === 401) return expired();
        if (!r.ok) return toast(r.error === 'last' ? t('dev_last') : why(r));
        if (d.here) return expired();
        note = h('p', { cls: 'dk-msg good' }, t('dev_gone')); load();
      } }, t('dev_del')) : null;
      return h('div', { cls: 'rowc dk-dev' }, h('div', { cls: 'top2' }, h('h3', {}, d.name || '—'), d.here ? h('span', { cls: 'chip ok' }, t('dev_here')) : null, del),
        h('p', { cls: 'note' }, tf('dev_line', { a: Desk.day(d.created), b: d.used ? Desk.day(d.used) : t('dev_never') })));
    });
    return [h('h2', {}, tf('dev_h', { n: devs.length })), h('div', { cls: 'rows' }, rows)];
  }
  function pinForm() {
    const err = h('p', { cls: 'err', role: 'alert' });
    const f = h('form', { cls: 'dk-form dk-pin', novalidate: true }, field('pin_old', pinBox('old', 'current-password')),
      h('div', { cls: 'two' }, field('pin_new', pinBox('pin')), field('su_pin2', pinBox('pin2'))), err, h('button', { cls: 'btn ghost', type: 'submit' }, t('pin_go')));
    f.addEventListener('submit', async e => {
      e.preventDefault(); err.textContent = ''; const v = Object.fromEntries(new FormData(f));
      if (!/^\d{6}$/.test(v.old || '')) return void (err.textContent = mark(f, { old: t('e_pin6') }));
      if (!/^\d{6}$/.test(v.pin || '')) return void (err.textContent = mark(f, { pin: t('e_pin6') }));
      if (v.pin !== v.pin2) return void (err.textContent = mark(f, { pin2: t('e_pin_same') }));
      if (easy(v.pin)) return void (err.textContent = mark(f, { pin: t('e_pin_easy') }));
      mark(f, {}); const b = f.querySelector('button'); b.disabled = true;
      const r = await api('/api/partner/pin', { method: 'POST', token, body: { old: v.old, pin: v.pin } }); b.disabled = false;
      if (r.status === 401 && r.error !== 'pin_wrong') return expired();
      if (!r.ok) { err.textContent = why(r); if (r.error === 'pin_wrong') mark(f, { old: err.textContent }); return; }
      f.reset(); toast(t('pin_ok'));
    });
    return [h('h2', {}, t('pin_h')), h('div', { cls: 'dk-panel', style: 'margin-top:14px' }, f)];
  }

  function leadForm() {
    const err = h('p', { cls: 'err', role: 'alert' });
    const f = h('form', { cls: 'dk-form dk-lead', novalidate: true },
      h('div', { cls: 'two' },
        h('label', { cls: 'fld' }, h('span', {}, t('l_company')), h('input', { name: 'company', maxlength: 120, required: true })),
        h('label', { cls: 'fld' }, h('span', {}, t('l_contact')), h('input', { name: 'contact', maxlength: 80, required: true }))),
      h('div', { cls: 'two' },
        h('label', { cls: 'fld' }, h('span', {}, t('l_phone'), ' ', h('i', {}, t('l_one_of'))), h('input', { name: 'phone', type: 'tel', maxlength: 30, inputmode: 'tel' })),
        h('label', { cls: 'fld' }, h('span', {}, t('l_email'), ' ', h('i', {}, t('l_one_of'))), h('input', { name: 'email', type: 'email', maxlength: 120 }))),
      h('div', { cls: 'two' },
        h('label', { cls: 'fld' }, h('span', {}, t('l_region'), ' ', h('i', {}, t('opt'))), h('input', { name: 'region', maxlength: 60, placeholder: t('l_region_ph') })),
        h('label', { cls: 'fld' }, h('span', {}, t('l_stage')), h('select', { name: 'stage', required: true }, ['first', 'needs', 'quoted', 'deciding'].map(s => h('option', { value: s }, t('stage_' + s)))))),
      h('label', { cls: 'fld' }, h('span', {}, t('l_need')), h('textarea', { name: 'need', maxlength: 500, required: true, placeholder: t('l_need_ph') })),
      err, h('button', { cls: 'btn', type: 'submit' }, t('l_go')));
    if (keep) { for (const [k, v] of Object.entries(keep)) if (f.elements[k]) f.elements[k].value = v; keep = null; }   // typed before the sign-in ran out
    f.addEventListener('submit', async e => {
      e.preventDefault(); err.textContent = ''; if (note) { note.remove(); note = null; }
      const v = Object.fromEntries(new FormData(f)), body = { company: v.company.trim(), contact: v.contact.trim(), phone: v.phone.trim(), email: v.email.trim(), region: v.region.trim(), stage: v.stage, need: v.need.trim() };
      if (body.company.length < 2) return void (err.textContent = mark(f, { company: t('e_company') }));
      if (!body.contact) return void (err.textContent = mark(f, { contact: t('e_contact') }));
      if (!body.phone && !body.email) return void (err.textContent = mark(f, { phone: t('e_reach') }));
      if (body.need.length < 2) return void (err.textContent = mark(f, { need: t('e_need') }));
      mark(f, {});
      const b = f.querySelector('button'); b.disabled = true;
      const r = await api('/api/leads', { method: 'POST', token, body });
      b.disabled = false;
      if (r.status === 401) { keep = body; return expired(); }
      if (r.ok) { note = h('p', { cls: 'dk-msg good' }, tf('l_ok', { c: body.company, d: Desk.day(r.lead.expires) })); await load(); return; }
      err.textContent = r.error === 'taken' ? (r.won ? t('e_taken_won') : tf('e_lead_taken', { d: Desk.day(r.until) })) : r.error === 'mine' ? t('e_mine')
        : r.error === 'direct' ? t('e_direct') : r.error === 'phone' ? t('e_phone') : r.error === 'email' ? t('e_email') : r.error === 'ended' ? t('e_ended') : r.error === 'slow_down' ? t('e_slow') : r.error === 'network' ? t('e_net') : t('e_server');
    });
    return f;
  }
  function leadRow(l) {
    const chip = h('span', { cls: 'chip' + (l.state === 'won' ? ' ok' : ['expired', 'lost', 'void'].includes(l.state) ? ' bad' : '') }, l.state === 'active' ? tf('ls_active_n', { n: l.days_left }) : t(LS[l.state] || l.state));
    const row = h('div', { cls: 'rowc' }, h('div', { cls: 'top2' }, h('h3', {}, l.company), chip),
      h('p', {}, [l.contact, l.need].filter(Boolean).join(' · ')),
      h('p', { cls: 'note' }, tf('l_dates', { a: Desk.day(l.created), b: Desk.day(l.expires) }) + (l.ext === 'asked' ? ' · ' + t('ext_asked') : l.ext === 'grant' ? ' · ' + t('ext_grant') : l.ext === 'deny' ? ' · ' + t('ext_deny') : '')));
    if (l.ext === 'can' && l.days_left <= 30) {
      const btn = h('button', { cls: 'btn ghost', type: 'button', style: 'height:40px;margin-top:10px', onclick: () => {
        const ta = h('textarea', { maxlength: 500, placeholder: t('ext_ph'), style: 'width:100%;min-height:80px;margin-top:10px' }), e2 = h('p', { cls: 'err' });
        const send = h('button', { cls: 'btn', type: 'button', style: 'height:40px;margin-top:8px', onclick: async () => {
          if (ta.value.trim().length < 5) { e2.textContent = t('ext_short'); return; }
          send.disabled = true; const r = await api(`/api/leads/${l.id}/extend`, { method: 'POST', token, body: { note: ta.value.trim() } }); send.disabled = false;
          if (r.status === 401) return expired();
          if (r.ok) { note = h('p', { cls: 'dk-msg good' }, t('ext_sent')); load(); } else e2.textContent = t('e_server');
        } }, t('ext_send'));
        btn.replaceWith(h('div', {}, ta, e2, send));
      } }, t('ext_btn'));
      row.append(btn);
    }
    return row;
  }
  function dealRow(d) {
    return h('div', { cls: 'rowc' }, h('div', { cls: 'top2' }, h('h3', {}, `${d.quote} · ${Desk.pick(d.name)}`), h('span', { cls: 'chip' + (d.state === 'live' ? ' ok' : '') }, t(DS[d.state] || d.state)), h('span', { cls: 'note' }, d.total ? 'US$' + d.total : '')),
      h('p', {}, d.client),
      d.instalments.length ? h('ul', { cls: 'dk-pays' }, d.instalments.map(i => h('li', {}, h('b', {}, Desk.pick(i.name)), h('span', {}, 'US$' + i.amount),
        h('span', {}, i.status === 'paid' ? tf('paid_on', { d: Desk.day(i.paid) }) : t('not_paid')), i.commission ? h('span', { cls: 'cut' }, tf('your_cut', { a: 'US$' + i.commission })) : null))) : null);
  }
  function draw() {
    if (view !== 'desk' || !token || !M) return;
    document.title = t('desk_title');
    const a = M.agent, active = M.leads.filter(l => l.state === 'active').length, won = M.leads.filter(l => l.state === 'won').length;
    const thisMonth = M.months.find(x => x.month === M.today.slice(0, 7)), owed = M.settlements.filter(s => !s.paid);
    const share = c => [['share_site', `https://dinamics.dev/work/website?a=${c}#price`], ['share_platform', `https://dinamics.dev/work/platform?a=${c}#price`]];
    put(root,
      h('p', { cls: 'num' }, t('desk_h')),
      h('h1', { style: 'margin-top:12px' }, a.code),
      h('p', { cls: 'lede' }, [a.name, t(TIER[a.tier]), (DN.lang === 'th' && placeTh(a)) || (a.place ? Desk.pick(a.place) : a.region_text), tf('since', { d: Desk.day(a.since) })].filter(Boolean).join(' · ')),
      note,
      a.status === 'ended' ? h('p', { cls: 'dk-msg bad', style: 'margin-top:16px' }, t('ended_note')) : null,
      safe(),
      h('div', { cls: 'stats' },
        h('div', { cls: 'stat2' }, h('b', {}, active), h('span', {}, t('st_active'))), h('div', { cls: 'stat2' }, h('b', {}, won), h('span', {}, t('st_won'))),
        h('div', { cls: 'stat2' }, h('b', {}, 'US$' + (thisMonth ? thisMonth.earned : '0.00')), h('span', {}, t('st_month'))),
        h('div', { cls: 'stat2' }, h('b', {}, 'US$' + (owed.length ? owed.map(s => Number(s.amount.replace(/,/g, ''))).reduce((x, y) => x + y, 0).toLocaleString('en-US', { minimumFractionDigits: 2 }) : '0.00')), h('span', {}, t('st_owed')))),
      a.status === 'active' ? [h('h2', {}, t('l_h')), h('p', { cls: 'note' }, t('l_rule')), h('p', { cls: 'note', style: 'margin-top:4px' }, t('l_acct')), h('div', { cls: 'dk-panel', style: 'margin-top:14px' }, leadForm())] : null,
      h('h2', {}, tf('my_leads', { n: M.leads.length })), M.leads.length ? h('div', { cls: 'rows' }, M.leads.map(leadRow)) : h('p', { cls: 'note' }, t('none_yet')),
      h('h2', {}, tf('my_clients', { n: (M.clients || []).length })), h('p', { cls: 'note' }, t('clients_p')),
      (M.clients || []).length ? h('div', { cls: 'rows' }, M.clients.map(c => h('div', { cls: 'rowc' }, h('div', { cls: 'top2' }, h('h3', {}, [c.name, c.company].filter(Boolean).join(' · ')),
        h('span', { cls: 'chip' }, t({ lead: 'via_lead', link: 'via_link', admin: 'via_admin' }[c.via] || 'via_admin'))),
        h('p', {}, [c.phone, c.email].filter(Boolean).join(' · ')), h('p', { cls: 'note' }, tf('cl_line', { d: Desk.day(c.since), n: c.orders }))))) : h('p', { cls: 'note' }, t('none_clients')),
      h('h2', {}, tf('my_deals', { n: M.deals.length })), M.deals.length ? h('div', { cls: 'rows' }, M.deals.map(dealRow)) : h('p', { cls: 'note' }, t('none_deals')),
      h('h2', {}, t('my_money')), h('p', { cls: 'note' }, t('money_rule')),
      M.months.length ? h('div', { cls: 'rows' }, M.months.map(mo => { const s = M.settlements.find(x => x.month === mo.month);
        return h('div', { cls: 'rowc' }, h('div', { cls: 'top2' }, h('h3', {}, mo.month), h('span', { cls: 'chip' + (s && s.paid ? ' ok' : '') }, s ? (s.paid ? tf('set_paid', { d: Desk.day(s.paid) }) : t('set_due')) : t('set_open')), h('b', {}, 'US$' + mo.earned)),
          h('p', {}, mo.lines.map(l => `${(DN.lang === 'th' && lineTh(l)) || (l.label && Desk.pick(l.label)) || l.note} ${l.rate ? l.rate + '%' : ''} US$${l.amount}`.replace(/\s+/g, ' ')).join(' · '))); })) : h('p', { cls: 'note' }, t('none_money')),
      h('h2', {}, t('share_h')), h('p', { cls: 'note' }, t('share_p')),
      ...share(a.code).map(([k, u]) => h('div', { cls: 'rowc', style: 'margin-top:10px' }, h('div', { cls: 'top2' }, h('h3', {}, t(k)), h('button', { cls: 'btn ghost', type: 'button', style: 'height:38px', onclick: () => copy(u) }, t('copy'))), h('p', { cls: 'linkbox' }, u))),
      ...moveTo(), devices(), pinForm(),
      h('p', { style: 'margin-top:34px' }, h('button', { cls: 'btn ghost', type: 'button', onclick: async () => {
        if (token) await api('/api/partner/logout', { method: 'POST', token, body: {} }); store.del(IN); token = ''; M = null; showIn(t('in_out'));
      } }, t('logout'))));
  }
  async function load() {
    view = 'desk'; again = draw; show();
    if (!M) put(root, h('p', { cls: 'lede' }, t('loading')));
    const [r, d] = await Promise.all([api('/api/me', { token }), api('/api/partner/devices', { token })]);
    if (view !== 'desk') return;
    if (!r.ok) {
      if (r.status === 401 || r.status === 403) return expired();
      return put(root, h('h1', {}, t('desk_h')), bad(r.error === 'network' ? t('e_net') : t('e_server')));
    }
    M = r; devs = d.ok ? d.devices : null; draw();
  }

  // ---------- which screen ----------
  function enter() {
    const hash = location.hash || '', q = new URLSearchParams(location.search), p = /^\/partners\/([a-z]{1,2}\d{4,6})\/?$/i.exec(location.pathname);
    const c = p ? p[1] : /^[a-z]{1,2}\d{4,6}$/i.test(q.get('c') || '') ? q.get('c') : '';   // ?c= comes from the 404 page (the address bar said /partners/<code>)
    const t0 = (/[#&]t=([\w-]{20,})/.exec(hash) || [])[1], m0 = (/[#&]m=([\w-]{20,})/.exec(hash) || [])[1];
    if (t0) store.set(OLD, t0);
    const me = store.get(IN, null), old = store.get(OLD, '');
    code = (c || (me && me.code) || '').toUpperCase(); moveM = m0 || '';
    if (code) here(code);   // dinamics.dev/partners/my1001, with nothing after it
    else if (location.hash) history.replaceState(null, '', location.pathname);
    if (me && me.token && me.code === code && !old) { token = me.token; M = null; return load(); }
    if (old) return showLink(old);
    if (code && moveM) return showMove();
    if (code) return showIn();
    showProgram();
  }
  window.AgentIn = { setupForm };   // the join page sets up the new agent's phone right there
  DN.on(() => again());
  addEventListener('hashchange', enter);
  enter();
})();
