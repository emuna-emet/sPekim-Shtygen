/* הספקים 0.4 – לוחות עולמיים, עורך סיכום, חזרות, חגיגה חדשה, סיכום שבועי, הגדרות */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function nb(x) { return String(x || '').replace(/["'״׳\s]/g, ''); }
  var WHY = [
    { q: "אשרי אדם שומע לי לשקוד על דלתותי יום יום לשמור מזוזות פתחי, כי מוצאי מצא חיים ויפק רצון מה' (משלי ח, לד-לה)\n\"אמר ריב\"ל כל השם אורחותיו בעולם הזה, זוכה ורואה בישועתו של הקב\"ה\" (סוטה ה:, מו\"ק ה.)" },
    "הנה אנו בדור האחרון, הקשה מכולם, אשר התנאים ואמוראים פחדו מלהתמודד בו, וזה נראה משום מה שנכתוב כאן:\nדור האינטרנט הוא דור קשה, אשר מלא כל הזמן בדמיונות חדשים, אשר לא יספקו את עצמם לעולמים, (ואין מה לדבר על ניסיונות הקדושה, פשוט), ורק התורה היא נצחית והיא אשר תמלא את האדם, כמ\"ש במסילת ישרים, הנשמה היא בת מלך, כל מה שתביא לה מן העולם אינם כלום לה שהיא מן העליונים, רק תורה ומעשים טובים יכולים לספק את האדם.",
    "אם כן, איך עזבנו את הדבר שמספק אותנו ועושה לנו טוב? איפה טעינו בדרך?\nאכן התשובה נמצאת בכך שחשבנו מעבר למדרגתנו, ועי\"ז יצאנו מחוץ למידה, וכבר הזהירונו על זה חז\"ל:\n\"תפסת מרובה לא תפסת, תפסת מועט תפסת.\" (סוכה ה. | יומא פא.)",
    "וראה מה שכתב על זה הגאון ר' אליעזר דוד פאל זיע\"א בספרו חשב האפד:\n\"מה שאמרו חז\"ל תפסת מרובה לא תפסת, ובכל קנין וקנין צריכין לשקול כמה יכול הוא לקבל עליו לפי מיטב יכולתו, ובזמן הספק כשהוא שוקל כמה יכול לקבל, יותר טוב לתפוס מדרגה נמוכה קצת, שעל ידי זה יהיה יכול להחזיק במדרגתו בחוזק, ולא יהיה צריך לעזוב את אשר כבר התחיל לעשות.\nמה שאין כן אם יחזיק בדרגה גבוה ממה שיכול לקבל, אחר כך בעל כרחך יהיה מוכרח להזניחה מחמת הכובד שיש להחזיק באותה המדריגה שאינה לפי כוחו.\nואין לומר דיה לצרה בשעתה וכשיראה שאינו יכול להחזיק מעמד במדריגה הגבוה, יפסיק ויתחיל במדריגה נמוכה.\nשעל האדם לשמור עצמו שלא יבוא לידי כשלון ואי הצלחה, דמאד קשה, להתחיל מחדש לאחר שנכשל באי הצלחה, ואין לך דבר שמקרר האדם מלהשתדל לעלות כמו הכשלון\" ע\"ש עמ' 23.",
    "וכעי\"ז כתב הגר\"א בפירושו על משלי לפסוק \"גַּ֤ם בְּלֹא־דַ֣עַת נֶ֣פֶשׁ לֹא־ט֑וֹב וְאָ֖ץ בְּרַגְלַ֣יִם חוֹטֵֽא\" (יט', ב')\nזה לשונו: \"ועוד, כשעושה מצות בלתי דעת הנפש, לא טוב. כי אין נהנה הנפש מזה, מחמת שאינו יודע השורש, ועושה בלא חשק. ואץ ברגלים וגו', רגלים הם המצות. שכשירגיל האדם במדותיו הטובים נעשו לו כטבע. אך שצריך לילך במדות מדרגא לדרגא, כמו הולך בסולם, ולא יקפץ למדרגה שאינו ראוי לה. וזהו, אץ ברגלים, שקופץ למדה גבוה אשר לא לו יגיע, הוא חוטא וחסר מכל, כי יפול ממנה\"",
    "והנה, ר' אליהו דסלר זיע\"א במכתב מאליהו שנים גיבש כתבים מעניין הבחירה, והנה מה שיוצא מעיקר הדברים של הקונטרס בחלק א'\nמפעם לפעם אנו מבינים מה האמת והטוב האמיתי בעבורנו, אך לדאבוננו אנו משליכים זאת האמת משום דמיונות חולפים, ולספק יצרנו באופן מידי, ושוכחים את המטרה הנעלית, לשם כך צריך לתקוע יתד נאמן בעיקר מה ה' אלקינו שואל מעמנו, ולא לתת לשום דבר להזיז אותנו מההחלטה אשר החלטנו שהיא הטובה בעבורינו, אלא אם כן יש צורך אמיתי בהתייעצות עם רב שמכיר אותך שצריך לשנות מסלול.",
    "מצינו שחז\"ל קראו לאדם הראשון מין בסנהדרין לח:, ורש\"י (שם) מפרש שנוטה לע\"ז היה, וצריך להבין איך אפשר 'להכתיר' דבר זה על האדם הראשון, אשר הוא היה במעלה שאין אנו מתקרבים לה!, אשר רק בחיר האבות יעקב אבינו לאחר שהגיע לתכלית הזיכוך נקרא יפה כיופיו של האדם הראשון (בבא מציעא פד.)",
    "ובאמת כל זה לפום דרגתו של האדם הראשון, אשר לאחר חטא עץ הדעת, שהוא כולו היה שוגג בדבר, כמובא באוה\"ח הקדוש (שם, בראשית ג), לכן נכנס בו נטייה לרע, כמ\"ש עבירה גוררת עבירה (אבות ד, ב), ובאותו שלב מין היה, עיין שם בסנהדרין מה דרשו עליו, אך המטרה שלנו היא לדחוף את המסך הרע אשר מטה אותנו מדביקות בו יתברך, ולהדבק באמת ובתכלית.\nוזאת הטעות של הכופרים אשר מדמים שכבר אין להם תקנה, וכאילו יש ב' רשויות.\nואילו אנו היינו נתבעים באותה נקודה של האדם הראשון, לא היה נשאר מאיתנו זכר.",
    "אך, באמת לכל אחד יש נקודת התמודדות שונה, וזה דומה לשני מדינות הנלחמות זו בזו, וככל שמדינה א' תכבוש את מדינה ב' כך היא נכנסת יותר לשטח שלה, וכן להיפך, לכן צריך לדעת קודם כל איפה נקודת הקרב, ובה להתחיל לבחור בטוב, ולא לתת לרע להסיט אותנו מהבחירה מפעם לפעם.",
    "לכן התוכנית מעקב הזאת, היא אשר תורה לנו איפה באמת השטח שבו אנו צריכים להלחם, ובנוסף לתת לנו עקביות שהוא עיקר התורה.",
    "וכידוע, הביא הכותב בעין יעקב בהקדמה: \"בן זומא אומר מצינו פסוק כולל יותר 'שמע ישראל ה' אלקינו ה' אחד', ר' עקיבא אומר מצינו פסוק כולל יותר 'ואהבת לרעך כמוך', שמעון בן פזי אומר מצינו פסוק כולל יותר 'את הכבש אחד תעשה בבוקר, ואת הכבש השני תעשה בין הערביים', עמד ר' פלוני על רגליו ואמר הלכה כבן פזי! דכתיב ככל אשר אני מראה אותך את תבנית המשכן ואת תבנית כל כליו וכן תעשו. (הובא בירושלמי נדרים ט' הלכה ד', ובמדרשים הגרסא הניתנת להעתקה היא מבלי שמעון בן פזי, אך מקובל בעולם התורה שהמדרש חותם את הפסוק הנ\"ל בשם בן בג בג, ואז חכמים אומרים והלכה כמותו)\n*משום שזהו סוד כל התורה והקדושה – העקביות שלנו*",
    "לכן יצרנו תוכנה זאת שתנגיש עד אלייך את מה שגדולי ישראל היו עושים, והוא חשבון נפש הנצרך לכל אדם, כמ\"ש חז\"ל במסכת בבא בתרא:\n\"'בואו חשבון' – בואו ונחשב חשבונו של עולם: הפסד מצווה כנגד שכרה, ושכר עבירה כנגד הפסדה; 'תבנה ותכונן' – אם אתה עושה כן תבנה בעולם הזה ותכונן לעולם הבא\" (עח:)",
    "ברגע שתראה שהגעת לאחוז מסויים שנראה לך שכבר אתה יכול להתקדם, תעלה רמה, אך העיקר, זה לאט ובזהירות.",
    "שכבר הזהירונו חז\"ל במס' ברכות \"כל הדוחק את השעה, השעה דוחקתו. וכל הנדחה מפני השעה, השעה נדחית מפניו\" (ברכות סד.)",
    "לכן לענ\"ד כדאי לאחוז במקום של עד 90 אחוז, תקופה מסוימת, ולאחר מכן לעלות את הכמות, או המפרשים, וכן להיפך",
    "אם ראית שאתה לא אוחז ביעדים שהצבת לעצמך תוריד מן היעדים ועל זה נאמר \"אחד המרבה ואחד הממעיט [שניהם קודש לה' באותה רמה], ובלבד שיכוון ליבו לשמים\" (סוף מסכת מנחות, קי.)",
    "ואל תשכח את מ\"ש גדול המקובלים האר\"י הקדוש, בתשובתו לחכם השלם המהרח\"ו זיע\"א וז\"ל: \"ואמר לי, דע לך, כי אין גדולת הנפש תלויה כפי מעשה האדם, רק כפי הזמן והדור ההוא. כי מעשה קטן מאד בדור הזה שקול בכמה מצות גדולות שבדורות אחרים כי בדורות אלו הקליפה גוברת מאד מאד לאין קץ, משא\"כ בדורות ראשונים וכו\"\n*וכידוע, שאם אמר זאת בדור שלו, מה נענה אנן בתראי... בקיצור, ה' אוהב אותך אח יקר.*",
    "בבקשה ממך, תעריך זאת ואל תהפוך את זה למובן מאליו. החכמה הזאת נועדה בשביל שנצא מהדמיונות שלנו, ונסתכל במבט אמיתי איפה אנו אוחזים באמת.\nאל תתן לזה לנוון אותך מרוב שזה נגיש, אלא להשתמש בזה להתעלות ולהסתכלות אמיתית, מבלי לעוות את המציאות!",
    "'הספקים' נועד בשבילך יהודי יקר, כל בקשה שיש לך – אשמח לשמוע בלחיצה על \"תן חוות דעת\" כאן למטה.",
    "אם ה' יאיר לי שהיא יכולה לשפר את הלימוד שלך, אוסיף אותה לתוסף בעבורך."
  ];
  function whyFmt(x) { return esc(x).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }   // שורה חדשה = שורה חדשה, *טקסט* = מודגש
  var V = { notesSum: true, celeb: true, weekly: true, rep: [], log: [], weeklyFor: null, ashNote: false, dh: {} };
  var vLoaded = false, vLoadPromise = null;
  function loadV() {
    if (vLoaded) return Promise.resolve();
    if (vLoadPromise) return vLoadPromise;
    var localDrafts = V.dh;
    vLoadPromise = KV.sget('v4').then(function (v) {
      if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { V[k] = v[k]; });
      var storedDrafts = v && v.dh && typeof v.dh === 'object' ? v.dh : {};
      vSaved = JSON.stringify(Object.assign({}, V, { dh: storedDrafts }));
      V.dh = Object.assign({}, storedDrafts, localDrafts);
      vLoaded = true;
    }).finally(function () { vLoadPromise = null; });
    return vLoadPromise;
  }
  var svT = null, vWrites = Promise.resolve(true), vSaved = null;
  function flushV() {
    clearTimeout(svT); svT = null;
    if (!vLoaded) return loadV().then(flushV).catch(function () { return false; });
    var snapshot = JSON.stringify(V);
    vWrites = vWrites.catch(function () { return false; }).then(async function () {
      if (snapshot === vSaved) return true;
      var ok = await KV.sset('v4', JSON.parse(snapshot));
      if (ok) vSaved = snapshot;
      return ok;
    });
    return vWrites.catch(function () { return false; });
  }
  function saveV() {
    clearTimeout(svT);
    svT = setTimeout(function () { flushV().then(function (ok) { if (!ok) toast('השמירה לא הצליחה – הטיוטה עדיין פתוחה'); }); }, 300);
  }
  window.kvNotesOff = function () { return true; };   // 0.6.3: ההערות כבר לא נכנסות לסיכומים – רק הסיכום נכנס כהערה בספר
  window.kvHL = function () { return V.hl !== false; };

  /* ---------- מיקום בלימוד לפי זמן – רק מהספר של אותו לימוד ---------- */
  window.kvSameBook = function (it, b) {
    var k = nb(b), cand = [it.bookOverride && it.bookOverride.bookId, it._p && it._p.b, it.pos && it.pos.b, it.fin && it.fin.b, it.book, it.n, it.pbook];
    return cand.some(function (x) { return x && nb(x) === k; });
  };
  function cleanPos() {   // מיקום שנשמר בטעות מספר אחר (כמו תהלים במסילת ישרים) – נמחק
    var ch = false;
    items.forEach(function (it) {
      if (!it.time || !it.pos || !it._p || it._p.error || !it._p.b) return;
      var own = [it._p.b, it.bookOverride && it.bookOverride.bookId, it.book, it.n].filter(Boolean).map(nb);
      if (own.indexOf(nb(it.pos.b)) < 0) { delete it.pos; ch = true; }
    });
    if (ch) { kvSave(); render(); }
  }

  /* ---------- לוחות עולמיים (מבוסס על @hebcal/learning) ---------- */
  var WORLD = {
    'עמוד היומי (התוכנית העולמית)': 'daf_amud', 'ירושלמי יומי (התוכנית העולמית)': 'yer_daf',
    'ג׳ פרקים ליום (התוכנית העולמית)': 'rambam_3', 'ספר המצוות': 'rambam_mitzvot', 'הדף היומי בהלכה': 'halacha_dirshu',
    'תניא יומי (כמו בלשקוד)': 'tanya', 'תניא יומי (התוכנית העולמית)': 'tanya',
    'משנה יומית (התוכנית העולמית)': 'mishnah_daily', 'פרק יומי (התוכנית העולמית)': 'mishnah_perek',
    'קיצור שולחן ערוך יומי (התוכנית העולמית)': 'halacha_kitzur', 'חפץ חיים ושמירת הלשון (התוכנית העולמית)': 'shmiras',
    'נ"ך יומי (התוכנית העולמית)': 'nach'   // 0.6.3
  };
  window.kvWorldPlan = function (it) {
    var plan = it && it.cfg && it.cfg.plan || ''; if (!plan) return null;
    var v = WORLD[plan];
    if (!v && plan === 'פרק ליום (התוכנית העולמית)') v = it.n === 'רמב"ם' ? 'rambam_1' : 'mishnah_perek';
    if (!v || !window.SPK_LUACH || !SPK_LUACH.v[v]) return null;
    return { world: 'luach', v: v, comms: (it.cfg && it.cfg.comms) || [], per: 1 };
  };
  async function luachToday(v, d) {
    var L = SPK_LUACH, ds = iso(d);
    if (!L.inRange(v, ds)) return { none: 'הלוח לתאריך הזה עוד לא קיים – צריך עדכון של התוסף' };
    try {
      var x = await L.at(v, ds);
      return x ? { l: x[0], t: x[1] } : { none: 'היום אין לימוד בלוח הזה' };
    } catch (e) { return { none: 'לא הצלחתי לטעון את הלוח – נסה שוב' }; }
  }
  async function refIndex(ref, bookName) {
    var r = await KV.call('library.resolveRef', { ref: ref, limit: 10 });
    var hits = r && r.success ? (Array.isArray(r.data) ? r.data : (r.data && r.data.results) || []) : [];
    var want = bookName ? await KV.findBook(bookName) : null;
    var h = hits.filter(function (x) { return x && !x.isPdf && typeof x.index === 'number' && (!want || x.bookId === want.bookId || nb(x.bookId) === nb(bookName)); })[0] || hits.filter(function (x) { return x && !x.isPdf && typeof x.index === 'number'; })[0];
    return h ? { b: h.bookId, i: h.index } : (want ? { b: want.bookId, i: 0, guess: true } : null);
  }
  window.kvLuachPortion = async function (it, sp, onDate) {
    var x = await luachToday(sp.v, onDate || new Date()); if (x.none) return { error: x.none };
    var t = x.t[0], a = await refIndex(t[1], t[0]); if (!a) return { error: 'לא נמצא באוצריא: ' + t[0] };
    var z = t[2] && (t[2] !== t[1] || t[3]) ? await refIndex(t[2], t[0]) : null;
    var e = z && z.b === a.b && z.i >= a.i ? z.i : a.i;
    if (t[3] === 'next' && z && z.b === a.b && z.i > a.i) e = z.i - 1;   // עד תחילת היחידה הבאה
    if (t[3] === 'toc') { try { var ft = await KV.flatToc(a.b), base = z && z.b === a.b ? z.i : a.i, nx = ft.map(function (x) { return x.index; }).filter(function (i) { return i > base; }).sort(function (p, q) { return p - q; })[0]; if (nx) e = nx - 1; } catch (x) {} }   // עד סוף הפרק
    return { b: a.b, h: a.i, s: a.i, e: e, label: x.l, comms: sp.comms };
  };
  // הוספה לרשימות הבחירה
  var SOONL = window.KV_SOON || [];
  Object.keys(WORLD).concat(['פרק ליום (התוכנית העולמית)']).forEach(function (p) { var k = SOONL.indexOf(p); if (k > -1) SOONL.splice(k, 1); });
  try {
    var MS = (SPEC['משנה'] || [])[0]; if (MS && MS.p.indexOf('משנה יומית (התוכנית העולמית)') < 0) MS.p.splice(0, 0, 'משנה יומית (התוכנית העולמית)', 'פרק יומי (התוכנית העולמית)');
    if (SPEC['הלכה'] && !specOf('הלכה', 'קיצור שולחן ערוך')) SPEC['הלכה'].push({ n: 'קיצור שולחן ערוך', p: ['קיצור שולחן ערוך יומי (התוכנית העולמית)', 'סימן ליום', TIME] });
    var TN = specOf('חסידות', 'תניא'); if (TN) TN.p = TN.p.map(function (x) { return x === 'תניא יומי (כמו בלשקוד)' ? 'תניא יומי (התוכנית העולמית)' : x; });
    var TK = specOf('תנ"ך', 'תנ"ך'); if (TK && TK.p.indexOf('נ"ך יומי (התוכנית העולמית)') < 0) TK.p.splice(2, 0, 'נ"ך יומי (התוכנית העולמית)');   // 0.6.3
    if (SPEC['מוסר'] && !specOf('מוסר', 'חפץ חיים ושמירת הלשון')) SPEC['מוסר'].push(Object.assign({}, SPEC['מוסר'][0], { n: 'חפץ חיים ושמירת הלשון', p: ['חפץ חיים ושמירת הלשון (התוכנית העולמית)', TIME], x: [] }));
  } catch (e) {}

  /* ---------- רמב"ם לפי סדר משנה תורה – מספר המדע, בלי "סדר התפילה" ---------- */
  var RAMBAM = window.SPK_LUACH ? SPK_LUACH.rambamOrder : [];
  window.kvRambamOrder = function (from) {
    if (!RAMBAM.length) return ['הלכות יסודי התורה'];
    var k = 0; if (from) { var f = nb(from).replace(/^הלכות/, ''); k = Math.max(0, RAMBAM.findIndex(function (b) { return nb(b).indexOf(f) > -1; })); }
    return RAMBAM.slice(k);
  };

  /* ---------- הגדרות ---------- */
  var SO = $('nxSetOv'), smb = SO && SO.querySelector('.mb');
  if (smb) {
    var r1 = smb.querySelector('.nx-row b'); if (r1 && r1.textContent === 'ללמוד כאן') r1.textContent = 'רוצה ללמוד בתוך התוסף?';
    smb.insertAdjacentHTML('beforeend',
      '<div class="nx-row"><div><b>לשמור את הסיכום כהערה בספר?</b><div class="hint">הסיכום נכנס כהערה בספר – במקום שבו הפסקת ללמוד</div></div><span class="sp"></span><button class="sw" id="v4NotesSw"></button></div>' +
      '<div class="nx-row"><div><b>מרקור עדין של ההספק</b><div class="hint">בפתיחה באוצריא – הקטע של היום מסומן ברקע עדין</div></div><span class="sp"></span><button class="sw" id="v4HlSw"></button></div>' +
      '<div class="nx-row"><div><b>חגיגה בסיום</b><div class="hint">צליל, קונפטי וצלמים. כבוי – רק החלון באמצע</div></div><span class="sp"></span><button class="sw" id="v4CelSw"></button></div>' +
      '<div class="nx-row"><div><b>חזרות השבוע בפתקים</b><div class="hint">ביום שישי בבוקר – מה למדת מיום ראשון, מאיפה עד איפה</div></div><span class="sp"></span><button class="sw" id="v4WkSw"></button></div>');
    $('nxGear').addEventListener('click', function () { $('v4NotesSw').classList.toggle('on', V.sumToNote !== false); $('v4HlSw').classList.toggle('on', V.hl !== false); $('v4CelSw').classList.toggle('on', V.celeb !== false); $('v4WkSw').classList.toggle('on', V.weekly !== false); });
    [['v4NotesSw', 'sumToNote'], ['v4HlSw', 'hl'], ['v4CelSw', 'celeb'], ['v4WkSw', 'weekly']].forEach(function (p) {
      $(p[0]).onclick = function () { V[p[1]] = V[p[1]] === false; this.classList.toggle('on', V[p[1]] !== false); saveV(); };
    });
  }

  /* ---------- חלון ההסבר: "מה מטרת התוסף?" ---------- */
  (function () {
    var io = $('infoOv'); if (!io) return;
    io.querySelector('.mh b').textContent = 'מה מטרת התוסף?';
    var p0 = io.querySelector('.mb > p'); if (p0) p0.outerHTML = '<div class="v4why">' + WHY.map(function (x) { return x.q ? '<blockquote>' + whyFmt(x.q) + '</blockquote>' : '<p>' + whyFmt(x) + '</p>'; }).join('') +
      '<div class="v1fbrow"><button class="btn pri" data-feedback="opinion" data-from="מה מטרת התוסף">✉ תן חוות דעת</button><button class="btn" data-feedback="bug" data-from="מה מטרת התוסף">דווח על בעיה</button></div></div>';
    var src = io.querySelector('.src'); if (src) src.textContent = 'מקור: מכתב מאליהו, חלק א\', קונטרס הבחירה, עמודים 111 ואילך – ראה בפנים לתוספת ביאור.';
    var ib = $('infoBtn'); if (ib) ib.title = 'מה מטרת התוסף?';
  })();

  /* ---------- עורך הסיכום ---------- */
  var SO2 = $('sumOv'), ta = $('sumText');
  var TB = [['b', 'bold', '<b>B</b>', 'מודגש'], ['u', 'underline', '<u>U</u>', 'קו תחתון'], ['i', 'italic', '<i>I</i>', 'נטוי'],
    ['up', 'up', 'A+', 'הגדלת כתב'], ['dn', 'down', 'A−', 'הקטנת כתב'], ['q', 'quote', '❝', 'ציטוט (Ctrl+Q)'], ['ul', 'insertUnorderedList', '•≡', 'רשימה עם נקודות']];
  var EYE = '<svg viewBox="0 0 24 24"><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/><circle cx="13.2" cy="10.8" r=".9" class="glint"/></svg>';
  ta.insertAdjacentHTML('beforebegin', '<div class="v4tb" id="v4Tb">' + TB.map(function (b) { return '<button type="button" data-cmd="' + b[1] + '" title="' + b[3] + '">' + b[2] + '</button>'; }).join('') +
    '<span class="sp"></span><button type="button" class="v4eye" id="v4Eye" title="הצצה ללימוד האחרון">' + EYE + '</button></div><div class="v4ed" id="v4Ed" contenteditable="true" data-ph="כתוב כאן את הסיכום שלך..."></div><div class="v4peek" id="v4Peek" hidden></div>');
  ta.style.display = 'none';
  var ED = $('v4Ed'), fsz = 3, editT = null;
  function plain(html) { var d = document.createElement('div'); d.innerHTML = html; d.querySelectorAll('li').forEach(function (li) { var ol = li.parentNode && li.parentNode.tagName === 'OL'; li.insertAdjacentText('afterbegin', ol ? ([].indexOf.call(li.parentNode.children, li) + 1) + '. ' : '• '); }); d.querySelectorAll('blockquote').forEach(function (q) { q.insertAdjacentText('afterbegin', '"'); q.insertAdjacentText('beforeend', '"'); });
    document.body.appendChild(d); d.style.cssText = 'position:fixed;left:-9999px;white-space:pre-wrap'; var t = d.innerText; d.remove(); return t.replace(/\n{3,}/g, '\n\n').trim(); }
  function clean(html, noSize) {   // רק עיצוב בסיסי נשמר; noSize (1.1.3, בהדבקה) – בלי גודל הכתב של המקור
    var d = document.createElement('div'), ok = /^(B|STRONG|I|EM|U|BR|DIV|P|UL|OL|LI|BLOCKQUOTE|FONT|SPAN)$/; d.innerHTML = html;
    (function walk(n) { [].slice.call(n.children).forEach(function (c) {
      if (!ok.test(c.tagName)) { c.replaceWith(document.createTextNode(c.textContent)); return; }
      var sz = c.tagName === 'FONT' && !noSize ? c.getAttribute('size') : null, st = c.style || {}, fw = String(st.fontWeight || ''), wr = [];
      if ((fw === 'bold' || fw === 'bolder' || +fw >= 600) && !/^(B|STRONG)$/.test(c.tagName)) wr.push('b');   /* עיצוב שבא כ-style (בהדבקה) – נשמר */
      if (st.fontStyle === 'italic' && !/^(I|EM)$/.test(c.tagName)) wr.push('i');
      if (/underline/.test(st.textDecoration || st.textDecorationLine || '') && c.tagName !== 'U') wr.push('u');
      /* 1.0.1: נשמרים גם צבע, צבע סימון וגודל (למשל בהדבקה מוורד) – לא סוג הכתב */
      var keep = [], col = st.color || (c.tagName === 'FONT' && c.getAttribute('color')) || '', bg = st.backgroundColor || '', fs = st.fontSize || '';
      if (col && !/^(black|#000000|#000|rgb\(0, 0, 0\)|windowtext|inherit|initial)$/i.test(col)) keep.push('color:' + col);
      if (bg && !/^(transparent|white|#fff|#ffffff|rgb\(255, 255, 255\)|rgba\(0, 0, 0, 0\)|inherit|initial)$/i.test(bg)) keep.push('background-color:' + bg);
      var pt = /^([\d.]+)pt$/.exec(fs), px = /^([\d.]+)px$/.exec(fs);
      if (!noSize && (pt || px) && c.tagName !== 'P' && c.tagName !== 'DIV') { var v = pt ? +pt[1] * 4 / 3 : +px[1]; if (v && Math.abs(v - 15) > 1) keep.push('font-size:' + Math.round(Math.min(40, Math.max(10, v))) + 'px'); }
      [].slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); }); if (sz) c.setAttribute('size', sz);
      if (keep.length) c.setAttribute('style', keep.join(';'));
      walk(c);
      wr.forEach(function (t) { var w = document.createElement(t); while (c.firstChild) w.appendChild(c.firstChild); c.appendChild(w); }); }); })(d);
    return d.innerHTML;
  }
  window.kvSumHtml = clean;
  var editorDirty = false, editorTimer = null, editorComposing = false;
  function flushEditor() {
    clearTimeout(editorTimer); editorTimer = null;
    if (!editorDirty) return;
    var html = ED.innerHTML, tx = plain(html); if (!tx.replace(/["\s]/g, '')) tx = '';   // תבנית ריקה (ציטוט + פסקה) = אין טקסט
    ta.value = tx;
    /* 1.0.1: עריכה של סיכום קודם לא נשמרת כטיוטה של הסיכום החדש – אחרת הסיכום הבא נפתח עם התוכן הישן */
    if (!editT) { ta.dispatchEvent(new Event('input')); if (curItem) { V.dh[curItem.id] = html; saveV(); } }
    editorDirty = false;
  }
  function syncTa() {
    editorDirty = true; clearTimeout(editorTimer);
    if (!editorComposing) editorTimer = setTimeout(flushEditor, 250);
  }
  window.kvSyncEditor = flushEditor;
  window.kvFlushEditor = function () { flushEditor(); return flushV(); };
  ED.addEventListener('input', syncTa);
  ED.addEventListener('compositionstart', function () { editorComposing = true; clearTimeout(editorTimer); });
  ED.addEventListener('compositionend', function () { editorComposing = false; syncTa(); });
  ED.addEventListener('blur', flushEditor);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { flushEditor(); flushV(); } });
  /* 0.9.1: בלי תיקון אוטומטי; אנטר – פסקה חדשה בכתב רגיל; Ctrl+Shift+> / < – הגדלה / הקטנה */
  ED.spellcheck = false; ED.setAttribute('autocorrect', 'off'); ED.setAttribute('autocapitalize', 'off'); ED.setAttribute('autocomplete', 'off');
  function inTag(tag) { var n = getSelection().anchorNode; while (n && n !== ED) { if (n.nodeName === tag) return true; n = n.parentNode; } return false; }
  ED.addEventListener('keydown', function (e) {
    if (e.ctrlKey && !e.shiftKey && !e.altKey && e.code === 'KeyQ') {   /* 0.9.6: Ctrl+Q – ציטוט (כמו הכפתור ❝), שוב – מבטל */
      e.preventDefault(); document.execCommand('formatBlock', false, inTag('BLOCKQUOTE') ? 'div' : 'blockquote'); syncTa(); return;
    }
    if (e.ctrlKey && e.shiftKey && (e.key === '>' || e.key === '<' || e.code === 'Period' || e.code === 'Comma')) {
      e.preventDefault(); var up = e.key === '>' || e.code === 'Period';
      fsz = Math.max(2, Math.min(6, fsz + (up ? 1 : -1))); document.execCommand('fontSize', false, String(fsz)); syncTa(); return;
    }
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || inTag('LI')) return;
    var sel = getSelection(); if (!sel.rangeCount || !ED.contains(sel.anchorNode)) return;
    e.preventDefault();
    var r = sel.getRangeAt(0); r.deleteContents();
    var top = r.startContainer === ED ? (ED.childNodes[r.startOffset - 1] || ED.childNodes[r.startOffset] || null) : r.startContainer;
    while (top && top.parentNode !== ED) top = top.parentNode;
    if (!top) { top = document.createElement('div'); top.appendChild(document.createElement('br')); ED.appendChild(top); }
    if (top.nodeType !== 1 || !/^(DIV|P|BLOCKQUOTE|UL|OL|H\d)$/.test(top.nodeName)) {   /* שורה ראשונה בלי עטיפה – עוטפים */
      var w = document.createElement('div'), a = top, b = top;
      while (a.previousSibling && !(a.previousSibling.nodeType === 1 && /^(DIV|P|BLOCKQUOTE|UL|OL)$/.test(a.previousSibling.nodeName))) a = a.previousSibling;
      while (b.nextSibling && !(b.nextSibling.nodeType === 1 && /^(DIV|P|BLOCKQUOTE|UL|OL)$/.test(b.nextSibling.nodeName))) b = b.nextSibling;
      ED.insertBefore(w, a); var n = a; while (n) { var nx = n.nextSibling; w.appendChild(n); if (n === b) break; n = nx; } top = w;
    }
    var tail = document.createRange(); tail.setStart(r.startContainer, r.startOffset); tail.setEndAfter(top.lastChild || top);
    var rest = tail.extractContents().textContent;   /* הטקסט שאחרי הסמן עובר לפסקה החדשה – בכתב רגיל */
    if (!top.textContent && !top.querySelector('br')) top.appendChild(document.createElement('br'));
    var nd = document.createElement('p'); if (rest)   /* 1.1.3: אנטר = <p> עם רווח של פסקה; שורות מודבקות הן <div> בלי רווח */ nd.textContent = rest; else nd.appendChild(document.createElement('br'));
    top.after(nd);
    var c = document.createRange(); c.setStart(rest ? nd.firstChild : nd, 0); c.collapse(true); sel.removeAllRanges(); sel.addRange(c);
    fsz = 3; syncTa(); revealCaret();
  });
  /* 1.0.1: הדבקה (גם מוורד) עם העיצוב – מודגש, נטוי, קו תחתון, גודל, צבע, ציטוט ורשימות – בלי סוג הכתב ובלי רווחי פסקה */
  function pasteHtml(html) {
    var a = html.indexOf('<!--StartFragment-->'), b = html.indexOf('<!--EndFragment-->');
    if (a > -1 && b > a) html = html.slice(a + 20, b);
    var d = document.createElement('div'); d.innerHTML = html;
    d.querySelectorAll('style,script,meta,link,title,xml,head').forEach(function (n) { n.remove(); });
    (function rmc(n) { [].slice.call(n.childNodes).forEach(function (c) { if (c.nodeType === 8) c.remove(); else if (c.nodeType === 1) { if (/:/.test(c.tagName)) { while (c.firstChild) c.parentNode.insertBefore(c.firstChild, c); c.remove(); } else rmc(c); } }); })(d);   // <o:p> ו־comments של וורד
    d.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(function (h) { var w = document.createElement('b'); while (h.firstChild) w.appendChild(h.firstChild); var p = document.createElement('div'); p.appendChild(w); h.replaceWith(p); });
    d.querySelectorAll('p').forEach(function (p) { var w = document.createElement('div'); while (p.firstChild) w.appendChild(p.firstChild); if (p.getAttribute('style')) w.setAttribute('style', p.getAttribute('style')); p.replaceWith(w); });   // 1.1.3: בהדבקה – בלי רווח פסקה
    d.querySelectorAll('td,th').forEach(function (td) { td.insertAdjacentText('beforeend', ' '); });
    d.querySelectorAll('tr,table,tbody,thead,tfoot,td,th,section,article').forEach(function (tr) { var p = document.createElement(/^T[DH]$/.test(tr.tagName) ? 'span' : 'div'); while (tr.firstChild) p.appendChild(tr.firstChild); tr.replaceWith(p); });
    var out = document.createElement('div'); out.innerHTML = clean(d.innerHTML, true);   // 1.1.3: הטקסט המודבק בגודל הרגיל של הסיכום
    out.querySelectorAll('p,div').forEach(function (p) { if (!p.textContent.replace(/ |\s/g, '') && !p.querySelector('br,img')) p.remove(); });   // שורות ריקות של וורד
    return out.innerHTML;
  }
  ED.addEventListener('paste', function (e) {
    e.preventDefault(); var cd = e.clipboardData || window.clipboardData, h = cd.getData('text/html');
    if (h && /<[a-z]/i.test(h)) { var s = pasteHtml(h); if (s.replace(/<[^>]*>|\s/g, '')) { document.execCommand('insertHTML', false, s); syncTa(); revealCaret(); return; } }
    document.execCommand('insertText', false, cd.getData('text/plain')); revealCaret();
  });
  /* 1.0.1: גלילה אוטומטית אל השורה שבה כותבים (אנטר בשורה האחרונה, הקלדה, הדבקה) */
  function revealCaret() {
    requestAnimationFrame(function () {
      var s = getSelection(); if (!s.rangeCount || !ED.contains(s.anchorNode)) return;
      var r = s.getRangeAt(0).cloneRange(), rect = r.getClientRects()[0];
      if (!rect || !rect.height) { var n = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentNode; rect = n && n.getBoundingClientRect(); }
      if (!rect) return;
      var box = ED.getBoundingClientRect(), pad = 12;
      if (rect.bottom > box.bottom - pad) ED.scrollTop += rect.bottom - box.bottom + pad;
      else if (rect.top < box.top + pad) ED.scrollTop -= box.top + pad - rect.top;
      var host = ED.closest('.mb'); if (host) { var hb = host.getBoundingClientRect(), eb = ED.getBoundingClientRect(); if (eb.bottom > hb.bottom) host.scrollTop += eb.bottom - hb.bottom + 8; }
    });
  }
  ED.addEventListener('input', revealCaret);
  ED.addEventListener('keyup', function (e) { if (e.key === 'Enter' || /^Arrow/.test(e.key) || e.key === 'PageDown' || e.key === 'End') revealCaret(); });
  $('v4Tb').addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
  $('v4Tb').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cmd]'); if (!b) return; ED.focus(); var c = b.dataset.cmd;
    if (c === 'up' || c === 'down') { fsz = Math.max(2, Math.min(6, fsz + (c === 'up' ? 1 : -1))); document.execCommand('fontSize', false, String(fsz)); }
    else if (c === 'quote') { var inQ = (function (n) { while (n && n !== ED) { if (n.nodeName === 'BLOCKQUOTE') return true; n = n.parentNode; } return false; })(getSelection().anchorNode); document.execCommand('formatBlock', false, inQ ? 'div' : 'blockquote'); }
    else document.execCommand(c, false, null);
    syncTa();
  });
  // עין – הצצה לטקסט של הלימוד האחרון
  var peek = $('v4Peek');
  $('v4Eye').onclick = async function () {
    if (!peek.hidden) { peek.hidden = true; return; }
    var it = curItem; if (!it) return; peek.hidden = false; peek.innerHTML = '<div class="sub">טוען...</div>';
    var p = it._p && !it._p.error ? it._p : null, b, s, e;
    if (it.fin) { b = it.fin.b; e = it.fin.i; s = Math.max(0, e - 14); }
    else if (it.time && it.pos) { b = it.pos.b; s = Math.max(0, it.pos.i - 6); e = it.pos.i + 8; }
    else if (p) { b = p.b; s = p.s; e = Math.min(p.e, p.s + 30); }
    if (!b || !KV.HAS) { peek.innerHTML = '<div class="sub">אין עדיין לימוד להציג</div>'; return; }
    var out = [];
    for (var i = s; i <= e; i += 8) {
      var ps = []; for (var k = i; k <= Math.min(e, i + 7); k++) ps.push(KV.call('reader.getSectionTextMap', { bookId: b, sectionIndex: k, layer: 'source', limit: 1 }));
      (await Promise.all(ps)).forEach(function (r) { var t = r && r.success && r.data && r.data.sourceText; if (t) out.push(t); });
    }
    peek.innerHTML = '<div class="v4pk-h">' + esc((it._p && it._p.label) || it.title) + '</div>' + (out.length ? out.map(function (t) { return '<p>' + t + '</p>'; }).join('') : '<div class="sub">לא הצלחתי לקרוא את הטקסט</div>');
  };
  document.addEventListener('mousedown', function (e) { if (!peek.hidden && !e.target.closest('#v4Peek') && !e.target.closest('#v4Eye')) peek.hidden = true; });

  var approvalBusy = false;
  var _open4 = window.openSummary;
  window.openSummary = function (it) {
    if (approvalBusy) return;
    flushEditor();
    _open4(it); peek.hidden = true; fsz = 3;
    if (editT) { $('approve').textContent = 'שמור שינויים'; ED.innerHTML = editT.html; }
    else {
      $('approve').textContent = 'אשר סיכום';
      /* 1.0.1: טיוטה שזהה לסיכום שכבר נשמר – שארית של עריכה קודמת; לא נטענת */
      var dh = V.dh[it.id], saved = (window.summaries && summaries[it.id]) || [];
      if (dh && saved.some(function (s) { return (s.html && (s.html === dh || s.html === clean(dh))) || (s.t && s.t === plain(dh)); })) { delete V.dh[it.id]; dh = ''; if (window.drafts) drafts[it.id] = ''; ta.value = ''; saveV(); }
      var body = dh || esc(ta.value).replace(/\n/g, '<br>');
      if (!String(body).replace(/<br\s*\/?>|&nbsp;|\s/g, '')) {   /* 1.0.1: סיכום חדש – שורה ראשונה ציטוט, ואחריה פסקה רגילה */
        ED.innerHTML = '<blockquote><br></blockquote><div><br></div>';
        setTimeout(function () { var q = ED.querySelector('blockquote'); if (!q) return; var r = document.createRange(); r.setStart(q, 0); r.collapse(true); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }, 60);
      } else ED.innerHTML = body;
    }
    var tl = document.querySelector('#sumOv .today-lbl'); if (tl && tl.firstChild && tl.firstChild.nodeType === 3) tl.firstChild.textContent = (editT ? 'עריכת סיכום · ' + editT.d : window._sumDate ? 'סיכום ליום ' + kvHebLabel(new Date(window._sumDate + 'T12:00')) : 'היום · ' + kvHebLabel(new Date())) + ' ';
    setTimeout(function () { ED.focus(); }, 40);
  };
  new MutationObserver(function () { if (!SO2.classList.contains('on')) { flushEditor(); flushV(); editT = null; peek.hidden = true; setTimeout(function () { window._sumDate = null; }, 0); } }).observe(SO2, { attributes: true, attributeFilter: ['class'] });

  SO2.addEventListener('click', function (e) {
    if (approvalBusy) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  $('approve').onclick = async function () {
    if (approvalBusy || !curItem) return;
    flushEditor();
    var S = kvSummaries(), it0 = curItem, html = clean(ED.innerHTML), t = plain(html);
    var edit = editT, record, previous, added = false, committed = false;
    var button = $('approve'), label = button.textContent, ref = null;
    var forDate = window._sumDate || window.kvViewDs, nd = forDate ? new Date(forDate + 'T12:00') : new Date();
    approvalBusy = true; button.disabled = true; button.textContent = 'שומר…'; ED.contentEditable = 'false';
    SO2.setAttribute('aria-busy', 'true');
    try {
      // Persist the current draft before touching the summary collection.
      if (!await flushV()) throw new Error('Draft was not saved');
      if (edit) {
        record = (S[edit.sid] || [])[edit.sk];
        if (!record) throw new Error('Summary no longer exists');
        previous = { t: record.t, html: record.html, hasHtml: Object.prototype.hasOwnProperty.call(record, 'html') };
        record.t = t || '(ללא טקסט)'; record.html = html;
      } else {
        if (KV.HAS && V.sumToNote !== false) { try { ref = await notePlace(it0); } catch (e) { ref = null; } }
        record = { d: kvHebLabel(nd), date: kvIso(nd), s: it0.st, t: t || '(ללא טקסט)', html: html, ref: ref };
        (S[it0.id] = S[it0.id] || []).push(record); added = true;
      }
      kvSave();
      if (!await kvFlushSave()) throw new Error('Summary was not saved');
      committed = true;
      drafts[it0.id] = ''; delete V.dh[it0.id];
      var cleanup = await Promise.all([flushV(), KV.sset('drafts', drafts)]);
      editT = null; SO2.classList.remove('on');
      if (edit) { renderCal(); toast('הסיכום עודכן'); }
      else celebrate('sum');
      if (cleanup.some(function (ok) { return !ok; })) toast('הסיכום נשמר, אך ניקוי הטיוטה לא הצליח');
      if (!edit && ref && t && KV.HAS) {
        KV.call('notes.add', { bookId: ref.b, lineNumber: ref.i, content: 'סיכום הספקים – ' + kvHebLabel(nd) + ':\n' + t }).then(function (r) {
          if (r && r.success) toast('הסיכום נשמר גם כהערה בספר');
        });
      }
    } catch (e) {
      if (!committed) {
        // Retry starts from the same collection, including after a failed write.
        if (added) { var list = S[it0.id] || [], index = list.indexOf(record); if (index >= 0) list.splice(index, 1); }
        else if (previous) { record.t = previous.t; if (previous.hasHtml) record.html = previous.html; else delete record.html; }
        if (added || previous) kvSave();
        $('saved').textContent = 'השמירה לא הצליחה. הטיוטה נשארה פתוחה – אפשר לנסות שוב.';
        toast('השמירה לא הצליחה – הטיוטה לא נמחקה');
      } else {
        editT = null; SO2.classList.remove('on');
        toast('הסיכום נשמר, אך ניקוי הטיוטה לא הצליח');
      }
    } finally {
      approvalBusy = false; button.disabled = false; button.textContent = label; ED.contentEditable = 'true';
      SO2.removeAttribute('aria-busy');
    }
  };

  /* איפה לשים את הסיכום כהערה: בספר של הלימוד, במקום שבו הפסקת (0.6.3).
     "סיימתי כאן" → המקום הזה; אחרת המקום האחרון שנפתח בספר הזה; אחרת תחילת ההספק.
     אם כבר יש הערה באותה פסקה – עוברים לפסקה שאחריה. */
  async function notePlace(it) {
    var p = it._p && !it._p.error && it._p.b ? it._p : null, b = null, i = null;
    if (it.fin) { b = it.fin.b; i = it.fin.i; }
    else if (it.time && it.pos && it.pos.b) { b = it.pos.b; i = it.pos.i; }
    else if (p) { b = p.b; i = p.s; }
    if (!b || typeof i !== 'number') return null;
    var r = await KV.call('notes.list', { bookId: b }), d = r && r.success && r.data, ns = Array.isArray(d) ? d : (d && Array.isArray(d.notes) ? d.notes : []);
    var used = {}; ns.forEach(function (n) { var ln = n.lineNumber != null ? n.lineNumber : n.line; if (typeof ln === 'number') used[ln] = 1; });
    for (var k = 0; k < 30 && used[i]; k++) i++;
    return { b: b, i: i };
  }

  /* כרטיס סיכום: עיצוב שנשמר + כפתור עריכה */
  var _sumCard = window.sumCard;
  window.sumCard = function (s) {
    var h = _sumCard(s);
    if (s.sid != null) h = h.replace('<button class="sumdel"', '<button class="v4edit" title="עריכה" data-sid="' + esc(s.sid) + '" data-sk="' + s.sk + '"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button><button class="sumdel"');
    if (s.html) { var k = h.lastIndexOf('</div>'), a = h.indexOf('</div>') + 6; h = h.slice(0, a) + '<div class="v4sh">' + clean(s.html) + '</div>' + h.slice(k); }
    var hd = h.indexOf('</div>');   /* 0.9.6: כפתור העתקה – עם כל העיצוב */
    if (hd > -1) h = h.slice(0, hd) + '<button class="v4copy" title="העתק את הסיכום עם העיצוב"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button>' + h.slice(hd);
    return h;
  };
  /* העתקת סיכום: HTML לוורד/מייל (גדלים, הדגשה, ציטוט, רשימות) + טקסט רגיל */
  var FS = { 1: '10px', 2: '13px', 3: '16px', 4: '18px', 5: '24px', 6: '32px', 7: '48px' };
  function richCopyHtml(card) {
    var c = card.cloneNode(true), hdr = c.querySelector('.d'); if (hdr) hdr.remove();
    var src = c.querySelector('.v4sh') || c, cs = getComputedStyle(document.body);
    var acc = (cs.getPropertyValue('--accent') || '#6750A4').trim(), bg = (cs.getPropertyValue('--card') || '#F7F2FA').trim();
    src.querySelectorAll('font[size]').forEach(function (f) { var sp = document.createElement('span'); sp.style.fontSize = FS[f.getAttribute('size')] || '16px'; while (f.firstChild) sp.appendChild(f.firstChild); f.replaceWith(sp); });
    src.querySelectorAll('blockquote').forEach(function (q) { q.setAttribute('style', 'margin:4px 0;padding:4px 10px;border-right:3px solid ' + acc + ';background:' + bg + ';'); });
    src.querySelectorAll('div,p').forEach(function (p) { if (!p.getAttribute('style')) p.setAttribute('style', 'margin:0'); });   /* 1.0.1: בלי רווח בין פסקאות */
    return '<div dir="rtl" style="direction:rtl;text-align:right;font-size:16px;line-height:1.6">' + src.innerHTML + '</div>';
  }
  async function copySummary(card) {
    var html = richCopyHtml(card), tmp = document.createElement('div'); tmp.innerHTML = html;
    var text = plain(tmp.innerHTML);
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
        return true;
      }
    } catch (e) {}
    try {   /* גיבוי: בחירה של העותק המעוצב והעתקה רגילה */
      tmp.setAttribute('contenteditable', 'true'); tmp.style.cssText = 'position:fixed;left:-9999px;top:0;white-space:normal'; document.body.appendChild(tmp);
      var r = document.createRange(); r.selectNodeContents(tmp); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      var ok = document.execCommand('copy'); sel.removeAllRanges(); tmp.remove(); return ok;
    } catch (e) { tmp.remove(); return false; }
  }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('.v4copy'); if (!b) return; e.preventDefault(); e.stopPropagation();
    var card = b.closest('.pv'); if (!card) return;
    toast((await copySummary(card)) ? 'הסיכום הועתק – עם העיצוב' : 'ההעתקה לא הצליחה');
  }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.v4edit'); if (!b || approvalBusy) return; e.preventDefault(); e.stopPropagation();
    var sid = b.dataset.sid, sk = +b.dataset.sk, x = (kvSummaries()[sid] || [])[sk]; if (!x) return;
    var it = items.find(function (z) { return z.id === sid; }) || { id: sid, title: ((window.kvOpts ? kvOpts() : {}).archived || {})[sid] || 'סיכום', st: x.s };
    editT = { sid: sid, sk: sk, d: x.d || '', html: x.html || esc(x.t).replace(/\n/g, '<br>') };
    var io = $('itemOv'); if (io) io.classList.remove('on');
    openSummary(it);
  }, true);

  /* ---------- חגיגה ---------- */
  // Create the acknowledgement only when it is first shown. The canvas has no
  // backing store until animated effects are actually requested.
  var CEL = null, cv = null, cx = null, W = 0, H = 0, C = [], P = [], PH = [], raf = 0, t0 = 0, lastB = 0, closeT = null;
  var reducedMotion = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  function ensureCelebration() {
    if (CEL) return;
    CEL = document.createElement('div'); CEL.className = 'v4cel'; CEL.innerHTML = '<div class="v4dim"></div><div class="v4white" id="v4White"></div><canvas id="v4Cv"></canvas><div class="v4card" id="v4Card"><svg class="v4heart" viewBox="0 0 24 22"><path d="M12 21s-8.5-5.3-10.6-10.2C-.1 6.2 3.1 1.5 7.2 1.5c2.2 0 3.8 1.2 4.8 2.8 1-1.6 2.6-2.8 4.8-2.8 4.1 0 7.3 4.7 5.8 9.3C20.5 15.7 12 21 12 21z"/><path class="hl" d="M6.5 5.2c-1.4.4-2.4 1.8-2.3 3.4"/></svg><div class="v4h1" id="v4H1"></div><div class="v4h2" id="v4H2"></div><div class="v4h3">תן לעצמך טפיחה על השכם, אין מישהו אחר שיעשה את זה!</div><button class="btn pri" id="v4Close">סגור</button></div>';
    document.body.appendChild(CEL);
    cv = $('v4Cv'); cv.width = cv.height = 0;
    $('v4Close').onclick = hideCel; CEL.querySelector('.v4dim').onclick = hideCel;
  }
  function rs() {
    var r = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * r; cv.height = H * r; cx = cv.getContext('2d');
    if (cx) cx.setTransform(r, 0, 0, r, 0, 0);
    return !!cx;
  }
  function releaseEffects() {
    cancelAnimationFrame(raf); raf = 0; C = []; P = []; PH = [];
    if (cv) cv.width = cv.height = 0;
    cx = null; W = H = 0;
    if (CEL) $('v4White').style.opacity = 0;
  }
  var COL = ['#E0465A', '#F6A623', '#E9B949', '#2E9D52', '#3B82F6', '#6750A4', '#EC4899', '#14B8A6'];
  function R(a, b) { return a + Math.random() * (b - a); }
  function hideCel() {
    clearTimeout(closeT); closeT = null;
    if (CEL) CEL.classList.remove('on');
    releaseEffects();
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) hideCel(); });
  addEventListener('pagehide', hideCel);
  if (reducedMotion) {
    var motionChanged = function () { if (reducedMotion.matches) releaseEffects(); };
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', motionChanged);
    else if (reducedMotion.addListener) reducedMotion.addListener(motionChanged);
  }
  addEventListener('resize', function () { if (raf && cx) rs(); });
  function show(kind) {
    if (document.hidden) return;
    ensureCelebration(); releaseEffects();
    CEL.dataset.kind = kind === 'time' ? 'time' : 'sum';
    $('v4H1').textContent = kind === 'time' ? 'אשרייך' : 'אשרינו';
    $('v4H2').textContent = kind === 'time' ? 'יישר כחך!' : 'זכינו לעשות נחת רוח לה\' יתברך';
    CEL.classList.add('on'); clearTimeout(closeT); closeT = setTimeout(hideCel, 7000);
    if (V.celeb === false) return;
    try { joy(); } catch (e) {}
    if ((reducedMotion && reducedMotion.matches) || !rs()) return;
    C = []; P = []; t0 = performance.now(); lastB = 0;
    for (var i = 0; i < 200; i++) C.push({ x: R(0, W), y: R(-H * .8, -10), vx: R(-1, 1), vy: R(1, 3), w: R(6, 11), h: R(3, 6), rot: R(0, 6), vr: R(-.25, .25), c: COL[i % COL.length] });
    PH = [[.08, .25], [.92, .3], [.12, .8], [.88, .82], [.5, .92], [.3, .15], [.72, .12]].sort(function () { return Math.random() - .5; }).slice(0, 4).map(function (z) { return [W * z[0] + R(-40, 40), H * z[1] + R(-30, 30)]; });
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function loop(now) {
    raf = 0;
    if (document.hidden || !cx || !CEL.classList.contains('on')) { releaseEffects(); return; }
    var t = now - t0, n = performance.now(), glow = 0; cx.clearRect(0, 0, W, H);
    C = C.filter(function (p) { p.vy += .04; p.vx *= .985; p.x += p.vx + Math.sin(p.rot) * .6; p.y += p.vy; p.rot += p.vr; if (p.y > H + 20) return false;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2)) + .6); cx.restore(); return true; });
    if (t < 3600 && n - lastB > R(90, 200)) { lastB = n; var ph = PH[Math.floor(R(0, PH.length))], k = Math.random() < .5 ? Math.floor(R(2, 4)) : 1;
      for (var i = 0; i < k; i++) P.push({ x: ph[0] + R(-30, 30), y: ph[1] + R(-20, 20), b: n + i * R(60, 110), r: R(16, 28), rot: R(0, .5) }); }
    P = P.filter(function (p) { var a = (n - p.b) / 170; if (a < 0) return true; if (a > 1) return false; var o = a < .12 ? a / .12 : Math.pow(1 - (a - .12) / .88, 2); glow = Math.max(glow, o * .12);
      var g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5); g.addColorStop(0, 'rgba(255,255,255,' + o + ')'); g.addColorStop(.12, 'rgba(255,255,255,' + o * .9 + ')'); g.addColorStop(.35, 'rgba(225,238,255,' + o * .35 + ')'); g.addColorStop(1, 'rgba(225,238,255,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, p.r * 5, 0, 7); cx.fill();
      cx.save(); cx.translate(p.x, p.y); var s = cx.createLinearGradient(-p.r * 9, 0, p.r * 9, 0); s.addColorStop(0, 'rgba(200,225,255,0)'); s.addColorStop(.5, 'rgba(255,255,255,' + o * .9 + ')'); s.addColorStop(1, 'rgba(200,225,255,0)');
      cx.fillStyle = s; cx.fillRect(-p.r * 9, -1.5, p.r * 18, 3); cx.rotate(p.rot); cx.strokeStyle = 'rgba(255,255,255,' + o * .8 + ')'; cx.lineWidth = 1.2;
      for (var q = 0; q < 6; q++) { cx.rotate(Math.PI / 3); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(p.r * (q % 2 ? 2.2 : 3.4), 0); cx.stroke(); } cx.restore(); return true; });
    $('v4White').style.opacity = glow;
    if (t < 4200 || C.length) raf = requestAnimationFrame(loop); else releaseEffects();
  }
  window.celebrate = function (kind) { show(kind === 'time' ? 'time' : 'sum'); };
  window.timeUp = function () { show('time'); };
  window.kvCelebrate = show;

  /* ---------- יומן לימוד (לחזרות ולסיכום השבועי) ---------- */
  function nbk(x) { return String(x || '').replace(/["'״׳\s]/g, ''); }
  function curP(it, t) { return it._p && !it._p.error && !it._p.soon && it._p.b && it._pDay === t ? it._p : null; }
  /* נקודת ההתחלה של הלימוד היום – נשמרת לפני ש"סיימתי כאן" דורס את המקום הקודם (גרסה 0.6.1) */
  window.kvMarkStart = function (it, b, at) {
    var t = iso(new Date()); if (it.dayStart && it.dayStart.d === t) return;
    var o = it.fin, p = curP(it, t), i = null;
    if (typeof at === 'number') i = at;
    else if (o && nbk(o.b) === nbk(b)) i = o.i + 1;
    else if (it.time && it.pos && nbk(it.pos.b) === nbk(b)) i = it.pos.i;
    else if (p && nbk(p.b) === nbk(b)) i = p.s;
    it.dayStart = { d: t, b: b, i: i };
  };
  /* מה נלמד היום בפועל – לפי אותו מקום ש"פתח באוצריא" פותח, ולא לפי ההספק המתוכנן */
  function learned(it, t) {
    var p = curP(it, t), ds = it.dayStart && it.dayStart.d === t && it.dayStart.i != null ? it.dayStart : null;
    var len = p ? Math.max(0, Math.min(p.e - p.s, 60)) : 15, base = { d: t, id: it.id, title: it.title, v: 2 };
    var fin = it.fin && it.fin.d === t && !it.fin.manual ? it.fin : null;
    if (fin) {
      var s = null, lb = it._finAtLabel ? 'עד ' + it._finAtLabel : 'עד המקום שסימנת "סיימתי כאן"';
      if (ds && nbk(ds.b) === nbk(fin.b) && ds.i <= fin.i) s = ds.i;
      else if (p && nbk(p.b) === nbk(fin.b) && p.s <= fin.i && fin.i - p.s <= 400 && !(it.dayStart && it.dayStart.d === t)) { s = p.s; lb = p.label + ' · ' + lb; }
      if (s == null) s = Math.max(0, fin.i - 10);
      return Object.assign(base, { label: lb, b: fin.b, s: s, e: fin.i });
    }

    if (it.time) {
      var st = ds || it.pos; if (!st || !st.b) return p ? Object.assign(base, { label: 'לפי זמן', b: p.b, s: p.s, e: p.s + 15 }) : null;
      var en = it.pos && nbk(it.pos.b) === nbk(st.b) && it.pos.i > st.i ? it.pos.i : st.i + 15;
      return Object.assign(base, { label: 'לפי זמן', b: st.b, s: st.i, e: en });
    }
    if (it.fin) return Object.assign(base, { label: it._finLabel || 'המשך מהמקום שסימנת "סיימתי כאן"', b: it.fin.b, s: it.fin.i + 1, e: it.fin.i + 1 + len });   // "פתח באוצריא" ממשיך מכאן
    if (p) return Object.assign(base, { label: p.label, b: p.b, s: p.s, e: p.e });
    return null;
  }
  function logToday() {
    if (!vLoaded && KV.HAS) return;   // לא לדרוס את היומן לפני שנטען
    var t = iso(new Date()), ch = false;
    items.forEach(function (it) {
      if (it.prayer || it.id === 'po' || it.personal && !it.pbook) return;
      var k = V.log.findIndex(function (x) { return x.d === t && x.id === it.id; });
      if (it.st !== 1) { if (k > -1) { V.log.splice(k, 1); ch = true; } return; }   // בוטל הסימון – גם הרישום יורד
      var e = learned(it, t); if (!e) return;
      if (k > -1) { var o = V.log[k]; if (o.b === e.b && o.s === e.s && o.e === e.e && o.label === e.label) return; V.log[k] = e; }   // מתעדכן גם אחרי "סיימתי כאן" מאוחר יותר
      else V.log.push(e);
      ch = true;
    });
    /* 0.9.6: לימוד השבוע לחזרות – רק מה שסומן "סיימתי את הלימוד כאן"; יום אחד = קטע אחד (מתחילת הלימוד באותו יום ועד הסימון האחרון) */
    V.wk = V.wk || {};
    items.forEach(function (it) {
      if (it.prayer || it.id === 'po' || it.id === 'pr' || !it.fin || it.fin.manual || !it.fin.d || !it.fin.b) return;
      var f = it.fin, e = learned(it, f.d); if (!e || !e.b) return;
      var seg = { d: f.d, w: weekOf(f.ts || new Date(f.d + 'T12:00').getTime()), b: e.b, s: Math.min(e.s, e.e), e: e.e };
      var L = V.wk[it.id] = V.wk[it.id] || [], k = L.findIndex(function (x) { return x.d === f.d; });
      if (k > -1) { var o = L[k]; if (o.b === seg.b && o.s === seg.s && o.e === seg.e && o.w === seg.w) return; L[k] = seg; } else L.push(seg);
      ch = true;
    });
    var old = new Date(); old.setDate(old.getDate() - 21); var o0 = iso(old);
    Object.keys(V.wk).forEach(function (id) { var a = V.wk[id].filter(function (x) { return x.d >= o0; }); if (a.length !== V.wk[id].length) { ch = true; if (a.length) V.wk[id] = a; else delete V.wk[id]; } });
    var wk = new Date(); wk.setDate(wk.getDate() - 7); var w0 = iso(wk), n0 = V.log.length;
    V.log = V.log.filter(function (x) { return x.d >= w0; });   // 0.6.9: זיכרון של שבוע אחד בלבד
    if (ch || V.log.length !== n0) saveV();
  }
  window.kvLogToday = function () { if (V && V.log) logToday(); };
  var _render4 = window.render;
  window.render = function () { _render4(); try { logToday(); } catch (e) {} };

  /* ---------- לשונית "חזרות" ---------- */
  var tabs = document.querySelector('.tabs'), calTab = document.querySelector('.tab[data-v=cal]');
  var rt = document.createElement('button'); rt.className = 'tab'; rt.dataset.v = 'rep'; rt.textContent = 'חזרות';
  calTab.parentNode.insertBefore(rt, calTab.nextSibling);
  var rsec = document.createElement('section'); rsec.className = 'view'; rsec.id = 'v-rep';
  rsec.innerHTML = '<div class="v4rh"><div><b>חזרות</b><div class="sub">ארבעה ריבועים – חזרה ראשונה, שנייה, שלישית ורביעית.</div></div><span class="sp"></span><button class="linkbtn" data-feedback="bug" data-from="חזרות" style="margin-inline-end:10px">דווח על בעיה</button><button class="btn pri" id="v4RepAdd">+ לחזור על לימוד</button></div><div id="v4RepList"></div>';
  $('v-cal').parentNode.insertBefore(rsec, $('v-cal').nextSibling);
  rt.onclick = function () { document.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('on', x === rt); }); document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('on', v.id === 'v-rep'); }); drawRep(); };
  var CHK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function drawRep() {
    $('v4RepList').innerHTML = V.rep.length ? V.rep.map(function (r, k) {
      return '<div class="v4rrow" data-k="' + k + '"><button class="v4rt" data-open="' + k + '"' + (r.b ? '' : ' disabled') + '><b>' + esc(r.t) + '</b>' + (r.sub ? '<span class="sub">' + esc(r.sub) + '</span>' : '') + '</button><span class="sp"></span>' +
        [0, 1, 2, 3].map(function (i) { return '<button class="v4box' + (r.ch[i] ? ' on' : '') + '" data-box="' + i + '" title="חזרה ' + ['ראשונה', 'שנייה', 'שלישית', 'רביעית'][i] + '">' + CHK + '</button>'; }).join('') +
        '<button class="v4rdel" data-del="' + k + '" title="הסר">×</button></div>';
    }).join('') : '<div class="sub" style="padding:18px 4px">אין עדיין חזרות. לחץ על "+ לחזור על לימוד" ובחר מה שלמדת.</div>';
  }
  $('v4RepList').addEventListener('click', function (e) {
    var row = e.target.closest('.v4rrow'); if (!row) return; var r = V.rep[+row.dataset.k];
    var bx = e.target.closest('[data-box]'); if (bx) { var i = +bx.dataset.box; r.ch[i] = r.ch[i] ? 0 : 1; saveV(); drawRep(); return; }
    if (e.target.closest('[data-del]')) { V.rep.splice(+row.dataset.k, 1); saveV(); drawRep(); return; }
    if (e.target.closest('[data-open]') && r.b) openRep(r);
  });
  async function openMarked(b, s, e) {
    if (!KV.HAS) { toast('הפתיחה עובדת רק בתוך אוצריא'); return; }
    var ok = await KV.openAt(b, s); if (!ok) { toast('לא הצלחתי לפתוח את הספר'); return; }
    setTimeout(async function () { try { await KV.highlightRange(b, s, Math.max(s, e == null ? s : e)); } catch (x) {} }, 600);
  }
  window.kvOpenMarked = openMarked;
  window.kvLogFor = function (ds, id) { return (V.log || []).filter(function (x) { return x.d === ds && x.id === id; }).pop() || null; };
  var RO = document.createElement('div'); RO.className = 'ov'; RO.id = 'v4RepOv';
  RO.innerHTML = '<div class="modal" style="width:min(520px,100%)"><div class="mh"><b>על מה לחזור?</b><span class="sp"></span><button class="ib" data-close="v4RepOv"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="mb"><div class="hint">בחר ממה שלמדת – הלימוד ייפתח באוצריא כשהוא מסומן.</div><div id="v4RepPick"></div><div class="f" style="margin-top:12px"><label class="l">או כתוב כותרת משלך</label><input type="text" id="v4RepFree" placeholder="לדוגמה: הלכות שבת פרק ג"></div></div><div class="mf"><span class="sp"></span><button class="btn" data-close="v4RepOv">ביטול</button><button class="btn pri" id="v4RepFreeAdd">הוסף</button></div></div>';
  document.body.appendChild(RO);
  RO.addEventListener('click', function (e) { if (e.target === RO || e.target.closest('[data-close=v4RepOv]')) RO.classList.remove('on'); });
  /* ---------- 0.9.6: על מה לחזור – הלימוד של כל שבוע, ממוצאי שבת, רק מה שסומן "סיימתי את הלימוד כאן" ---------- */
  var NF = { d: null, m: null };   // צאת שבת של השבת הזו (בדקות מחצות)
  async function loadNightfall() {
    var d = new Date(); if (d.getDay() !== 6 || NF.d === iso(d)) return;
    var m = null;
    try {
      var r = await KV.call('calendar.getDailyTimes', { date: iso(d) }), x = (r && r.success && r.data) || {};
      var tz = x.tzeit || x.tzais || x.tzeitHakochavim || x.nightfall, ss = x.sunset || x.shkia || x.shkiah;
      var v = tz || ss; if (v && /^\d{1,2}:\d{2}/.test(v)) { var a = v.split(':'); m = +a[0] * 60 + +a[1] + (tz ? 0 : 25); }
    } catch (e) {}
    NF = { d: iso(d), m: m };
  }
  function weekOf(ts) {   // יום ראשון של השבוע; מוצאי שבת כבר שייך לשבוע הבא
    var d = new Date(ts), sun = new Date(d); sun.setHours(12, 0, 0, 0); sun.setDate(d.getDate() - d.getDay());
    if (d.getDay() === 6) {
      var nf = NF.d === iso(d) && NF.m != null ? NF.m : ([10, 11, 0, 1, 2].indexOf(d.getMonth()) > -1 ? 17 * 60 + 30 : 20 * 60);
      if (d.getHours() * 60 + d.getMinutes() >= nf) sun.setDate(sun.getDate() + 7);
    }
    return iso(sun);
  }
  window.kvWeekOf = weekOf;
  function revComm(it) {   // בתורה (מקרא עם מפרש) – החזרה פותחת רק את המפרש
    if (!it || (it.c !== 'פרשת השבוע' && it.c !== 'תנ"ך')) return null;
    var cf = it.cfg || {}, c = (cf.ex && cf.ex.comm) || (cf.comms && cf.comms[0]) || (it._p && it._p.comms && it._p.comms[0]);
    return c || null;
  }
  function weekRanges(w) {   // לכל לימוד: מתחילת הלימוד בשבוע ועד הסימון האחרון, לכל ספר בנפרד
    var out = [];
    items.forEach(function (it) {
      var L = ((V.wk || {})[it.id] || []).filter(function (x) { return x.d >= w; }).sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
      var g = [];
      L.forEach(function (x) { var y = g.find(function (z) { return nb(z.b) === nb(x.b); }); if (y) { y.s = Math.min(y.s, x.s); y.e = Math.max(y.e, x.e); y.n++; y.last = x.d; } else g.push({ b: x.b, s: x.s, e: x.e, n: 1, first: x.d, last: x.d }); });
      g.forEach(function (y) { out.push({ it: it, b: y.b, s: y.s, e: y.e, n: y.n, first: y.first, last: y.last }); });
    });
    return out;
  }
  async function labelAt(it, b, i) {   // "פרק ג" / "סימן תקצה, ב" – לפי חלוקת הלימוד
    try {
      var sp = (window.planSpec && planSpec(it)) || {}, kind = sp.kind && sp.kind !== 'para' ? sp.kind : (sp.kind || 'auto');
      var u = await KV.units(b, kind);   // shared bounded cache in core.js
      var k = u.findIndex(function (x) { return x.e >= i; }); if (k < 0) k = u.length - 1;
      return u[k] ? u[k].t : '';
    } catch (e) { return ''; }
  }
  async function rangeText(r) {
    var a = await labelAt(r.it, r.b, r.s), z = await labelAt(r.it, r.b, r.e), bk = String(r.b).replace(/^משנה תורה,\s*/, '');
    var pre = a && a.indexOf(bk) === 0 ? '' : bk + ' ';
    if (!a) return bk;
    return a === z || !z ? pre + a : pre + a + ' – ' + (z.indexOf(bk) === 0 ? z.slice(bk.length).trim() : z);
  }
  async function openComm(b, s, e, cm) {   // פותח את המפרש עצמו, מסומן מתחילת החזרה ועד סופה
    async function hits(i) {
      var r = await KV.call('library.getLinks', { bookId: b, index: i, startLine: i, endLine: i, linkTypes: ['commentary'] });
      var ls = r && r.success && r.data && (r.data.links || r.data) || [];
      return (Array.isArray(ls) ? ls : []).filter(function (l) { return String(l.targetTitle || '').indexOf(cm) === 0 && typeof l.targetLine === 'number'; }).sort(function (x, y) { return x.targetLine - y.targetLine; });
    }
    var a = null, z = null, i;
    for (i = s; i <= Math.min(e, s + 40) && !a; i++) { var h = await hits(i); if (h.length) a = h[0]; }
    if (!a) return false;
    for (i = e; i >= Math.max(s, e - 40) && !z; i--) { var h2 = await hits(i); if (h2.length) z = h2[h2.length - 1]; }
    var end = z && z.targetTitle === a.targetTitle && z.targetLine >= a.targetLine ? z.targetLine : a.targetLine;
    var ok = await KV.openAt(a.targetTitle, a.targetLine); if (!ok) return false;
    setTimeout(async function () { try { await KV.highlightRange(a.targetTitle, a.targetLine, end); } catch (x) {} }, 600);
    return true;
  }
  async function openRep(r) {
    if (r.cm && KV.HAS) { toast('פותח את ' + r.cm + '…'); if (await openComm(r.b, r.s, r.e, r.cm)) return; toast('לא מצאתי את ' + r.cm + ' לקטע הזה – פותח את המקרא'); }
    openMarked(r.b, r.s, r.e);
  }
  window.kvOpenRep = openRep;
  function revTitle(it) { var cm = revComm(it), t = it.title || ''; return cm && t.indexOf(cm) < 0 ? t + ' – ' + cm : t; }
  function wkName() { return 'שבעת הימים האחרונים'; }
  $('v4RepAdd').onclick = async function () {
    await loadNightfall(); logToday();
    /* 0.9.6: תמיד שבעה ימים אחורה (כולל היום) */
    var d7 = new Date(); d7.setDate(d7.getDate() - 6); var from = iso(d7), cur = 'last7';
    var R = [], h = '';
    [from].forEach(function (w) {
      var rs = weekRanges(w); if (!rs.length) return;
      h += '<div class="sec v4wk" style="margin:10px 0 4px;font-weight:700">שבעת הימים האחרונים</div>';
      rs.forEach(function (r) { r.w = cur; var k = R.push(r) - 1;
        h += '<button class="v4pick" data-l="' + k + '"><b>' + esc(revTitle(r.it)) + '</b><span data-rt="' + k + '">…</span><span class="sub">' + r.n + (r.n === 1 ? ' יום' : ' ימים') + ' · ' + esc(kvHebLabel(new Date(r.first + 'T12:00'))) + (r.last !== r.first ? ' – ' + esc(kvHebLabel(new Date(r.last + 'T12:00'))) : '') + '</span></button>'; });
    });
    $('v4RepPick').innerHTML = h || '<div class="sub" style="padding:8px 0">בשבעת הימים האחרונים לא סימנת "סיימתי את הלימוד כאן". רק לימוד שסומן כך נכנס לחזרות – מתחילת הלימוד ועד המקום שסימנת.</div>';
    R.forEach(function (r, k) { rangeText(r).then(function (t) { r.txt = t; var el = $('v4RepPick').querySelector('[data-rt="' + k + '"]'); if (el) el.textContent = t; }); });
    $('v4RepPick').onclick = async function (e) { var b = e.target.closest('[data-l]'); if (!b) return; var r = R[+b.dataset.l]; if (!r.txt) r.txt = await rangeText(r);
      var cm = revComm(r.it);
      V.rep.unshift({ id: 'r' + Date.now(), t: revTitle(r.it) + ' – ' + r.txt, sub: wkName(r.w, cur), b: r.b, s: r.s, e: r.e, cm: cm, ch: [0, 0, 0, 0] }); saveV(); RO.classList.remove('on'); drawRep(); toast('נוסף לחזרות'); };
    $('v4RepFree').value = ''; RO.classList.add('on');
  };
  $('v4RepFreeAdd').onclick = function () { var t = $('v4RepFree').value.trim(); if (!t) { toast('כתוב כותרת'); return; } V.rep.unshift({ id: 'r' + Date.now(), t: t, ch: [0, 0, 0, 0] }); saveV(); RO.classList.remove('on'); drawRep(); };

  /* ---------- סיכום שבועי בפתקים + פתק "אשרייך" ---------- */
  /* חזרות השבוע – בשישי בבוקר, בזמן הנץ (0.6.3): מה למדת מיום ראשון עד שישי */
  async function sunriseMin(d) {
    try { var r = await KV.call('calendar.getDailyTimes', { date: iso(d) }), x = r && r.success && r.data && (r.data.sunrise || r.data.netz || r.data.hanetz);
      if (x && /^\d{1,2}:\d{2}/.test(x)) { var a = x.split(':'); return +a[0] * 60 + +a[1]; } } catch (e) {}
    return 6 * 60;
  }
  async function weekly() {
    if (V.weekly === false || !window.kvAddNote) return;
    var now = new Date(); if (now.getDay() !== 5) return;
    var fri = iso(now); if (V.weeklyFor === fri) return;
    if (now.getHours() * 60 + now.getMinutes() < await sunriseMin(now)) return;
    var sun = new Date(now); sun.setDate(now.getDate() - 5); var from = iso(sun);
    var L = V.log.filter(function (x) { return x.d >= from && x.d <= fri; }), by = {}, order = [];
    L.forEach(function (x) { if (!by[x.id]) { by[x.id] = []; order.push(x.id); } by[x.id].push(x); });
    V.weeklyFor = fri; saveV();
    var pm = items.find(function (x) { return x.c === 'פרשת השבוע'; }), il = !(pm && pm.cfg && pm.cfg.ex && pm.cfg.ex.loc === 'חו"ל'), pn = '';
    try { var sat = new Date(now); sat.setDate(now.getDate() + 1); var w = KV.parasha.weekParasha(sat, il); pn = w && w.idx ? KV.parasha.name(w.idx) : ''; } catch (e) {}
    var lines = order.map(function (id) { var a = by[id], f = a[0], z = a[a.length - 1]; return f.title + ': ' + (a.length > 1 ? (f.label || '') + ' – ' + (z.label || '') : (f.label || '')) + ' (' + a.length + ' ימים)'; });
    var acts = order.slice(0, 6).map(function (id) { var a = by[id], f = a[0], z = a[a.length - 1]; return { l: 'חזרה: ' + f.title, go: 'open:' + f.b + '|' + f.s + '|' + (f.b === z.b ? z.e : f.e) }; });
    if (!lines.length) return;   // בלי לימוד רשום – בלי פתק
    kvAddNote({ id: 'week-' + fri, kind: 'week', t: 'חזרות',
      b: 'אל תשכח שניים מקרא ואחד תרגום' + (pn ? ' – פרשת ' + pn : '') + '\n\nחזרות השבוע – מיום ראשון עד שישי:\n' + lines.join('\n'), a: acts, ts: Date.now() });
  }
  window.kvWeekly = weekly;
  function ashNote() {
    if (V.ashNote || !window.kvAddNote) return; V.ashNote = true; KV.sset('v4', V);   // נשמר מיד – שלא ייכנס פעמיים
    kvAddNote({ id: 'ash-note', kind: 'ash', t: 'למה "אשרייך"?', b: window.KV_ASH, a: [], ts: Date.now() - 1 }, true);
  }

  /* ---------- טעינה ---------- */
  var v4Started = false, resolveV4, rejectV4;
  window.kvV4Boot = new Promise(function (resolve, reject) { resolveV4 = resolve; rejectV4 = reject; });
  window.kvV4Boot.catch(function () {});
  async function boot() {
    if (v4Started) return window.kvV4Boot;
    v4Started = true;
    try {
      await Promise.all([window.kvBoot, window.kvNxBoot, loadV()]);
      resolveV4();
      await window.kvHomeBoot;
      await loadNightfall(); cleanPos(); logToday(); ashNote(); await weekly();
    } catch (e) { rejectV4(e); console.warn('[spekim] settings boot', e); }
  }
  async function resumed() {
    try { await window.kvV4Boot; await window.kvHomeBoot; cleanPos(); logToday(); await weekly(); }
    catch (e) { console.warn('[spekim] settings resume', e); }
  }
  if (KV.HAS) { Otzaria.on('plugin.boot', boot); Otzaria.on('plugin.resumed', resumed); }
  else setTimeout(boot, 0);

})();
