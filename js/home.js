/* הספקים – דף הבית: פתקים, כפתור הכולל בצד, הדרכה בסגנון אוצריא, "מקרא" */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function nc(t) { return String(t == null ? '' : t).replace(/[,،]\s*(\n|$)/g, '$1'); }   // בלי פסיקים בסוף שורה
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ---------- "פרשת השבוע" ← "מקרא" ---------- */
  LABEL['פרשת השבוע'] = 'מקרא';
  CATDESC['פרשת השבוע'] = 'פרשת השבוע, מבראשית על הסדר, או ממיקום אישי';
  var MK = SPEC['פרשת השבוע'][0];
  MK.n = 'חומש עם מפרש';
  MK.p = ['לסיים את המפרש על הפרשה בכל שבוע', 'על הסדר מבראשית – כמות ליום', 'על הסדר מבראשית – ' + TIME, 'מיקום אישי – ממשיך מהמקום שסימנתי'];
  MK.x.forEach(function (f) { if (f.k === 'comm') f.o = ['רש"י', 'רמב"ן', 'אור החיים', 'כלי יקר', 'ספורנו', 'אבן עזרא', 'גר"א', 'תרגום אונקלוס', 'בעל הטורים']; if (f.k === 'perday') f.show = ['כמות', 'מיקום אישי']; });
  var _planSpec = window.planSpec;
  window.planSpec = function (it) {   // "מיקום אישי" = מבראשית על הסדר, והמקום נקבע ב"סיימתי כאן" / "איפה אני עומד"
    if (it && it.c === 'פרשת השבוע' && it.cfg && /מיקום אישי/.test(it.cfg.plan || '')) { var c2 = JSON.parse(JSON.stringify(it)); c2.cfg.plan = 'על הסדר מבראשית – כמות ליום'; return _planSpec(c2); }
    return _planSpec(it);
  };
  document.querySelectorAll('#list .cat').forEach(function (c) { if (c.textContent === 'פרשת השבוע') c.textContent = 'מקרא'; });

  /* ---------- לשונית "דף הבית" ---------- */
  var bt = document.querySelector('.tab[data-v=board]'); if (bt) bt.textContent = 'דף הבית';
  var sec = $('v-board');
  // כפתור הכולל – בשוליים הימניים, מחוץ לעמודה
  var kb = sec.querySelector('.nx-kbox'); if (kb) { kb.className = 'nx-kside'; sec.insertBefore(kb, sec.firstChild); }   // בצד ימין, תלוי באוויר – בלי מסגרת
  // פתקים במקום שבו עמד הכפתור
  var nb = document.createElement('div'); nb.id = 'nxNotes';
  sec.insertBefore(nb, $('nxMus').nextSibling);

  var D = { notes: [], seenWelcome: false, tourDone: false, shabbatFor: null, ver: null };
  async function loadD() { var v = await KV.sget('home'); if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { D[k] = v[k]; });
    var seen = {}, n0 = D.notes.length; D.notes = D.notes.filter(function (x) { var k = x.kind === 'user' ? x.id : (x.kind === 'ash' ? 'ash' : x.kind === 'week' ? x.id : x.kind + '|' + x.t + '|' + x.b); if (seen[k]) return false; seen[k] = 1; return true; });   // ניקוי פתקים כפולים
    if (D.notes.length !== n0) saveD(); }
  function dedupe() {   // מכל פתק מערכת – אחד בלבד; "מה חדש" – רק של הגרסה האחרונה
    var seen = {}, n0 = D.notes.length;
    D.notes = D.notes.filter(function (x) { var k = x.kind === 'user' || x.kind === 'week' ? x.id : (x.kind === 'update' || x.kind === 'ash' || x.kind === 'welcome' || x.kind === 'shabbat' || x.kind === 'rev' ? x.kind : x.kind + '|' + x.t + '|' + x.b); if (seen[k]) return false; seen[k] = 1; return true; });
    return D.notes.length !== n0;
  }
  function saveD() { dedupe(); KV.sset('home', D); }
  var VER = '0.9.1';
  function sysNote(kind, title, body, actions) { return { id: kind + '-' + Date.now(), kind: kind, t: title, b: body, a: actions || [], ts: Date.now() }; }

  function parashaName(d, il) { try { var w = KV.parasha.weekParasha(d, il); return w && w.idx ? KV.parasha.name(w.idx) : ''; } catch (e) { return ''; } }
  function ilOf() { var m = items.find(function (x) { return x.c === 'פרשת השבוע'; }); return !(m && m.cfg && m.cfg.ex && m.cfg.ex.loc === 'חו"ל'); }
  /* זמנים לפי לוח הזמנים של אוצריא: לילה = 20 דקות אחרי השקיעה; בוקר (כשנצטרך) = 9:00 */
  var MORNING = '09:00', nightCache = {};
  async function nightStart(d) {   // מחזיר דקות מחצות
    var k = iso(d); if (nightCache[k] != null) return nightCache[k];
    var m = 19 * 60;
    try { var r = await KV.call('calendar.getDailyTimes', { date: k }); var ss = r && r.success && r.data && r.data.sunset;
      if (ss && /^\d{1,2}:\d{2}/.test(ss)) { var a = ss.split(':'); m = +a[0] * 60 + +a[1] + 20; } } catch (e) {}
    return (nightCache[k] = m);
  }
  window.kvNightStart = nightStart; window.kvMorning = MORNING;
  async function ensureSystemNotes() {
    var now = new Date(), changed = false, satNight = now.getDay() === 6 ? await nightStart(now) : 0;
    if (!D.seenWelcome) {
      D.notes.unshift(sysNote('welcome', 'ברוך הבא להספקים', 'כאן דף הבית שלך: המאמר, הפתקים, הלוח החודשי וכפתור הכולל.\nרוצה סיור קצר שמראה מה כל כפתור עושה?', [{ l: 'סיור בתוסף', go: 'tour' }]));
      D.seenWelcome = true; D.ver = VER; changed = true;
    } else if (D.ver !== VER) {
      D.notes.unshift(sysNote('update', 'מה חדש בהספקים ' + VER, '"סיימתי כאן" נקלט גם במסכת או ספר אחר מאותה סדרה\nהתווית לפי המקום שממנו ממשיכים\nכרטיס הקניין מסודר מחדש – 7 הימים האחרונים בראש, וכל חלק נפתח ונסגר\nבכרטיס: באיזה ימים לחשב ולהציג, וחזרות קבועות על ספר\nסיכום בסוף כל חודש / שבוע – משתחרר בחצות\nבסיכום: יום שסימנת V נספר גם אם אינו בתוכנית\nלשונית סיכומים: מקובץ לפי חודש, סינון לפי קטגוריה, זמן וחיפוש\nבכרטיס: פס השבוע א\'–ש\' עם גלילה, ותוכנית "התקדמות אישית"\nכפתור הכולל גם בהספק היומי\nנביאים כתובים – התקדמות אישית\nשעות כולל גם אחרי חצות\nקבוע / מזדמן בעריכת תוכנית\nשולחן ערוך – כפתור "חשב"\nלו"ז בפתקים עם סימון V', [{ l: 'סיור בתוסף', go: 'tour' }]));
      D.ver = VER; changed = true;
    }
    // מוצאי שבת (מהשעה 19:00) ויום ראשון – פתק "שבוע טוב"
    var dow = now.getDay(), shabbat = dow === 6 ? now : (dow === 0 ? new Date(now.getTime() - 864e5) : null);
    if (shabbat && (dow === 0 || now.getHours() * 60 + now.getMinutes() >= satNight) && D.shabbatFor !== iso(shabbat)) {
      var pn = parashaName(shabbat, ilOf());
      D.notes.unshift(sysNote('shabbat', 'שבוע טוב, צדיק!',
        (pn ? 'סיימנו בהצלחה את פרשת ' + pn + '.\n' : 'סיימנו בהצלחה עוד שבת.\n') + (function () { var nx = new Date((typeof shabbat !== 'undefined' && shabbat ? shabbat : sat).getTime() + 7 * 864e5), np = parashaName(nx, ilOf()); return np ? 'פנים חדשות הגיעו לכאן – פרשת ' + np + '.\n' : 'פנים חדשות הגיעו לכאן.\n'; })() + '\nכדאי שתכניס את הלימוד של שבת,\nותעדכן את הלימוד היומי בהספקים.\n\nאנו עם הפנים קדימה, לא להסתכל אחורה.\nבהצלחה, חבר יקר.\nיהי רצון שתנצח השבוע!',
        [{ l: 'סיכום הלימוד של שבת', go: 'daily' }, { l: 'עדכון הלימוד היומי', go: 'daily' }]));
      D.shabbatFor = iso(shabbat); changed = true;
    }
    if (changed) saveD();
  }
  window.kvDemoShabbat = function () { D.shabbatFor = null; D.notes = D.notes.filter(function (x) { return x.kind !== 'shabbat'; }); var d = new Date(); var sat = new Date(d); sat.setDate(d.getDate() - ((d.getDay() + 1) % 7)); var pn = parashaName(sat, ilOf());
    D.notes.unshift(sysNote('shabbat', 'שבוע טוב, צדיק!', (pn ? 'סיימנו בהצלחה את פרשת ' + pn + '.\n' : '') + (function () { var nx = new Date((typeof shabbat !== 'undefined' && shabbat ? shabbat : sat).getTime() + 7 * 864e5), np = parashaName(nx, ilOf()); return np ? 'פנים חדשות הגיעו לכאן – פרשת ' + np + '.\n' : 'פנים חדשות הגיעו לכאן.\n'; })() + '\nכדאי שתכניס את הלימוד של שבת,\nותעדכן את הלימוד היומי בהספקים.\n\nאנו עם הפנים קדימה, לא להסתכל אחורה.\nבהצלחה, חבר יקר.\nיהי רצון שתנצח השבוע!', [{ l: 'סיכום הלימוד של שבת', go: 'daily' }, { l: 'עדכון הלימוד היומי', go: 'daily' }]));
    saveD(); renderNotes(); };

  var ICON = { welcome: '👋', update: '✨', shabbat: '🕯️', user: '📝', week: '📚', ash: '❤️', rev: '🔁', sched: '🕒', psum: '📊' };
  window.kvAddNote = function (n, atEnd) { D.notes = D.notes.filter(function (x) { return x.id !== n.id; }); if (atEnd) D.notes.splice(Math.min(3, D.notes.length), 0, n); else D.notes.unshift(n); saveD(); renderNotes(); };
  function card(n, k) {
    var lines = nc(n.b).split('\n').filter(Boolean);
    return '<button class="nx-note k-' + (n.kind || 'user') + '" data-nid="' + esc(n.id) + '"><span class="nt"><span class="ni">' + (ICON[n.kind] || ICON.user) + '</span>' + esc(n.t || 'פתק') + '</span><span class="nb">' + lines.slice(0, 3).map(esc).join('<br>') + (lines.length > 3 ? '…' : '') + '</span></button>';
  }
  function renderNotes() {
    if (dedupe()) KV.sset('home', D);
    var top = D.notes.slice(0, 4);
    $('nxNotes').innerHTML = '<div class="nx-nhead"><b>פתקים</b><span class="sp"></span><button class="nx-link" id="nxNAdd">+ פתק חדש</button><button class="nx-link" id="nxNAll">הצג הכל (' + D.notes.length + ') ›</button></div>' +
      '<div class="nx-ngrid">' + (top.length ? top.map(card).join('') : '<div class="sub">אין פתקים. "+ פתק חדש" מוסיף אחד.</div>') + '</div>';
  }
  $('nxNotes').addEventListener('click', function (e) {
    if (e.target.id === 'nxNAll') { openAll(); return; }
    if (e.target.id === 'nxNAdd') { editNote(null); return; }
    var c = e.target.closest('[data-nid]'); if (c) openNote(c.dataset.nid);
  });

  /* חלון פתק */
  function modal(id, title, w) { var o = document.createElement('div'); o.className = 'ov'; o.id = id; o.innerHTML = '<div class="modal" style="width:min(' + w + 'px,100%)"><div class="mh"><b></b><span class="sp"></span><button class="ib" data-close="' + id + '"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="mb"></div><div class="mf"></div></div>'; document.body.appendChild(o); o.querySelector('.mh b').textContent = title; return o; }
  var NO = modal('nxNoteOv', 'פתק', 480), AO = modal('nxAllOv', 'כל הפתקים', 560), EO = modal('nxEditOv', 'פתק חדש', 460);
  function byId(id) { return D.notes.find(function (x) { return x.id === id; }); }
  function openNote(id) {
    var n = byId(id); if (!n) return;
    NO.querySelector('.mh b').textContent = n.t || 'פתק';
    NO.querySelector('.mb').innerHTML = n.kind === 'sched' && window.kvSchedView ? '<div class="nx-nfull nx-paper">' + kvSchedView(n) + '</div>' : '<div class="nx-nfull nx-paper">' + (n.h ? (window.kvSumHtml ? kvSumHtml(n.h) : esc(n.b)) : nc(n.b).split('\n').map(function (l) { return l ? esc(l) : '&nbsp;'; }).join('<br>')) + '</div>';
    NO.querySelector('.mf').innerHTML = (n.a || []).map(function (a, k) { return '<button class="btn' + (k === 0 ? ' pri' : '') + '" data-go="' + esc(a.go) + '">' + esc(a.l) + '</button>'; }).join('') +
      '<span class="sp"></span><button class="btn" data-ed="' + esc(n.id) + '">עריכה</button>' + '<button class="btn" data-del="' + esc(n.id) + '" style="color:var(--red)">מחק</button>';
    NO.classList.add('on');
  }
  NO.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g) { NO.classList.remove('on'); go(g.dataset.go); return; }
    var d = e.target.closest('[data-del]'); if (d) { D.notes = D.notes.filter(function (x) { return x.id !== d.dataset.del; }); saveD(); NO.classList.remove('on'); renderNotes(); toast('הפתק נמחק'); return; }
    var ed = e.target.closest('[data-ed]'); if (ed) { NO.classList.remove('on'); editNote(ed.dataset.ed); }
  });
  function go(w) {
    if (w === 'tour') { startTour(); return; }
    if (/^open:/.test(w)) { var a = w.slice(5).split('|'); if (window.kvOpenMarked) kvOpenMarked(a[0], +a[1], +a[2]); return; }
    if (w === 'daily') document.querySelector('.tab[data-v=today]').click();
  }
  /* עורך הפתקים – אותם כפתורים כמו בסיכום (0.6.3) */
  var NTB = '<div class="v4tb nx-ntb">' + [['bold', '<b>B</b>', 'מודגש'], ['underline', '<u>U</u>', 'קו תחתון'], ['italic', '<i>I</i>', 'נטוי'], ['up', 'A+', 'הגדלת כתב'], ['down', 'A−', 'הקטנת כתב'], ['quote', '❝', 'ציטוט'], ['insertUnorderedList', '•≡', 'רשימה עם נקודות'], ['insertOrderedList', '1.≡', 'רשימה ממוספרת']]
    .map(function (b) { return '<button type="button" data-ncmd="' + b[0] + '" title="' + b[2] + '">' + b[1] + '</button>'; }).join('') + '</div>';
  var nfs = 3;
  function plainOf(html) { var d = document.createElement('div'); d.innerHTML = html; d.querySelectorAll('li').forEach(function (li) { var ol = li.parentNode && li.parentNode.tagName === 'OL'; li.insertAdjacentText('afterbegin', ol ? ([].indexOf.call(li.parentNode.children, li) + 1) + '. ' : '• '); });
    d.style.cssText = 'position:fixed;left:-9999px;white-space:pre-wrap'; document.body.appendChild(d); var t = d.innerText; d.remove(); return t.replace(/\n{3,}/g, '\n\n').trim(); }
  document.addEventListener('mousedown', function (e) { if (e.target.closest && e.target.closest('[data-ncmd]')) e.preventDefault(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ncmd]'); if (!b) return; var ed = $('nxEB'); if (!ed) return; ed.focus(); var c = b.dataset.ncmd;
    if (c === 'up' || c === 'down') { nfs = Math.max(2, Math.min(6, nfs + (c === 'up' ? 1 : -1))); document.execCommand('fontSize', false, String(nfs)); }
    else if (c === 'quote') { var n = getSelection().anchorNode, inQ = false; while (n && n !== ed) { if (n.nodeName === 'BLOCKQUOTE') { inQ = true; break; } n = n.parentNode; } document.execCommand('formatBlock', false, inQ ? 'div' : 'blockquote'); }
    else document.execCommand(c, false, null);
  });
  document.addEventListener('paste', function (e) { if (e.target.closest && e.target.closest('#nxEB')) { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); } });
  window.kvNoteById = byId;
  window.kvDeleteNote = function (id) { D.notes = D.notes.filter(function (x) { return x.id !== id; }); saveD(); renderNotes(); };
  window.kvUpdateNote = function (id, patch) { var n = byId(id); if (!n) return false; Object.assign(n, patch); saveD(); renderNotes(); return true; };
  window.kvRemoveNotes = function (kind) { var b = D.notes.length; D.notes = D.notes.filter(function (x) { return x.kind !== kind; }); if (D.notes.length !== b) { saveD(); renderNotes(); } };
  function editNote(id) { nfs = 3;
    var n = id ? byId(id) : null;
    EO.querySelector('.mh b').textContent = n ? 'עריכת פתק' : 'פתק חדש';
    EO.querySelector('.mb').innerHTML = '<div class="f"><label class="l">כותרת</label><input type="text" id="nxET" value="' + esc(n ? n.t : '') + '"></div><div class="f"><label class="l">תוכן</label>' + NTB + '<div class="v4ed nx-paper" id="nxEB" contenteditable="true" data-ph="כתוב כאן...">' + (n ? (n.h ? (window.kvSumHtml ? kvSumHtml(n.h) : esc(n.b)) : esc(n.b).replace(/\n/g, '<br>')) : '') + '</div></div>';
    EO.querySelector('.mf').innerHTML = '<span class="sp"></span><button class="btn" data-close="nxEditOv">ביטול</button><button class="btn pri" id="nxESave">שמור</button>';
    EO.classList.add('on'); EO.querySelector('.modal').classList.add('nx-ewide'); setTimeout(function () { $('nxET').focus(); }, 30);
    $('nxESave').onclick = function () {
      var hh = window.kvSumHtml ? kvSumHtml($('nxEB').innerHTML) : $('nxEB').innerHTML, t = $('nxET').value.trim(), b = plainOf(hh); if (!t && !b) { toast('הפתק ריק'); return; }
      if (n) { n.t = t; n.b = b; n.h = hh; } else D.notes.unshift({ id: 'u-' + Date.now(), kind: 'user', t: t || 'פתק', b: b, h: hh, ts: Date.now() });
      saveD(); EO.classList.remove('on'); renderNotes(); if (AO.classList.contains('on')) drawAll();
    };
  }
  /* כל הפתקים – גרירה לסידור; 4 הראשונים מוצגים בדף הבית */
  function openAll() { drawAll(); AO.classList.add('on'); }
  function drawAll() {
    AO.querySelector('.mb').innerHTML = '<div class="hint" style="margin-bottom:8px">גרור את ⋮⋮ כדי לסדר. ארבעת הפתקים הראשונים מוצגים בדף הבית.</div><div id="nxAL">' +
      D.notes.map(function (n, k) { return (k === 4 ? '<div class="nx-sep">מכאן – רק ב"הצג הכל"</div>' : '') + '<div class="nx-arow" data-nid="' + esc(n.id) + '"><span class="grip"><svg viewBox="0 0 16 22"><circle cx="5" cy="5" r="1.6"/><circle cx="11" cy="5" r="1.6"/><circle cx="5" cy="11" r="1.6"/><circle cx="11" cy="11" r="1.6"/><circle cx="5" cy="17" r="1.6"/><circle cx="11" cy="17" r="1.6"/></svg></span><span class="ni">' + (ICON[n.kind] || ICON.user) + '</span><span class="at">' + esc(n.t) + '</span>' + (k < 4 ? '<span class="pin">מוצג</span>' : '') + '<button class="nx-x" data-del="' + esc(n.id) + '" title="מחק">×</button></div>'; }).join('') + '</div>';
    AO.querySelector('.mf').innerHTML = '<button class="btn" id="nxAAdd">+ פתק חדש</button><span class="sp"></span><button class="btn pri" data-close="nxAllOv">סגור</button>';
    $('nxAAdd').onclick = function () { editNote(null); };
  }
  AO.addEventListener('click', function (e) {
    var d = e.target.closest('[data-del]'); if (d) { D.notes = D.notes.filter(function (x) { return x.id !== d.dataset.del; }); saveD(); drawAll(); renderNotes(); return; }
    var r = e.target.closest('.nx-arow'); if (r && !e.target.closest('.grip')) { AO.classList.remove('on'); openNote(r.dataset.nid); }
  });
  (function () {   // גרירה
    var drag = null, sy = 0;
    AO.addEventListener('pointerdown', function (e) { var g = e.target.closest('.grip'); if (!g) return; drag = g.closest('.nx-arow'); sy = e.clientY; drag.classList.add('drag'); e.preventDefault(); });
    document.addEventListener('pointermove', function (e) {
      if (!drag) return; var list = $('nxAL'), rows = [].slice.call(list.querySelectorAll('.nx-arow'));
      var i = rows.indexOf(drag), dy = e.clientY - sy;
      if (dy < -18 && i > 0) { list.insertBefore(drag, rows[i - 1]); sy = e.clientY; }
      if (dy > 18 && i < rows.length - 1) { list.insertBefore(drag, rows[i + 1].nextSibling); sy = e.clientY; }
    });
    document.addEventListener('pointerup', function () {
      if (!drag) return; drag.classList.remove('drag');
      var order = [].map.call($('nxAL').querySelectorAll('.nx-arow'), function (r) { return r.dataset.nid; });
      D.notes.sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); }); drag = null; saveD(); drawAll(); renderNotes();
    });
  })();

  /* ---------- סיור מודרך – בסגנון הסיור של אוצריא ---------- */
  var Q = '<span class="nx-qic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.7v.4M12 16.8v.2"/></svg></span>';
  function firstCard() { var r = document.querySelector('#list .item:not([data-id=pr]):not([data-id=po]) .ttl'); if (r && !$('itemOv').classList.contains('on')) r.click(); }
  function closeCard() { $('itemOv').classList.remove('on'); }
  var I = '<span class="nx-qic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/></svg></span>';
  var IMG_CTX = '<div class="nx-timg nx-tctximg"><div class="nx-tbar2"><span class="nx-tb dd"><svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg></span><span class="nx-tb"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2.5h4"/></svg></span><span class="nx-tb"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg></span><span class="sp"></span><span class="nx-tbk">דברים, פרק ו</span></div><div class="nx-tpage"><p>וְאָהַבְתָּ אֵת ה\' אֱלֹהֶיךָ בְּכָל לְבָבְךָ <span class="sel">וּבְכָל נַפְשְׁךָ וּבְכָל מְאֹדֶךָ.</span></p><p>וְהָיוּ הַדְּבָרִים הָאֵלֶּה אֲשֶׁר אָנֹכִי מְצַוְּךָ הַיּוֹם עַל לְבָבֶךָ.</p></div><div class="nx-tmn nx-tctxm"><div><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg><span>העתק</span></div><div><svg viewBox="0 0 24 24"><path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/></svg><span>הוסף הערה</span></div><div><svg viewBox="0 0 24 24"><path d="M4 20h7M14.5 4.5l5 5L11 18H6v-5z"/></svg><span>סמן בצבע</span></div><hr><div class="on"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>סיימתי את הלימוד כאן</span></div></div><i class="nx-tcur2"></i></div>';
  var IMG_CLK = '<div class="nx-timg nx-tclkimg"><div class="nx-tbar2"><span class="nx-tb dd"><svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg></span><span class="nx-tb on"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2.5h4"/></svg></span><span class="nx-tb"><svg viewBox="0 0 24 24"><path d="M5 19l1-4 9-9 3 3-9 9z"/><path d="M13 7l3 3"/></svg></span><span class="nx-tb"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5"/></svg></span><span class="nx-tb"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/></svg></span><span class="nx-tb"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg></span><span class="sp"></span><span class="nx-tbk">חפץ חיים</span></div><div class="nx-tmn"><div><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg><span>הפעל טיימר</span></div><div><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2.5h4"/></svg><span>הגדר זמן...</span></div><div><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>נכנסתי לכולל</span></div><div><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/></svg><span>לוח חודשי</span></div></div><div class="nx-tpg"><i></i><i></i><i></i><i></i></div></div>';
  function firstRow() { return '#list .item:not(.v11hide):not([data-id=pr]):not([data-id=po])'; }
  var STEPS = [   // כל רעיון בשורה משלו – קצר וברור
    { t: 'ברוך הבא להספקים', b: 'אפשר לדלג הסיור, ולהמשיך מתי שתרצה בכפתור {Q}\nאם תרצה הסבר על מטרת התוסף לחץ {I}', ic: '👋' },
    { sel: '.tab[data-v=board]', tab: 'board', t: 'דף הבית', b: 'לוח מעקב חודשי, פתקים ותזכורות', ic: '🏠' },
    { sel: '.nx-kside', tab: 'board', t: 'כניסה ויציאה מהכולל', b: 'לחיצה – כניסה לכולל, לחיצה נוספת – יציאה\nשכחת לצאת? בדף הבית אפשר לקבוע את שעת היציאה הנכונה', ic: '⏻' },
    { sel: '#setupBtn', tab: 'today', t: 'ההספק היומי', b: '**אין דבר כזה יהודי בלי הספקים**\nתוכל לערוך בכל עת את ההספק היומי שלך בעריכת תוכנית\nוכן לערוך כל תוכנית באופן אישי', ic: '📖' },
    { sel: firstRow() + ' .info', tab: 'today', pre: closeCard, t: 'כרטיס הקניין', b: 'לחיצה על הלימוד פותחת את כרטיס הקניין', ic: '🗂' },
    { sel: '#itemOv .modal', tab: 'today', pre: firstCard, post: closeCard, t: 'בתוך כרטיס הקניין', b: 'למעלה – האחוז של השבוע, גוללים הצידה לימים קודמים\nספר ותוכנית – ספר אחר מהאיתור, תוכנית אחרת, ואיפה אתה עומד\nבאיזה ימים – רק בהם הלימוד מופיע ונספר\nחזרות – יום קבוע בשבוע או בחודש לחזור על מה שלמדת\nהלוח החודשי – לחיצה על יום משנה סימון ומוסיפה סיכום\nכל חלק נפתח ונסגר בלחיצה על הכותרת', ic: '🗂' },
    { sel: firstRow() + ' .box', tab: 'today', t: 'סימון', b: 'לחיצה אחת – ✓ בוצע\nשתיים – צהוב, חלקי\nשלוש – ✗ לא בוצע\nארבע – ריק\nהאחוזים מתעדכנים לפי זה', ic: '✓' },
    { sel: '#list .item .btn.sum', tab: 'today', t: 'סיכום', b: 'אחרי שסימנת ✓ מופיע כפתור "סיכום"\nסיכום זה כמו שני חזרות!', ic: '✎' },
    { sel: firstRow() + ' .cat.tk', tab: 'today', t: 'קבוע / מזדמן', b: 'מחליפים ביניהם בתוך כרטיס הקניין.\nקבוע – הלימוד מתקדם כל יום לפי ההספק\nמזדמן – מתקדם רק אחרי שסימנת ✓\nתוכנית עולמית (דף יומי, רמב"ם יומי) – מתחלפת כל יום לבד', ic: '🏷' },
    { t: 'השעון בסרגל של אוצריא', b: 'בלימוד לפי זמן יופיע שעון בסרגל הכלים\nמעבר עליו – כמה זמן נשאר (בגלל מגבלות מחמת אוצריא)\nלחיצה – הפעלה או השהיה\nבחץ שליד השעון – הגדרת זמן, נכנסתי לכולל ולוח חודשי', html: IMG_CLK, ic: '⏱' },
    { sel: firstRow() + ' .btn.open', tab: 'today', t: 'פתח באוצריא', b: 'פותח את הספר בדיוק במקום של ההספק\nבסיום הלימוד לחץ על הפסקה שסיימת בה מקש ימני -> ואז כפתור סיימתי את הלימוד כאן -> לאחר מכן הלימוד ייפתח במקום האחרון שסימנת!', html: IMG_CTX, ic: '📚' },
    { t: 'בהצלחה לומד יקר', b: 'תעשה חיל', ic: '🌟' }
  ];
  var tour = document.createElement('div'); tour.className = 'nx-tour'; tour.innerHTML = '<div class="nx-spot" id="nxSpot"></div><div class="nx-tcard" id="nxTC"></div>'; document.body.appendChild(tour);
  var ti = 0, tAuto = null;
  function rel(r) {
    var t = tour.getBoundingClientRect(), sx = t.width / (tour.offsetWidth || t.width || 1), sy = t.height / (tour.offsetHeight || t.height || 1);
    return { left: (r.left - t.left) / sx, top: (r.top - t.top) / sy, width: r.width / sx, height: r.height / sy, bottom: (r.bottom - t.top) / sy, right: (r.right - t.left) / sx };
  }
  function startTour() { ti = 0; tour.classList.add('on'); drawStep(); }
  window.kvStartTour = startTour;
  var prevS = null, curPlace = null;
  function endTour() { if (prevS && prevS.post) prevS.post(); prevS = null; if (typeof closeCard === 'function') closeCard(); tour.classList.remove('on'); clearInterval(tAuto); tAuto = null; D.tourDone = true; saveD(); }
  function drawStep() {
    var s = STEPS[ti]; if (prevS && prevS !== s && prevS.post) prevS.post(); prevS = s; if (s.pre) s.pre(); if (s.tab) { var tb = document.querySelector('.tab[data-v=' + s.tab + ']'); if (tb && !tb.classList.contains('on')) tb.click(); }
    setTimeout(function () {
      var el0 = s.sel ? document.querySelector(s.sel) : null;
      if (el0) el0.scrollIntoView({ block: 'center', inline: 'nearest' });   // באמצע המסך – לא מתחת לכותרת הדביקה
      requestAnimationFrame(function () { requestAnimationFrame(place); });
    }, s.tab || s.pre ? 220 : 0);
    curPlace = function () { place(true); };
    function place(onlyPos) {
      var el = s.sel ? document.querySelector(s.sel) : null, sp = $('nxSpot'), tc = $('nxTC');
      if (el) { var r = rel(el.getBoundingClientRect()), p = 6; sp.style.cssText = 'display:block;left:' + (r.left - p) + 'px;top:' + (r.top - p) + 'px;width:' + (r.width + 2 * p) + 'px;height:' + (r.height + 2 * p) + 'px'; }
      else sp.style.cssText = 'display:block;left:50%;top:40%;width:0;height:0';
      var last = ti === STEPS.length - 1;
      if (onlyPos !== true) tc.innerHTML = '<div class="th"><span class="tic">' + s.ic + '</span><b>' + esc(s.t) + '</b></div><div class="tb">' + esc(nc(s.b)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>').replace('{Q}', Q).replace('{I}', I) + '</div>' + (s.html || '') +
        '<div class="tdots">' + STEPS.map(function (x, k) { return '<i class="' + (k === ti ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        '<div class="tf"><button class="tskip" id="nxTSkip">✕ ' + (ti === 0 ? 'דלג — אגלה לבד' : 'דלג על הסיור') + '</button><span class="sp"></span>' +
        '<button class="tauto" id="nxTAuto" title="' + (tAuto ? 'עצור הצגה אוטומטית' : 'הצגה אוטומטית — מעבר אוטומטי בין השלבים כל 4 שניות') + '">' + (tAuto ? '⏸' : '▶') + '</button>' +
        (ti > 0 ? '<button class="tprev" id="nxTPrev">→</button>' : '') + '<button class="tnext" id="nxTNext">' + (ti === 0 ? 'בוא נתחיל' : last ? 'סגור ✓' : 'הבא ←') + '</button></div>';
      // מיקום הכרטיס: מתחת ליעד, ואם אין מקום – מעליו; בלי יעד – באמצע
      var cw = Math.min(380, innerWidth - 24), x, y;
      if (el) { var rr = rel(el.getBoundingClientRect()); x = Math.max(12, Math.min(tour.offsetWidth - cw - 12, rr.left + rr.width / 2 - cw / 2)); y = rr.bottom + 14; tc.style.width = cw + 'px'; tc.style.left = x + 'px'; tc.style.top = '0px';
        var h = tc.offsetHeight; if (y + h > tour.offsetHeight - 10) y = Math.max(10, rr.top - h - 14); tc.style.top = y + 'px'; }
      else { tc.style.width = cw + 'px'; tc.style.left = (innerWidth - cw) / 2 + 'px'; tc.style.top = Math.max(20, innerHeight / 2 - tc.offsetHeight / 2) + 'px'; }
      if (onlyPos === true) return;
      $('nxTSkip').onclick = endTour; $('nxTNext').onclick = function () { if (last) endTour(); else { ti++; drawStep(); } };
      if ($('nxTPrev')) $('nxTPrev').onclick = function () { ti--; drawStep(); };
      $('nxTAuto').onclick = function () { if (tAuto) { clearInterval(tAuto); tAuto = null; } else tAuto = setInterval(function () { if (ti < STEPS.length - 1) { ti++; drawStep(); } else { clearInterval(tAuto); tAuto = null; drawStep(); } }, 4000); drawStep(); };
    }
  }
  addEventListener('resize', function () { if (tour.classList.contains('on')) drawStep(); });
  addEventListener('scroll', function () { if (tour.classList.contains('on') && curPlace) requestAnimationFrame(curPlace); }, true);   // גלילה – הסימון זז עם הכפתור
  var qb = document.createElement('button'); qb.className = 'ib'; qb.id = 'nxTourBtn'; qb.title = 'סיור בתוסף';
  qb.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.7v.4M12 16.8v.2"/></svg>';
  $('nxGear').parentNode.insertBefore(qb, $('nxGear')); qb.onclick = startTour;

  /* ---------- טעינה ---------- */
  async function homeBoot() {
    await loadD(); await ensureSystemNotes(); renderNotes();
    document.querySelectorAll('#list .cat').forEach(function (c) { if (c.textContent === 'פרשת השבוע') c.textContent = 'מקרא'; });
    if (!D.tourDone && items.length && !document.querySelector('#setup.on')) setTimeout(startTour, 900);
  }
  window.kvHomeBoot = Promise.resolve(window.kvNxBoot || window.kvBoot).then(homeBoot);
  window.kvHomeBoot.catch(function () {});
  if (KV.HAS) Otzaria.on('plugin.resumed', async function () { await ensureSystemNotes(); renderNotes(); });
})();
