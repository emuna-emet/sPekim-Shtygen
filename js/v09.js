/* הספקים 0.6.7 – שולחן ערוך בשנה לפי סעיפים: מעבר מהתוכנית הישנה, וטבלת חלוקה בכרטיס */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var NEW = 'בשנה – לפי סעיפים', OLD = { 'אורח חיים בשנה': 'אורח חיים', 'כל השולחן ערוך בשנה': 'כל השולחן ערוך' };

  /* לימוד שיושב על התוכנית הישנה – עובר לחדשה, ממשיך מהמקום שבו אתה עומד, שנה חדשה מהיום */
  function migrate() {
    var ch = false;
    items.forEach(function (it) {
      var cf = it.cfg; if (!cf || it.n !== 'שולחן ערוך' || !OLD[cf.plan]) return;
      var p = it._p && !it._p.error && it._p.b ? it._p : null;
      cf.yFromPos = it.fin && it.fin.b ? { b: it.fin.b, s: it.fin.i + 1 } : (p ? { b: p.b, s: p.s } : null);
      cf.ex = cf.ex || {}; cf.ex.ch = OLD[cf.plan]; cf.plan = NEW;
      delete cf.yStart; delete cf.yFrom;
      it.sub = subText(it.c, it.n, cf); ch = true;
    });
    if (ch) { kvSave && kvSave(); if (window.kvRefreshLabels) kvRefreshLabels(); toast('השולחן ערוך עבר לחלוקה החדשה לפי סעיפים – ממשיך מהמקום שבו אתה עומד'); }
  }
  /* בחירה מחדש של התוכנית בכרטיס – מתחילים חלוקה חדשה מהיום */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#itPlan [data-itplan]'); if (!t) return;
    var it = window.kvCardItem ? kvCardItem() : null; if (!it || !it.cfg) return;
    if (/לפי סעיפים/.test(t.dataset.itplan)) { delete it.cfg.yStart; delete it.cfg.yFrom; delete it.cfg.yFromPos; }
  }, true);

  /* בכרטיס: כמה סעיפים ליום, וטבלה לכל חלק (לימוד רגיל א'–ה') */
  var itPlan = $('itPlan');
  async function info() {
    var it = window.kvCardItem ? kvCardItem() : null; if (!it || !it.cfg || !/לפי סעיפים/.test(it.cfg.plan || '') || $('v9Info')) return;
    itPlan.insertAdjacentHTML('beforeend', '<div class="orow" id="v9Info" style="display:block"><span class="sub" style="margin:0">מחשב את החלוקה...</span></div>');
    var yi = window.kvYbInfo ? await kvYbInfo(it) : null, cnt = window.kvSACounts ? await kvSACounts() : {};
    var box = $('v9Info'); if (!box) return;
    box.innerHTML = (yi ? '<b>בערך ' + Math.round(yi.per) + ' סעיפים ליום</b> <span class="sub" style="margin:0">(לפי הימים שבחרת)</span>' : '') + table(cnt);
  }
  function actDays(years, days) { var d0 = new Date(), n = 0; for (var i = 0; i < 365 * years; i++) { var d = new Date(d0); d.setDate(d0.getDate() + i); if ((days || [1, 1, 1, 1, 1, 0, 0])[d.getDay()]) n++; } return n; }
  /* טבלה: כל חלק בנפרד וכולם ביחד – כמה סעיפים ליום בלימוד רגיל א'–ה', בשנה ובשלוש שנים */
  function table(cnt) {
    var a1 = actDays(1), a3 = actDays(3), tot = 0;
    var rows = [['אורח חיים', 'שולחן ערוך אורח חיים'], ['יורה דעה', 'שולחן ערוך יורה דעה'], ['אבן העזר', 'שולחן ערוך אבן העזר'], ['חושן משפט', 'שולחן ערוך חושן משפט']];
    var tr = rows.map(function (r) { var n = cnt[r[1]]; if (n) tot += n; return '<tr><td>' + r[0] + '</td><td>' + (n ? n.toLocaleString('he') : '—') + '</td><td>' + (n ? Math.round(n / a1) : '—') + '</td><td>' + (n ? Math.round(n / a3) : '—') + '</td></tr>'; }).join('');
    return '<table class="v9tbl"><tr><th>חלק</th><th>סעיפים</th><th>ליום – שנה</th><th>ליום – 3 שנים</th></tr>' + tr +
      '<tr class="all"><td>כל השולחן ערוך</td><td>' + (tot ? tot.toLocaleString('he') : '—') + '</td><td>' + (tot ? Math.round(tot / a1) : '—') + '</td><td>' + (tot ? Math.round(tot / a3) : '—') + '</td></tr></table>' +
      '<div class="hint" style="margin-top:4px">נספר מהספרייה שלך · לימוד רגיל א\'–ה\' (' + a1 + ' ימים בשנה)</div>';
  }
  // 0.6.9: הטבלה האוטומטית הוחלפה בכפתור "חשב" (v10.js)

  if (KV.HAS) Otzaria.on('plugin.boot', function () { setTimeout(migrate, 3500); });
  else setTimeout(migrate, 3500);
})();
