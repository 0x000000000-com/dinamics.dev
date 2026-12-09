/* Dinamics · free logo check (dinamics.dev/free/logo): drop in a logo (PNG, JPG, WebP or SVG) and in a few seconds get twelve checks, each with
   its score, the rule it is measured against and how to improve it, the logo in twelve places, a report to download and a set of profile and
   website icons. Everything is worked out here, in this browser, from the picture's own pixels: nothing is uploaded and nothing is kept.
   The measures are the ones our own logos are checked with (16 pixels, a round photo, one colour, contrast); window.FL exposes them for the checks. */
(() => {
  const { $, h, put, t } = window.Desk, DN = window.DN, F = window.Free, D = window.DESK || {};
  const box = $('#fr-ldrop'), out = $('#fr-lout'), err = $('#fr-lerr'), say = $('#fr-lsay'), next = $('#fr-lnext');
  const MAXB = 10 * 1024 * 1024, WK = 480;   // the largest file taken; the side the picture is measured at
  const S = { name: '', url: '', kind: '', w: 0, h: 0, vec: false, R: null, err: '', ours: '' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = x => Math.round(x * 100) + '%';
  const fmt = (k, o) => Object.entries(o).reduce((s, [a, b]) => s.split('{' + a + '}').join(b), t(k));

  /* ---------- colour ---------- */
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const LIN = Array.from({ length: 256 }, (_, i) => lin(i));
  const gam = x => { x = Math.max(0, Math.min(1, x)); return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); };
  const lum = ([r, g, b]) => 0.2126 * LIN[r] + 0.7152 * LIN[g] + 0.0722 * LIN[b];
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };   // WCAG 2.1 contrast ratio
  function lab([r, g, b]) {
    const R = LIN[r], G = LIN[g], B = LIN[b];
    const f = v => v > 216 / 24389 ? Math.cbrt(v) : (24389 / 27 * v + 16) / 116;
    const x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);   // CIE76 in Lab
  const hex = ([r, g, b]) => '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  // three kinds of colour blindness, full strength (Machado, Oliveira and Fernandes 2009), on linear RGB
  const CVD = {
    protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
    tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
  };
  const sim = (c, m) => { const v = c.map(x => LIN[x]); return m.map(r => gam(r[0] * v[0] + r[1] * v[1] + r[2] * v[2])); };

  /* ---------- reading the file: its first bytes say what it is (a name can lie) ---------- */
  function kindOf(b, text) {
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'png';
    if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'jpg';
    if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'webp';
    if (/^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(text)) return 'svg';
    return '';
  }
  // an SVG without a width and height of its own is drawn at its viewBox's size (a browser would draw it at 300 x 150)
  function svgSized(text) {
    const m = text.match(/<svg\b[^>]*>/i); if (!m) return null;
    const tag = m[0], vb = tag.match(/viewBox\s*=\s*["']\s*[-\d.e]+[\s,]+[-\d.e]+[\s,]+([\d.e]+)[\s,]+([\d.e]+)\s*["']/i);
    const w = tag.match(/\swidth\s*=\s*["']\s*([\d.]+)(px)?\s*["']/i), hh = tag.match(/\sheight\s*=\s*["']\s*([\d.]+)(px)?\s*["']/i);
    if (w && hh) return { text, w: +w[1], h: +hh[1] };
    if (!vb) return { text, w: 1024, h: 1024 };
    const vw = +vb[1], vh = +vb[2], k = 1024 / Math.max(vw, vh);
    const tag2 = tag.replace(/\s(width|height)\s*=\s*["'][^"']*["']/gi, '').replace(/<svg\b/i, `<svg width="${Math.round(vw * k)}" height="${Math.round(vh * k)}"`);
    return { text: text.replace(tag, tag2), w: Math.round(vw * k), h: Math.round(vh * k) };
  }
  async function readFile(file) {
    if (!file) throw new Error('e_type');
    if (file.size > MAXB) throw new Error('e_size');
    const buf = await file.arrayBuffer(), b = new Uint8Array(buf, 0, Math.min(16, buf.byteLength));
    const head = new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(4096, buf.byteLength)));
    const kind = kindOf(b, head); if (!kind) throw new Error('e_type');
    let blob, w0 = 0, h0 = 0;
    if (kind === 'svg') { const s = svgSized(new TextDecoder().decode(buf)); if (!s) throw new Error('e_read'); blob = new Blob([s.text], { type: 'image/svg+xml' }); w0 = s.w; h0 = s.h; }
    else blob = new Blob([buf], { type: 'image/' + (kind === 'jpg' ? 'jpeg' : kind) });
    const url = URL.createObjectURL(blob), img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('e_read')); i.src = url; });
    const w = w0 || img.naturalWidth, hh = h0 || img.naturalHeight; if (!w || !hh) throw new Error('e_read');
    return { img, url, kind, w, h: hh, vec: kind === 'svg' };
  }

  /* ---------- the measures ---------- */
  // the picture at WK on its longer side, as RGBA
  function pixels(img, w, h) {
    const k = WK / Math.max(w, h), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, W, H); return { d: g.getImageData(0, 0, W, H).data, W, H };
  }
  /* what is logo and what is background: a transparent picture's ink is what is not transparent; an opaque one's background is the colour of
     its border (the middle value of every border pixel), and its ink is what differs from that by more than 18 (ΔE): a JPG's noise stays out.
     A pale logo (nothing that far from its background) is looked for again at 10 and at 6, so it is found and its contrast measured. */
  function inkOf(P, cut = 18) {
    const { d, W, H } = P, n = W * H, ring = [];
    for (let x = 0; x < W; x++) for (const y of [0, 1, H - 2, H - 1]) if (y >= 0 && y < H) ring.push((y * W + x) * 4);
    for (let y = 2; y < H - 2; y++) for (const x of [0, 1, W - 2, W - 1]) if (x >= 0 && x < W) ring.push((y * W + x) * 4);
    const clear = ring.filter(i => d[i + 3] < 128).length / ring.length;
    let tr = 0; for (let i = 0; i < n; i++) if (d[i * 4 + 3] < 128) tr++;
    const transparent = clear >= 0.5;
    let bg = null;
    if (!transparent) { const med = k => { const v = ring.map(i => d[i + k]).sort((a, b) => a - b); return v[v.length >> 1]; }; bg = [med(0), med(1), med(2)]; }
    const m = new Uint8Array(n), bl = bg && lab(bg);
    for (let i = 0; i < n; i++) {
      const j = i * 4; if (d[j + 3] < 128) continue;
      if (transparent) { m[i] = 1; continue; }
      if (dE(lab([d[j], d[j + 1], d[j + 2]]), bl) > cut) m[i] = 1;
    }
    let x0 = W, y0 = H, x1 = -1, y1 = -1, cnt = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x]) { cnt++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (!transparent && cnt < n * 0.002 && cut > 6) return inkOf(P, cut > 10 ? 10 : 6);
    return { m, bg, transparent, alphaShare: tr / n, cnt, cut, box: cnt ? { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 } : null };
  }
  /* the logo's colours: k-means on its ink (Lab), merged when closer than 10, a colour that only sits between two others (the soft edge of a
     shape, or a gradient's middle) folded into them, and colours under 1.5% of the ink left out */
  function colours(P, I) {
    const { d } = P, pts = [], step = Math.max(1, Math.floor(I.cnt / 40000));
    let k0 = 0; for (let i = 0; i < I.m.length; i++) if (I.m[i] && (k0++ % step === 0)) { const j = i * 4; pts.push([d[j], d[j + 1], d[j + 2]]); }
    const L = pts.map(lab), K = Math.min(8, L.length);
    if (!K) return [];
    const C = [L[0]];   // k-means++, deterministic: the next centre is the point farthest from the ones so far
    while (C.length < K) { let bi = 0, bd = -1; for (let i = 0; i < L.length; i += 7) { const dd = Math.min(...C.map(c => dE(c, L[i]))); if (dd > bd) { bd = dd; bi = i; } } if (bd < 4) break; C.push(L[bi]); }
    let lab2 = new Int16Array(L.length);
    for (let it = 0; it < 12; it++) {
      const sum = C.map(() => [0, 0, 0, 0]);
      for (let i = 0; i < L.length; i++) { let b = 0, bd = Infinity; for (let c = 0; c < C.length; c++) { const dd = dE(C[c], L[i]); if (dd < bd) { bd = dd; b = c; } } lab2[i] = b; const s = sum[b]; s[0] += L[i][0]; s[1] += L[i][1]; s[2] += L[i][2]; s[3]++; }
      C.forEach((c, j) => { if (sum[j][3]) C[j] = [sum[j][0] / sum[j][3], sum[j][1] / sum[j][3], sum[j][2] / sum[j][3]]; });
    }
    let cl = C.map((c, j) => { let n = 0; const rgb = [0, 0, 0]; for (let i = 0; i < L.length; i++) if (lab2[i] === j) { n++; rgb[0] += pts[i][0]; rgb[1] += pts[i][1]; rgb[2] += pts[i][2]; } return { lab: c, n, rgb: rgb.map(v => Math.round(v / Math.max(1, n))) }; }).filter(c => c.n);
    const merge = (a, b) => { const n = a.n + b.n; return { n, lab: a.lab.map((v, i) => (v * a.n + b.lab[i] * b.n) / n), rgb: a.rgb.map((v, i) => Math.round((v * a.n + b.rgb[i] * b.n) / n)) }; };
    for (let again = true; again;) {   // close colours are one colour
      again = false;
      for (let i = 0; i < cl.length && !again; i++) for (let j = i + 1; j < cl.length && !again; j++) if (dE(cl[i].lab, cl[j].lab) < 10) { cl[i] = merge(cl[i], cl[j]); cl.splice(j, 1); again = true; }
    }
    // a colour on the line between two larger ones (within 6) is their blend: its pixels go to the nearer end
    const onSeg = (p, a, b) => { const ab = a.map((v, i) => b[i] - v), ap = p.map((v, i) => v - a[i]), L2 = ab.reduce((s, v) => s + v * v, 0); if (!L2) return Infinity;
      const u = ap.reduce((s, v, i) => s + v * ab[i], 0) / L2; if (u <= 0.05 || u >= 0.95) return Infinity; return dE(p, a.map((v, i) => v + u * ab[i])); };
    const bgl = I.bg ? lab(I.bg) : null;
    for (let again = true; again;) {
      again = false; cl.sort((a, b) => b.n - a.n);
      for (let i = cl.length - 1; i >= 0 && !again; i--) {
        const ends = cl.filter((_, j) => j !== i && cl[j].n > cl[i].n).map(c => c.lab).concat(bgl ? [bgl] : []);
        for (let a = 0; a < ends.length && !again; a++) for (let b = a + 1; b < ends.length && !again; b++) if (onSeg(cl[i].lab, ends[a], ends[b]) < 6) {
          const near = dE(cl[i].lab, ends[a]) <= dE(cl[i].lab, ends[b]) ? a : b, tgt = cl.findIndex(c => c.lab === ends[near]);
          if (tgt >= 0) cl[tgt] = merge(cl[tgt], cl[i]); cl.splice(i, 1); again = true;
        }
      }
    }
    const tot = cl.reduce((s, c) => s + c.n, 0);
    return cl.map(c => ({ ...c, share: c.n / tot })).filter(c => c.share >= 0.015).sort((a, b) => b.share - a.share);
  }
  // each ink pixel's colour (the nearest of the logo's colours), -1 for background
  function labels(P, I, cl) {
    const { d } = P, n = I.m.length, out = new Int8Array(n).fill(-1);
    for (let i = 0; i < n; i++) if (I.m[i]) { const j = i * 4, l = lab([d[j], d[j + 1], d[j + 2]]); let b = 0, bd = Infinity; cl.forEach((c, k) => { const dd = dE(c.lab, l); if (dd < bd) { bd = dd; b = k; } }); out[i] = b; }
    return out;
  }
  // what the eye sees of the logo: its box made square with a little air, each pixel's lightness (0 to 1) over the picture's own background
  // (white under a transparent one), at size s, each output pixel the average of sub x sub samples (shrunk the way a browser shrinks a picture)
  function inkImage(P, I, s) {
    const { W, H, d } = P, b = I.box, side = Math.max(b.w, b.h) * 1.08, cx = b.x0 + b.w / 2, cy = b.y0 + b.h / 2, g = new Float32Array(s * s);
    const under = I.bg || [255, 255, 255], Lu = lum(under), sub = 3;
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      let a = 0;
      for (let v = 0; v < sub; v++) for (let u = 0; u < sub; u++) {
        const px = Math.floor(cx - side / 2 + (x + (u + .5) / sub) / s * side), py = Math.floor(cy - side / 2 + (y + (v + .5) / sub) / s * side);
        if (px < 0 || py < 0 || px >= W || py >= H) { a += Lu; continue; }
        const j = (py * W + px) * 4, al = d[j + 3] / 255;
        a += al * lum([d[j], d[j + 1], d[j + 2]]) + (1 - al) * Lu;
      }
      g[y * s + x] = Math.pow(a / (sub * sub), 1 / 2.2);   // back to the way lightness is seen
    }
    return g;
  }
  const up = (g, s, S2) => { const o = new Float32Array(S2 * S2), k = s / S2;   // bilinear, as a browser enlarges
    for (let y = 0; y < S2; y++) for (let x = 0; x < S2; x++) { const fx = Math.max(0, Math.min(s - 1, (x + .5) * k - .5)), fy = Math.max(0, Math.min(s - 1, (y + .5) * k - .5)), x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(s - 1, x0 + 1), y1 = Math.min(s - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
      o[y * S2 + x] = (g[y0 * s + x0] * (1 - ax) + g[y0 * s + x1] * ax) * (1 - ay) + (g[y1 * s + x0] * (1 - ax) + g[y1 * s + x1] * ax) * ay; } return o; };
  // structural similarity (Wang et al. 2004), averaged over 8 x 8 windows
  function ssim(a, b, s) {
    const C1 = 0.0001, C2 = 0.0009; let sum = 0, n = 0;
    for (let y = 0; y + 8 <= s; y += 4) for (let x = 0; x + 8 <= s; x += 4) {
      let ma = 0, mb = 0; for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) { ma += a[(y + v) * s + x + u]; mb += b[(y + v) * s + x + u]; }
      ma /= 64; mb /= 64; let va = 0, vb = 0, cv = 0;
      for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) { const p = a[(y + v) * s + x + u] - ma, q = b[(y + v) * s + x + u] - mb; va += p * p; vb += q * q; cv += p * q; }
      va /= 63; vb /= 63; cv /= 63;
      if (va < 1e-6 && vb < 1e-6 && Math.abs(ma - mb) < 0.02) continue;   // blank paper in both: says nothing
      sum += ((2 * ma * mb + C1) * (2 * cv + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2)); n++;
    }
    return n ? sum / n : 1;
  }
  // a 3-4 chamfer distance (in pixels): from every pixel where on(i) is false, to the nearest one where it is true
  function chamfer(W, H, on) {
    const D2 = new Float32Array(W * H), BIG = 1e9;
    for (let i = 0; i < W * H; i++) D2[i] = on(i) ? 0 : BIG;
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? BIG : D2[y * W + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!D2[i]) continue; D2[i] = Math.min(D2[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4); }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (!D2[i]) continue; D2[i] = Math.min(D2[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4); }
    for (let i = 0; i < W * H; i++) D2[i] /= 3; return D2;
  }
  /* the thinnest strokes: a disc of radius r rolled everywhere inside the ink keeps every part at least 2r thick (an opening); the first r whose
     opening loses 5% of the ink says the thin parts are about 2r wide (pixels at WK). A disc or a thick letter loses nothing; a hairline goes at once. */
  function opening(W, H, m, n, top) {
    const out = chamfer(W, H, i => !m[i]);   // each pixel's distance to the outside of its shape
    for (const r of [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32]) {
      if (2 * r >= top) break;
      const core = chamfer(W, H, i => m[i] && out[i] >= r);   // distance to the centres of the discs that fit
      let lost = 0; for (let i = 0; i < W * H; i++) if (m[i] && core[i] > r) lost++;
      if (lost >= n * 0.05) return 2 * r;
    }
    return top;
  }
  function thinnest(P, I, lb, cl) {
    // at half size (a stroke 1 pixel wide in a 16-pixel icon is 15 pixels here), the ink as one shape and each colour with 5% of it on its own
    const W2 = Math.ceil(P.W / 2), H2 = Math.ceil(P.H / 2), at = (m, x, y) => m[Math.min(P.H - 1, 2 * y) * P.W + Math.min(P.W - 1, 2 * x)];
    const shapes = [i => I.m[i]].concat((cl || []).map((c, k) => c.share >= 0.05 ? (i => lb[i] === k) : null).filter(Boolean));
    let best = 128;
    for (const f of shapes) {
      const m = new Uint8Array(W2 * H2); let n = 0;
      for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const i = Math.min(P.H - 1, 2 * y) * P.W + Math.min(P.W - 1, 2 * x); if (f(i)) { m[y * W2 + x] = 1; n++; } }
      if (n < 30) continue;
      best = Math.min(best, 2 * opening(W2, H2, m, n, best / 2));
    }
    return best;
  }
  // how far the ink reaches from the middle of its box (in pixels at WK)
  function reach(P, I) { const { W } = P, b = I.box, cx = b.x0 + b.w / 2 - .5, cy = b.y0 + b.h / 2 - .5; let r = 0;
    for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (I.m[y * W + x]) r = Math.max(r, Math.hypot(x - cx, y - cy)); return r + .5; }

  /* ---------- the twelve checks: each one a value, a mark (2 passes, 1 could be better, 0 should change) and the words that say so ---------- */
  function analyse(P, meta) {
    const I = inkOf(P); if (!I.box || I.cnt < 40) return null;
    const cl = colours(P, I), lb = labels(P, I, cl), { W, H } = P, b = I.box, R = [];
    const g = (v, a, c) => v >= a ? 2 : v >= c ? 1 : 0;
    // 1 · 16 pixels: the ink at 64, against the ink shrunk to 16 and enlarged again
    const A64 = inkImage(P, I, 64), B64 = up(inkImage(P, I, 16), 16, 64), s16 = ssim(A64, B64, 64);
    R.push({ k: 1, v: s16, m: g(s16, 0.60, 0.48), val: fmt('v1', { p: s16.toFixed(2) }) });   // the lines: set on bold, thin and long logos (qa/free/logochk.py)
    // 2 · a round photo: put so its farthest point sits at 78% of the radius, how much of the diameter its narrow side takes
    const rho = reach(P, I), narrow = Math.min(b.w, b.h), circ = 0.78 * (narrow / 2) / rho;
    R.push({ k: 2, v: circ, m: g(circ, 0.40, 0.25), val: fmt('v2', { p: pct(circ) }) });
    // 3 · a website icon (Google: square, at least 8 x 8, better 48 x 48 and up): how many of the file's own pixels the logo has across
    const src = meta.vec ? Infinity : Math.max(b.w, b.h) / Math.max(W, H) * Math.max(meta.w, meta.h);
    R.push({ k: 3, v: src, m: meta.vec || src >= 192 ? 2 : src >= 48 ? 1 : 0, val: meta.vec ? t('v3_vec') : fmt('v3', { n: Math.round(src) }) });
    // 4 · an Android icon (108 x 108 dp, only the middle 66 dp circle is sure to be seen): how much of the icon its narrow side can take
    const andr = (66 / 108) * (narrow / 2) / rho;
    R.push({ k: 4, v: andr, m: g(andr, 0.30, 0.20), val: fmt('v4', { p: pct(andr) }) });
    // 5 · one colour: the logo printed in one ink on paper, each of its colours going to the ink or to the paper (a knockout is allowed), the best
    //     way; of its real edges (neighbours more than 20 apart, or ink against paper; a gradient's soft steps are not edges) how many are kept
    const K = cl.length, E = Array.from({ length: K + 1 }, () => new Float64Array(K + 1)), LP = new Array(W * H);   // E[a][b]: edges between colour a and b (K: paper)
    const { d } = P; for (let i = 0; i < W * H; i++) if (lb[i] >= 0) { const j = i * 4; LP[i] = lab([d[j], d[j + 1], d[j + 2]]); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, a = lb[i];
      for (const j of [x + 2 < W ? i + 2 : -1, y + 2 < H ? i + 2 * W : -1]) { if (j < 0) continue; const c = lb[j];
        if (a < 0 && c < 0) continue;
        if (a < 0 || c < 0) { E[a < 0 ? K : a][c < 0 ? K : c]++; continue; }
        if (a !== c && dE(LP[i], LP[j]) > 20 && dE(LP[i], cl[a].lab) < 12 && dE(LP[j], cl[c].lab) < 12) E[a][c]++; } }
    let tot = 0; for (let a = 0; a <= K; a++) for (let c = 0; c <= K; c++) tot += E[a][c];
    let keep = 0; for (let T = 0; T < (1 << K); T++) { const tone = k => k === K ? 0 : (T >> k) & 1; let kk = 0;
      for (let a = 0; a <= K; a++) for (let c = 0; c <= K; c++) if (E[a][c] && tone(a) !== tone(c)) kk += E[a][c]; keep = Math.max(keep, kk); }
    const mono = tot ? keep / tot : 1;
    R.push({ k: 5, v: mono, m: g(mono, 0.85, 0.70), val: fmt('v5', { p: pct(mono) }) });
    // 6 · contrast (WCAG 2.1): the main colour on its own background, on white and on black; a logo needs 3:1, the line we hold ourselves to
    const main = cl.length ? cl[0].rgb : [0, 0, 0], onW = ratio(main, [255, 255, 255]), onB = ratio(main, [0, 0, 0]), own = I.bg ? ratio(main, I.bg) : null;
    const best = own != null ? own : Math.max(onW, onB);
    R.push({ k: 6, v: best, m: g(best, 3, 2), val: fmt(own != null ? 'v6' : 'v6t', { o: (own || 0).toFixed(1), w: onW.toFixed(1), b: onB.toFixed(1) }) });
    // 7 · colour blindness: colours that are told apart (ΔE ≥ 15, background included), the closest they come in the three kinds
    const cols = cl.map(c => c.rgb).concat(I.bg ? [I.bg] : []); let worst = Infinity, kind = '';
    for (const [nm, mtx] of Object.entries(CVD)) for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) {
      if (dE(lab(cols[i]), lab(cols[j])) < 15) continue; const v = dE(lab(sim(cols[i], mtx)), lab(sim(cols[j], mtx))); if (v < worst) { worst = v; kind = nm; } }
    const cvd = worst === Infinity ? 100 : worst;
    R.push({ k: 7, v: cvd, m: g(cvd, 12, 6), val: worst === Infinity ? t('v7_one') : fmt('v7', { d: Math.round(cvd), k: t('cvd_' + kind) }) });
    // 8 · how many colours (a screen-printed bag or shirt needs one screen for each)
    const nc = cl.length;
    R.push({ k: 8, v: nc, m: nc <= 3 ? 2 : nc <= 5 ? 1 : 0, val: fmt('v8', { n: nc }) });
    // 9 · printing at 300 dpi: how wide it can print
    const mm = meta.vec ? Infinity : meta.w / 300 * 25.4;
    R.push({ k: 9, v: mm, m: meta.vec || mm >= 127 ? 2 : mm >= 50 ? 1 : 0, val: meta.vec ? t('v9_vec') : fmt('v9', { n: Math.round(mm) }) });
    // 10 · a transparent background
    R.push({ k: 10, v: I.transparent ? 1 : 0, m: I.transparent ? 2 : 1, val: t(I.transparent ? 'v10_yes' : 'v10_no') });
    // 11 · its shape: in a square, its narrow side against its long side
    const asp = narrow / Math.max(b.w, b.h);
    R.push({ k: 11, v: asp, m: g(asp, 0.5, 0.25), val: fmt('v11', { r: (Math.max(b.w, b.h) / narrow).toFixed(1) }) });
    // 12 · thin lines: the thinnest strokes, at the size of a 16-pixel icon
    const th = thinnest(P, I, lb, cl) * 16 / Math.max(b.w, b.h) / 1.08;
    R.push({ k: 12, v: th, m: g(th, 1, 0.5), val: fmt('v12', { n: th.toFixed(1) }) });
    const score = Math.round(R.reduce((s, r) => s + r.m, 0) / (R.length * 2) * 100);
    return { R, score, I, cl, main, onW, onB, own, rho, narrow };
  }

  /* ---------- the twelve places: the logo drawn where people will meet it ---------- */
  // the logo fitted into a box (x, y, w, h), its ink centred; mono: in one colour (a thermal receipt prints black only)
  function placeImg(x, y, w, hh, o = {}) {
    const { W, H } = S.P, b = S.R.I.box, k = Math.min(w / b.w, hh / b.h), iw = W * k, ih = H * k;
    const ix = x + (w - b.w * k) / 2 - b.x0 * k, iy = y + (hh - b.h * k) / 2 - b.y0 * k;
    const href = o.mono ? S.mono : S.url;
    return `<image href="${href}" x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${iw.toFixed(1)}" height="${ih.toFixed(1)}" preserveAspectRatio="none"${o.clip ? ` clip-path="url(#${o.clip})"` : ''}${o.op ? ` opacity="${o.op}"` : ''}${o.blend ? ` style="mix-blend-mode:${o.blend}"` : ''}/>`;
  }
  function scenes() {
    const bgc = S.R.I.bg ? hex(S.R.I.bg) : '#FFFFFF', id = 'fl' + Math.random().toString(36).slice(2, 7);
    const svg = (k, inner, vb = '0 0 240 160') => h('figure', { cls: 'fr-lsc' }, Object.assign(document.createElement('div'), { className: 'fr-lscv', innerHTML: `<svg viewBox="${vb}" role="img" aria-label="${esc(t('sc' + k))}">${inner}</svg>` }), h('figcaption', {}, t('sc' + k)));
    const avatar = r => `<clipPath id="${id}c${r}"><circle cx="64" cy="80" r="${r}"/></clipPath>`;
    return [
      svg(1, `<rect width="240" height="160" fill="#F0F2F5"/>${avatar(34)}<circle cx="64" cy="80" r="34" fill="${bgc}"/>${placeImg(64 - 34 * 0.78 / 1.08, 80 - 34 * 0.78 / 1.08, 2 * 34 * 0.78 / 1.08, 2 * 34 * 0.78 / 1.08, { clip: id + 'c34' })}<rect x="110" y="64" width="96" height="10" rx="5" fill="#1F2C34" opacity=".8"/><rect x="110" y="84" width="70" height="8" rx="4" fill="#8696A0"/>`),
      svg(2, `<rect width="240" height="160" fill="#DEE1E6"/><path d="M14 60h120a10 10 0 0 1 10 10v30H4V70a10 10 0 0 1 10-10z" fill="#FFF"/><rect x="18" y="74" width="16" height="16" fill="${bgc}"/>${placeImg(18, 74, 16, 16)}<rect x="42" y="78" width="72" height="8" rx="4" fill="#3C4043" opacity=".7"/><rect x="0" y="100" width="240" height="60" fill="#FFF"/><rect x="150" y="66" width="32" height="32" fill="${bgc}"/>${placeImg(150, 66, 32, 32)}<text x="200" y="88" font-size="11" fill="#5F6368">32 px</text>`),
      svg(3, `<rect width="240" height="160" fill="#202124"/><clipPath id="${id}a"><rect x="84" y="44" width="72" height="72" rx="16"/></clipPath><rect x="84" y="44" width="72" height="72" rx="16" fill="${bgc}"/>${placeImg(84 + 72 * 0.19, 44 + 72 * 0.19, 72 * 0.62, 72 * 0.62, { clip: id + 'a' })}<rect x="96" y="124" width="48" height="7" rx="3.5" fill="#E8EAED" opacity=".8"/>`),
      svg(4, `<rect width="240" height="160" fill="#E9E4DA"/><rect x="30" y="26" width="180" height="108" rx="6" fill="${bgc}" stroke="rgba(0,0,0,.08)"/>${placeImg(46, 42, 64, 40)}<rect x="46" y="98" width="80" height="7" rx="3.5" fill="#333" opacity=".75"/><rect x="46" y="112" width="58" height="6" rx="3" fill="#777" opacity=".6"/>`),
      svg(5, `<rect width="120" height="160" fill="#BFD4E6"/><rect x="120" width="120" height="160" fill="#101320"/><rect x="10" y="40" width="100" height="44" rx="4" fill="${bgc}"/>${placeImg(16, 44, 88, 36)}<rect x="10" y="84" width="100" height="76" fill="#CDB89A"/><rect x="130" y="40" width="100" height="44" rx="4" fill="${bgc}" style="filter:drop-shadow(0 0 10px rgba(255,236,190,.8))"/>${placeImg(136, 44, 88, 36)}<rect x="130" y="84" width="100" height="76" fill="#2A2620"/>`),
      svg(6, `<rect width="240" height="160" fill="#EFE9DF"/><path d="M80 40h80l8 104H72z" fill="#C49A6C"/><path d="M100 40v-10a20 20 0 0 1 40 0v10" fill="none" stroke="#8A6A44" stroke-width="3"/>${placeImg(94, 68, 52, 44, { blend: 'multiply' })}`),
      svg(7, `<rect width="240" height="160" fill="#E8EDF2"/><path d="M84 24l20-8h32l20 8 28 18-14 24-16-8v86H86V58l-16 8-14-24z" fill="#FFFFFF" stroke="rgba(0,0,0,.08)"/>${placeImg(102, 48, 36, 32)}`),
      svg(8, `<rect width="240" height="160" fill="#E6E2DA"/><path d="M60 50l60-22 60 22v70l-60 24-60-24z" fill="#D6A35A"/><path d="M60 50l60 22 60-22M120 72v72" fill="none" stroke="#B9843F" stroke-width="2"/><rect x="74" y="74" width="36" height="34" fill="${bgc}" transform="skewY(18) translate(0 -26)"/>${placeImg(132, 72, 40, 34)}`),
      svg(9, `<rect width="240" height="160" fill="#FAFAFA"/><rect x="70" y="12" width="100" height="136" rx="6" fill="#FFF" stroke="#DBDBDB"/><rect x="70" y="30" width="100" height="100" fill="${bgc}"/>${placeImg(84, 44, 72, 72)}<circle cx="80" cy="21" r="5" fill="#C13584" opacity=".7"/><rect x="90" y="18" width="40" height="6" rx="3" fill="#262626" opacity=".6"/>`),
      svg(10, `<rect width="240" height="160" fill="#FFF"/><rect x="20" y="22" width="200" height="8" rx="4" fill="#202124" opacity=".7"/><rect x="20" y="38" width="160" height="8" rx="4" fill="#5F6368" opacity=".4"/><line x1="20" y1="66" x2="220" y2="66" stroke="#E0E0E0"/><rect x="20" y="78" width="${Math.min(120, 40 * Math.max(1, S.R.I.box.w / S.R.I.box.h))}" height="40" fill="${S.R.I.bg ? bgc : 'none'}"/>${placeImg(20, 78, Math.min(120, 40 * Math.max(1, S.R.I.box.w / S.R.I.box.h)), 40)}<rect x="20" y="128" width="96" height="7" rx="3.5" fill="#202124" opacity=".6"/>`),
      svg(11, `<rect width="240" height="160" fill="#D9D6D0"/><path d="M76 6h88v148l-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6z" fill="#FDFDFB"/>${placeImg(92, 14, 56, 30, { mono: true })}<g fill="#222" opacity=".75"><rect x="88" y="56" width="64" height="5" rx="2"/><rect x="88" y="70" width="44" height="4" rx="2"/><rect x="88" y="82" width="52" height="4" rx="2"/><rect x="88" y="104" width="64" height="5" rx="2"/></g>`),
      svg(12, `<rect width="240" height="160" fill="#121212"/><rect x="20" y="20" width="200" height="120" rx="10" fill="#1E1E1E"/>${S.R.I.bg ? `<rect x="40" y="38" width="64" height="64" rx="10" fill="${bgc}"/>` : ''}${placeImg(44, 42, 56, 56)}<rect x="116" y="52" width="84" height="8" rx="4" fill="#E3E3E3" opacity=".85"/><rect x="116" y="70" width="60" height="7" rx="3.5" fill="#9AA0A6" opacity=".6"/>`),
    ];
  }
  // the logo in one colour (its ink black, the rest clear), for the receipt
  function monoUrl() {
    const { W, H } = S.P, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H);
    for (let i = 0; i < S.R.I.m.length; i++) if (S.R.I.m[i]) { im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); return c.toDataURL('image/png');
  }

  /* ---------- what comes out ---------- */
  const MARK = ['r', 'y', 'g'];
  function draw() {
    if (!S.R) { put(out); return; }
    const R = S.R, band = R.score >= 85 ? 'hi' : R.score >= 60 ? 'mid' : 'lo';
    const rows = R.R.map(r => h('li', { cls: 'fr-lrow fr-l' + MARK[r.m] },
      h('span', { cls: 'fr-ldot', 'aria-hidden': 'true' }), h('div', { cls: 'fr-lrt' }, h('h3', {}, t('c' + r.k)), h('b', {}, r.val), h('span', { cls: 'fr-lmk' }, t('m' + r.m))),
      h('p', { cls: 'fr-lfix' }, t((r.m === 2 ? 'ok' : 'f') + r.k)), h('p', { cls: 'fr-lstd' }, t('s' + r.k))));
    const head = h('div', { cls: 'fr-lhead' },
      h('div', { cls: 'fr-lpic' }, h('img', { src: S.url, alt: S.name })),
      h('div', { cls: 'fr-lsum fr-l' + { hi: 'g', mid: 'y', lo: 'r' }[band] }, h('p', { cls: 'fr-lname' }, S.name), h('p', { cls: 'fr-lscore', 'aria-label': fmt('r_aria', { n: R.score }) }, h('b', {}, String(R.score)), h('span', {}, t('r_of'))),
        h('p', { cls: 'fr-lsay' }, t('r_' + band)), h('p', { cls: 'fr-lcols' }, R.cl.slice(0, 6).map(c => h('i', { style: `background:${hex(c.rgb)}`, title: hex(c.rgb) })), h('span', {}, R.cl.slice(0, 6).map(c => hex(c.rgb)).join(' · ')))));
    const btns = h('div', { cls: 'fr-btns fr-lbtns' },
      h('button', { type: 'button', cls: 'btn', onclick: () => report().then(b => { F.use('download'); F.download(b, 'logo-check.png'); }) }, t('dl_rep')),
      h('button', { type: 'button', cls: 'btn ghost', onclick: () => { F.use('download'); pack().then(b => F.download(b, 'logo-icons.zip')); } }, t('dl_pack')),
      h('button', { type: 'button', cls: 'btn ghost', onclick: () => { F.use('print'); window.print(); } }, t('dl_pdf')),
      h('button', { type: 'button', cls: 'btn ghost', onclick: reset }, t('again')));
    put(out, h('section', { cls: 'fr-lres', id: 'fr-lres', 'aria-labelledby': 'fr-lres-h' },
      h('h2', { id: 'fr-lres-h', cls: 'fr-lh2' }, t('r_h')), head,
      h('ol', { cls: 'fr-lrows' }, rows),
      h('h2', { cls: 'fr-lh2' }, t('sc_h')), h('p', { cls: 'fr-lsub' }, t('sc_s')), h('div', { cls: 'fr-lscs' }, scenes()),
      h('p', { cls: 'fr-lpack' }, t('pack_note')), btns, h('p', { cls: 'fr-lby' }, t('made_by'))));
  }
  function drop() {
    const inp = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/svg+xml,.svg', cls: 'fr-lfile', id: 'fr-lfile', onchange: e => take(e.target.files[0]) });
    const ours = (D.ours || []).map(o => h('button', { type: 'button', cls: 'fr-lour' + (S.ours === o.k ? ' fr-lon' : ''), onclick: () => tryOurs(o) }, h('img', { src: o.src, alt: '', loading: 'lazy' }), h('span', {}, o.n[DN.lang] || o.n.en)));
    const zone = h('label', { cls: 'fr-lzone', for: 'fr-lfile' },
      h('span', { cls: 'fr-licon', 'aria-hidden': 'true', html: '<svg viewBox="0 0 48 48" width="40" height="40"><rect x="7" y="7" width="34" height="34" rx="8" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="24" cy="21" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M14 35c2-4 6-6 10-6s8 2 10 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' }),
      h('b', {}, t('drop_h')), h('span', {}, t('drop_p')), h('span', { cls: 'btn' }, t('pick')), inp);
    ['dragenter', 'dragover'].forEach(e => zone.addEventListener(e, ev => { ev.preventDefault(); zone.classList.add('fr-lon'); }));
    ['dragleave', 'drop'].forEach(e => zone.addEventListener(e, ev => { ev.preventDefault(); zone.classList.remove('fr-lon'); }));
    zone.addEventListener('drop', ev => { const f = ev.dataTransfer && ev.dataTransfer.files[0]; if (f) take(f); });
    put(box, zone, h('div', { cls: 'fr-lours' }, h('p', {}, t('ours_h')), h('div', {}, ours)), h('p', { cls: 'fr-lpriv' }, t('priv')));
    box.hidden = !!S.R;
  }
  async function take(file, name) {
    put(err); S.err = ''; put(say, t('reading'));
    try {
      const f = await readFile(file);
      const P = pixels(f.img, f.w, f.h), R = analyse(P, f); if (!R) throw new Error('e_empty');
      if (S.url && S.url.startsWith('blob:')) URL.revokeObjectURL(S.url);
      Object.assign(S, { name: name || file.name || '', url: f.url, kind: f.kind, w: f.w, h: f.h, vec: f.vec, P, R }); S.mono = monoUrl();
      put(say, fmt('done', { n: R.score })); F.use('check'); drop(); draw();
      requestAnimationFrame(() => { const r = $('#fr-lres'); if (r && r.scrollIntoView) r.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
    } catch (e) { S.err = /^e_/.test(e.message) ? e.message : 'e_read'; put(say); put(err, t(S.err)); }
  }
  async function tryOurs(o) {
    S.ours = o.k;
    try { const r = await fetch(o.src); if (!r.ok) throw new Error('e_read'); const b = await r.blob(); await take(new File([b], o.file, { type: b.type }), o.n[DN.lang] || o.n.en); }
    catch (e) { put(err, t('e_read')); }
  }
  function reset() { S.R = null; S.ours = ''; put(out); put(say); drop(); const f = $('#fr-lfile'); if (f) f.value = ''; box.scrollIntoView && box.scrollIntoView({ block: 'start' }); }

  /* ---------- the report as a picture (1080 wide), for WhatsApp ---------- */
  async function report() {
    const R = S.R, W = 1080, rowH = 92, H = 300 + R.R.length * rowH + 120, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const font = (w, s) => `${w} ${s}px system-ui,-apple-system,"Segoe UI","PingFang SC","Noto Sans SC","Noto Sans Thai",sans-serif`;
    g.fillStyle = '#0A0A0B'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#F2EDE3'; g.font = font(700, 44); g.fillText(t('r_h'), 64, 96);
    g.fillStyle = '#A39D92'; g.font = font(500, 26); g.fillText(S.name.slice(0, 48), 64, 140);
    const im = new Image(); im.src = S.url; await im.decode().catch(() => {});
    const bx = 64, by = 168, bs = 100; g.fillStyle = S.R.I.bg ? hex(S.R.I.bg) : '#FFFFFF'; g.fillRect(bx, by, bs, bs);
    try { const k = Math.min(bs / S.w, bs / S.h); g.drawImage(im, bx + (bs - S.w * k) / 2, by + (bs - S.h * k) / 2, S.w * k, S.h * k); } catch (e) { }
    g.fillStyle = '#D9B26B'; g.font = font(700, 88); g.textAlign = 'right'; g.fillText(String(R.score), W - 64, 250); g.font = font(500, 24); g.fillStyle = '#A39D92'; g.fillText(t('r_of'), W - 64, 284); g.textAlign = 'left';
    const col = ['#E5484D', '#F5B83D', '#3DD68C'];
    R.R.forEach((r, i) => { const y = 300 + i * rowH;
      g.fillStyle = 'rgba(242,237,227,.08)'; g.fillRect(64, y, W - 128, 1);
      g.fillStyle = col[r.m]; g.beginPath(); g.arc(84, y + 46, 9, 0, 7); g.fill();
      g.fillStyle = '#F2EDE3'; g.font = font(600, 28); g.fillText(t('c' + r.k), 112, y + 42);
      g.fillStyle = '#A39D92'; g.font = font(500, 22); g.fillText(r.val.slice(0, 60), 112, y + 74);
      g.fillStyle = col[r.m]; g.font = font(600, 24); g.textAlign = 'right'; g.fillText(t('m' + r.m), W - 64, y + 52); g.textAlign = 'left'; });
    g.fillStyle = '#D9B26B'; g.font = font(600, 26); g.fillText(t('made_by'), 64, H - 56);
    return F.canvasBlob(c);
  }

  /* ---------- profile and website icons: 16, 32, 48, 180, 192, 512 and favicon.ico, in a zip (stored, no compression) ---------- */
  function iconCanvas(s) {
    const c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'), R = S.R, b = R.I.box, pad = s <= 32 ? 0.04 : 0.12;
    if (R.I.bg) { g.fillStyle = hex(R.I.bg); g.fillRect(0, 0, s, s); }
    const k = s * (1 - 2 * pad) / Math.max(b.w, b.h), im = S.imgEl; g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, im.naturalWidth || S.P.W, im.naturalHeight || S.P.H, s / 2 - (b.x0 + b.w / 2) * k, s / 2 - (b.y0 + b.h / 2) * k, S.P.W * k, S.P.H * k);
    return c;
  }
  const CRC = (() => { const tb = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; tb[n] = c >>> 0; } return a => { let c = 0xFFFFFFFF; for (let i = 0; i < a.length; i++) c = tb[(c ^ a[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }; })();
  function zip(files) {   // [[name, Uint8Array]] -> a zip Blob
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    const u16 = v => [v & 255, (v >>> 8) & 255], u32 = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
    for (const [name, data] of files) {
      const nm = enc.encode(name), crc = CRC(data);
      const lh = new Uint8Array([...u32(0x04034b50), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nm.length), ...u16(0)]);
      parts.push(lh, nm, data);
      central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nm.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nm);
      off += lh.length + nm.length + data.length;
    }
    const csize = central.reduce((s, a) => s + a.length, 0);
    return new Blob([...parts, ...central, new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(csize), ...u32(off), ...u16(0)])], { type: 'application/zip' });
  }
  async function pack() {
    if (!S.imgEl) { S.imgEl = new Image(); S.imgEl.src = S.url; await S.imgEl.decode().catch(() => {}); }
    const sizes = [16, 32, 48, 180, 192, 512], files = [], png = {};
    for (const s of sizes) { const b = await F.canvasBlob(iconCanvas(s)); png[s] = new Uint8Array(await b.arrayBuffer()); }
    files.push(['favicon-16.png', png[16]], ['favicon-32.png', png[32]], ['favicon-48.png', png[48]], ['apple-touch-icon-180.png', png[180]], ['icon-192.png', png[192]], ['icon-512.png', png[512]]);
    // favicon.ico: the 16, 32 and 48 pictures, each kept as PNG inside (every browser since 2010 reads that)
    const ico = [16, 32, 48], hd = [0, 0, 1, 0, ico.length, 0]; let off = 6 + 16 * ico.length; const dir = [], body = [];
    for (const s of ico) { const d = png[s]; dir.push(s & 255, s & 255, 0, 0, 1, 0, 32, 0, d.length & 255, (d.length >>> 8) & 255, (d.length >>> 16) & 255, 0, off & 255, (off >>> 8) & 255, (off >>> 16) & 255, 0); body.push(d); off += d.length; }
    const icoB = new Uint8Array(off); icoB.set(hd, 0); icoB.set(dir, 6); let p = 6 + 16 * ico.length; for (const d of body) { icoB.set(d, p); p += d.length; }
    files.push(['favicon.ico', icoB], ['README.txt', new TextEncoder().encode(t('pack_readme'))]);
    return zip(files);
  }

  DN.on(() => { drop(); if (S.R) draw(); if (S.err) put(err, t(S.err)); put(next, F.upsell('logo')); });
  window.FL = { S, kindOf, svgSized, inkOf, colours, labels, analyse, ssim, inkImage, up, thinnest, opening, chamfer, reach, ratio, lab, dE, sim, CVD, zip, CRC, pack, take, report };   // read by the checks
})();
