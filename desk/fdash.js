/* Dinamics · free sales-sheet dashboard (dinamics.dev/free/dash): drop in a CSV or Excel (.xlsx) export of sales and a dashboard comes out.
   Columns are recognised by their names in four languages (or, failing that, by what is in them) and can be changed by hand. Every sum is
   worked out here, in this browser, from the rows of the sheet: nothing is uploaded and nothing is kept, so closing the page forgets the sheet. */
(() => {
  const { $, h, put, t, tf } = window.Desk, DN = window.DN, F = window.Free;
  const box = $('#fr-ddrop'), out = $('#fr-dout'), err = $('#fr-derr'), say = $('#fr-dsay'), pg = box.closest('.fr-dash') || document.body, next = $('#fr-dnext');
  const MAXB = 20 * 1024 * 1024, LOC = { zh: 'zh-CN', en: 'en-GB', ms: 'ms', th: 'th-TH' };
  const KINDS = ['date', 'time', 'amount', 'price', 'qty', 'item', 'store', 'order', 'cost'];
  // what a column of each kind is called (lower case, spaces and _ - . : # / brackets squeezed out); earlier names win a tie
  const KEYS = {
    date: ['日期', '销售日期', '交易日期', '订单日期', '下单日期', '下单时间', '订单时间', '交易时间', '付款时间', '支付时间', '创建时间', '时间', 'date', 'orderdate', 'saledate', 'salesdate', 'transactiondate', 'invoicedate', 'datetime', 'timestamp', 'createdat', 'created', 'time', 'day', 'tarikh', 'tarikhjualan', 'masa', 'วันที่', 'วันที่ขาย', 'วันเวลา'],
    time: ['时间', '时刻', '下单时间', '交易时间', 'time', 'hour', 'jam', 'masa', 'เวลา'],
    amount: ['实收金额', '实收', '实付金额', '实付', '净销售额', '净额', 'netsales', 'netamount', 'nettotal', 'net', '销售额', '营业额', '金额', '总额', '总价', '合计', '总计', '订单金额', '付款金额', '支付金额', '小计', 'total', 'totalamount', 'totalprice', 'linetotal', 'amount', 'sales', 'revenue', 'subtotal', 'grosssales', 'gross', 'paid', 'value', 'jumlah', 'jumlahjualan', 'jualan', 'amaun', 'ยอดขาย', 'ยอดสุทธิ', 'ยอดรวม', 'ราคารวม', 'ยอดเงิน', 'จำนวนเงิน', 'ยอด', 'รวม'],
    price: ['单价', '售价', '价格', '零售价', 'unitprice', 'price', 'sellingprice', 'priceeach', 'harga', 'hargaseunit', 'ราคาต่อหน่วย', 'ราคาขาย', 'ราคา'],
    qty: ['数量', '件数', '销量', '销售数量', 'qty', 'quantity', 'units', 'unitssold', 'kuantiti', 'unit', 'จำนวน', 'จำนวนชิ้น', 'จำนวนที่ขาย'],
    item: ['商品名称', '产品名称', '菜品名称', '商品', '产品', '品名', '菜品', '货品', '品项', '名称', 'itemname', 'productname', 'item', 'product', 'menuitem', 'description', 'name', 'sku', 'namaproduk', 'namabarang', 'produk', 'barang', 'nama', 'ชื่อสินค้า', 'สินค้า', 'รายการ', 'เมนู'],
    store: ['门店', '分店', '店铺', '店名', '门店名称', '销售渠道', '渠道', '平台', '来源', 'store', 'storename', 'branch', 'outlet', 'shop', 'location', 'channel', 'saleschannel', 'source', 'platform', 'cawangan', 'kedai', 'saluran', 'lokasi', 'สาขา', 'ร้าน', 'ช่องทาง', 'ช่องทางขาย'],
    order: ['订单号', '订单编号', '单号', '小票号', '流水号', '交易号', '单据号', 'orderid', 'orderno', 'ordernumber', 'order', 'receiptno', 'receiptnumber', 'receipt', 'invoiceno', 'invoicenumber', 'invoice', 'transactionid', 'transactionno', 'transaction', 'billno', 'bill', 'ticket', 'id', 'nopesanan', 'nomborpesanan', 'pesanan', 'noresit', 'resit', 'nobil', 'bil', 'เลขที่ออร์เดอร์', 'เลขที่ใบเสร็จ', 'เลขที่', 'ใบเสร็จ', 'ออร์เดอร์'],
    cost: ['总成本', '成本金额', '成本', '成本价', '进价', '进货价', 'cogs', 'costofgoods', 'costofgoodssold', 'totalcost', 'cost', 'costprice', 'unitcost', 'kos', 'kosbarang', 'ต้นทุน', 'ต้นทุนรวม'],
  };
  // names that only look like a kind: "customer name" is not a product, "discount amount" is not the sales amount (an exact name above still wins)
  const NOT = {
    item: ['customer', 'client', 'member', 'cashier', 'staff', 'employee', 'phone', 'email', 'address', 'note', 'status', 'payment', 'method', 'store', 'shop', 'branch', 'outlet', 'category', 'type', 'id', 'code',
           '客户', '顾客', '会员', '收银', '员工', '电话', '手机', '邮箱', '地址', '备注', '状态', '支付', '付款', '门店', '分店', '店名', '店铺', '类别', '分类', '编码', '编号',
           'pelanggan', 'ahli', 'telefon', 'alamat', 'nota', 'bayaran', 'kategori', 'cawangan', 'kedai', 'ลูกค้า', 'สมาชิก', 'พนักงาน', 'โทร', 'ที่อยู่', 'หมายเหตุ', 'สถานะ', 'ชำระ', 'สาขา', 'หมวด'],
    store: ['customer', 'client', 'member', 'cashier', 'staff', 'phone', 'email', 'address', 'id', 'code', 'type', '客户', '顾客', '会员', '收银', '员工', '电话', '地址', '编号', '编码', 'pelanggan', 'alamat', 'ลูกค้า', 'พนักงาน', 'ที่อยู่'],
    amount: ['discount', 'tax', 'tip', 'fee', 'shipping', 'delivery', 'refund', 'change', 'cost', 'price', 'balance', 'commission', 'deposit', 'qty', 'quantity', 'count', 'rate', 'percent',
             '折扣', '优惠', '税', '小费', '手续费', '运费', '配送', '退款', '找零', '成本', '单价', '余额', '佣金', '定金', '数量', '率',
             'diskaun', 'cukai', 'caj', 'penghantaran', 'baki', 'kos', 'kadar', 'ส่วนลด', 'ภาษี', 'ค่าส่ง', 'ค่าธรรมเนียม', 'คืนเงิน', 'เงินทอน', 'ต้นทุน', 'ราคา', 'อัตรา'],
    price: ['cost', 'total', '成本', '进价', '合计', 'kos', 'ต้นทุน', 'รวม'],
    qty: ['price', 'cost', 'amount', 'total', 'value', '价', '成本', '金额', '合计', 'harga', 'kos', 'ราคา', 'ต้นทุน', 'เงิน', 'ยอด'],
    order: ['total', 'amount', 'date', 'time', 'status', 'type', 'qty', 'count', 'item', 'line', '金额', '合计', '日期', '时间', '状态', '类型', '数量', 'jumlah', 'tarikh', 'ยอด', 'วันที่', 'สถานะ'],
    cost: ['shipping', 'delivery', 'fee', '运费', '配送', '手续费', 'penghantaran', 'ค่าส่ง'],
    date: ['birth', 'expiry', 'due', 'valid', 'ship', '生日', '到期', '期限', '有效', '发货', 'lahir', 'tamat', 'เกิด', 'หมดอายุ'],
    time: ['date', '日期', 'tarikh', 'วันที่'],
  };
  const ENC = [['', ''], ['utf-8', 'UTF-8'], ['gb18030', 'GBK / GB18030'], ['big5', 'Big5'], ['windows-874', 'TIS-620 / Windows-874'], ['windows-1252', 'Windows-1252']];
  const ICON = '<svg viewBox="0 0 48 48" width="40" height="40"><rect x="9" y="6" width="30" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15 16h18M15 23h18M15 30h10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M34 31v11m-4.5-4.5L34 42l4.5-4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const norm = s => String(s ?? '').toLowerCase().replace(/[\s_\-.:#/\\()（）·]/g, '');
  const latin = s => /^[a-z0-9]+$/.test(s);
  const S = { name: '', head: [], body: [], map: {}, rec: [], skipped: 0, far: 0, per: 30, tab: false, kind: '', sample: false, buf: null, enc: '', cur: '', after: false, dec: false, cpu: false, mapOpen: false, err: '' };
  let RO = null;

  // how well a column's name fits a kind: 3 the same name, 2 starts with it, 1 has it inside (short Latin names only as the whole name or its start)
  function keyScore(k, head) {
    const x = norm(head); if (!x) return 0;
    const ks = KEYS[k]; let best = 0;
    ks.forEach((w, j) => {
      const y = norm(w), bonus = .5 * (1 - j / ks.length);
      const s = x === y ? 3 : x.startsWith(y) && (y.length >= 3 || !latin(y)) ? 2 : x.includes(y) && (y.length >= 4 || !latin(y)) ? 1 : 0;
      if (s) best = Math.max(best, s + bonus);
    });
    if (best && best < 3 && (NOT[k] || []).some(n => { const m = norm(n); return m.length <= 2 && latin(m) ? x.endsWith(m) : x.includes(m); })) return 0;
    return best;
  }

  /* ---------- reading the file ---------- */
  function splitCsv(text) {
    text = text.replace(/^﻿/, '');
    const lines = text.slice(0, 20000).split(/\r\n|\n|\r/).filter(l => l.trim()).slice(0, 12);
    const quick = (line, d) => { let n = 1, q = false; for (const c of line) { if (c === '"') q = !q; else if (c === d && !q) n++; } return n; };
    let dl = ',', ds = 0;
    for (const d of [',', ';', '\t', '|']) {   // the separator: the one that splits most lines into the same, largest number of cells
      const n = lines.map(l => quick(l, d)), freq = {}; n.forEach(x => { freq[x] = (freq[x] || 0) + 1; });
      const m = +Object.keys(freq).sort((a, b) => freq[b] - freq[a] || b - a)[0], s = m > 1 ? m * freq[m] : 0;
      if (s > ds) { dl = d; ds = s; }
    }
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"' && cell === '') q = true;
      else if (c === dl) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(x => x.trim() !== ''));
  }
  // the text of a CSV: UTF-16 or UTF-8 when the bytes say so; otherwise the old encoding whose header row names the most columns we know
  // (Excel saves a CSV in the computer's own encoding: GBK in China, Big5 in Taiwan, TIS-620 in Thailand); a tie goes to the page's language
  const PREF = { zh: ['gb18030', 'big5', 'windows-874', 'windows-1252'], th: ['windows-874', 'windows-1252', 'gb18030', 'big5'], en: ['windows-1252', 'windows-874', 'gb18030', 'big5'], ms: ['windows-1252', 'windows-874', 'gb18030', 'big5'] };
  function decode(buf, enc) {
    if (enc) return new TextDecoder(enc).decode(buf);
    const b = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
    if (b[0] === 0xFF && b[1] === 0xFE) return new TextDecoder('utf-16le').decode(buf);
    if (b[0] === 0xFE && b[1] === 0xFF) return new TextDecoder('utf-16be').decode(buf);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) {}
    let best = null, bs = -1;
    for (const e of PREF[DN.lang] || PREF.en) {
      let txt; try { txt = new TextDecoder(e, { fatal: true }).decode(buf); } catch (x) { continue; }
      const rows = splitCsv(txt.slice(0, 20000)), hd = rows[headerRow(rows)] || [], s = hd.filter(c => KINDS.some(k => keyScore(k, c) >= 2)).length;
      if (s > bs) { bs = s; best = txt; }
    }
    return best ?? new TextDecoder('windows-1252').decode(buf);
  }
  const tags = (n, name) => n ? [...n.getElementsByTagNameNS('*', name)] : [];
  const colIdx = ref => { let n = 0; for (const c of ref.replace(/\d+$/, '')) n = n * 26 + (c.charCodeAt(0) - 64); return n - 1; };
  async function unzip(buf) {
    const v = new DataView(buf), u8 = new Uint8Array(buf); let e = -1;
    for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('not a zip');
    const files = {}; let p = v.getUint32(e + 16, true);
    for (let k = 0, n = v.getUint16(e + 10, true); k < n; k++) {
      if (v.getUint32(p, true) !== 0x02014b50) throw new Error('bad zip');
      const nl = v.getUint16(p + 28, true), name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
      files[name] = { m: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), off: v.getUint32(p + 42, true) };
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    const read = async name => {
      const f = files[name]; if (!f) return null;
      const start = f.off + 30 + v.getUint16(f.off + 26, true) + v.getUint16(f.off + 28, true), data = u8.subarray(start, start + f.size);
      if (f.m === 0) return new TextDecoder().decode(data);
      if (f.m !== 8 || !window.DecompressionStream) throw new Error('cannot inflate');
      return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    };
    return { files, read };
  }
  // the first sheet of an .xlsx: its cells as text and numbers, with the cells Excel shows as dates kept as dates
  async function xlsx(buf) {
    const z = await unzip(buf), P = new DOMParser(), xml = s => P.parseFromString(s, 'application/xml');
    let sheet = Object.keys(z.files).filter(n => /^xl\/worksheets\/[^/]+\.xml$/.test(n)).sort()[0];
    const wb = await z.read('xl/workbook.xml'), rel = await z.read('xl/_rels/workbook.xml.rels');
    if (wb && rel) {   // the first sheet in the workbook's own order, not the first file name
      const s0 = tags(xml(wb), 'sheet')[0], id = s0 && [...s0.attributes].find(a => a.localName === 'id' && a.prefix)?.value;
      const r = id && tags(xml(rel), 'Relationship').find(x => x.getAttribute('Id') === id);
      if (r) { const tg = r.getAttribute('Target'); sheet = tg.startsWith('/') ? tg.slice(1) : 'xl/' + tg.replace(/^\.\//, ''); }
    }
    const ss = await z.read('xl/sharedStrings.xml');
    const shared = ss ? tags(xml(ss), 'si').map(si => tags(si, 't').filter(x => x.parentNode.localName !== 'rPh').map(x => x.textContent).join('')) : [];
    const dates = new Set(), st = await z.read('xl/styles.xml');
    if (st) {   // the cell styles that show a date: Excel's own date formats (the East Asian ones too), or a format of its own with d, y or a month in it
      const d = xml(st), own = {}; tags(d, 'numFmt').forEach(f => { own[f.getAttribute('numFmtId')] = f.getAttribute('formatCode') || ''; });
      tags(tags(d, 'cellXfs')[0], 'xf').forEach((x, i) => {
        const id = +x.getAttribute('numFmtId'), c = (own[id] || '').replace(/"[^"]*"|\[[^\]]*\]|\\./g, '');
        if ((id >= 14 && id <= 22) || (id >= 27 && id <= 36) || (id >= 45 && id <= 47) || (id >= 50 && id <= 58) || /[dy]|m{3,}|^m|mm\W*[dy]/i.test(c)) dates.add(i);
      });
    }
    const sx = sheet && await z.read(sheet); if (!sx) throw new Error('no sheet');
    const rows = [];
    for (const r of tags(xml(sx), 'row')) {
      const row = [];
      for (const c of tags(r, 'c')) {
        const ref = c.getAttribute('r'), col = ref ? colIdx(ref) : row.length, ty = c.getAttribute('t'), v = tags(c, 'v')[0];
        let val = v ? v.textContent : '';
        if (ty === 's') val = shared[+val] ?? '';
        else if (ty === 'inlineStr') val = tags(c, 't').map(x => x.textContent).join('');
        else if (ty === 'b') val = val === '1' ? 'TRUE' : 'FALSE';
        else if ((!ty || ty === 'n') && val !== '') val = dates.has(+c.getAttribute('s') || 0) ? { serial: +val } : +val;
        row[col] = val;
      }
      rows.push(Array.from({ length: row.length }, (_, i) => row[i] ?? ''));
    }
    return rows.filter(r => r.some(x => x !== '' && x != null));
  }

  /* ---------- what a cell means ---------- */
  // a number: 1,234.50 · 1.234,50 · 1 234,50 · (12.50) · -12 · $12 · USD 12 · 12 THB; anything with other letters in it is not a number
  function num(s) {
    if (typeof s === 'number') return s;
    if (s == null || typeof s === 'object') return NaN;
    let x = String(s).trim(); if (!x) return NaN;
    x = x.replace(/^([-−(]?)\s*(?:US\$|S\$|HK\$|NT\$|A\$|C\$|Rp\.?|[A-Z]{2,3}\$?)\s*/, '$1').replace(/\s*(?:[A-Z]{3}|บาท|元|円)\s*$/, '');
    if (/[^\d.,\s'$€£¥₩฿₫₱₹()+\-−  ]/.test(x) || !/\d/.test(x)) return NaN;
    const neg = /^\(.*\)$/.test(x) || /^[^\d]*[-−]/.test(x) || /[-−]$/.test(x);
    x = x.replace(/[^\d.,]/g, '');
    const c = x.lastIndexOf(','), d = x.lastIndexOf('.');
    if (c >= 0 && d >= 0) x = c > d ? x.replace(/\./g, '').replace(',', '.') : x.replace(/,/g, '');
    else if (c >= 0) x = /^\d{1,3}(,\d{3})+$/.test(x) ? x.replace(/,/g, '') : x.replace(/,/g, '.');
    else if (d >= 0 && /^\d{1,3}(\.\d{3}){2,}$/.test(x)) x = x.replace(/\./g, '');
    const v = parseFloat(x); return isNaN(v) ? NaN : neg ? -v : v;
  }
  const DAY = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 864e5);
  const MON = { jan: 1, feb: 2, mar: 3, mac: 3, apr: 4, may: 5, mei: 5, jun: 6, jul: 7, aug: 8, ogo: 8, agu: 8, sep: 9, oct: 10, okt: 10, nov: 11, dec: 12, dis: 12, des: 12 };
  function ok(y, mo, d, hh) { if (!(y >= 1990 && y <= 2100 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31)) return null; const dd = DAY(y, mo, d); if (new Date(dd * 864e5).getUTCDate() !== d) return null; return { d: dd, h: hh }; }
  const hr = (a, pm) => { let x = +a; const p = (pm || '').toLowerCase(); if (p === 'pm' && x < 12) x += 12; if (p === 'am' && x === 12) x = 0; return x < 24 ? x : null; };
  const yr = y => { y = +y; if (y < 100) y += 2000; if (y > 2400) y -= 543; return y; };   // two-digit years; the Thai Buddhist year
  // a day (and the hour, when there is one). dmy says how this column writes 3/4/2026; loose lets a column someone chose by hand hold Excel day numbers
  function when(v, dmy, loose) {
    if (v && typeof v === 'object' && 'serial' in v) { const ms = Math.round((v.serial - 25569) * 864e5), dt = new Date(ms); return ok(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), (v.serial % 1) > 1e-6 ? dt.getUTCHours() : null); }
    if (typeof v === 'number') return loose && v > 20000 && v < 80000 ? when({ serial: v }) : null;
    const s = String(v || '').trim(); if (!s) return null;
    let m = /^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})日?(?:[ T日,]+(\d{1,2})[:時时](\d{2}))?/.exec(s);
    if (m) return ok(yr(m[1]), +m[2], +m[3], m[4] != null ? hr(m[4]) : null);
    m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})(?:[ T,]+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?)?/i.exec(s);
    if (m) { const [a, b] = dmy === 'mdy' ? [+m[2], +m[1]] : [+m[1], +m[2]]; return ok(yr(m[3]), b, a, m[4] != null ? hr(m[4], m[6]) : null); }
    m = /^(\d{1,2})[\s\-/]+([a-z]{3,9})\.?[\s\-/,]+(\d{2,4})(?:[ ,]+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?)?/i.exec(s);
    if (m && MON[m[2].slice(0, 3).toLowerCase()]) return ok(yr(m[3]), MON[m[2].slice(0, 3).toLowerCase()], +m[1], m[4] != null ? hr(m[4], m[6]) : null);
    m = /^([a-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})(?:[ ,]+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?)?/i.exec(s);
    if (m && MON[m[1].slice(0, 3).toLowerCase()]) return ok(+m[3], MON[m[1].slice(0, 3).toLowerCase()], +m[2], m[4] != null ? hr(m[4], m[6]) : null);
    return null;
  }
  // the hour of a time cell: 14:05 · 2:05 PM · Excel's part of a day
  function clock(v) {
    if (v && typeof v === 'object' && 'serial' in v) return Math.floor((v.serial % 1) * 24 + 1e-6);
    if (typeof v === 'number') return v >= 0 && v < 1 ? Math.floor(v * 24 + 1e-6) : null;
    const m = /(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?/i.exec(String(v || '')); return m ? hr(m[1], m[3]) : null;
  }

  /* ---------- which row is the header, which column is which ---------- */
  const wordy = x => typeof x === 'string' && x.trim() !== '' && isNaN(num(x)) && !when(x);
  function headerRow(rows) {   // among the top rows that read like names: the one naming the most columns we know (a title row above it loses)
    let best = 0, bs = -1;
    for (let i = 0; i < Math.min(rows.length - 1, 15); i++) {
      const r = rows[i].filter(x => x != null && String(x).trim() !== ''); if (r.length < 2 || r.filter(wordy).length / r.length < .6) continue;
      const s = r.filter(x => KINDS.some(k => keyScore(k, x) >= 2)).length * 100 + r.length;
      if (s > bs) { bs = s; best = i; }
    }
    return best;
  }
  function guess(head, body) {
    const n = head.length, rows = body.slice(0, 500), map = {}, used = new Set(), sc = {};
    for (const k of KINDS) sc[k] = head.map(x => keyScore(k, x));
    const vals = i => rows.map(r => r[i]).filter(x => x != null && String(x).trim() !== '');
    const share = (i, f) => { const v = vals(i); return v.length ? v.filter(f).length / v.length : 0; };
    const T = {
      date: i => share(i, x => !!(when(x, 'dmy') || when(x, 'mdy'))) >= .7 || (sc.date[i] >= 2 && share(i, x => typeof x === 'number' && x > 20000 && x < 80000) >= .9),
      time: i => share(i, x => clock(x) != null) >= .7,
      num: i => share(i, x => !isNaN(num(x))) >= .8 && share(i, x => typeof x === 'string' && !!(when(x, 'dmy') || when(x, 'mdy'))) < .5,
      id: i => share(i, x => /[A-Za-z]/.test(String(x)) || !/[.,]\d{1,2}$/.test(String(x).trim())) >= .9,
      text: i => share(i, x => isNaN(num(x))) >= .5 && share(i, x => /^#?\d+$|^[A-Z]{1,4}-?\d{3,}$/.test(String(x).trim())) < .5,
    };
    const pick = (k, test) => { let b = -1, bs = 0; for (let i = 0; i < n; i++) if (!used.has(i) && sc[k][i] > bs && test(i)) { b = i; bs = sc[k][i]; } if (b >= 0) { map[k] = b; used.add(b); } };
    pick('date', T.date); pick('order', T.id); pick('amount', T.num); pick('price', T.num); pick('cost', T.num); pick('qty', T.num);
    pick('item', T.text); pick('store', i => T.text(i) && new Set(vals(i)).size <= 80);
    if (map.date == null) for (let i = 0; i < n; i++) if (!used.has(i) && T.date(i)) { map.date = i; used.add(i); break; }
    if (map.amount == null && map.price == null) {   // no name to go by: the column of numbers with the largest sum that is not a running number
      let b = -1, bs = -Infinity;
      for (let i = 0; i < n; i++) {
        if (used.has(i) || !T.num(i)) continue;
        const v = vals(i).map(num).filter(x => !isNaN(x)), sum = v.reduce((a, x) => a + x, 0), up = v.filter((x, j) => j && x >= v[j - 1]).length;
        if (v.length > 5 && up >= (v.length - 1) * .9) continue;
        if (sum > bs) { b = i; bs = sum; }
      }
      if (b >= 0) { map.amount = b; used.add(b); }
    }
    if (map.date != null) { const o = dmyOf(map.date, rows); if (share(map.date, x => { const w = when(x, o, true); return !!w && w.h != null; }) < .5) pick('time', T.time); }
    return map;
  }
  function dmyOf(col, rows = S.body) {   // 3/4/2026 is day first unless the column has a value that can only be month first
    let dm = 0, md = 0; for (const r of rows.slice(0, 3000)) { const m = /^(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}/.exec(String(r[col] ?? '').trim()); if (!m) continue; if (+m[1] > 12) dm++; if (+m[2] > 12) md++; }
    return md > dm ? 'mdy' : 'dmy';
  }
  // the currency the amounts are written in ($12 · USD 12 · 12 THB), when most of them say; otherwise plain numbers
  function currency(col) {
    const n = {}; let k = 0;
    for (const r of S.body.slice(0, 500)) {
      const v = r[col]; if (typeof v !== 'string' || !v.trim()) continue; k++;
      const a = /^\s*[-−(]?\s*(US\$|S\$|HK\$|NT\$|A\$|C\$|Rp\.?|[A-Z]{2,3}|[$€£¥₩฿₫₱₹])\s*[-−(]?\s*\d/.exec(v), b = /\d\)?\s*([A-Z]{3}|บาท|元|円|[€₫])\s*$/.exec(v);
      if (a) n['<' + a[1]] = (n['<' + a[1]] || 0) + 1; else if (b) n['>' + b[1]] = (n['>' + b[1]] || 0) + 1;
    }
    const top = Object.keys(n).sort((x, y) => n[y] - n[x])[0];
    return top && n[top] >= k * .6 ? [top.slice(1), top[0] === '>'] : ['', false];
  }
  // a cost column given per piece: its share of the amount falls as the quantity grows, so it is multiplied by the quantity
  function perUnit(R) {
    const one = [], many = [], qs = [];
    for (const x of R) { if (x.q == null || isNaN(x.c) || x.a <= 0 || x.c <= 0) continue; if (x.q === 1) one.push(x.c / x.a); else if (x.q >= 2) { many.push(x.c / x.a); qs.push(x.q); } }
    if (one.length < 5 || many.length < 5) return false;
    const med = a => a.slice().sort((p, q) => p - q)[a.length >> 1], m1 = med(one), m2 = med(many), mq = med(qs);
    return Math.abs(Math.log(m2 * mq / m1)) < Math.abs(Math.log(m2 / m1));
  }
  // a few rows dated far from all the others (2062 for 2026) would stretch every chart: a block of days at either end that is more than half a year
  // away from the rest and holds no more than 2 % of the rows is set aside and counted (a shop that was closed for a while keeps its rows: they are more)
  function trim(R) {
    const cnt = new Map(); for (const x of R) cnt.set(x.d, (cnt.get(x.d) || 0) + 1);
    const days = [...cnt.keys()].sort((a, b) => a - b), lim = R.length * .02, rows = (i, j) => days.slice(i, j + 1).reduce((s, d) => s + cnt.get(d), 0);
    let lo = 0, hi = days.length - 1, cut = 0, moved = true;
    while (moved) {
      moved = false;
      for (let j = hi; j > lo; j--) if (days[j] - days[j - 1] > 182) { const n = rows(j, hi); if (cut + n <= lim) { cut += n; hi = j - 1; moved = true; } break; }
      for (let j = lo; j < hi; j++) if (days[j + 1] - days[j] > 182) { const n = rows(lo, j); if (cut + n <= lim) { cut += n; lo = j + 1; moved = true; } break; }
    }
    return [days[lo], days[hi], cut];
  }
  function records() {
    const M = S.map, dmy = M.date != null ? dmyOf(M.date) : 'dmy', R = []; let skip = 0;
    for (const r of S.body) {
      const w = M.date != null ? when(r[M.date], dmy, true) : null, q = M.qty != null ? num(r[M.qty]) : NaN;
      const a = M.amount != null ? num(r[M.amount]) : M.price != null ? num(r[M.price]) * (isNaN(q) ? 1 : q) : NaN;
      if (!w || isNaN(a)) { skip++; continue; }
      R.push({ d: w.d, h: w.h != null ? w.h : M.time != null ? clock(r[M.time]) : null, a, q: isNaN(q) ? null : q, c: M.cost != null ? num(r[M.cost]) : NaN,
               item: M.item != null ? String(r[M.item] ?? '').trim() : '', store: M.store != null ? String(r[M.store] ?? '').trim() : '', o: M.order != null ? String(r[M.order] ?? '').trim() : '' });
    }
    S.cpu = M.cost != null && M.qty != null && perUnit(R);
    if (S.cpu) for (const x of R) if (x.q != null && !isNaN(x.c)) x.c *= x.q;
    const [lo, hi, far] = R.length ? trim(R) : [0, 0, 0];
    S.rec = far ? R.filter(x => x.d >= lo && x.d <= hi) : R; S.skipped = skip; S.far = far;
    [S.cur, S.after] = S.sample ? ['$', false] : (M.amount ?? M.price) != null ? currency(M.amount ?? M.price) : ['', false];
    S.dec = S.rec.some(x => Math.abs(x.a % 1) > 1e-9);
  }

  /* ---------- the sums ---------- */
  const wdOf = d => (new Date(d * 864e5).getUTCDay() + 6) % 7;   // Monday 0 … Sunday 6
  function sums(from, to) {   // days from..to, both included
    const R = S.rec.filter(x => x.d >= from && x.d <= to), M = S.map;
    const sales = R.reduce((s, x) => s + x.a, 0), orders = M.order != null ? new Set(R.map(x => x.o).filter(Boolean)).size : R.length;
    const wc = R.filter(x => !isNaN(x.c)), cost = wc.reduce((s, x) => s + x.c, 0), salesC = wc.reduce((s, x) => s + x.a, 0);
    return { R, sales, orders, aov: orders ? sales / orders : 0, gp: M.cost != null && wc.length ? salesC - cost : null, gm: M.cost != null && salesC ? (salesC - cost) / salesC : null,
             items: M.qty != null ? R.reduce((s, x) => s + (x.q || 0), 0) : null };
  }
  const span = () => { let a = Infinity, b = -Infinity; for (const x of S.rec) { if (x.d < a) a = x.d; if (x.d > b) b = x.d; } return [a, b]; };
  function group(R, key, top = 8) {
    const m = new Map(); for (const x of R) { const k = x[key] || '—'; m.set(k, (m.get(k) || 0) + x.a); }
    const all = [...m].sort((a, b) => b[1] - a[1]), head = all.slice(0, top), rest = all.slice(top).reduce((s, x) => s + x[1], 0);
    return all.length > top ? head.concat([[t('other'), rest, true]]) : head;
  }

  /* ---------- numbers in words ---------- */
  const pad = n => String(n).padStart(2, '0');
  function money(v, avg) {   // avg: an average, which keeps its cents under 1,000 even when every amount in the sheet is whole
    const a = Math.abs(v), sign = v < 0 ? '−' : '', dp = a < 1000 && (S.dec || avg) ? 2 : 0;
    const s = a.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
    if (!S.cur) return sign + s;
    return S.after ? sign + s + ' ' + S.cur : sign + S.cur + (/[A-Za-z.]$/.test(S.cur) ? ' ' : '') + s;
  }
  // the chart's own scale: 8K and 1.5M from a thousand up, whole numbers below unless the step needs a decimal
  const axis = v => { const a = Math.abs(v), n = a >= 1000 ? a.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 }) : a.toLocaleString('en-US', { maximumFractionDigits: 2 });
    return !S.cur ? n : S.after ? n + ' ' + S.cur : S.cur + (/[A-Za-z.]$/.test(S.cur) ? ' ' : '') + n; };
  const count = v => Math.round(v).toLocaleString('en-US');
  const pct = (v, d) => (v * 100).toFixed(d ?? (Math.abs(v) < .1 ? 1 : 0)) + '%';
  const date = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(d * 864e5).toLocaleDateString(LOC[DN.lang], { ...o, timeZone: 'UTC' });
  const wday = (i, style = 'long') => new Date((4 + i) * 864e5).toLocaleDateString(LOC[DN.lang], { weekday: style, timeZone: 'UTC' });   // day 4 (5 Jan 1970) was a Monday
  const slot = hh => `${pad(hh)}:00–${pad(hh + 1)}:00`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // the line under a figure: up, down or level against the same number of days just before; nothing when those days are not all in the sheet
  function versus(v, p, n) {
    if (p == null) return [t('vs_none'), ''];
    if (!(p > 0)) return ['', ''];
    const c = v / p - 1;
    return Math.abs(c) < .005 ? [tf('vs_flat', { n }), ''] : c > 0 ? ['↑ ' + tf('vs_up', { n, p: pct(c) }), 'fr-dup'] : ['↓ ' + tf('vs_down', { n, p: pct(-c) }), 'fr-ddn'];
  }

  /* ---------- the page ---------- */
  function drawDrop() {
    const inp = h('input', { type: 'file', id: 'fr-dfile', accept: '.csv,.tsv,.txt,.xlsx,.xlsm,text/csv,text/tab-separated-values,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', hidden: true,
      onchange: () => { const f = inp.files[0]; inp.value = ''; load(f); } });
    box.classList.toggle('fr-dhas', !!S.head.length);
    put(box, h('label', { cls: 'fr-dzone', for: 'fr-dfile', role: 'button', tabindex: 0, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } } },
        h('span', { cls: 'fr-dico', 'aria-hidden': 'true', html: ICON }), h('b', {}, t('drop_h')), h('span', { cls: 'fr-dzp' }, t('drop_p')), h('span', { cls: 'btn' }, t('pick'))), inp,
      h('div', { cls: 'fr-drow' }, h('button', { type: 'button', cls: 'fr-dsample', onclick: () => sample(false) }, t('sample')), h('span', { cls: 'fr-hint' }, t('priv'))));
  }
  const hasFiles = e => [...((e.dataTransfer && e.dataTransfer.types) || [])].includes('Files');
  let depth = 0;
  const over = on => { box.classList.toggle('fr-dover', on); pg.classList.toggle('fr-dpg', on); };
  pg.addEventListener('dragenter', e => { if (!hasFiles(e)) return; e.preventDefault(); depth++; over(true); });
  pg.addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
  pg.addEventListener('dragleave', e => { if (hasFiles(e) && --depth <= 0) { depth = 0; over(false); } });
  pg.addEventListener('drop', e => { if (!hasFiles(e)) return; e.preventDefault(); depth = 0; over(false); load(e.dataTransfer.files[0]); });
  addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });   // a file dropped beside the tool is not opened by the browser either
  addEventListener('drop', e => { if (hasFiles(e)) e.preventDefault(); });
  function fail(k) { S.err = k; put(err, t(k)); put(out); put(say); S.head = []; S.sample = false; drawDrop(); }
  async function load(file) {
    if (!file) return;
    S.err = ''; put(err);
    const ext = ((file.name || '').split('.').pop() || '').toLowerCase();
    if (file.size > MAXB) return fail('e_size');
    if (ext === 'xls') return fail('e_xls');
    if (!['csv', 'tsv', 'txt', 'xlsx', 'xlsm'].includes(ext)) return fail('e_type');
    put(out, h('p', { cls: 'fr-hint' }, t('reading'))); await new Promise(r => setTimeout(r, 30));
    let rows, kind;
    try {
      const buf = await file.arrayBuffer(), b = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
      if (b[0] === 0x50 && b[1] === 0x4B) { kind = 'xlsx'; rows = await xlsx(buf); }
      else if (ext.startsWith('xls')) return fail('e_read');   // an Excel name but not an Excel file inside (a password-protected one, for example)
      else { kind = 'csv'; S.buf = buf; S.enc = ''; rows = splitCsv(decode(buf, '')); }
    } catch (e) { return fail('e_read'); }
    take(rows, file.name, { kind });
  }
  function take(rows, name, o = {}) {
    const hi = headerRow(rows), raw = rows[hi] || [], key = raw.join('\u0001');
    const body = rows.slice(hi + 1).filter(r => r.some(x => x != null && String(x).trim() !== '') && r.join('\u0001') !== key);   // exports that repeat the header on every page
    if (!body.length) return fail('e_empty');
    const w = Math.max(raw.length, ...body.slice(0, 200).map(r => r.length)), head = Array.from({ length: w }, (_, i) => String(raw[i] ?? '').trim() || tf('col_n', { n: i + 1 }));
    const keep = o.quiet ? { per: S.per, tab: S.tab, mapOpen: S.mapOpen } : { per: 30, tab: false, mapOpen: false };
    Object.assign(S, { name, head, body, kind: o.kind, sample: o.kind === 'sample', err: '' }, keep);
    if (o.kind !== 'csv') { S.buf = null; S.enc = ''; }
    S.map = guess(head, body); records(); put(err);
    if (!o.quiet) F.use('use');
    draw();
    if (!o.quiet) out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  const reparse = () => { if (S.buf) take(splitCsv(decode(S.buf, S.enc)), S.name, { kind: 'csv', quiet: true }); };
  // the sample sheet: a bakery with two branches over 90 days, in the page's language, worked out from a fixed seed (the same rows every time)
  function sample(quiet) {
    let s = 20261205;
    const r = () => { s = (s + 0x6D2B79F5) >>> 0; let x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const cols = t('sample_cols').split('|'), names = t('sample_items').split('|'), shops = t('sample_shops').split('|');
    const items = [[3.2, 1.0, 9], [3.6, 1.2, 6], [7.5, 2.4, 4], [4.1, 1.3, 6], [2.4, .8, 7], [4.5, 1.1, 10], [3.8, .7, 8], [5.6, 1.9, 3], [4.9, 1.8, 4], [3.9, 1.1, 4]];
    const wt = items.reduce((a, x) => a + x[2], 0), size = [1, .75], wdk = [.86, .92, .95, 1.0, 1.12, 1.32, 1.24], end = DAY(2026, 11, 30), rows = [cols]; let no = 10000;
    for (let d = end - 89; d <= end; d++) {
      const wd = wdOf(d), grow = 1 + .25 * (d - end + 89) / 89, dt = new Date(d * 864e5), day = `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
      for (let si = 0; si < 2; si++) {
        const n = Math.round((34 + 8 * r()) * size[si] * wdk[wd] * grow);
        for (let o = 0; o < n; o++) {
          const u = r(), hh = Math.min(19, Math.max(7, Math.round(7 + 12 * (u < .45 ? .12 + .14 * r() : u < .72 ? .45 + .12 * r() : .2 + .75 * r())))), stamp = `${day} ${pad(hh)}:${pad(Math.floor(60 * r()))}`;
          no++;
          for (let l = 0, lines = 1 + (r() < .45) + (r() < .15); l < lines; l++) {
            let x = r() * wt, ii = 0; for (; ii < items.length - 1; ii++) { x -= items[ii][2]; if (x <= 0) break; }
            const q = 1 + (r() < .2), [p, c] = items[ii];
            rows.push(['B' + no, stamp, shops[si], names[ii], String(q), (p * q).toFixed(2), (c * q).toFixed(2)]);
          }
        }
      }
    }
    take(rows, t('sample_name'), { kind: 'sample', quiet });
  }

  function draw(opt = {}) {
    const d0 = out.querySelector('.fr-dmaps'); if (d0) S.mapOpen = d0.open;   // read it here: the toggle event comes a moment after a click
    drawDrop();
    if (!S.head.length) { put(out); put(say); return; }
    const M = S.map, ready = M.date != null && (M.amount != null || M.price != null) && S.rec.length > 0;
    const parts = [fileLine(ready), mapPanel(ready)];
    if (!ready) { put(out, parts, h('p', { cls: 'err' }, t('e_cols'))); put(say, t('e_cols')); }
    else {
      const b = board();
      put(out, parts, b.el, h('div', { cls: 'fr-btns fr-dacts' }, h('button', { type: 'button', cls: 'btn', onclick: print }, t('print_pdf')),
        h('button', { type: 'button', cls: 'btn ghost', onclick: () => $('#fr-dfile').click() }, t('again'))), h('p', { cls: 'fr-hint' }, t('print_tip')));
      put(say, b.line);
    }
    if (opt.focus) { const f = out.querySelector(opt.focus); if (f) f.focus(); }
  }
  function fileLine(ready) {
    const [a, b] = ready ? span() : [0, 0];
    return h('div', { cls: 'fr-dname' }, h('b', {}, S.name), ready ? h('span', {}, tf('rows_n', { n: count(S.rec.length), a: date(a), b: date(b) })) : null,
      ready && S.skipped ? h('span', { cls: 'fr-dskip' }, tf('skipped', { n: count(S.skipped) })) : null, ready && S.far ? h('span', { cls: 'fr-dskip' }, tf('far', { n: count(S.far) })) : null);
  }
  function mapPanel(ready) {
    const M = S.map;
    const sel = k => h('label', { cls: 'fr-dmap' }, h('span', {}, t('c_' + k)),
      h('select', { 'data-k': k, onchange: e => { const v = e.target.value; if (v === '') delete M[k]; else { for (const x of KINDS) if (x !== k && M[x] === +v) delete M[x]; M[k] = +v; } records(); draw({ focus: `select[data-k="${k}"]` }); } },
        h('option', { value: '' }, t('c_none')), S.head.map((n, i) => h('option', { value: i, selected: M[k] === i }, n))));
    const enc = S.kind === 'csv' ? h('label', { cls: 'fr-dmap' }, h('span', {}, t('enc')),
      h('select', { 'data-k': 'enc', onchange: e => { S.enc = e.target.value; reparse(); const f = out.querySelector('select[data-k="enc"]'); if (f) f.focus(); } }, ENC.map(([v, n]) => h('option', { value: v, selected: S.enc === v }, n || t('enc_auto'))))) : null;
    return h('details', { cls: 'fr-dmaps', open: S.mapOpen || !ready || undefined, ontoggle: e => { S.mapOpen = e.target.open; } }, h('summary', {}, t('map_h')),
      h('p', { cls: 'fr-hint' }, t('map_note')), S.cpu ? h('p', { cls: 'fr-hint' }, t('cost_unit')) : null, h('div', { cls: 'fr-dmapgrid' }, KINDS.map(sel), enc));
  }
  function board() {
    const M = S.map, [a, b] = span(), all = b - a + 1, pers = [7, 30, 90].filter(n => n < all).concat(0);
    if (!pers.includes(S.per)) S.per = pers.includes(30) ? 30 : 0;
    const per = S.per || all, from = b - per + 1, now = sums(from, b), prev = S.per && from - per >= a ? sums(from - per, from - 1) : null;
    const tile = (label, v, p, fmt) => { const [txt, c] = versus(v, p, per); return h('div', { cls: 'fr-dk' }, h('span', {}, label), h('b', {}, fmt(v)), h('small', { cls: c ? 'fr-dd ' + c : '' }, txt)); };
    const hasOrder = M.order != null, kpis = [tile(t('k_sales'), now.sales, prev && prev.sales, money), tile(t(hasOrder ? 'k_orders' : 'k_rows'), now.orders, prev && prev.orders, count)];
    if (hasOrder) kpis.push(tile(t('k_aov'), now.aov, prev && prev.aov, v => money(v, true)));
    else if (now.items != null) kpis.push(tile(t('k_items'), now.items, prev && prev.items, count));
    if (now.gp != null) kpis.push(tile(tf('k_gpm', { p: pct(now.gm, 1) }), now.gp, prev && prev.gp, money));
    const top = M.item != null ? group(now.R, 'item') : [], shops = M.store != null ? group(now.R, 'store') : [], best = top.find(x => !x[2]);
    const wdN = Array(7).fill(0), wdS = Array(7).fill(0); for (let d = from; d <= b; d++) wdN[wdOf(d)]++; for (const x of now.R) wdS[wdOf(x.d)] += x.a;
    const wdA = wdS.map((s, i) => wdN[i] ? s / wdN[i] : 0), bestWd = wdA.indexOf(Math.max(...wdA));
    let busy = null;
    if (per >= 7 && now.R.filter(x => x.h != null).length >= now.R.length * .5) {
      const g = {}; for (const x of now.R) if (x.h != null) { const k = wdOf(x.d) * 24 + x.h; g[k] = (g[k] || 0) + x.a; }
      for (const k in g) g[k] /= wdN[Math.floor(k / 24)] || 1;
      const k = Object.keys(g).sort((p, q) => g[q] - g[p])[0]; if (k != null) busy = { w: Math.floor(k / 24), h: k % 24, g };
    }
    const c = prev && prev.sales > 0 ? now.sales / prev.sales - 1 : null, ab = { a: date(from), b: date(b), v: money(now.sales) };
    const lines = [c == null ? tf('sum_only', ab) : Math.abs(c) < .005 ? tf('sum_flat', ab) : tf(c > 0 ? 'sum_up' : 'sum_down', { ...ab, p: pct(Math.abs(c)) })];
    if (best && top.length > 1 && now.sales > 0) lines.push(tf('sum_top', { n: best[0], s: pct(best[1] / now.sales) }));
    if (per >= 7) lines.push(busy ? tf('sum_busy', { w: wday(busy.w), h: slot(busy.h) }) : tf('sum_wd', { w: wday(bestWd) }));
    const line = lines.join(DN.lang === 'zh' ? '' : ' ');
    const el = h('div', { cls: 'fr-dboard', id: 'fr-dboard' },
      pers.length > 1 ? h('div', { cls: 'fr-tabs fr-dper', role: 'group', 'aria-label': t('per_h') }, pers.map(n => h('button', { type: 'button', 'aria-pressed': String(S.per === n),
        onclick: () => { S.per = n; draw({ focus: '.fr-dper [aria-pressed=true]' }); } }, n ? t('p' + n) : t('pall')))) : null,
      h('p', { cls: 'fr-dsum' }, line),
      h('div', { cls: 'fr-dkpis' }, kpis),
      per >= 2 ? card('trend_h', t('trend_s'), trend(now.R, from, b)) : null,
      two(top.length > 1 ? card('top_h', t('top_s'), bars(top, now.sales)) : null, [shops.length > 1 ? card('store_h', null, bars(shops, now.sales)) : null, per >= 7 ? card('wd_h', t('wd_s'), bars(wdA.map((v, i) => [wday(i), v]), null, true)) : null].filter(Boolean)),
      busy ? card('busy_h', t('busy_s'), heat(busy, tf('sum_busy', { w: wday(busy.w), h: slot(busy.h) }))) : null,
      h('p', { cls: 'fr-dmade' }, t('made_by')));
    return { el, line };
  }
  const card = (k, sub, body) => h('section', { cls: 'fr-dcard' }, h('h3', {}, t(k)), sub ? h('p', { cls: 'fr-hint' }, sub) : null, body);
  // two columns: the long list on the left and the short ones stacked beside it; with no long list, the short ones side by side
  const two = (left, right) => !left && !right.length ? null : left ? h('div', { cls: 'fr-dtwo' }, left, right.length ? h('div', { cls: 'fr-dside' }, right) : null) : h('div', { cls: 'fr-dtwo' }, right);
  function bars(rows, total, avg) {
    const max = Math.max(...rows.map(r => r[1]), 1e-9);
    return h('ol', { cls: 'fr-dbars' + (total ? '' : ' fr-dnos') }, rows.map(([n, v, other]) => h('li', { cls: other ? 'fr-dother' : '' }, h('span', { cls: 'fr-dbn', title: n }, n),
      h('span', { cls: 'fr-dbt' }, h('i', { style: `width:${Math.max(0, v / max * 100).toFixed(1)}%` })), h('b', {}, money(v, avg)), total ? h('small', {}, pct(v / total)) : null)));
  }
  // each day's sales (thin) and the 7-day average (thick), drawn at the box's own width; the table holds the same numbers
  function trend(R, from, to) {
    const n = to - from + 1, day = Array(n).fill(0); for (const x of R) day[x.d - from] += x.a;
    const avg = day.map((_, i) => { const s = day.slice(Math.max(0, i - 6), i + 1); return s.reduce((p, q) => p + q, 0) / s.length; });
    const wrap = h('div', { cls: 'fr-dtrend' }), tbl = h('div', { cls: 'fr-dtw', tabindex: 0 });
    const tog = h('button', { type: 'button', cls: 'fr-dtog', 'aria-pressed': String(S.tab), onclick: () => { S.tab = !S.tab; tog.setAttribute('aria-pressed', String(S.tab)); tog.textContent = t(S.tab ? 'chart' : 'table'); wrap.hidden = S.tab; tbl.hidden = !S.tab; } }, t(S.tab ? 'chart' : 'table'));
    put(tbl, h('table', {}, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t('th_day')), h('th', { scope: 'col' }, t('th_sales')), h('th', { scope: 'col' }, t('lg_avg')))),
      h('tbody', {}, day.map((v, i) => h('tr', {}, h('td', {}, date(from + i)), h('td', {}, money(v)), h('td', {}, money(avg[i], true)))).reverse())));
    wrap.hidden = S.tab; tbl.hidden = !S.tab;
    const paint = () => {
      const W = Math.max(280, Math.round(wrap.clientWidth) || 640), H = W < 520 ? 200 : 240, L = W < 520 ? 46 : 58, Rp = 10, T = 10, B = 26, max = Math.max(...day, ...avg, 1e-9);
      const e = Math.pow(10, Math.floor(Math.log10(max))), top = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(m => m * e).find(v => v >= max * 1.04) || 10 * e;
      const X = i => L + (n === 1 ? (W - L - Rp) / 2 : i / (n - 1) * (W - L - Rp)), Y = v => T + (1 - v / top) * (H - T - B);
      const path = arr => arr.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
      const lab = [...new Set([0, Math.round((n - 1) / 2), n - 1])];
      wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(t('trend_h'))}">`
        + [0, .5, 1].map(f => `<line class="fr-dgrid" x1="${L}" x2="${W - Rp}" y1="${Y(top * f)}" y2="${Y(top * f)}"/><text class="fr-dax" x="${L - 8}" y="${Y(top * f) + 4}" text-anchor="end">${esc(axis(top * f))}</text>`).join('')
        + lab.map(i => `<text class="fr-dax" x="${X(i)}" y="${H - 7}" text-anchor="${n === 1 ? 'middle' : i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${esc(date(from + i, { day: 'numeric', month: 'short' }))}</text>`).join('')
        + `<path class="fr-dday" d="${path(day)}"/><path class="fr-davg" d="${path(avg)}"/><line class="fr-dx" y1="${T}" y2="${H - B}" visibility="hidden"/><circle class="fr-ddot" r="4" visibility="hidden"/>`
        + `<rect class="fr-dhit" x="${L}" y="${T}" width="${W - L - Rp}" height="${H - T - B}" tabindex="0" aria-label="${esc(t('trend_h'))}"/></svg>`;
      const svg = wrap.firstChild, hit = svg.querySelector('.fr-dhit'), xl = svg.querySelector('.fr-dx'), dot = svg.querySelector('.fr-ddot'), tip = h('div', { cls: 'fr-dtip', hidden: true });
      wrap.append(tip);
      let cur = n - 1;
      const show = i => {
        cur = Math.max(0, Math.min(n - 1, i)); const x = X(cur);
        for (const el of [xl, dot]) el.setAttribute('visibility', 'visible');
        xl.setAttribute('x1', x); xl.setAttribute('x2', x); dot.setAttribute('cx', x); dot.setAttribute('cy', Y(avg[cur]));
        tip.textContent = `${date(from + cur)} · ${money(day[cur])} · ${t('lg_avg')} ${money(avg[cur], true)}`; tip.hidden = false;
        tip.style.left = (x / W * 100) + '%'; tip.style.transform = `translate(${x < W * .25 ? '0' : x > W * .75 ? '-100%' : '-50%'},-100%)`;
      };
      const hide = () => { for (const el of [xl, dot]) el.setAttribute('visibility', 'hidden'); tip.hidden = true; };
      const near = e => { const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W; return Math.round((px - L) / (W - L - Rp) * (n - 1)); };
      hit.addEventListener('pointermove', e => show(near(e))); hit.addEventListener('pointerdown', e => show(near(e)));
      hit.addEventListener('pointerleave', hide); hit.addEventListener('blur', hide); hit.addEventListener('focus', () => show(cur));
      hit.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1, Home: -n, End: n }[e.key]; if (d) { e.preventDefault(); show(cur + d); } });
    };
    requestAnimationFrame(paint);
    if (window.ResizeObserver) { if (RO) RO.disconnect(); let w0 = 0; RO = new ResizeObserver(() => { const w = wrap.clientWidth; if (wrap.isConnected && w && Math.abs(w - w0) > 8) { w0 = w; paint(); } }); RO.observe(wrap); }
    return h('div', {}, h('div', { cls: 'fr-dlg' }, h('span', { cls: 'fr-dld' }, t('lg_day')), h('span', { cls: 'fr-dla' }, t('lg_avg')), tog), wrap, tbl);
  }
  // weekday × hour: each square the average sales in that hour on that weekday, one colour from light to dark
  function heat(busy, label) {
    const g = busy.g, hs = Object.keys(g).map(k => k % 24), h0 = Math.min(...hs), h1 = Math.max(...hs), max = Math.max(...Object.values(g), 1e-9);
    const cols = Array.from({ length: h1 - h0 + 1 }, (_, i) => h0 + i), tip = h('div', { cls: 'fr-dtip', hidden: true });
    const grid = h('div', { cls: 'fr-dheat', style: `--n:${cols.length}`, role: 'img', 'aria-label': label },
      h('span', {}), cols.map(c => h('b', { cls: 'fr-dhc' }, (c - h0) % 2 ? '' : pad(c))),
      Array.from({ length: 7 }, (_, w) => [h('b', { cls: 'fr-dhr' }, wday(w, 'short')), cols.map(c => { const v = g[w * 24 + c] || 0;
        return h('i', { style: `--k:${v > 0 ? (.14 + .86 * v / max).toFixed(3) : 0}`, 'data-tip': `${wday(w)} ${slot(c)} · ${money(v, true)}`, cls: w === busy.w && c === busy.h ? 'fr-dtop1' : null }); })]).flat(2), tip);   // h() flattens one level only
    grid.addEventListener('pointerover', e => {
      const c = e.target.closest('i'); if (!c) { tip.hidden = true; return; }
      tip.textContent = c.dataset.tip; tip.hidden = false; const x = c.offsetLeft + c.offsetWidth / 2, W = grid.clientWidth;
      tip.style.left = x + 'px'; tip.style.top = c.offsetTop + 'px'; tip.style.transform = `translate(${x < W * .25 ? '0' : x > W * .75 ? '-100%' : '-50%'},calc(-100% - 6px))`;
    });
    grid.addEventListener('pointerleave', () => { tip.hidden = true; });
    return h('div', {}, grid, h('div', { cls: 'fr-dkey', 'aria-hidden': 'true' }, h('span', {}, t('k_less')), [.14, .35, .57, .78, 1].map(k => h('i', { style: `--k:${k}` })), h('span', {}, t('k_more'))));
  }
  function print() {
    const b = $('#fr-dboard'); if (!b) return;
    const c = b.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    const nm = out.querySelector('.fr-dname'), p = h('div', { cls: 'fr-printonly fr-dprint' }, nm ? nm.cloneNode(true) : null, c); document.body.append(p); document.body.classList.add('fr-printing');
    const done = () => { document.body.classList.remove('fr-printing'); p.remove(); removeEventListener('afterprint', done); };
    addEventListener('afterprint', done); setTimeout(() => { window.print(); setTimeout(done, 1500); }, 60);
  }
  DN.on(() => {
    if (S.sample) sample(true); else draw();
    if (S.err) put(err, t(S.err));
    put(next, F.upsell('dash'));
  });
  window.FD = { S, num, when, clock, splitCsv, decode, xlsx, guess, headerRow, keyScore, sums, span, records, currency };   // read by the checks
})();
