/* הספקים 1.1.4 – ייצוא הסיכומים ל-Word: בלשונית "כל הסיכומים.docx" (כל ספר בנפרד או כולם בקובץ אחד לפי תאריך),
   ובכרטיס הלימוד "עדכן docx". מסגרת לולאות וחייכנים, בס"ד, גופן לבחירה ומספרי עמודים בעברית.
   הקובץ נבנה כאן בלי רשת; בפעם הראשונה של כל לימוד נפתח "שמור בשם", ומאז הקובץ מתעדכן במקום. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function say(t) { if (window.toast) toast(t); }

  var FONTS = ['FrankRuehl', 'David', 'Narkisim', 'Miriam', 'Arial', 'Noto Sans Hebrew', 'Segoe UI'];
  var FONT = 'FrankRuehl', MAIN = '1F4E79', TK = '8DC3EA', LIGHT = 'EAF2FA', QUOTE = 'F3F8FD', GRAY = '7F7F7F';
  var FS = { 1: 10, 2: 13, 3: 16, 4: 18, 5: 24, 6: 32, 7: 48 };   // גדלי הכתב של העורך (px)
  var TOK_KEY = 'docxTok', FONT_KEY = 'docxFont', ALL_ID = '__all__', ALL_NAME = 'כל הסיכומים';
  KV.sget(FONT_KEY).then(function (f) { if (FONTS.indexOf(f) > -1) FONT = f; }).catch(function () {});

  /* ---------- ZIP בלי דחיסה ---------- */
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], off = 0, size = 0;
    files.forEach(function (f) {
      var nm = enc.encode(f.name), d = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(d);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, d.length, true);
      h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nm, d);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(10, 0, true); c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true);
      c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, nm.length, true);
      c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), nm);
      off += 30 + nm.length + d.length;
    });
    central.forEach(function (p) { size += p.length; });
    var e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, size, true); e.setUint32(16, off, true);
    var all = parts.concat(central, [new Uint8Array(e.buffer)]), len = 0, pos = 0;
    all.forEach(function (p) { len += p.length; });
    var out = new Uint8Array(len); all.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }

  /* ---------- תאריכים ---------- */
  var fDay = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric' }), fYear = new Intl.DateTimeFormat('en-u-ca-hebrew', { year: 'numeric' });
  var fMonth = new Intl.DateTimeFormat('he-u-ca-hebrew', { month: 'long' });
  var DOW = ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'];
  function gem(n) { var h = KV.numToHeb(n); return h.length > 1 ? h.slice(0, -1) + '"' + h.slice(-1) : h + "'"; }
  function fromIso(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function hebFull(d) { return gem(parseInt(fDay.format(d), 10)) + ' ' + fMonth.format(d).replace(/^ב/, '') + ' ' + gem(parseInt(fYear.format(d), 10) % 1000); }
  function greg(d) { return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  function dateLine(s) {
    var d = s.date ? fromIso(s.date) : null;
    if (!d || !isFinite(d.getTime())) return s.d || 'ללא תאריך';
    return hebFull(d) + ' · ' + greg(d) + ' · ' + DOW[d.getDay()];
  }

  /* ---------- WordprocessingML ---------- */
  var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  var HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  function X(s) { return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rPr(f) {
    var p = '<w:rFonts w:ascii="' + FONT + '" w:hAnsi="' + FONT + '" w:cs="' + FONT + '"/>';
    if (f.b) p += '<w:b/><w:bCs/>';
    if (f.i) p += '<w:i/><w:iCs/>';
    if (f.color) p += '<w:color w:val="' + f.color + '"/>';
    var sz = f.sz || 24; p += '<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/>';
    if (f.u) p += '<w:u w:val="single"/>';
    if (f.shd) p += '<w:shd w:val="clear" w:color="auto" w:fill="' + f.shd + '"/>';
    return '<w:rPr>' + p + '<w:rtl/></w:rPr>';
  }
  function run(t, f) {
    f = f || {};
    return String(t).split('\n').map(function (part, k) {
      return (k ? '<w:r>' + rPr(f) + '<w:br/></w:r>' : '') + (part ? '<w:r>' + rPr(f) + '<w:t xml:space="preserve">' + X(part) + '</w:t></w:r>' : '');
    }).join('');
  }
  function para(inner, o) {   // סדר הרכיבים לפי הסכמה: keepNext, numPr, pBdr, shd, bidi, spacing, ind, jc
    o = o || {};
    var p = '<w:pPr>';
    if (o.keep) p += '<w:keepNext/>';
    if (o.num) p += '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="' + o.num + '"/></w:numPr>';
    if (o.bdr) p += '<w:pBdr>' + o.bdr + '</w:pBdr>';
    if (o.shd) p += '<w:shd w:val="clear" w:color="auto" w:fill="' + o.shd + '"/>';
    p += '<w:bidi/><w:spacing w:before="' + (o.before || 0) + '" w:after="' + (o.after == null ? 60 : o.after) + '" w:line="' + (o.line || 300) + '" w:lineRule="auto"/>';
    if (o.ind) p += o.ind;
    if (o.jc) p += '<w:jc w:val="' + o.jc + '"/>';
    return '<w:p>' + p + '</w:pPr>' + inner + '</w:p>';
  }
  function hex(c) {
    c = String(c || '').trim(); var m;
    if ((m = /^#([0-9a-f]{3})$/i.exec(c))) return m[1].split('').map(function (x) { return x + x; }).join('').toUpperCase();
    if ((m = /^#([0-9a-f]{6})$/i.exec(c))) return m[1].toUpperCase();
    if ((m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/i.exec(c))) { if (m[4] != null && +m[4] === 0) return ''; return [m[1], m[2], m[3]].map(function (v) { return ('0' + (+v).toString(16)).slice(-2); }).join('').toUpperCase(); }
    return '';
  }
  function hp(px) { return Math.max(14, Math.min(96, Math.round(px * 1.5))); }   // px → חצאי נקודה (16px = 12pt)

  /* סיכום (HTML של העורך) → פסקאות */
  function htmlParas(html, numbering) {
    var d = document.createElement('div'); d.innerHTML = html;
    var out = [], cur = null;
    function base(ctx) {
      if (ctx.num) return { num: ctx.num, after: 20 };
      if (ctx.quote) return { shd: QUOTE, ind: '<w:ind w:left="240" w:right="240"/>', bdr: '<w:right w:val="single" w:sz="18" w:space="8" w:color="' + TK + '"/>' };
      return {};
    }
    function flush() { if (cur && cur.runs.length) out.push(para(cur.runs.join(''), cur.o)); cur = null; }
    function ensure(ctx) { if (!cur) cur = { runs: [], o: base(ctx) }; }
    function walk(node, f, ctx) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var t = n.nodeValue.replace(/[\r\n\t]+/g, ' ');
          if (!t || (!cur && !t.trim())) return;
          ensure(ctx); cur.runs.push(run(t, f)); return;
        }
        if (n.nodeType !== 1) return;
        var tg = n.tagName, g = Object.assign({}, f), st = n.style || {};
        if (tg === 'BR') { ensure(ctx); cur.runs.push('<w:r>' + rPr(f) + '<w:br/></w:r>'); return; }
        if (tg === 'B' || tg === 'STRONG') g.b = 1;
        if (tg === 'I' || tg === 'EM') g.i = 1;
        if (tg === 'U') g.u = 1;
        if (tg === 'FONT' && FS[n.getAttribute('size')]) g.sz = hp(FS[n.getAttribute('size')]);
        if (st.fontSize && /px$/.test(st.fontSize)) g.sz = hp(parseFloat(st.fontSize));
        var col = hex(st.color || (tg === 'FONT' && n.getAttribute('color'))); if (col) g.color = col;
        var bg = hex(st.backgroundColor); if (bg && bg !== 'FFFFFF') g.shd = bg;
        if (tg === 'DIV' || tg === 'P') {
          flush();
          if (n.childNodes.length === 1 && n.firstChild.tagName === 'BR') { out.push(para('', base(ctx))); return; }
          walk(n, g, ctx); flush(); return;
        }
        if (tg === 'BLOCKQUOTE') { flush(); walk(n, g, Object.assign({}, ctx, { quote: 1, num: 0 })); flush(); return; }
        if (tg === 'UL' || tg === 'OL') { flush(); walk(n, g, Object.assign({}, ctx, { num: tg === 'UL' ? 1 : numbering.newOl() })); flush(); return; }
        if (tg === 'LI') { flush(); walk(n, g, ctx); flush(); return; }
        walk(n, g, ctx);
      });
    }
    walk(d, {}, {});
    flush();
    return out;
  }
  function textParas(t) { return String(t || '').split('\n').filter(function (l, k, a) { return l.trim() || (k && k < a.length - 1); }).map(function (l) { return para(run(l, {})); }); }

  /* מראה מקום של הסיכום – הכותרת האחרונה בתוכן העניינים לפני השורה */
  async function refLabel(ref) {
    if (!ref || !ref.b) return '';
    var name = String(ref.b), text = '';
    try {
      var toc = await KV.flatToc(ref.b);
      for (var k = 0; k < toc.length; k++) { if (toc[k].index <= ref.i) text = toc[k].text; else break; }
    } catch (e) {}
    if (!text) return name;
    return text.indexOf(name) === 0 ? text : name + ' · ' + text;
  }

  function numberingXml(ols) {
    var lvl = function (fmt, txt, rp) { return '<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="' + fmt + '"/><w:lvlText w:val="' + txt + '"/><w:lvlJc w:val="left"/><w:pPr><w:bidi/><w:ind w:left="567" w:hanging="283"/></w:pPr>' + rp + '</w:lvl>'; };
    var x = HEAD + '<w:numbering ' + NS + '>' +
      '<w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/>' + lvl('bullet', '●', '<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:color w:val="' + MAIN + '"/><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr>') + '</w:abstractNum>' +
      '<w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="singleLevel"/>' + lvl('decimal', '%1.', '<w:rPr><w:rFonts w:ascii="' + FONT + '" w:hAnsi="' + FONT + '" w:cs="' + FONT + '"/><w:b/><w:bCs/><w:color w:val="' + MAIN + '"/></w:rPr>') + '</w:abstractNum>' +
      '<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>';
    for (var i = 0; i < ols; i++) x += '<w:num w:numId="' + (i + 2) + '"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>';
    return x + '</w:numbering>';
  }
  function stylesXml() { return HEAD + '<w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="' + FONT + '" w:hAnsi="' + FONT + '" w:cs="' + FONT + '"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="he-IL" w:bidi="he-IL"/></w:rPr></w:rPrDefault>' +
    '<w:pPrDefault><w:pPr><w:bidi/></w:pPr></w:pPrDefault></w:docDefaults>' +
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:bidi/></w:pPr><w:rPr><w:rtl/></w:rPr></w:style></w:styles>'; }

  function headerXml(withFrame) {
    var NSH = NS + ' xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
    var cx = 7560310, cy = 10692130;   // A4 שלם
    var drw = withFrame ? '<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" behindDoc="1" locked="1" layoutInCell="1" allowOverlap="1">' +
      '<wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV>' +
      '<wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="1" name="frame"/><wp:cNvGraphicFramePr/>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="frame.png"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="rIdImg"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm>' +
      '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>' : '';
    var cell = function (inner) { return '<w:tc><w:tcPr><w:tcW w:w="4876" w:type="dxa"/></w:tcPr>' + inner + '</w:tc>'; };
    var tbl = '<w:tbl><w:tblPr><w:bidiVisual/><w:tblW w:w="9752" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
      '<w:tblGrid><w:gridCol w:w="4876"/><w:gridCol w:w="4876"/></w:tblGrid><w:tr>' +
      cell(para(run('בס"ד', { b: 1, sz: 22, color: MAIN }), { after: 0 })) +
      cell(para(run('הספקים · סיכומים', { sz: 18, color: GRAY }), { after: 0, jc: 'right' })) + '</w:tr></w:tbl>';
    return HEAD + '<w:hdr ' + NSH + '>' + tbl + para(drw, { after: 0, line: 20 }) + '</w:hdr>';
  }
  function footerXml() {
    var g = { sz: 18, color: GRAY };
    var fld = '<w:r>' + rPr(g) + '<w:fldChar w:fldCharType="begin"/></w:r><w:r>' + rPr(g) + '<w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r>' + rPr(g) + '<w:fldChar w:fldCharType="separate"/></w:r>' + run('א', g) + '<w:r>' + rPr(g) + '<w:fldChar w:fldCharType="end"/></w:r>';
    return HEAD + '<w:ftr ' + NS + '>' + para(run('עמוד ', g) + fld + run("'", g), { after: 0, jc: 'center' }) + '</w:ftr>';
  }
  function b64bytes(b) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }

  /* גוף סיכום אחד: מראה מקום ותוכן */
  async function sumBody(s, numbering) {
    var out = [], ref = await refLabel(s.ref);
    if (ref) out.push(para(run('מראה מקום: ' + ref, { sz: 18, color: GRAY }), { after: 80, keep: true }));
    var ps = s.html ? htmlParas(window.kvSumHtml ? kvSumHtml(s.html) : s.html, numbering) : textParas(s.t);
    return out.concat(ps.length ? ps : textParas(s.t));
  }
  function dateBar(text) { return para(run(text, { b: 1, color: MAIN }), { before: 200, after: 0, keep: true, shd: LIGHT, bdr: '<w:right w:val="single" w:sz="24" w:space="6" w:color="' + MAIN + '"/>' }); }
  function byDate(a, b) { var x = a.s.date || '\uffff', y = b.s.date || '\uffff'; return x < y ? -1 : x > y ? 1 : a.k - b.k; }

  /* בונה קובץ docx. list: [{ s: סיכום, book: שם הלימוד }]; combined – כמה ספרים, לפי תאריך, פס תאריך אחד לכל יום */
  async function buildDocx(title, list, combined) {
    var ols = 0, numbering = { newOl: function () { return 2 + ols++; } }, body = [], now = new Date();
    body.push(para(run(title, { b: 1, sz: 40, color: MAIN }), { after: 20 }));
    body.push(para(run('הסיכומים שלי · עודכן ' + hebFull(now) + ' · ' + greg(now), { sz: 20, color: GRAY }), { after: 240, bdr: '<w:bottom w:val="single" w:sz="8" w:space="6" w:color="' + TK + '"/>' }));
    var sorted = list.map(function (x, k) { return { s: x.s, book: x.book, k: k }; }).sort(byDate), lastDay = null;
    for (var i = 0; i < sorted.length; i++) {
      var s = sorted[i].s, day = dateLine(s);
      if (!combined || day !== lastDay) body.push(dateBar(day));
      lastDay = day;
      if (combined) body.push(para(run(sorted[i].book, { b: 1, sz: 26, color: MAIN }), { before: 100, after: 20, keep: true }));
      body = body.concat(await sumBody(s, numbering));
    }
    var frame = !!window.V19_FRAME;
    var sect = '<w:sectPr><w:headerReference w:type="default" r:id="rIdH"/><w:footerReference w:type="default" r:id="rIdF"/>' +
      '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1077" w:bottom="1304" w:left="1077" w:header="907" w:footer="850" w:gutter="0"/>' +
      '<w:pgNumType w:fmt="hebrew1"/><w:bidi/></w:sectPr>';
    var R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
    var files = [
      { name: '[Content_Types].xml', data: HEAD + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
        '<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>' +
        '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>' },
      { name: '_rels/.rels', data: HEAD + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + R + 'officeDocument" Target="word/document.xml"/></Relationships>' },
      { name: 'word/document.xml', data: HEAD + '<w:document ' + NS + '><w:body>' + body.join('') + sect + '</w:body></w:document>' },
      { name: 'word/_rels/document.xml.rels', data: HEAD + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="' + R + 'styles" Target="styles.xml"/><Relationship Id="rIdN" Type="' + R + 'numbering" Target="numbering.xml"/><Relationship Id="rIdH" Type="' + R + 'header" Target="header1.xml"/><Relationship Id="rIdF" Type="' + R + 'footer" Target="footer1.xml"/></Relationships>' },
      { name: 'word/styles.xml', data: stylesXml() },
      { name: 'word/numbering.xml', data: numberingXml(ols) },
      { name: 'word/header1.xml', data: headerXml(frame) },
      { name: 'word/footer1.xml', data: footerXml() }
    ];
    if (frame) {
      files.push({ name: 'word/_rels/header1.xml.rels', data: HEAD + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdImg" Type="' + R + 'image" Target="media/frame.png"/></Relationships>' });
      files.push({ name: 'word/media/frame.png', data: b64bytes(window.V19_FRAME) });
    }
    return zip(files);
  }

  /* ---------- שמירה ---------- */
  var MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  function fileName(t) { return String(t || 'סיכומים').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'סיכומים'; }
  async function upload(bytes) {
    var b = await KV.call('fs.beginBinaryWrite', { purpose: 'user-file', expectedSize: bytes.length });
    if (!b || !b.success) throw new Error((b && b.error && b.error.code) || 'begin');
    var res = await fetch(b.data.uploadUrl, { method: 'PUT', headers: { 'Content-Type': MIME }, body: new Blob([bytes], { type: MIME }) });
    if (!res.ok) { KV.call('fs.abortBinaryWrite', { writeToken: b.data.writeToken }); throw new Error('upload ' + res.status); }
    return b.data.writeToken;
  }
  /* מחזיר 'saved' | 'new' | 'cancel' */
  async function saveFile(id, title, bytes) {
    if (!KV.HAS) {   // הדגמה בדפדפן – הורדה רגילה
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: MIME })); a.download = fileName(title) + '.docx';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); return 'new';
    }
    var toks = (await KV.sget(TOK_KEY)) || {}, r;
    var w;
    if (toks[id]) {
      r = await KV.call('fs.commitUserFileWrite', { writeToken: (w = await upload(bytes)), targetToken: toks[id] });
      if (r && r.success && r.data && !r.data.cancelled) { if (r.data.token) { toks[id] = r.data.token; await KV.sset(TOK_KEY, toks); } return 'saved'; }
      KV.call('fs.abortBinaryWrite', { writeToken: w });   // משחרר את ההעלאה שלא נכתבה
      delete toks[id]; await KV.sset(TOK_KEY, toks);   // הקובץ נמחק או הוזז – שומרים מחדש
    }
    r = await KV.call('fs.commitUserFileWrite', { writeToken: (w = await upload(bytes)), suggestedName: fileName(title), extension: 'docx', title: 'שמירת הסיכומים של "' + title + '" – לתיקייה מסמכים\\הספקים - סיכומים' });
    if (!r || !r.success) { KV.call('fs.abortBinaryWrite', { writeToken: w }); throw new Error((r && r.error && r.error.code) || 'commit'); }
    if (r.data.cancelled) return 'cancel';
    if (r.data.token) { toks[id] = r.data.token; await KV.sset(TOK_KEY, toks); }
    return 'new';
  }

  /* כל הלימודים שיש להם סיכומים (כולל לימודים שהוסרו והסיכומים שלהם נשמרו) */
  function sources() {
    var S = window.kvSummaries ? kvSummaries() : {}, o = window.kvOpts ? kvOpts() : {}, out = [], seen = {};
    function add(id, title) { if (seen[id]) return; title = title || 'סיכומים'; var l = (S[id] || []).filter(function (s) { return s && s.t; }).map(function (s) { return { s: s, book: title }; }); if (l.length) { seen[id] = 1; out.push({ id: id, title: title, list: l }); } }
    (window.items || []).forEach(function (it) { add(it.id, it.title); });
    Object.keys(o.archived || {}).forEach(function (id) { add(id, o.archived[id]); });
    return out;
  }

  var busy = false;
  function setBusy(on) { busy = on; document.querySelectorAll('.v19docx').forEach(function (b) { b.disabled = on; b.classList.toggle('busy', on); }); }
  async function exportOne(src) { return saveFile(src.id, src.title, await buildDocx(src.title, src.list)); }
  async function exportCombined() {   // כל הסיכומים בקובץ אחד, לפי תאריך
    if (busy) return; var L = sources(), all = [];
    if (!L.length) { say('אין עדיין סיכומים לייצא'); return; }
    L.forEach(function (x) { all = all.concat(x.list); });
    setBusy(true);
    try { var r = await saveFile(ALL_ID, ALL_NAME, await buildDocx(ALL_NAME, all, true)); say(r === 'cancel' ? 'השמירה בוטלה' : r === 'saved' ? 'הקובץ "' + ALL_NAME + '.docx" עודכן' : 'הקובץ נשמר'); }
    catch (e) { say('השמירה לא הצליחה'); }
    finally { setBusy(false); }
  }
  async function exportAll() {
    if (busy) return; var L = sources();
    if (!L.length) { say('אין עדיין סיכומים לייצא'); return; }
    setBusy(true); var ok = 0, skip = 0, fail = 0;
    try {
      for (var i = 0; i < L.length; i++) {
        say('מעדכן ' + (i + 1) + ' מתוך ' + L.length + ' – ' + L[i].title);
        try { var r = await exportOne(L[i]); if (r === 'cancel') skip++; else ok++; } catch (e) { fail++; }
      }
    } finally { setBusy(false); }
    say((ok ? 'עודכנו ' + ok + ' קבצים' : 'לא עודכן אף קובץ') + (skip ? ' · ' + skip + ' בוטלו' : '') + (fail ? ' · ' + fail + ' נכשלו' : ''));
  }
  async function exportItem(it) {
    if (busy || !it) return;
    var src = sources().find(function (x) { return x.id === it.id; });
    if (!src) { say('אין עדיין סיכומים ללימוד הזה'); return; }
    setBusy(true);
    try { var r = await exportOne(src); say(r === 'cancel' ? 'השמירה בוטלה' : r === 'saved' ? 'הקובץ "' + fileName(src.title) + '.docx" עודכן' : 'הקובץ נשמר'); }
    catch (e) { say('השמירה לא הצליחה'); }
    finally { setBusy(false); }
  }
  window.kvDocx = { build: buildDocx, exportAll: exportAll, exportCombined: exportCombined, exportItem: exportItem };

  /* ---------- חלון הייצוא: כל ספר בנפרד / כולם בקובץ אחד + גופן ---------- */
  function dialog() {
    var ov = $('v19Ov');
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'ov'; ov.id = 'v19Ov';
      ov.innerHTML = '<div class="modal v19m"><div class="mh"><b>ייצוא הסיכומים ל-Word</b><span class="sp"></span><button class="ib" data-close="v19Ov" title="סגור"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
        '<div class="mb"><label class="v19f"><span>גופן</span><select id="v19Font">' + FONTS.map(function (f) { return '<option value="' + esc(f) + '" style="font-family:\'' + esc(f) + '\'">' + esc(f) + '</option>'; }).join('') + '</select></label>' +
        '<div class="v19opts"><button type="button" class="v19opt" data-v19go="each"><b>כל ספר בנפרד</b><small>קובץ לכל לימוד · הקבצים הקיימים מתעדכנים</small></button>' +
        '<button type="button" class="v19opt" data-v19go="one"><b>כולם בקובץ אחד</b><small>"' + ALL_NAME + '.docx" · כל הסיכומים לפי תאריך</small></button></div></div>' +
        '<div class="mf"><span class="sp"></span><button class="btn" data-close="v19Ov">ביטול</button></div></div>';
      document.body.appendChild(ov);
      ov.addEventListener('click', function (e) { if (e.target === ov) ov.classList.remove('on'); });
      $('v19Font').addEventListener('change', function () { FONT = this.value; KV.sset(FONT_KEY, FONT); this.style.fontFamily = "'" + FONT + "'"; });
    }
    var sel = $('v19Font'); sel.value = FONT; sel.style.fontFamily = "'" + FONT + "'";
    ov.classList.add('on');
  }

  /* ---------- הכפתורים ---------- */
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 12.5l1.2 4.5 1.3-3.4 1.3 3.4 1.2-4.5"/></svg>';
  function btn(kind) { return '<button type="button" class="v19docx" data-v19="' + kind + '" title="' + (kind === 'all' ? 'ייצוא כל הסיכומים ל-Word – כל ספר בנפרד או כולם בקובץ אחד' : 'הסיכומים של הלימוד הזה בקובץ Word') + '">' + ICON + '<span>' + (kind === 'all' ? ALL_NAME + '.docx' : 'עדכן docx') + '</span></button>'; }
  function placeAll() {
    var bar = $('v14Bar'); if (!bar || bar.previousElementSibling && bar.previousElementSibling.classList.contains('v19row')) return;
    var row = document.createElement('div'); row.className = 'v19row'; row.innerHTML = btn('all'); bar.parentNode.insertBefore(row, bar);
  }
  var _rc = window.renderCal;
  window.renderCal = function () { var r = _rc.apply(this, arguments); try { placeAll(); } catch (e) {} return r; };
  var _ris = window.kvRenderItemSums;
  window.kvRenderItemSums = function (it, box) {
    _ris.apply(this, arguments);
    if (!box || !box.parentNode) return;
    var row = box.previousElementSibling && box.previousElementSibling.classList.contains('v19row') ? box.previousElementSibling : null;
    if (!row) { row = document.createElement('div'); row.className = 'v19row'; row.innerHTML = btn('item'); box.parentNode.insertBefore(row, box); }
    row.hidden = !sources().some(function (x) { return x.id === it.id; });
  };
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-v19go]');
    if (g) { e.preventDefault(); e.stopPropagation(); $('v19Ov').classList.remove('on'); if (g.dataset.v19go === 'one') exportCombined(); else exportAll(); return; }
    var b = e.target.closest && e.target.closest('.v19docx'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.v19 === 'all') dialog(); else exportItem(window.kvCardItem ? kvCardItem() : null);
  }, true);
})();
