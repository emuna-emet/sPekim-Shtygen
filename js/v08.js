/* הספקים 0.6.6 – רשימות (נקודות ומספרים) בעורכים, בלי תלות בפקודה של הדפדפן */
(function () {
  'use strict';
  var BLK = /^(DIV|P|LI|BLOCKQUOTE|UL|OL|H[1-6])$/;
  function isBlk(n) { return n && n.nodeType === 1 && BLK.test(n.tagName); }
  function wrapRuns(parent) {   // טקסט "חשוף" בין בלוקים – נעטף בשורה משלו
    var run = [];
    function flush() { if (!run.length) return; var d = document.createElement('div'); parent.insertBefore(d, run[0]); run.forEach(function (n) { d.appendChild(n); }); run = []; }
    [].slice.call(parent.childNodes).forEach(function (n) { if (isBlk(n)) flush(); else run.push(n); });
    flush();
  }
  function splitBr(b) {   // שורות שמופרדות ב-<br> בתוך אותו בלוק – כל שורה בנפרד
    if (b.tagName === 'LI' || [].some.call(b.children, isBlk) || !b.querySelector(':scope > br')) return;
    var segs = [[]];
    [].slice.call(b.childNodes).forEach(function (n) { if (n.nodeName === 'BR') segs.push([]); else segs[segs.length - 1].push(n); });
    if (!segs[segs.length - 1].length) segs.pop();
    if (segs.length < 2) return;
    segs.forEach(function (seg) { var d = document.createElement(b.tagName === 'BLOCKQUOTE' ? 'div' : b.tagName); seg.forEach(function (n) { d.appendChild(n); }); if (!d.childNodes.length) d.appendChild(document.createElement('br')); b.parentNode.insertBefore(d, b); });
    if (b.tagName === 'BLOCKQUOTE') { var q = document.createElement('blockquote'); b.parentNode.insertBefore(q, b); var p = q.nextSibling; while (p && p !== b) { var nx = p.nextSibling; q.appendChild(p); p = nx; } }
    b.remove();
  }
  function unwrapLists(ed) {   // div שכל תוכנו רשימה – הרשימה עולה למקומו
    [].slice.call(ed.querySelectorAll('div')).forEach(function (d) { var c = d.children; if (c.length === 1 && /^(UL|OL)$/.test(c[0].tagName) && !d.textContent.replace(c[0].textContent, '').trim()) d.parentNode.replaceChild(c[0], d); });
  }
  function mergeLists(ed) {
    [].slice.call(ed.querySelectorAll('ul,ol')).forEach(function (L) { var n = L.nextElementSibling; if (L.isConnected && n && n.tagName === L.tagName) { while (n.firstChild) L.appendChild(n.firstChild); n.remove(); } });
  }
  function normalize(ed) {
    unwrapLists(ed);
    wrapRuns(ed);
    [].slice.call(ed.querySelectorAll('div,p,blockquote')).forEach(function (b) { if ([].some.call(b.children, isBlk)) wrapRuns(b); });
    [].slice.call(ed.querySelectorAll('div,p,blockquote')).forEach(splitBr);
  }
  function lines(ed) {
    return [].slice.call(ed.querySelectorAll('li,div,p,blockquote')).filter(function (n) {
      if (n.tagName === 'LI') return true;
      if (n.closest('li')) return false;
      return ![].some.call(n.children, isBlk);
    });
  }
  function listOf(li) { return li.parentNode; }
  function prevList(el, tag) {   // רשימה מאותו סוג שנמצאת ממש לפני השורה (גם אם עטופה ב-div)
    var p = el.previousElementSibling;
    if (!p) return null;
    if (p.tagName === tag) return p;
    if (p.tagName === 'DIV' && p.children.length === 1 && p.firstElementChild.tagName === tag && !p.textContent.replace(p.firstElementChild.textContent, '').trim()) return p.firstElementChild;
    return null;
  }
  function toLi(line, tag) {
    var li = document.createElement('li');
    while (line.firstChild) li.appendChild(line.firstChild);
    if (!li.childNodes.length) li.appendChild(document.createElement('br'));
    var L = prevList(line, tag);
    if (!L) { L = document.createElement(tag); line.parentNode.insertBefore(L, line); }
    L.appendChild(li); line.remove();
    var nx = L.nextElementSibling; if (nx && nx.tagName === tag) { while (nx.firstChild) L.appendChild(nx.firstChild); nx.remove(); }   // רשימות צמודות מתאחדות
    return li;
  }
  function fromLi(li) {   // יציאה מהרשימה: השורה חוזרת להיות פסקה רגילה במקומה
    var L = listOf(li), after = document.createElement(L.tagName), d = document.createElement('div');
    while (li.nextSibling) after.appendChild(li.nextSibling);
    while (li.firstChild) d.appendChild(li.firstChild);
    if (!d.childNodes.length) d.appendChild(document.createElement('br'));
    li.remove(); L.parentNode.insertBefore(d, L.nextSibling);
    if (after.children.length) L.parentNode.insertBefore(after, d.nextSibling);
    if (!L.children.length) L.remove();
  }
  function retag(L, tag) { if (L.tagName === tag) return L; var n = document.createElement(tag); while (L.firstChild) n.appendChild(L.firstChild); L.parentNode.replaceChild(n, L); return n; }
  window.kvToggleList = function (ed, kind) {
    var tag = kind === 'ol' ? 'OL' : 'UL', sel = getSelection();
    if (!sel.rangeCount || !ed.contains(sel.anchorNode)) { ed.focus(); var r0 = document.createRange(); r0.selectNodeContents(ed); r0.collapse(false); sel.removeAllRanges(); sel.addRange(r0); }
    var rg = sel.getRangeAt(0), s = document.createElement('span'), e = document.createElement('span');
    var re = rg.cloneRange(); re.collapse(false); re.insertNode(e); var rs = rg.cloneRange(); rs.collapse(true); rs.insertNode(s);
    if (!ed.textContent.replace(/\s/g, '') && !ed.querySelector('li')) { var d0 = document.createElement('div'); while (ed.firstChild) d0.appendChild(ed.firstChild); ed.appendChild(d0); }
    normalize(ed);
    function blank(L) { var c = L.cloneNode(true); [].slice.call(c.querySelectorAll('span')).forEach(function (x) { if (!x.textContent) x.remove(); }); return !c.textContent.replace(/[\s\u00a0]/g, ''); }
    var all = lines(ed), pick = all.filter(function (L) {
      if ((L.contains(s) || L.contains(e)) && blank(L) && L.tagName !== 'LI' && all.length > 1 && (L.childNodes.length <= 2)) return false;   // שורה ריקה שנוצרה רק מהסימון
      if (L.contains(s) || L.contains(e)) return true;
      return (s.compareDocumentPosition(L) & Node.DOCUMENT_POSITION_FOLLOWING) && (L.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    var allOn = pick.length && pick.every(function (L) { return L.tagName === 'LI' && listOf(L).tagName === tag; });
    if (allOn) pick.slice().reverse().forEach(fromLi);
    else pick.forEach(function (L) { if (L.tagName === 'LI') retag(listOf(L), tag); else toLi(L, tag); });
    mergeLists(ed);
    var r = document.createRange(); r.setStartAfter(s); r.setEndBefore(e);
    sel.removeAllRanges(); sel.addRange(r);
    [s, e].forEach(function (m) { var p = m.parentNode; m.remove(); if (p && p !== ed && p.tagName === 'DIV' && !p.childNodes.length) p.remove(); });
    mergeLists(ed);
    ed.focus(); ed.dispatchEvent(new Event('input', { bubbles: true }));
  };

  /* עורך הסיכום: כפתור "1." ליד הנקודות */
  var tb = document.getElementById('v4Tb');
  if (tb) {
    var ul = tb.querySelector('[data-cmd=insertUnorderedList]');
    if (ul) ul.insertAdjacentHTML('afterend', '<button type="button" data-cmd="insertOrderedList" title="רשימה ממוספרת">1.≡</button>');
    tb.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-cmd=insertUnorderedList],[data-cmd=insertOrderedList]'); if (!b) return;
      ev.stopImmediatePropagation(); ev.preventDefault();
      kvToggleList(document.getElementById('v4Ed'), b.dataset.cmd === 'insertOrderedList' ? 'ol' : 'ul');
    }, true);
  }
  /* עורך הפתקים */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-ncmd=insertUnorderedList],[data-ncmd=insertOrderedList]'); if (!b) return;
    var ed = document.getElementById('nxEB'); if (!ed) return;
    ev.stopImmediatePropagation(); ev.preventDefault();
    kvToggleList(ed, b.dataset.ncmd === 'insertOrderedList' ? 'ol' : 'ul');
  }, true);

  /* האם דף התוסף מול העיניים – בשביל החלון בסוף הזמן (דף הרקע בודק) */
  function vis() { try { KV.sset('pgVis', { v: !document.hidden, ts: Date.now() }); } catch (x) {} }
  document.addEventListener('visibilitychange', vis);
  if (window.KV && KV.HAS) { Otzaria.on('plugin.boot', function () { setTimeout(vis, 500); }); Otzaria.on('plugin.resumed', vis); }
})();
