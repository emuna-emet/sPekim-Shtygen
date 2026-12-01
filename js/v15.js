/* הספקים 0.6.12 – הדבקה בעורכים, חלון לא נסגר כשמסמנים טקסט ויוצאים ממנו, כפתור הכולל גם בהספק היומי */
(function () {
  'use strict';
  /* ---------- סימון טקסט שיוצא מהחלון – לא סוגר את החלון ---------- */
  var downOn = null;
  window.addEventListener('mousedown', function (e) { downOn = e.target; }, true);
  window.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.classList || !t.classList.contains('ov')) return;
    if (downOn !== t) { e.stopImmediatePropagation(); e.preventDefault(); }   // הלחיצה התחילה בתוך החלון – זה סימון, לא סגירה
  }, true);

  /* ---------- Ctrl+V בעורך הסיכום והפתקים – גם כשהמקש לא מגיע כהדבקה רגילה ---------- */
  var pasted = false;
  document.addEventListener('paste', function () { pasted = true; }, true);
  document.addEventListener('keydown', function (e) {
    var ed = e.target.closest && e.target.closest('#v4Ed, #nxEB, [contenteditable="true"]'); if (!ed) return;
    var isV = (e.ctrlKey || e.metaKey) && (e.code === 'KeyV' || e.key === 'v' || e.key === 'V' || e.key === 'ה'), isIns = e.shiftKey && e.key === 'Insert';
    if (!isV && !isIns) return;
    pasted = false;
    setTimeout(function () {
      if (pasted || !navigator.clipboard || !navigator.clipboard.readText) return;
      navigator.clipboard.readText().then(function (t) { if (t) { ed.focus(); document.execCommand('insertText', false, t); } }).catch(function () {});
    }, 120);
  }, true);

  /* ---------- כפתור הכניסה והיציאה מהכולל – גם בלשונית "ההספק היומי" ---------- */
  function moveK() {
    var kb = document.querySelector('.nx-kside'); if (!kb) return;
    var v = document.querySelector('.view.on'); if (!v || (v.id !== 'v-today' && v.id !== 'v-board')) return;
    if (kb.parentNode !== v) v.insertBefore(kb, v.firstChild);
  }
  document.querySelector('.tabs').addEventListener('click', function () { setTimeout(moveK, 0); });
  setTimeout(moveK, 1500);
  if (window.KV && KV.HAS) Otzaria.on('plugin.boot', function () { setTimeout(moveK, 2500); });
})();

/* מי שהיה על "סימון אישי" עובר לתוכנית "התקדמות אישית" */
(function () {
  'use strict';
  function migrate() {
    var ch = false;
    items.forEach(function (it) { if (it.kind === 'mine') { it.kind = 'ch'; if (it.cfg) { it.cfg.plan = 'התקדמות אישית'; if (it.c && window.subText) it.sub = subText(it.c, it.n, it.cfg); } ch = true; } });
    if (ch && window.kvSave) { kvSave(); if (window.render) render(); }
  }
  if (window.KV && KV.HAS) Otzaria.on('plugin.boot', function () { setTimeout(migrate, 3000); }); else setTimeout(migrate, 3000);
  // "חלוקה ומקום" מוצג בתוך "ספר ותוכנית" – בעיצוב בלבד (css/v07.css)
})();
