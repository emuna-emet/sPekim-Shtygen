/* הספקים 1.1 – שעון גם מחוץ לספר: כפתור בלימוד לפי זמן (ברשימה ובכרטיס הקניין). השעון לא נקשר לספר ולא נעצר במעבר בין ספרים */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function byId(id) { return (window.items || []).find(function (x) { return x.id === id; }); }
  function isTimeIt(it) { return !!it && !it.prayer && it.id !== 'po' && !!(it.time || (it.cfg && /לפי זמן/.test(it.cfg.plan || ''))); }
  function minsOf(it) { return +(it.cfg && it.cfg.mins) || +(String(it.sub || '').match(/(\d+) דקות/) || [0, 20])[1] || 20; }
  function mm(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  var CLK = '<svg class="v18ic" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2h4M12 2v3M19 5l1.5 1.5"/></svg>';

  /* ---------- מצב השעון (השעון עצמו – בדף הרקע; כאן רק מציגים) ---------- */
  var T = null;
  function mine(it) { return T && it && T.id === it.id && (T.endAt || T.paused) ? T : null; }
  function leftOf(t) { return t.endAt ? (t.endAt - Date.now()) / 1000 : t.paused / 1000; }
  function stOf(it) { var t = mine(it); return !t ? 'off' : t.endAt ? 'run' : 'pau'; }
  async function load() { try { T = await SPK.getTimer(); } catch (e) {} paint(); }

  /* kind: icon – ליד "פתח באוצריא" · wide – לימוד מחוץ לתוכנה (אין כפתור פתיחה) · card – בכרטיס */
  function inner(it, kind) {
    var st = stOf(it), t = mine(it), tm = t ? '<span class="v18t">' + mm(leftOf(t)) + '</span>' : '';
    var tip = st === 'run' ? 'השהה' : st === 'pau' ? 'המשך' : 'הפעל שעון (' + minsOf(it) + ' דק\') – גם בלי ספר';
    var face = st === 'run' ? '⏸ ' + tm : st === 'pau' ? '▶ ' + (kind === 'icon' ? '' : 'המשך · ') + tm
      : kind === 'icon' ? CLK : CLK + 'הפעל שעון' + (kind === 'card' ? ' · ' + minsOf(it) + ' דק\'' : '');
    return '<button type="button" class="' + (kind === 'icon' ? 'v18i' : 'btn v18b') + ' ' + st + '" data-clk title="' + esc(tip) + '">' + face + '</button>' +
      (st !== 'off' ? '<button type="button" class="v18stop" data-clkstop>עצור</button>' : '');
  }
  function wrap(it, kind) { return '<span class="v18w" data-id="' + esc(it.id) + '" data-kind="' + kind + '" data-st="' + stOf(it) + '">' + inner(it, kind) + '</span>'; }
  /* בכל שנייה מתעדכן רק הזמן; הכפתורים נבנים מחדש רק כשהמצב משתנה – אחרת לחיצה באמצע נבלעת */
  function paint() {
    document.querySelectorAll('.v18w').forEach(function (w) {
      var it = byId(w.dataset.id); if (!it) return;
      var st = stOf(it);
      if (w.dataset.st !== st) { w.dataset.st = st; w.innerHTML = inner(it, w.dataset.kind); return; }
      var t = mine(it), s = w.querySelector('.v18t'); if (t && s) s.textContent = mm(leftOf(t));
    });
  }

  /* ---------- ברשימה ---------- */
  function decorate() {
    document.querySelectorAll('#list .item[data-id]').forEach(function (row) {
      if (row.querySelector('.v18w')) return;
      var it = byId(row.dataset.id), acts = row.querySelector('.acts'); if (!acts || !isTimeIt(it)) return;
      var open = acts.querySelector('.open');
      if (open) open.insertAdjacentHTML('beforebegin', wrap(it, 'icon'));
      else acts.insertAdjacentHTML('beforeend', wrap(it, 'wide'));
    });
  }
  if ($('list')) { new MutationObserver(decorate).observe($('list'), { childList: true, subtree: true }); decorate(); }

  /* ---------- בכרטיס הקניין ---------- */
  var IO = $('itemOv');
  function cardBtn() {
    var old = IO.querySelector('.mf .v18w'); if (old) old.remove();
    if (!IO.classList.contains('on')) return;
    var it = window.kvCardItem ? kvCardItem() : null; if (!isTimeIt(it)) return;
    var sum = $('itSum'); if (sum) sum.insertAdjacentHTML('beforebegin', wrap(it, 'card'));
  }
  if (IO) new MutationObserver(function () { setTimeout(cardBtn, 30); }).observe(IO, { attributes: true, attributeFilter: ['class'] });
  /* שינוי תוכנית / דקות בכרטיס – הכפתור מתעדכן */
  if ($('itPlan')) new MutationObserver(function () { if (IO.classList.contains('on')) setTimeout(cardBtn, 30); }).observe($('itPlan'), { childList: true });

  /* ---------- לחיצות ---------- */
  var busy = false;
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('.v18w [data-clk], .v18w [data-clkstop]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); if (busy) return;
    var it = byId(b.closest('.v18w').dataset.id); if (!it) return;
    busy = true;
    try {
      T = await SPK.getTimer();
      var t = mine(it);
      if (b.hasAttribute('data-clkstop')) { if (window.kvStopTimer) await kvStopTimer(); else await SPK.stopTimer(); T = null; toast('השעון נעצר'); }
      else if (t && t.endAt) { T = await SPK.timerPause(false, t); toast('השעון הושהה'); }
      else if (t && t.paused) { T = await SPK.timerStart(undefined, t); toast('השעון ממשיך'); }
      else {
        var other = T && (T.endAt || T.paused) ? T : null, n = minsOf(it), now = Date.now();
        T = await SPK.setTimer({ id: it.id, title: it.title, startAt: now, endAt: now + n * 60000, book: null, free: true });
        toast(other && other.title && other.id !== it.id ? 'השעון של "' + other.title + '" הוחלף · ' + n + ' דקות ל"' + it.title + '"' : 'השעון פועל · ' + n + ' דקות');
      }
    } catch (x) { toast('לא הצלחתי להפעיל את השעון – נסה שוב'); }
    finally { busy = false; paint(); }
  }, true);

  /* ---------- טיק: הזמן כל שנייה; מצב מהאחסון כל 5 שניות (השהיה / סיום מהסרגל של אוצריא) ---------- */
  var n5 = 0;
  setInterval(function () {
    if (document.hidden) return;
    if (T && T.endAt && T.endAt <= Date.now() && !KV.HAS) { var done = T; T = null; SPK.stopTimer(); localEnd(done); }   // מחוץ לאוצריא (תצוגה מקדימה) אין דף רקע
    if (++n5 >= 5 || (T && T.endAt && T.endAt <= Date.now())) { n5 = 0; load(); } else paint();
  }, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  if (KV.HAS) Otzaria.on('plugin.resumed', load);
  load();

  /* בתוך אוצריא – הצליל וההודעה באים מדף הרקע (bg.js). כאן רק לתצוגה המקדימה בדפדפן */
  function localEnd(t) {
    if (t.free && window.joy) joy();
    var o = $('v18End'); if (!o) { o = document.createElement('div'); o.id = 'v18End'; o.className = 'v18end'; document.body.appendChild(o); }
    o.innerHTML = '<b>נגמר הזמן !</b>אבל אין לחץ... כל המוסיף מוסיפים לו 🤩'; o.classList.add('on'); setTimeout(function () { o.classList.remove('on'); }, 5000);
  }
})();
