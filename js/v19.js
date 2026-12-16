/* הספקים 1.1.4 – כפתורי הייצוא ל-Word: בלשונית "כל הסיכומים.docx" (חלון: כל ספר בנפרד / כולם בקובץ אחד, וגופן),
   ובכרטיס הלימוד "עדכן docx". כאן רק הכפתורים והחלון; הבונה והמסגרת נטענים רק בלחיצה – בלי עבודה ובלי זיכרון בפתיחת התוסף. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function say(t) { if (window.toast) toast(t); }
  var FONTS = ['FrankRuehl', 'David', 'Narkisim', 'Miriam', 'Arial', 'Noto Sans Hebrew', 'Segoe UI'];
  var FONT = 'FrankRuehl', FONT_KEY = 'docxFont', ALL_NAME = 'כל הסיכומים';
  KV.sget(FONT_KEY).then(function (f) { if (FONTS.indexOf(f) > -1) FONT = f; }).catch(function () {});
  window.kvDocxFont = function () { return FONT; };

  /* טעינה לפי צורך – כמו הלוחות (js/luach.js) */
  var loading = null;
  function script(src) {
    return new Promise(function (resolve, reject) {
      var n = document.createElement('script'), t = setTimeout(function () { n.onload = n.onerror = null; reject(new Error('timeout ' + src)); }, 15000);
      n.onload = function () { clearTimeout(t); resolve(); }; n.onerror = function () { clearTimeout(t); reject(new Error('load ' + src)); };
      n.src = src; document.head.appendChild(n);
    });
  }
  function need() {
    if (window.kvDocx) return Promise.resolve(window.kvDocx);
    if (!loading) loading = Promise.all([script('js/v19frame.js'), script('js/v19docx.js')]).then(function () { if (!window.kvDocx) throw new Error('kvDocx'); return window.kvDocx; }).catch(function (e) { loading = null; throw e; });
    return loading;
  }
  function go(fn, arg) { need().then(function (k) { return k[fn](arg); }).catch(function () { say('הייצוא לא נטען – נסה שוב'); }); }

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
    var S = window.kvSummaries ? kvSummaries() : {};   // רק הלימוד הפתוח
    row.hidden = !(S[it.id] || []).some(function (s) { return s && s.t; });
  };
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-v19go]');
    if (g) { e.preventDefault(); e.stopPropagation(); $('v19Ov').classList.remove('on'); go(g.dataset.v19go === 'one' ? 'exportCombined' : 'exportAll'); return; }
    var b = e.target.closest && e.target.closest('.v19docx'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.v19 === 'all') dialog(); else go('exportItem', window.kvCardItem ? kvCardItem() : null);
  }, true);
})();
