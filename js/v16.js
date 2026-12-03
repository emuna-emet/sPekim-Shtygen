/* הספקים 1.0 – מזדמן ותפילות בלי ציון, דף טעינה, סיכום שומר עיצוב, מפרשים רק בתנ"ך, ליקוטי מוהר"ן */
(function () {
  'use strict';
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function isPr(it) { return it && (it.prayer || it.id === 'pr' || it.id === 'po'); }
  function isM(it, ds) { return (window.kvTypeOn ? kvTypeOn(it, ds) : (it.t || 'k')) === 'm'; }

  /* ---------- דף טעינה לבן עד שהתוסף מוכן ---------- */
  function unload() { var l = document.getElementById('v16Load'); if (l) { l.classList.add('out'); setTimeout(function () { l.remove(); }, 250); } }
  Promise.all([window.kvBoot, window.kvNxBoot, window.kvHomeBoot, window.kvV4Boot, window.kvV7Boot]).then(unload).catch(function () {
    var l = document.getElementById('v16Load'); if (!l) return;
    l.textContent = 'לא ניתן לטעון את נתוני התוסף. סגור ופתח שוב כדי לנסות מחדש.';
    l.setAttribute('role', 'alert'); l.style.padding = '24px';
  });

  /* ---------- 1.0: חוות דעת ודיווח על בעיה – נשלח ישירות למייל של המפתח דרך מערכת המשוב של אוצריא ---------- */
  var DEV_MAIL = 'or.alfasi10@gmail.com', VER = '1.0.0';
  var FO = document.createElement('div'); FO.className = 'ov'; FO.id = 'v1FbOv';
  FO.innerHTML = '<div class="modal" style="width:min(480px,100%)"><div class="mh"><b id="v1FbT"></b><span class="sp"></span><button class="ib" data-v1fbx="1"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<div class="mb"><div class="seg v1fbk"><button data-fbk="opinion">חוות דעת</button><button data-fbk="bug">דיווח על בעיה</button><button data-fbk="idea">הצעה לשיפור</button></div>' +
    '<div class="hint" id="v1FbH" style="margin:10px 0 6px"></div><textarea id="v1FbTx" rows="6" style="width:100%;resize:vertical;font:inherit;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:inherit"></textarea>' +
    '<input id="v1FbMail" type="email" placeholder="המייל שלך לתשובה (לא חובה)" style="width:100%;margin-top:8px;font:inherit;padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:inherit">' +
    '<div class="hint" style="margin-top:6px">בלחיצה על "המשך למייל" תיפתח תוכנת המייל שלך עם ההודעה מוכנה (כולל גרסת התוסף) – נשאר רק ללחוץ "שלח".</div></div>' +
    '<div class="mf"><span class="sp"></span><button class="btn" data-v1fbx="1">ביטול</button><button class="btn pri" id="v1FbGo">המשך למייל ✉</button></div></div>';
  document.body.appendChild(FO);
  var fbKind = 'opinion', fbFrom = '';
  var FBH = { opinion: 'איך התוסף משרת אותך? מה עוזר, ומה פחות?', bug: 'מה קרה? מה ציפית שיקרה? (למשל: לחצתי על… וקרה…)', idea: 'מה היה עוזר לך בלימוד? כל רעיון יתקבל בשמחה.' };
  function fbSetKind(k) { fbKind = k; FO.querySelectorAll('[data-fbk]').forEach(function (b) { b.classList.toggle('on', b.dataset.fbk === k); }); document.getElementById('v1FbH').textContent = FBH[k]; document.getElementById('v1FbT').textContent = k === 'bug' ? 'דיווח על בעיה' : k === 'idea' ? 'הצעה לשיפור' : 'תן חוות דעת'; }
  window.kvFeedback = function (kind, from) { fbFrom = from || ''; fbSetKind(kind || 'opinion'); document.getElementById('v1FbTx').value = ''; FO.classList.add('on'); setTimeout(function () { document.getElementById('v1FbTx').focus(); }, 50); };
  FO.addEventListener('click', async function (e) {
    var k = e.target.closest('[data-fbk]'); if (k) { fbSetKind(k.dataset.fbk); return; }
    if (e.target === FO || e.target.closest('[data-v1fbx]')) { FO.classList.remove('on'); return; }
    if (!e.target.closest('#v1FbGo')) return;
    var tx = document.getElementById('v1FbTx').value.trim(), ml = document.getElementById('v1FbMail').value.trim();
    if (!tx) { toast('כתוב כמה מילים'); return; }
    var kindName = { opinion: 'חוות דעת', bug: 'דיווח על בעיה', idea: 'הצעה לשיפור' }[fbKind];
    var body = kindName + '\n\n' + tx + '\n\n---\n' + (ml ? 'מייל לתשובה: ' + ml + '\n' : '') + 'גרסת התוסף: ' + VER + (fbFrom ? '\nנשלח מ: ' + fbFrom : '') + '\nתאריך: ' + new Date().toLocaleString('he-IL');
    var go = document.getElementById('v1FbGo'); go.disabled = true; go.textContent = 'פותח…';
    var r = window.KV && KV.HAS ? await KV.call('feedback.sendEmail', { to: DEV_MAIL, subject: 'הספקים ' + VER + ' – ' + kindName, body: body }) : { success: false, error: { message: 'רק בתוך אוצריא' } };
    go.disabled = false; go.textContent = 'המשך למייל ✉';
    if (r && r.success) { FO.classList.remove('on'); toast('נפתח חלון מייל עם ההודעה – לחץ שם "שלח". תודה רבה!'); }
    else toast('לא הצלחתי לפתוח את המייל' + (r && r.error && r.error.message ? ' (' + r.error.message + ')' : '') + ' – אפשר לכתוב ישירות ל־' + DEV_MAIL);
  });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-feedback]'); if (!b) return; e.preventDefault(); kvFeedback(b.dataset.feedback, b.dataset.from || ''); });

  /* ---------- ברשימה: מזדמן ותפילות – בלי אחוז; לתפילות – בלי תגית קבוע/מזדמן ---------- */
  function deco() {
    var ds = window.kvViewDs || iso(new Date());
    document.querySelectorAll('#list .item[data-id]').forEach(function (row) {
      var it = items.find(function (x) { return x.id === row.dataset.id; }); if (!it) return;
      var pc = row.querySelector('.pct'); if (pc) pc.style.display = isPr(it) || isM(it, ds) ? 'none' : '';
      if (isPr(it)) { var tg = row.querySelector('.cat.tk'); if (tg) tg.remove(); }
    });
  }
  new MutationObserver(function () { deco(); }).observe(document.getElementById('list'), { childList: true });

  /* ---------- כרטיס של לימוד מזדמן – בלי ציון ---------- */
  var IO = document.getElementById('itemOv');
  if (IO) new MutationObserver(function () {
    if (!IO.classList.contains('on')) return;
    setTimeout(function () { var it = window.kvCardItem ? kvCardItem() : null; IO.classList.toggle('v16m', !!it && isM(it, iso(new Date()))); }, 50);
  }).observe(IO, { attributes: true, attributeFilter: ['class'] });

  /* ---------- מפרשים – רק בתנ"ך ובמקרא; בשאר הספרים בוחרים מפרש בתוך הספר ---------- */
  Object.keys(SPEC).forEach(function (c) { if (c === 'תנ"ך' || c === 'פרשת השבוע') return; (SPEC[c] || []).forEach(function (b) { delete b.c; }); });
  /* ליקוטי מוהר"ן – גם תורה ליום */
  (SPEC['חסידות'] || []).forEach(function (b) { if (b.n === 'ליקוטי מוהר"ן' && b.p.indexOf('תורה ליום') < 0) b.p.splice(1, 0, 'תורה ליום'); });

  /* ---------- סיכום חדש שומר את העיצוב (הדגשה, ציטוט, רשימות) ---------- */
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#approve')) return;
    var ed = document.getElementById('v4Ed'), it = window.curItem; if (!ed || !it) return;
    var html = ed.innerHTML, id = it.id, n0 = (summaries[id] || []).length;
    setTimeout(function () {
      var a = summaries[id] || []; if (a.length <= n0) return;
      var x = a[a.length - 1]; if (x && !x.html && /<(b|strong|i|em|u|blockquote|ul|ol|font)\b/i.test(html)) { x.html = window.kvSumHtml ? kvSumHtml(html) : html; if (window.kvSave) kvSave(); }
    }, 400);
  }, true);

  /* ---------- תפילה לפני ואחרי הלימוד – חלק קבוע מהתוסף, לא אפשרות בחירה; שלוש התפילות כשורה אחת ---------- */
  function fixPrayer(root) {
    var cb = root.querySelector('#prOn'); if (cb) { var lb = cb.closest('label'); if (lb) lb.outerHTML = '<div class="bt"><b>תפילה לפני הלימוד</b> <span class="sub" style="margin:0">– חלק קבוע מהתוסף</span></div>'; }
    root.querySelectorAll('.orow').forEach(function (r) { var l = r.querySelector('.ol'); if (l && l.textContent === 'קבועות') { var c = r.querySelector('.bchips'); if (c) c.outerHTML = '<span>תפילת רבי נחוניא בן הקנה · הריני מקשר עצמי · תפילת ר"י</span>'; } });
  }
  var _sr = window.suRender;
  window.suRender = function () { su.prOn = true; var r = _sr.apply(this, arguments); fixPrayer(document.getElementById('suIn')); masCombo(document.getElementById('suIn')); recLT(document.getElementById('suIn'));
    var w = su.wz, bk = document.getElementById('suBack'); if (w && su.step === 1 && bk) bk.style.visibility = (w.m !== 'k' || w.i > 0) ? 'visible' : 'hidden';   /* כפתור חזרה בבניית התוכנית */
    return r; };

  /* ---------- בסוף בניית התוכנית: להתחיל ממחר? ---------- */
  function tmr() { var d = new Date(); d.setDate(d.getDate() + 1); return iso(d); }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#suNext') || !su.wz || su.step !== 2) return;
    e.stopImmediatePropagation(); e.preventDefault();
    var o = document.getElementById('v16Start'); if (!o) { o = document.createElement('div'); o.className = 'ov'; o.id = 'v16Start'; document.body.appendChild(o); }
    o.innerHTML = '<div class="modal v13askm"><div class="mb"><h3>להתחיל את הלימוד ממחר?</h3><div class="v13row"><button class="btn pri" data-st="t">כן</button><button class="btn" data-st="d">לא, מהיום</button></div></div></div>';
    o.classList.add('on');
    o.onclick = function (ev) {
      var b = ev.target.closest('[data-st]'); if (!b) return; o.classList.remove('on');
      var fromT = b.dataset.st === 't', nx = document.getElementById('suNext'); su.wz = null;
      if (nx.onclick) nx.onclick.call(nx);   // שמירת התוכנית כרגיל
      setTimeout(function () {
        var today = document.querySelector('.tab[data-v=today]'); if (today) today.click();
        if (fromT) {   // מתחילים מחר – רואים כבר עכשיו איך ייראה הלימוד של מחר (בלי אפשרות לסמן)
          var t = tmr(); items.forEach(function (it) { it.created = t; }); if (window.kvSave) kvSave();
          window.kvViewDs = t; if (window.render) render(); toast('הלימוד מתחיל מחר – כך ייראה הלימוד של מחר');
        }
      }, 400);
    };
  }, true);
  /* יום עתידי – רואים, אבל לא מסמנים */
  new MutationObserver(function () { document.body.classList.toggle('v16fut', !!(window.kvViewDs && window.kvViewDs > iso(new Date()))); }).observe(document.getElementById('list'), { childList: true });
  /* תיאור השורה אחרי בחירת ספר בחיפוש בכרטיס */
  function ovrAll() { (window.items || []).forEach(function (it) { if (it.c && it.n && it.cfg && window.subText) { var ns = kvOvrSub(it, subText(it.c, it.n, it.cfg)); if (ns !== it.sub) it.sub = ns; } }); }
  var _rnd = window.render; if (_rnd) window.render = function () { try { ovrAll(); } catch (e) {} return _rnd.apply(this, arguments); };
  /* בחירת ספר/מסכת בלבד – בלי לבחור מראש דף/פרק/סימן (ההמשך נקבע ב"סיימתי כאן") */
  var NOPOS = { 'גמרא': ['daf'], 'משנה': ['from'], 'תנ"ך': ['chap'], 'הלכה': ['from'] };
  Object.keys(NOPOS).forEach(function (c) { (SPEC[c] || []).forEach(function (b) { if (!b.x || b.n === 'רמב"ם') return; b.x = b.x.filter(function (f) { return NOPOS[c].indexOf(f.k) < 0; }); }); });
  /* בחירת מסכת – מקלידים את השם ובוחרים מהרשימה (במקום גלילה) */
  function masCombo(root) {
    if (!root) return;
    root.querySelectorAll('select[data-ex="mas"]').forEach(function (sel) {
      if (sel.dataset.v16cb) return; sel.dataset.v16cb = '1'; sel.style.display = 'none';
      var opts = [].map.call(sel.options, function (o) { return o.value; });
      var box = document.createElement('span'); box.className = 'v16cb';
      box.innerHTML = '<input type="text" class="v16cbi" autocomplete="off" placeholder="הקלד שם מסכת..."><div class="v16cbl" hidden></div>';
      sel.after(box);
      var inp = box.querySelector('input'), list = box.querySelector('.v16cbl'); inp.value = sel.value;
      function draw() {
        var q = inp.value.trim().replace(/["'״׳]/g, ''), m = opts.filter(function (o) { return !q || o.replace(/["'״׳]/g, '').indexOf(q) > -1; });
        list.innerHTML = m.length ? m.map(function (o) { return '<button type="button" data-v16o="' + o.replace(/"/g, '&quot;') + '">' + o + '</button>'; }).join('') : '<div class="v16cbn">לא נמצאה מסכת</div>';
        list.hidden = false;
      }
      inp.addEventListener('focus', function () { inp.select(); draw(); });
      inp.addEventListener('input', draw);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var f = list.querySelector('[data-v16o]'); if (f) { e.preventDefault(); f.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); } } if (e.key === 'Escape') { inp.value = sel.value; list.hidden = true; inp.blur(); } });
      inp.addEventListener('blur', function () { setTimeout(function () { list.hidden = true; inp.value = sel.value; }, 120); });
      list.addEventListener('mousedown', function (e) { var b = e.target.closest('[data-v16o]'); if (!b) return; e.preventDefault(); sel.value = b.dataset.v16o; inp.value = sel.value; list.hidden = true; sel.dispatchEvent(new Event('change', { bubbles: true })); inp.blur(); });
    });
  }
  /* ליקוטי תפילות – מומלץ */
  function recLT(root) { if (!root) return; root.querySelectorAll('.bopt > .bt b').forEach(function (b) { if (b.textContent === 'ליקוטי תפילות' && !b.querySelector('.v16rec')) b.insertAdjacentHTML('beforeend', '<span class="v16rec"> - מומלץ</span>'); }); }
})();
