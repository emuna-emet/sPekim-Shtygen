window.kvPctQuestion=null;
window.kvIcon=function(){return '';};
window.kvPrayerInline=function(){return '';};
window.kvToday=function(){return '';};
function hashKey(s){ var h=5381; for(var i=0;i<s.length;i++) h=((h*33)^s.charCodeAt(i))>>>0; return h.toString(36); }
function todayDow(){ return new Date().getDay(); }

/* ============ נתונים ============ */
var PRAYER_FIXED = ['תפילת רבי נחוניא בן הקנה','הריני מקשר עצמי','תפילת ר"י'];
var PRAYER_OPT = ['איגרת הרמב"ן','שירת האזינו','תיקון הכללי','פרשת המן','תפילת השל"ה','ליקוטי תפילות (הספק יומי)'];
var items = [];
var summaries = {};
var CHECK = {1:'<svg viewBox="0 0 24 24"><path d="M4.5 12.8l4.6 4.6L19.5 7"/></svg>',
             2:'',
             3:'<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>'};
var ST_NAME = {0:'לא סומן',1:'בוצע',2:'חלקי',3:'לא בוצע'};
function color(p){ return p>=90?'var(--green)':(p<50?'var(--red)':'var(--orange)'); }
function $(id){return document.getElementById(id);}
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on');},2000);}

/* ============ רשימה ============ */
function addPBtn(){ var b=document.createElement('button'); b.className='addPersonal'; b.id='addPersonalTop'; b.innerHTML='<span class="plus">+</span>הוסף קניין אישי'; b.onclick=openPers; return b; }
function render(){
  var L=$('list'), old=new Map(), wanted=[];
  Array.from(L.children).forEach(function(row){if(row.classList.contains('item')) old.set(row.dataset.id,row); else if(row.classList.contains('v7mark')) row.remove();});
  var add=L.querySelector('#addPersonalTop')||addPBtn();
  if(!items.some(function(x){return x.id==='pr';})) wanted.push(add);
  items.forEach(function(it){
    var d=old.get(it.id), isNew=!d;
    var rowClass='item'+(it.open?' open':'');
    var chips='';
    var isPr=it.prayer||it.id==='po';
    if(isPr){ chips='<div class="prayers">'+kvPrayerInline(it)+'</div>'; }
    if(false){
      chips='<div class="prayers">'+PRAYER_FIXED.map(function(p){return '<span class="pchip fixed">'+p+'</span>';}).join('')+
        PRAYER_OPT.map(function(p){return '<button class="pchip'+(it.opts.indexOf(p)>-1?' on':'')+'" data-opt="'+p+'">'+(it.opts.indexOf(p)>-1?'✓ ':'+ ')+p+'</button>';}).join('')+'</div>';
    }
    var showPct=!isPr&&(window.kvTypeOn?kvTypeOn(it,window.kvViewDs||(window.kvIso?kvIso(new Date()):'')):(it.t||'k'))!=='m', pct=showPct?calcPct(it.id):null;
    var html=
      '<span class="grip" title="גרור לשינוי סדר"><svg viewBox="0 0 16 22"><circle cx="5" cy="5" r="1.6"/><circle cx="11" cy="5" r="1.6"/><circle cx="5" cy="11" r="1.6"/><circle cx="11" cy="11" r="1.6"/><circle cx="5" cy="17" r="1.6"/><circle cx="11" cy="17" r="1.6"/></svg></span>'+
      '<button class="box s'+it.st+'" title="'+ST_NAME[it.st]+'">'+(CHECK[it.st]||'')+'</button>'+
      '<div class="info"'+(isPr?' data-toggle="1" style="cursor:pointer"':'')+'><div class="ttl"'+(isPr?'':' title="לחץ לפרטים, סיכומים ושינוי שם"')+'>'+kvIcon(it)+it.title+' <span class="cat">'+it.cat+'</span></div><div class="sub">'+it.sub+'</div>'+kvToday(it)+
        (isPr?'<button class="more">'+(it.open?'מזער ▲':'הצג את התפילה ▼')+'</button>':'')+'</div>'+
      (showPct?'<span class="pct" style="color:'+color(pct)+'">'+pct+'%</span>':'')+
      '<div class="acts">'+(it.st&&!isPr?'<button class="btn sum">סיכום</button>':'')+(it.personal||it.outside||isPr?'':'<button class="btn pri open">פתח באוצריא</button>')+'</div>'+chips;
    var signature=html+'|'+JSON.stringify(it)+'|'+(window.kvViewDs||'')+'|'+(window.kvListRevision||0);
    if(isNew||d._kvSignature!==signature){
      var focused=d&&d.contains(document.activeElement)?Array.from(d.querySelectorAll('button,a,input,select,textarea,[tabindex]')).indexOf(document.activeElement):-1;
      var row=document.createElement('div'); row.className=rowClass; row.dataset.id=it.id; row.innerHTML=html; row._kvSignature=signature;
      if(d&&d.parentNode===L) L.replaceChild(row,d);
      if(focused>=0){var target=row.querySelectorAll('button,a,input,select,textarea,[tabindex]')[focused];if(target) target.focus({preventScroll:true});}
      d=row;
    }
    wanted.push(d);
    if(it.prayer && it.id==='pr') wanted.push(add);
  });
  var keep=new Set(wanted);
  Array.from(L.children).forEach(function(row){if(!keep.has(row)) row.remove();});
  wanted.forEach(function(row,index){if(L.children[index]!==row) L.insertBefore(row,L.children[index]||null);});
}
$('list').addEventListener('click',function(e){
  var row=e.target.closest('.item'); if(!row) return;
  var it=items.find(function(x){return x.id===row.dataset.id;});
  if(e.target.closest('.box')){ it.st=(it.st+1)%4; render(); return; }
  if(e.target.closest('.more')||(e.target.closest('[data-toggle]')&&!e.target.closest('.prayers'))){ it.open=!it.open; render(); return; }
  if(e.target.closest('.prayers')){ return; }
  var o=e.target.closest('[data-opt]');
  if(o){ var p=o.dataset.opt, i=it.opts.indexOf(p); if(i>-1) it.opts.splice(i,1); else it.opts.push(p); render(); return; }
  if(e.target.closest('.sum')){ openSummary(it); return; }
  if(e.target.closest('.open')){ openReader(it); return; }
});

/* ============ גרירה ============ */
(function(){
  var dragEl=null, startY=0, list=$('list');
  list.addEventListener('pointerdown',function(e){
    var g=e.target.closest('.grip'); if(!g) return;
    dragEl=g.closest('.item'); startY=e.clientY; dragEl.classList.add('drag');
    e.preventDefault();
  });
  document.addEventListener('pointermove',function(e){
    if(!dragEl) return;
    var dy=e.clientY-startY; dragEl.style.transform='translateY('+dy+'px)';
    var sib=[].slice.call(list.querySelectorAll('.item')).filter(function(c){return c!==dragEl;});
    for(var i=0;i<sib.length;i++){
      var r=sib[i].getBoundingClientRect(), mid=r.top+r.height/2;
      var me=dragEl.getBoundingClientRect(), myMid=me.top+me.height/2;
      if(dy<0 && myMid<mid && sib[i].compareDocumentPosition(dragEl)&Node.DOCUMENT_POSITION_FOLLOWING){
        list.insertBefore(dragEl,sib[i]);
        dragEl.style.transform='translateY(0)'; startY=e.clientY; break;
      }
      if(dy>0 && myMid>mid && sib[i].compareDocumentPosition(dragEl)&Node.DOCUMENT_POSITION_PRECEDING){
        list.insertBefore(dragEl,sib[i].nextSibling); dragEl.style.transform='translateY(0)'; startY=e.clientY; break;
      }
    }
  });
  function end(){
    if(!dragEl) return;
    dragEl.classList.remove('drag'); dragEl.style.transform='';
    var order=[].map.call(list.querySelectorAll('.item'),function(c){return c.dataset.id;});
    items.sort(function(a,b){return order.indexOf(a.id)-order.indexOf(b.id);});
    dragEl=null; render();
  }
  document.addEventListener('pointerup',end); document.addEventListener('pointercancel',end);
})();

/* ============ לשוניות וחלונות ============ */
document.querySelectorAll('.tab').forEach(function(t){
  t.onclick=function(){
    document.querySelectorAll('.tab').forEach(function(x){x.classList.toggle('on',x===t);});
    document.querySelectorAll('.view').forEach(function(v){v.classList.toggle('on',v.id==='v-'+t.dataset.v);});
    if(t.dataset.v==='cal') renderCal();
  };
});
document.addEventListener('click',function(e){
  var c=e.target.closest('[data-close]'); if(c) $(c.dataset.close).classList.remove('on');
  if(e.target.classList && e.target.classList.contains('ov')) e.target.classList.remove('on');
});
$('infoBtn').onclick=function(){ $('infoOv').classList.add('on'); };

/* ============ לוח חודשי ============ */
// חשון: א' חשון חל ביום ב'. היום = כ"א (יום א').
var HEB=['א','ב','ג','ד','ה','ו','ז','ח','ט','י','יא','יב','יג','יד','טו','טז','יז','יח','יט','כ','כא','כב','כג','כד','כה','כו','כז','כח','כט'];
var FIRST_DOW=1, TODAY=21;
function pattern(id){ // סימונים לדוגמה לכל יום
  var seed={pr:[1,1,1,1,1,1,2,1,1,1,1,1,1,1,1],mu:[1,1,1,2,1,1,1,1,1,1,1,1,1,1,1],tn:[1,2,1,3,1,1,2,1,1,3,1,1,1,1,2],
            gm:[1,1,2,1,1,3,1,1,1,1,1,2,1,1,2],mi:[1,1,1,1,1,1,1,1,2,1,1,1,1,1,1],hl:[3,3,3,2,3,3,3,3,1,3,3,3,3,3,3],
            ch:[1,3,2,1,3,1,2,3,1,1,2,3,1,2,1],po:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]}[id]||[];
  var out={}, k=0;
  for(var d=1; d<TODAY; d++){ var dow=(FIRST_DOW+d-1)%7; if(dow<5){ out[d]=seed[k%seed.length]||1; k++; } }
  return out;
}
function calcPct(id){
  var marks=pattern(id), it=items.find(function(x){return x.id===id;})||{st:0};
  var target=-2; for(var d=1;d<=29;d++){ if((FIRST_DOW+d-1)%7<5) target++; }
  var done=0, remain=0;
  for(var d=1;d<=29;d++){ if((FIRST_DOW+d-1)%7>4) continue; var s=d===TODAY?it.st:(marks[d]||0);
    if(d<=TODAY) done+= s===1?1:(s===2?.5:0); else remain++; }
  return Math.min(100,Math.round((done+remain)/target*100));
}
function buildCal(el, id, mini){
  var marks=pattern(id), it=items.find(function(x){return x.id===id;});
  var target=0; for(var d=1;d<=29;d++){ if((FIRST_DOW+d-1)%7<5) target++; } target-=2; // שני ימי דילוג
  var html=['א\'','ב\'','ג\'','ד\'','ה\'','ו\'','ש\''].map(function(w){return '<div class="wd">'+w+'</div>';}).join('');
  for(var i=0;i<FIRST_DOW;i++) html+='<div class="cd empty"></div>';
  var done=0;
  for(var d=1; d<=29; d++){
    var dow=(FIRST_DOW+d-1)%7, off=dow>4, s=marks[d]||0;
    if(d===TODAY) s=it.st;
    if(!off && d<=TODAY){ done += s===1?1:(s===2?.5:0); }
    var remain=0; for(var r=d+1;r<=29;r++){ if((FIRST_DOW+r-1)%7<5) remain++; }
    var p=Math.min(100,Math.round((done+remain)/target*100));
    html+='<div class="cd'+(off?' off':'')+(d===TODAY?' today':'')+'"><div class="n">'+HEB[d-1]+'</div>'+
      (off?'<div class="p">—</div>':(d<=TODAY?'<div class="p" style="color:'+color(p)+'">'+p+'%</div>':''))+
      (s&&!off?'<span class="dot mk" style="background:'+(s===1?'var(--green)':s===2?'var(--orange)':'var(--red)')+'"></span>':'')+'</div>';
  }
  el.innerHTML=html;
}
function renderCal(){
  var sel=$('calHabit');
  if(!sel.options.length){ items.forEach(function(it){ var o=document.createElement('option'); o.value=it.id; o.textContent=it.title; sel.appendChild(o); }); sel.value='gm'; sel.onchange=renderCal; }
  buildCal($('cal'), sel.value);
  var all=[]; items.forEach(function(it){ (summaries[it.id]||[]).forEach(function(s){ if(s.t) all.push({h:it.title,d:s.d,s:s.s,t:s.t}); }); });
  $('allSums').innerHTML = all.length ? all.map(sumCard).join('') : '<div class="sub">אין עדיין סיכומים.</div>';
  $('monthSum').innerHTML = '<p class="sub" style="margin-top:0">מוצג בסוף כל חודש. לפי הכללים: 90% ומעלה – כובש את היעד; 50%–90% – בשדה הקרב; פחות מ-50% – להיערך מחדש.</p>'+
    items.map(function(it){
      var p=calcPct(it.id), tip = p>=90 ? 'כובש את היעד. היעד כבר בידך – אפשר לשקול להוסיף מעט להספק בחודש הבא, כדי לא להישאר במקום.'
        : p<50 ? 'לסגת ולהיערך מחדש. ההספק כנראה גבוה מעל היכולת כרגע – כדאי להקטין אותו (למשל מחצי שעה ל-20 דקות) ולבנות מחדש.'
        : 'בשדה הקרב. זה בדיוק המקום הנכון להילחם בו – להמשיך באותו הספק ולחזק את ההתמדה.';
      return '<div class="ms" style="border-right-color:'+color(p)+'"><b>'+it.title+' · <span style="color:'+color(p)+'">'+p+'%</span></b><div class="tip">'+tip+'</div></div>';
    }).join('');
}
function sumCard(s){
  var c = s.s===1?'var(--green)':s.s===2?'var(--orange)':'var(--red)';
  return '<div class="pv"><div class="d"><span class="dot" style="background:'+c+'"></span>'+s.d+(s.h?' · '+s.h:'')+'</div>'+s.t+'</div>';
}

/* ============ סיכום ============ */
var curItem=null, drafts={};
/* 0.9.1: סיכומים קודמים בדף הסיכום – עם עריכה ומחיקה */
function kvPrevSums(it){ var all=(window.kvSummaries?kvSummaries():summaries)[it.id]||[], h=[];
  all.forEach(function(s,k){ if(s.t) h.push(sumCard(Object.assign({sid:it.id,sk:k},s))); });
  return h.length ? h.join('') : '<div class="sub">אין סיכומים קודמים לקניין זה.</div>'; }
function openSummary(it){
  curItem=it; $('sumTitle').textContent='סיכום · '+it.title;
  buildCal($('miniCal'), it.id, true);
  $('prevSums').innerHTML = kvPrevSums(it);
  $('sumText').value = drafts[it.id]||'';
  $('linkRef').textContent='יקושר להערה: '+it.book;
  $('linkRef').style.display=$('linkSw').classList.contains('on')?'':'none';
  $('saved').textContent='נשמר אוטומטית';
  $('sumOv').classList.add('on');
  var mb=$('sumBody'); setTimeout(function(){ mb.scrollTop=mb.scrollHeight; $('sumText').focus(); },30);
}
var saveT=null;
$('sumText').addEventListener('input',function(){
  drafts[curItem.id]=this.value; $('saved').textContent='שומר...';
  clearTimeout(saveT); saveT=setTimeout(function(){ $('saved').textContent='נשמר אוטומטית'; },500);
});
$('linkSw').onclick=function(){ this.classList.toggle('on'); $('linkRef').style.display=this.classList.contains('on')?'':'none'; };
$('toWord').onclick=function(){ toast('הסיכום נשלח לוורד אוצריא (הדגמה)'); };
$('approve').onclick=function(){
  var t=$('sumText').value.trim();
  (summaries[curItem.id]=summaries[curItem.id]||[]).push({d:'כ"א חשון',s:curItem.st,t:t||'(ללא טקסט)'});
  drafts[curItem.id]='';
  $('sumOv').classList.remove('on');
  celebrate();
};

/* ============ הוספת לימוד ============ */
var CATS={
  'תפילה':{books:['תפילה לפני הלימוד','ליקוטי תפילות','תפילה אחרי הלימוד'],q:['פרק ליום','לפי זמן']},
  'מוסר':{books:['מסילת ישרים','חובות הלבבות','אורחות צדיקים','מנורת המאור','המספיק לעובדי ה\'','שמונה פרקים לרמב"ם','תומר דבורה','ספר אחר מהמאגר...','אחר (כתיבה חופשית)'],q:['פרק ליום','לפי זמן']},
  'פרשת השבוע':{books:['רש"י על התורה','אור החיים','רמב"ן על התורה','ספר אחר מהמאגר...'],q:['לפי הפרשה','על הסדר מבראשית','לפי זמן']},
  'נביאים כתובים':{books:['נביאים ראשונים','נביאים אחרונים','כתובים','ספר מסוים...'],q:['פרק ליום','לפי זמן'],hint:'בחירת מפרשים: רש"י, מצודות, מלבי"ם ועוד – לפי רצונך.'},
  'גמרא':{books:['דף יומי (התוכנית העולמית)','עמוד יומי (התוכנית העולמית)','דף יומי אישי – בבלי','דף יומי אישי – ירושלמי'],q:['דף ליום','עמוד ליום','לפי זמן'],hint:'בדף יומי אישי בוחרים מסכת ודף, וממשיכים משם.'},
  'משנה':{books:['משנה יומית','פרק ליום','סדר מסוים...'],q:['שתי משניות ליום','פרק ליום','לפי זמן']},
  'הלכה':{books:['טור ובית יוסף','שולחן ערוך','רמב"ם'],q:['סימן ליום','שני סימנים ליום','שני סעיפים ליום','פרק ליום','לפי זמן']},
  'חסידות':{books:['תניא','ליקוטי מוהר"ן','ספר אחר מהמאגר...'],q:['כפי התוכנית המוצעת','פרק ליום','לפי זמן']}
};
var aCat='גמרא', aQ='';
function renderAdd(){
  $('catSeg').innerHTML=Object.keys(CATS).map(function(c){return '<button class="'+(c===aCat?'on':'')+'" data-c="'+c+'">'+c+'</button>';}).join('');
  var C=CATS[aCat];
  $('bookSel').innerHTML=C.books.map(function(b){return '<option>'+b+'</option>';}).join('');
  $('bookHint').textContent=C.hint||'';
  if(C.q.indexOf(aQ)<0) aQ=C.q[0];
  $('quotaSeg').innerHTML=C.q.map(function(q){return '<button class="'+(q===aQ?'on':'')+'" data-q="'+q+'">'+q+'</button>';}).join('')+
    '<button data-q="חלוקה לשנה" class="'+(aQ==='חלוקה לשנה'?'on':'')+'">לסיים בשנה</button>';
  $('timeF').style.display = aQ==='לפי זמן'?'':'none';
  $('quotaHint').textContent = aQ==='לפי זמן' ? 'כשתפתח דרך "פתח באוצריא" יופיע שעון, והספר ייפתח במקום שעצרת בו.' :
    aQ==='חלוקה לשנה' ? 'הספר יחולק שווה בשווה לימי הלימוד בשנה.' : '"פתח באוצריא" יפתח בדיוק במקום ההספק של היום.';
  $('otherBook').style.display = /אחר/.test($('bookSel').value)?'':'none';
}
$('catSeg').onclick=function(e){var b=e.target.closest('[data-c]'); if(b){aCat=b.dataset.c; renderAdd();}};
$('quotaSeg').onclick=function(e){var b=e.target.closest('[data-q]'); if(b){aQ=b.dataset.q; renderAdd();}};
$('bookSel').onchange=function(){ $('otherBook').style.display=/אחר/.test(this.value)?'':'none'; };
var DAYS=['א\'','ב\'','ג\'','ד\'','ה\'','ו\'','שבת'], dayOn=[1,1,1,1,1,0,0];
function renderDays(){ $('days').innerHTML=DAYS.map(function(d,i){return '<button class="'+(dayOn[i]?'on':'')+'" data-d="'+i+'">'+d+'</button>';}).join(''); }
$('days').onclick=function(e){var b=e.target.closest('[data-d]'); if(b){dayOn[b.dataset.d]=dayOn[b.dataset.d]?0:1; renderDays();}};
$('addBtn').onclick=function(){ su.step=1; suRender(); $('setup').classList.add('on'); };
$('addSave').onclick=function(){
  var book=/אחר/.test($('bookSel').value)&&$('otherBook').value.trim()?$('otherBook').value.trim():$('bookSel').value;
  var timeQ=aQ==='לפי זמן', id='n'+Date.now();
  var it={id:id,cat:aCat,title:book,sub:(timeQ?'לפי זמן · '+$('mins').value+' דקות':aQ)+($('outside').checked?' · מחוץ לתוכנה':''),st:0,pct:100,book:book,time:timeQ,outside:$('outside').checked};
  var after=items.length-1; items.splice(after,0,it); // לפני "תפילה אחרי הלימוד"
  $('addOv').classList.remove('on'); render(); toast('נוסף לרשימה');
};

/* ============ קורא + שעון ============ */
var left=0, tick=null, timerEl=$('timer');
function fmt(s){var m=Math.floor(s/60),x=s%60;return (m<10?'0':'')+m+':'+(x<10?'0':'')+x;}
function stopT(){clearInterval(tick);tick=null;timerEl.classList.remove('running');}
function startT(){ if(tick||left<=0) return; timerEl.classList.add('running');
  tick=setInterval(function(){left--;$('tm').textContent=fmt(left);if(left<=0){stopT();timeUp();}},1000); }
timerEl.onclick=function(){ tick?stopT():startT(); };
function openReader(it){
  if(it.outside){ toast('לימוד מחוץ לתוכנה – סמן וסכם כשתסיים'); return; }
  $('rBook').textContent=it.book; $('rSub').textContent=it.time?'ממשיך מהמקום שעצרת בו':'ההספק של היום';
  $('rText').textContent = it.prayer ? 'כאן תוצג התפילה מתוך הספר באוצריא.' : 'כאן ייפתח הספר באוצריא, בדיוק במקום ההספק.';
  timerEl.style.visibility = it.time?'visible':'hidden';
  $('reader').classList.add('on');
  stopT(); if(it.time){ left=8; $('tm').textContent=fmt(left); startT(); }
}
$('rBack').onclick=function(){ stopT(); $('reader').classList.remove('on'); };
var tu=$('timeup');
function timeUp(){ joy(); tu.classList.remove('hide'); tu.classList.add('show');
  setTimeout(function(){tu.classList.add('hide');},3000); setTimeout(function(){tu.classList.remove('show','hide');},3350); }

/* ============ צליל ============ */
var ac=null,audioStop=null;
function closeUiAudio(){
  clearTimeout(audioStop);audioStop=null;
  if(ac){var old=ac;ac=null;old.close().catch(function(){});}
}
function bell(when,freq,vol){
  [[1,.55],[2,.18],[3.01,.08],[4.2,.04]].forEach(function(p){
    var o=ac.createOscillator(),g=ac.createGain(); o.type='sine'; o.frequency.value=freq*p[0];
    g.gain.setValueAtTime(.0001,when); g.gain.exponentialRampToValueAtTime(p[1]*vol,when+.015);
    g.gain.exponentialRampToValueAtTime(.0001,when+1.4); o.connect(g); g.connect(ac.destination);
    o.onended=function(){o.disconnect();g.disconnect();};o.start(when);o.stop(when+1.5);
  });
}
function joy(){ if(document.hidden)return;try{
  clearTimeout(audioStop);
  ac=ac||new (window.AudioContext||window.webkitAudioContext)(); if(ac.state==='suspended') ac.resume().catch(function(){});
  var t=ac.currentTime+.05; [783.99,987.77,1174.66,1567.98].forEach(function(f,i){bell(t+i*.12,f,.28);});
  bell(t+.62,1567.98,.22); bell(t+.62,1975.53,.16);
  audioStop=setTimeout(closeUiAudio,2500);
}catch(e){closeUiAudio();} }
document.addEventListener('visibilitychange',function(){if(document.hidden)closeUiAudio();});
addEventListener('pagehide',closeUiAudio);

/* ============ חגיגה ============ */
var colors=['#e74c3c','#f39c12','#f4d03f','#27ae60','#3498db','#8e44ad','#16a085','#e84393'];
function shade(hex,f){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;function c(v){return Math.max(0,Math.min(255,Math.round(v*f)));}return 'rgb('+c(r)+','+c(g)+','+c(b)+')';}
function balloons(){
  var box=$('balloons');
  for(var i=0;i<12;i++){
    var col=colors[i%colors.length], b=document.createElement('div'); b.className='balloon'; b.style.setProperty('--c',shade(col,.8));
    b.style.left=(3+Math.random()*90)+'vw'; var sc=.8+Math.random()*.5; b.style.width=64*sc+'px'; b.style.height=80*sc+'px';
    b.style.animationDuration=(5.5+Math.random()*3)+'s'; b.style.animationDelay=(Math.random()*1.4)+'s';
    b.innerHTML='<div class="body" style="background:radial-gradient(circle at 35% 30%,'+shade(col,1.45)+','+col+' 45%,'+shade(col,.7)+')"></div><div class="knot"></div>'+
      '<svg class="str" viewBox="0 0 20 70"><path d="M10 0 C2 12,18 22,10 34 S2 56,10 70" fill="none" stroke="rgba(110,100,90,.7)" stroke-width="1.2"/></svg>'+
      '<span class="glit" style="top:-6px;left:-4px"></span><span class="glit" style="top:40%;right:-8px;animation-delay:.5s"></span><span class="glit" style="bottom:4px;left:6px;animation-delay:.9s"></span>';
    box.appendChild(b); setTimeout((function(el){return function(){el.remove();};})(b),11000);
  }
}
var cv=$('confetti'),cx=null,parts=[],anim=null;
cv.width=0;cv.height=0;
function sizeCv(){if(anim){cv.width=innerWidth;cv.height=innerHeight;}} addEventListener('resize',sizeCv);
function releaseConfetti(){if(anim) cancelAnimationFrame(anim);anim=null;parts=[];cv.width=0;cv.height=0;cx=null;}
document.addEventListener('visibilitychange',function(){if(document.hidden) releaseConfetti();});
function confetti(){
  if(document.hidden||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  if(!cx){cv.width=innerWidth;cv.height=innerHeight;cx=cv.getContext('2d');}
  for(var i=0;i<130;i++){var star=Math.random()<.2;
    parts.push({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*.6,w:6+Math.random()*6,h:8+Math.random()*8,vy:1.8+Math.random()*3,vx:-1.5+Math.random()*3,r:Math.random()*6,vr:-.15+Math.random()*.3,c:star?'#f6cf4f':colors[i%colors.length],star:star,ph:Math.random()*6});}
  if(!anim) loop();
}
function drawStar(s){cx.beginPath();for(var k=0;k<8;k++){var a=k*Math.PI/4,rr=k%2?s*.3:s;cx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}cx.closePath();cx.fill();}
function loop(){
  cx.clearRect(0,0,cv.width,cv.height);
  parts.forEach(function(p){p.y+=p.vy;p.x+=p.vx+Math.sin(p.y/40)*.6;p.r+=p.vr;p.ph+=.25;
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;
    if(p.star){cx.globalAlpha=.55+.45*Math.sin(p.ph);drawStar(7);}
    else{cx.scale(1,Math.abs(Math.cos(p.ph*.4))+.2);cx.fillRect(-p.w/2,-p.h/2,p.w,p.h);}
    cx.restore();});
  parts=parts.filter(function(p){return p.y<cv.height+30;});
  if(parts.length) anim=requestAnimationFrame(loop); else releaseConfetti();
}
var celeb=$('celebrate'),celebT=null;
function closeC(){celeb.classList.add('hide');setTimeout(function(){celeb.classList.remove('show','hide');},380);}
function celebrate(){ balloons(); confetti(); joy(); celeb.classList.remove('hide'); celeb.classList.add('show'); clearTimeout(celebT); celebT=setTimeout(closeC,6500); }
$('closeC').onclick=closeC;


/* ============ בניית תוכנית ============ */
var ICONS={'תפילה':'<path d="M11.5 20H9a5.5 5.5 0 0 1-5.5-5.5V9a1.2 1.2 0 0 1 2.4 0v3.5M5.9 12.5V6.2a1.2 1.2 0 0 1 2.4 0v6M8.3 12.2V5.2a1.2 1.2 0 0 1 2.4 0v7.5M10.7 12.7V7a.4.4 0 0 1 .8 0V20"/><path d="M12.5 20H15a5.5 5.5 0 0 0 5.5-5.5V9a1.2 1.2 0 0 0-2.4 0v3.5M18.1 12.5V6.2a1.2 1.2 0 0 0-2.4 0v6M15.7 12.2V5.2a1.2 1.2 0 0 0-2.4 0v7.5M13.3 12.7V7a.4.4 0 0 0-.8 0V20"/>','מוסר':'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>','פרשת השבוע':'<rect x="3.4" y="6" width="4.2" height="12" rx="2.1"/><rect x="16.4" y="6" width="4.2" height="12" rx="2.1"/><path d="M5.5 2.6V6M5.5 18v3.4M18.5 2.6V6M18.5 18v3.4"/><path d="M4 4h3M4 20h3M17 4h3M17 20h3"/><path d="M7.6 7.6h8.8M7.6 16.4h8.8"/><path d="M9.6 10h4.8M9.6 12h4.8M9.6 14h4.8"/>','תנ"ך':'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z"/><path d="M5 21h14"/>','גמרא':'<path d="M5 4.5h14l2.4 9.3H2.6z"/><path d="M12 6.6c-1.9-.9-4.1-.9-5.9-.2l-1 5.6c2.2-.7 4.6-.6 6.9.5"/><path d="M12 6.6c1.9-.9 4.1-.9 5.9-.2l1 5.6c-2.2-.7-4.6-.6-6.9.5"/><path d="M12 6.6v5.9"/><path d="M12 13.8v6"/><path d="M8 20.4h8"/>','משנה':'<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>','הלכה':'<rect x="4" y="15" width="16" height="4" rx="1"/><rect x="5" y="10" width="14" height="4" rx="1"/><rect x="6" y="5" width="12" height="4" rx="1"/>','חסידות':'<path stroke-width="1.3" d="M19.48 12.35c-1.57-4.08-7.16-4.3-5.81-10.23.1-.44-.37-.78-.75-.55C9.29 3.71 6.68 8 8.87 13.62c.18.46-.36.89-.75.59-1.81-1.37-2-3.34-1.84-4.75.06-.52-.62-.77-.91-.34C4.69 10.16 4 11.84 4 14.37c.38 5.6 5.11 7.32 6.81 7.54 2.43.31 5.06-.14 6.95-1.87 2.08-1.93 2.84-5.01 1.72-7.69zm-9.28 5.03c1.44-.35 2.18-1.39 2.38-2.31.33-1.43-.96-2.83-.09-5.09.33 1.87 3.27 3.04 3.27 5.08.08 2.53-2.66 4.7-5.56 2.32z"/>','אישי':'<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"/>'};
var LABEL={'תנ"ך':'נביאים כתובים'}; function lbl(c){ return LABEL[c]||c; }
function icon(c){ return '<svg class="cic" viewBox="0 0 24 24">'+ICONS[c]+'</svg>'; }
var CATLIST=['תפילה','מוסר','פרשת השבוע','תנ"ך','גמרא','משנה','הלכה','חסידות'];
var CATDESC={'תפילה':'רבי נחוניא, הריני מקשר, תפילת ר"י, ותוספות לבחירה','מוסר':'מסילת ישרים, חובות הלבבות, אורחות צדיקים ועוד','פרשת השבוע':'מפרש לפי הפרשה, או על הסדר מבראשית','תנ"ך':'פרק ליום, ספר מסוים או לפי זמן, עם מפרשים לבחירה','גמרא':'דף יומי / עמוד יומי, או דף יומי אישי','משנה':'שתי משניות, פרק יומי, פרק לשבוע ועוד','הלכה':'טור ובית יוסף, שולחן ערוך, רמב"ם','חסידות':'תניא, ליקוטי מוהר"ן'};
var TIME='לפי זמן';
var MASECHTOT_B=['ברכות','שבת','עירובין','פסחים','שקלים','יומא','סוכה','ביצה','ראש השנה','תענית','מגילה','מועד קטן','חגיגה','יבמות','כתובות','נדרים','נזיר','סוטה','גיטין','קידושין','בבא קמא','בבא מציעא','בבא בתרא','סנהדרין','מכות','שבועות','עבודה זרה','הוריות','זבחים','מנחות','חולין','בכורות','ערכין','תמורה','כריתות','מעילה','תמיד','נדה'];
var MASECHTOT_Y=['ברכות','פאה','דמאי','כלאים','שביעית','תרומות','מעשרות','מעשר שני','חלה','ערלה','בכורים','שבת','עירובין','פסחים','שקלים','יומא','סוכה','ביצה','ראש השנה','תענית','מגילה','מועד קטן','חגיגה','יבמות','כתובות','נדרים','נזיר','סוטה','גיטין','קידושין','בבא קמא','בבא מציעא','בבא בתרא','סנהדרין','מכות','שבועות','עבודה זרה','הוריות','נדה'];
var MASECHTOT_M=['ברכות','פאה','דמאי','כלאים','שביעית','תרומות','מעשרות','מעשר שני','חלה','ערלה','ביכורים','שבת','עירובין','פסחים','שקלים','יומא','סוכה','ביצה','ראש השנה','תענית','מגילה','מועד קטן','חגיגה','יבמות','כתובות','נדרים','נזיר','סוטה','גיטין','קידושין','בבא קמא','בבא מציעא','בבא בתרא','סנהדרין','מכות','שבועות','עדיות','עבודה זרה','אבות','הוריות','זבחים','מנחות','חולין','בכורות','ערכין','תמורה','כריתות','מעילה','תמיד','מדות','קינים','כלים','אהלות','נגעים','פרה','טהרות','מקואות','נדה','מכשירין','זבים','טבול יום','ידים','עוקצים'];
var TANACH={'נביאים':['יהושע','שופטים','שמואל א','שמואל ב','מלכים א','מלכים ב','ישעיהו','ירמיהו','יחזקאל','הושע','יואל','עמוס','עובדיה','יונה','מיכה','נחום','חבקוק','צפניה','חגי','זכריה','מלאכי'],'כתובים':['תהלים','משלי','איוב','שיר השירים','רות','איכה','קהלת','אסתר','דניאל','עזרא','נחמיה','דברי הימים א','דברי הימים ב']};
var NACH_ALL='כל נ"ך על הסדר (התוכנית העולמית)';
var CHAPS={'יהושע':24,'שופטים':21,'שמואל א':31,'שמואל ב':24,'מלכים א':22,'מלכים ב':25,'ישעיהו':66,'ירמיהו':52,'יחזקאל':48,'הושע':14,'יואל':4,'עמוס':9,'עובדיה':1,'יונה':4,'מיכה':7,'נחום':3,'חבקוק':3,'צפניה':3,'חגי':2,'זכריה':14,'מלאכי':3,'תהלים':150,'משלי':31,'איוב':42,'שיר השירים':8,'רות':4,'איכה':5,'קהלת':12,'אסתר':10,'דניאל':12,'עזרא':10,'נחמיה':13,'דברי הימים א':29,'דברי הימים ב':36};
function heb(n){ var o='',A=[[400,'ת'],[300,'ש'],[200,'ר'],[100,'ק'],[90,'צ'],[80,'פ'],[70,'ע'],[60,'ס'],[50,'נ'],[40,'מ'],[30,'ל'],[20,'כ'],[10,'י'],[9,'ט'],[8,'ח'],[7,'ז'],[6,'ו'],[5,'ה'],[4,'ד'],[3,'ג'],[2,'ב'],[1,'א']];
  A.forEach(function(p){ while(n>=p[0]){ if(n===15){o+='טו';n=0;break;} if(n===16){o+='טז';n=0;break;} o+=p[1]; n-=p[0]; } });
  return o.length>1? o.slice(0,-1)+'"'+o.slice(-1) : o+"'"; }
var SINGLE={'פרשת השבוע':1,'תנ"ך':1,'משנה':1};
var SEARCHABLE={'מוסר':1,'הלכה':1,'חסידות':1};
var DEMO_LIB=['שערי תשובה','נפש החיים','מכתב מאליהו','שמירת הלשון','חפץ חיים','ספר חסידים','ראשית חכמה','פלא יועץ','שערי קדושה','אור ישראל','דרך ה\'','דעת תבונות','מסילת ישרים','חובת התלמידים','משנה ברורה','קיצור שולחן ערוך','חיי אדם','חכמת אדם','ערוך השולחן','כף החיים','בן איש חי','שולחן ערוך הרב','נועם אלימלך','קדושת לוי','מאור עיניים','תולדות יעקב יוסף','שפת אמת','ליקוטי הלכות','שיחות הר"ן','סיפורי מעשיות','אור המאיר','דגל מחנה אפרים'];
var CHELEK=['אורח חיים','יורה דעה','אבן העזר','חושן משפט'];
var WHEN={t:'select',k:'when',l:'מתי',o:['לפני הלימוד','אחרי הלימוד','לפני ואחרי']};
var SPEC={
  'מוסר':[
    {n:'מסילת ישרים',p:['פרק ליום',TIME,'לסיים בשנה'],x:[WHEN]},
    {n:'חובות הלבבות',p:['פרק ליום',TIME,'לסיים בשנה'],x:[WHEN]},
    {n:'אורחות צדיקים',p:['שער ליום','חצי שער ליום',TIME],x:[WHEN]},
    {n:'מנורת המאור',p:['פרק ליום',TIME,'לסיים בשנה'],x:[WHEN]},
    {n:'המספיק לעובדי ה\'',p:['פרק ליום',TIME],x:[WHEN]},
    {n:'שמונה פרקים לרמב"ם',p:['פרק ליום','חצי פרק ליום',TIME],x:[WHEN]},
    {n:'תומר דבורה',p:['פרק ליום','חצי פרק ליום',TIME],x:[WHEN]},
    {n:'פרקי אבות',p:['פרק ליום',TIME,'לסיים בשנה'],x:[WHEN]}
  ],
  'פרשת השבוע':[
    {n:'חומש עם מפרש',p:['לסיים את המפרש על הפרשה בכל שבוע','על הסדר מבראשית – כמות ליום','על הסדר מבראשית – '+TIME],
     x:[{t:'num',k:'perday',l:'פרקים ליום',show:['כמות']},{t:'select',k:'comm',l:'מפרש',o:['רש"י','תרגום אונקלוס','רמב"ן','אבן עזרא','אור החיים','ספורנו','ספר אחר מהמאגר']},
        {t:'select',k:'loc',l:'מיקום',o:['ארץ ישראל','חו"ל'],only:['לסיים את המפרש על הפרשה בכל שבוע']}]}
  ],
  'תנ"ך':[
    {n:'תנ"ך',p:['פרק ליום','2 פרקים ליום','התקדמות אישית',TIME],
     x:[{t:'tbook',k:'start',l:'ספר',only:['פרק ליום','2 פרקים ליום','התקדמות אישית',TIME]},{t:'chapsel',k:'chap',l:'פרק',only:['פרק ליום','2 פרקים ליום','התקדמות אישית',TIME]}],
     c:['רש"י','מצודת דוד','מצודת ציון','רד"ק','מלבי"ם']}
  ],
  'גמרא':[
    {n:'תלמוד בבלי',p:['דף יומי (התוכנית העולמית)','עמוד היומי (התוכנית העולמית)','דף יומי אישי','עמוד ליום אישי',TIME],
     x:[{t:'select',k:'mas',l:'מסכת',o:MASECHTOT_B,show:['אישי',TIME]},{t:'text',k:'daf',l:'מדף',ph:'לדוגמה: כח ע"א',show:['אישי',TIME]}],
     c:['רש"י','תוספות','חברותא']},
    {n:'תלמוד ירושלמי',p:['ירושלמי יומי (התוכנית העולמית)','דף יומי אישי',TIME],
     x:[{t:'select',k:'mas',l:'מסכת',o:MASECHTOT_Y,show:['אישי',TIME]},{t:'text',k:'daf',l:'מדף',ph:'לדוגמה: ה ע"א',show:['אישי',TIME]}],
     c:['פני משה','קרבן העדה']}
  ],
  'משנה':[
    {n:'משנה',p:['שתי משניות ליום','פרק יומי','פרק לשבוע','דף יומי משניות (הלפרין)','אישי – מהמקום שאני אוחז',TIME],
     x:[{t:'select',k:'mas',l:'מסכת',o:MASECHTOT_M,show:['אישי','משניות','פרק יומי',TIME]},{t:'text',k:'from',l:'מפרק',ph:'לדוגמה: ג',show:['אישי','משניות','פרק יומי',TIME]}],
     c:['ברטנורא','תוספות יום טוב']}
  ],
  'הלכה':[
    {n:'טור ובית יוסף',p:['סימן ליום','שני סימנים ליום',TIME],
     x:[{t:'select',k:'ch',l:'חלק',o:CHELEK},{t:'text',k:'from',l:'מסימן',ph:'א'}]},
    {n:'שולחן ערוך',p:['סימן ליום','שני סעיפים ליום','בשנה – לפי סעיפים','ב־3 שנים – לפי סעיפים','הדף היומי בהלכה',TIME],
     x:[{t:'select',k:'ch',l:'חלק',o:CHELEK.concat(['כל השולחן ערוך']),show:['סימן','סעיפים',TIME]},{t:'text',k:'from',l:'מסימן',ph:'א',show:['סימן','סעיפים',TIME]}],
     c:['משנה ברורה','באר היטב','מגן אברהם']},
    {n:'רמב"ם',p:['פרק ליום (התוכנית העולמית)','ג׳ פרקים ליום (התוכנית העולמית)','פרק ליום – אישי','שתי הלכות ליום – אישי','ספר המצוות',TIME],
     x:[{t:'text',k:'from',l:'מהלכות',ph:'לדוגמה: הלכות דעות',show:['אישי',TIME]}],
     c:['השגות הראב"ד','מגיד משנה','כסף משנה']}
  ],
  'חסידות':[
    {n:'תניא',p:['תניא יומי (כמו בלשקוד)','פרק ליום',TIME]},
    {n:'ליקוטי מוהר"ן',p:['מחזור שנתי','עמוד ליום',TIME]}
  ]
};
var PRESET={'מוסר':['מסילת ישרים'],'גמרא':['תלמוד בבלי'],'הלכה':['שולחן ערוך']};
var su={step:1, open:null, bopen:null, books:{}, cfg:{}, personal:[], prOn:false, prayOpts:['תיקון הכללי'], lt:{on:false,plan:'תפילה ליום',mins:10,days:[1,1,1,1,1,0,0]}};
function specOf(c,n){ return (SPEC[c]||[]).find(function(b){return b.n===n;}); }
function cfgOf(c,n){ var k=c+'|'+n, b=specOf(c,n);
  if(!su.cfg[k]) su.cfg[k]={plan:b.p[0],mins:20,ex:{},comms:(b.c||[]).slice(0,1),out:!!b.out,days:[1,1,1,1,1,0,0]};
  return su.cfg[k]; }
function shown(f,plan){ if(f.only) return f.only.indexOf(plan)>-1; return !f.show || f.show.some(function(w){return plan.indexOf(w)>-1;}); }
function isTime(plan){ return plan.indexOf(TIME)>-1; }
function q(v){ return String(v).replace(/"/g,'&quot;'); }
function segHTML(attr,opts,cur){ return '<div class="seg">'+opts.map(function(o){return '<button class="'+(o===cur?'on':'')+'" '+attr+'="'+q(o)+'">'+o+'</button>';}).join('')+'</div>'; }
function daysHTML(key,arr){ var n=arr.filter(Boolean).length;
  return '<div class="v11dcat"><div class="v11dh">באיזה ימים לחשב ולהציג את הלימוד?</div><div class="orow"><div class="days sm">'+DAYS.map(function(d,i){return '<button class="'+(arr[i]?'on':'')+'" data-dkey="'+q(key)+'" data-d="'+i+'">'+d+'</button>';}).join('')+'</div><span class="sub" style="margin:0">'+n+' ימים בשבוע</span></div></div>'; }
function selCount(c){ return c==='תפילה' ? (su.prOn?1:0)+(su.prOn&&su.lt.on?1:0) : (su.books[c]||[]).length; }
function activeCats(){ return CATLIST.filter(function(c){return selCount(c)>0;}); }

function bookPanel(c,b,inactive){
  var k=c+'|'+b.n, h='';
  if(inactive){ return '<div class="orow"><span class="ol">תוכנית</span>'+segHTML('data-plan="'+q(k)+'" data-v',b.p,'')+'</div><div class="hint" style="margin-top:6px">בחר תוכנית כדי להוסיף לרשימה.</div>'; }
  var cf=cfgOf(c,b.n);
  h+='<div class="orow"><span class="ol">תוכנית</span>'+segHTML('data-plan="'+q(k)+'" data-v',b.p,cf.plan)+'</div>';
  if(isTime(cf.plan)) h+='<div class="orow"><span class="ol">דקות ליום</span><input type="number" min="1" value="'+cf.mins+'" data-mins="'+q(k)+'"><span class="sub" style="margin:0">ממשיך בכל יום מהמקום שעצרת בו</span></div>';
  (b.x||[]).forEach(function(f){
    if(!shown(f,cf.plan)) return;
    var val=cf.ex[f.k]||'';
    if(f.t==='chapsel'){ var bk=cf.ex.start; if(!bk||bk===NACH_ALL) return; var n=CHAPS[bk]||1; if(!val){ val=cf.ex[f.k]=heb(1); }
      var opts=''; for(var ci=1;ci<=n;ci++){ var hv=heb(ci); opts+='<option'+(hv===val?' selected':'')+'>'+hv+'</option>'; }
      h+='<div class="orow"><span class="ol">'+f.l+'</span><select data-ex="'+f.k+'" data-key="'+q(k)+'">'+opts+'</select></div>'; return; }
    if(f.t==='tbook'){ if(!val){ val=cf.ex[f.k]='יהושע'; }
      h+='<div class="orow"><span class="ol">'+f.l+'</span><select data-ex="'+f.k+'" data-key="'+q(k)+'"><option'+(val===NACH_ALL?' selected':'')+'>'+NACH_ALL+'</option>'+Object.keys(TANACH).map(function(g){return '<optgroup label="'+g+'">'+TANACH[g].map(function(o){return '<option'+(o===val?' selected':'')+'>'+o+'</option>';}).join('')+'</optgroup>';}).join('')+'</select></div>'; return; }
    if(f.t==='num'){ if(!val){ val=cf.ex[f.k]='1'; }
      h+='<div class="orow"><span class="ol">'+f.l+'</span><input type="number" min="1" value="'+q(val)+'" data-ex="'+f.k+'" data-key="'+q(k)+'" style="width:80px"></div>'; return; }
    if(f.t==='select'){ if(!val){ val=cf.ex[f.k]=f.o[0]; }
      h+='<div class="orow"><span class="ol">'+f.l+'</span><select data-ex="'+f.k+'" data-key="'+q(k)+'">'+f.o.map(function(o){return '<option'+(o===val?' selected':'')+'>'+o+'</option>';}).join('')+'</select></div>'; }
    else h+='<div class="orow"><span class="ol">'+f.l+'</span><input type="text" placeholder="'+f.ph+'" value="'+q(val)+'" data-ex="'+f.k+'" data-key="'+q(k)+'"></div>';
  });
  h+=daysHTML(k,cf.days);
  if(b.c) h+='<div class="orow"><span class="ol">מפרשים</span><div class="bchips" style="margin:0">'+b.c.map(function(m){return '<button class="bchip'+(cf.comms.indexOf(m)>-1?' on':'')+'" data-comm="'+q(m)+'" data-key="'+q(k)+'">'+m+'</button>';}).join('')+'</div></div>';
  h+='<div class="orow"><span class="ol"></span><label class="sub" style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" data-out="'+q(k)+'"'+(cf.out?' checked':'')+'> לומד מחוץ לתוכנה (מספר מודפס)</label></div>';
  return h;
}
function suRender(){
  document.querySelectorAll('.step').forEach(function(e){var n=+e.dataset.s;e.className='step'+(n===su.step?' on':(n<su.step?' done':''));});
  $('suBack').style.visibility=su.step>1?'visible':'hidden';
  $('suNext').textContent=su.step===2?'התחל ללמוד':'לסיכום';
  var h='';
  if(su.step===1){
    $('suSub').textContent='לחץ על תחום כדי לבחור ספרים, תוכנית והספק';
    h+='<div class="acc">';
    CATLIST.forEach(function(c){
      var open=su.open===c, n=selCount(c);
      h+='<div class="acat'+(open?' open':'')+(n?' has':'')+'"><button class="ahead" data-acat="'+q(c)+'">'+icon(c)+
        '<span class="at"><b>'+lbl(c)+'</b><span class="ad">'+CATDESC[c]+'</span></span>'+
        (n?'<span class="acount">'+n+' נבחרו</span>':'')+'<svg class="chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>';
      if(open){
        h+='<div class="abody">';
        if(c==='תפילה'){
          h+='<div class="bopt'+(su.prOn?' on':'')+'"><label class="bt"><input type="checkbox" id="prOn"'+(su.prOn?' checked':'')+'> <b>תפילה לפני הלימוד</b></label>';
          if(su.prOn){
            h+='<div class="orow"><span class="ol">קבועות</span><div class="bchips" style="margin:0">'+PRAYER_FIXED.map(function(p,i){return '<span class="bchip fixed">'+(i+1)+'. '+p+'</span>';}).join('')+'</div></div>';
            h+='<div class="orow"><span class="ol">לבחירה</span><div class="bchips" style="margin:0">'+PRAYER_OPT.filter(function(p){return !/ליקוטי/.test(p);}).map(function(p){return '<button class="bchip'+(su.prayOpts.indexOf(p)>-1?' on':'')+'" data-popt="'+q(p)+'">'+p+'</button>';}).join('')+'</div></div>';
            h+='<div class="hint" style="margin-top:8px">תפילה אחרי הלימוד תתווסף אוטומטית בסוף הרשימה.</div>';
          }
          h+='</div>';
          h+='<div class="bopt'+(su.lt.on?' on':'')+'"><label class="bt"><input type="checkbox" id="ltOn"'+(su.lt.on?' checked':'')+'> <b>ליקוטי תפילות</b> <span class="sub" style="margin:0">– הספק בפני עצמו</span></label>';
          if(su.lt.on){
            h+='<div class="orow"><span class="ol">תוכנית</span>'+segHTML('data-lt',['תפילה ליום','חצי תפילה ליום',TIME],su.lt.plan)+'</div>';
            if(isTime(su.lt.plan)) h+='<div class="orow"><span class="ol">דקות ליום</span><input type="number" min="1" id="ltMins" value="'+su.lt.mins+'"></div>';
            h+=daysHTML('__lt',su.lt.days);
          }
          h+='</div>';
        } else {
          var sel=su.books[c]||(su.books[c]=[]);
          if(SINGLE[c]){
            var b0=SPEC[c][0], act=sel.indexOf(b0.n)>-1;
            h+='<div class="single">'+bookPanel(c,b0,!act)+(act?'<div class="orow"><span class="ol"></span><button class="linkbtn" data-rmsingle="'+q(c)+'">הסר מהתוכנית</button></div>':'')+'</div>';
            h+='</div></div>'; return;
          }
          SPEC[c].forEach(function(b){
            var on=sel.indexOf(b.n)>-1, k=c+'|'+b.n, bo=on&&su.bopen===k;
            var cf=on?cfgOf(c,b.n):null;
            h+='<div class="bopt'+(on?' on':'')+'"><div class="bt"><input type="checkbox" data-bk="'+q(b.n)+'" data-bc="'+q(c)+'"'+(on?' checked':'')+'> <b class="bname" data-bo="'+q(k)+'">'+b.n+'</b>'+
              (on?'<span class="bsum" data-bo="'+q(k)+'">'+subText(c,b.n,cf)+'</span><svg class="chev sm'+(bo?' up':'')+'" data-bo="'+q(k)+'" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>':'')+'</div>';
            if(bo) h+=bookPanel(c,b);
            h+='</div>';
          });
          if(SEARCHABLE[c]) h+='<div class="srch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg><input type="text" placeholder="להוספת ספר אחר..." data-srch="'+q(c)+'" autocomplete="off"><div class="sres" data-sres="'+q(c)+'"></div></div>';
        }
        h+='</div>';
      }
      h+='</div>';
    });
    h+='</div>';
    h+='<button class="addPersonal" id="suAddP" style="margin-top:8px"><span class="plus" style="margin-inline-start:0">+</span>הוסף קניין אישי</button>';
    h+='<div class="pform" id="suPForm"><input type="text" id="suPName" placeholder="שם הקניין – לדוגמה: לדבר עם סבתא, ספורט, 2 נקודות טובות שקרו לי, תודה לה&#39;"><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" id="suPCancel">ביטול</button><button class="btn pri" id="suPAdd">הוסף</button></div></div>';
    if(su.personal.length) h+='<div class="plist">'+su.personal.map(function(p,i){return '<span class="ptag">'+p+' <button data-rmp="'+i+'">✕</button></span>';}).join('')+'</div>';
    var tot=activeCats().reduce(function(a,c){return a+selCount(c);},0)+su.personal.length;
    $('suCount').textContent=tot?('נבחרו '+tot+' קניינים'):'';
  }
  if(su.step===2){
    $('suSub').textContent='זו התוכנית שבחרת – ואם תרצה, נכין לך גם לו"ז יומי';
    var plan=buildPlan(), on=sched.enabled;
    h+=(window.kvPctQuestion?kvPctQuestion():'');
    h+='<div class="catsec schedq"><label class="bt" style="display:flex;gap:10px;align-items:center;cursor:pointer"><input type="checkbox" id="schedOn"'+(on?' checked':'')+'> <b style="font-size:16px">רוצה שנכין לך לו"ז יומי?</b></label>'+
       '<div class="sub" style="margin:4px 30px 0 0">לא חובה למלא הכל – רק מה שנוח לך. מה שלא תקבע שעה, ייכנס לבד ברצף.</div>';
    if(on){
      h+='<div class="orow" style="margin-top:10px"><span class="ol">מתחיל את היום</span><input type="text" class="tm" inputmode="numeric" placeholder="--:--" maxlength="5" autocomplete="off" id="sStart" value="'+(sched.start||'')+'"><span class="ol" style="min-width:auto;margin-right:14px">מסיים</span><input type="text" class="tm" inputmode="numeric" placeholder="--:--" maxlength="5" autocomplete="off" id="sEnd" value="'+(sched.end||'')+'"></div>';
      h+='<div class="orow"><span class="ol">הפסקות</span><div style="flex:1">'+sched.breaks.map(function(b,i){return '<div class="orow" style="margin-top:4px"><input type="text" value="'+q(b.n)+'" data-bn="'+i+'" style="min-width:130px"><span class="sub" style="margin:0">בשעה</span><input type="text" class="tm" inputmode="numeric" placeholder="--:--" maxlength="5" autocomplete="off" value="'+b.t+'" data-bt="'+i+'"><input type="number" min="5" value="'+b.m+'" data-bm="'+i+'"> דק\' <button class="linkbtn" data-brm="'+i+'">הסר</button></div>';}).join('')+
        '<div class="bchips" style="margin-top:6px"><button class="bchip" data-badd="תפילה">+ תפילה</button><button class="bchip" data-badd="ארוחה">+ ארוחה</button><button class="bchip" data-badd="הפסקה">+ הפסקה אחרת</button></div></div></div>';
    }
    h+='</div>';
    h+='<div class="rev">'+plan.filter(kvNoPr).map(function(it){
      var row='<div class="rv"><span class="cat">'+it.cat+'</span><b>'+it.title+'</b><span class="sp"></span><span class="sub">'+it.sub+'</span></div>';
      if(!on) return row;
      return '<div class="rv"><span class="cat">'+it.cat+'</span><div style="flex:1;min-width:0"><b>'+it.title+'</b><div class="sub" style="margin:0">'+it.sub+'</div></div>'+
        '<span class="sub" style="margin:0">בשעה</span><input type="text" class="tm" inputmode="numeric" placeholder="--:--" maxlength="5" autocomplete="off" value="'+(sched.at[it.id]||'')+'" data-at="'+it.id+'" title="לא חובה">'+
        '<input type="number" min="1" value="'+estMin(it)+'" data-sdur="'+it.id+'"'+(it.time?' disabled':'')+' style="width:62px"> <span class="sub" style="margin:0">דק\'</span>'+
        (isMz(it)?'<label class="mzadd" title="לימוד מזדמן – נכנס ללו&quot;ז רק אם תבחר"><input type="checkbox" data-sx="'+it.id+'"'+((sched.extra||{})[it.id]?' checked':'')+'> מזדמן – להכניס ללו"ז</label>':'')+'</div>';
    }).join('')+'</div>';
    if(on && sched.start && sched.end){
      var tot=plan.reduce(function(a,it){return a+estMin(it);},0)+sched.breaks.reduce(function(a,b){return a+(+b.m);},0), win=((toMin(sched.end)-toMin(sched.start))+1440)%1440||1440;
      h+='<div class="orow" style="margin-top:12px;font-weight:700">'+(tot>win?'<span style="color:var(--red)">התוכנית ('+tot+' דקות) ארוכה ב-'+(tot-win)+' דקות מהזמן שהגדרת – כדאי להקטין הספק, כדי לא לקפוץ מעל היכולת.</span>':'<span style="color:var(--green)">הכל נכנס: '+tot+' דקות מתוך '+win+'.</span>')+'</div>';
    }
    $('suCount').textContent=plan.filter(kvNoPr).length+' קניינים';
  }
  $('suIn').innerHTML=h;
}
function daysText(arr){ var std=[1,1,1,1,1,0,0]; if(arr.join()===std.join()) return ''; var n=arr.filter(Boolean).length; return n===7?'כל יום':DAYS.filter(function(d,i){return arr[i];}).join(' '); }
function subText(c,n,cf){
  var parts=[cf.plan.replace(' – '+TIME,'')];
  if(isTime(cf.plan)) parts.push(cf.mins+' דקות');
  var ex=cf.ex||{}, sp=specOf(c,n)||{}; if(ex.chap&&ex.start!==NACH_ALL) ex=Object.assign({},ex,{chap:'פרק '+ex.chap}); else if(ex.chap) ex=Object.assign({},ex,{chap:''}); if(ex.start===NACH_ALL) ex=Object.assign({},ex,{start:'כל נ"ך'}); if(ex.perday) ex=Object.assign({},ex,{perday:(ex.perday==1?'פרק אחד':ex.perday+' פרקים')+' ליום'}); ['perday','ch','mas','daf','from','start','chap','when','loc'].forEach(function(k){ var f=(sp.x||[]).find(function(f){return f.k===k;}); if(ex[k] && f && shown(f,cf.plan)) parts.push(ex[k]); });
  var dt=daysText(cf.days); if(dt) parts.push(dt);
  if(cf.out) parts.push('מחוץ לתוכנה');
  return parts.join(' · ');
}
function kvNoPr(it){ return !(it.prayer||it.id==='pr'||it.id==='po'); }   /* התפילות לא מוצגות בבניית התוכנית */
function buildPlan(){
  var out=[];
  if(su.prOn) out.push({id:'pr',cat:'תפילה',title:'תפילה לפני הלימוד',sub:'רבי נחוניא · הריני מקשר · תפילת ר"י'+(su.prayOpts.length?' · '+su.prayOpts.join(', '):''),st:0,book:'תפילה לפני הלימוד',prayer:true,opts:su.prayOpts.slice()});
  su.personal.forEach(function(p,i){ out.push({id:'p'+hashKey(p),cat:'אישי',title:p,sub:'קניין אישי',st:0,book:p,personal:true}); });
  if(su.lt.on) out.push({id:'lt',cat:'תפילה',title:'ליקוטי תפילות',sub:su.lt.plan+(isTime(su.lt.plan)?' · '+su.lt.mins+' דקות':'')+(daysText(su.lt.days)?' · '+daysText(su.lt.days):''),st:0,book:'ליקוטי תפילות',time:isTime(su.lt.plan)});
  CATLIST.forEach(function(c){
    if(c==='תפילה') return;
    (su.books[c]||[]).forEach(function(n,j){
      var cf=cfgOf(c,n), name=(cf.ex.name&&/אחר/.test(n))?cf.ex.name:n;
      if(c==='פרשת השבוע') name='פרשת השבוע – '+(cf.ex.comm||'רש"י');
      if(c==='תנ"ך') name=(['פרק ליום','2 פרקים ליום',TIME].indexOf(cf.plan)>-1&&cf.ex.start&&cf.ex.start!==NACH_ALL)?cf.ex.start:'נביאים כתובים';
      out.push({c:c,n:n,t:cf.t,cfg:JSON.parse(JSON.stringify(cf)),days:cf.days.slice(),id:'s'+hashKey(c+'|'+n),cat:lbl(c),title:name,sub:subText(c,n,cf),st:0,book:name,time:isTime(cf.plan),outside:cf.out});
    });
  });
  if(su.poOn===true || (su.poOn===undefined && !su.wz && su.prOn)) out.push({id:'po',cat:'תפילה',title:'תפילה אחרי הלימוד',sub:'רבי נחוניא – "מודה אני"',st:0,book:'תפילה אחרי הלימוד'});
  return out;
}
$('suIn').addEventListener('click',function(e){
  var t;
  if((t=e.target.closest('[data-brm]'))){ sched.breaks.splice(+t.dataset.brm,1); suRender(); return; }
  if((t=e.target.closest('[data-badd]'))){ var nm=t.dataset.badd; sched.breaks.push({n:nm==='תפילה'?'תפילת מנחה':nm==='ארוחה'?'ארוחת צהריים':'הפסקה',t:nm==='תפילה'?'12:30':nm==='ארוחה'?'12:00':'11:30',m:nm==='תפילה'?20:nm==='ארוחה'?30:10}); suRender(); return; }
  if(e.target.closest('#suAddP')){ $('suPForm').classList.add('on'); $('suPName').focus(); return; }
  if(e.target.closest('#suPCancel')){ $('suPForm').classList.remove('on'); return; }
  if(e.target.closest('#suPAdd')){ var v=$('suPName').value.trim(); if(v){ su.personal.push(v); suRender(); } return; }
  if((t=e.target.closest('[data-rmp]'))){ su.personal.splice(+t.dataset.rmp,1); suRender(); return; }
  if(e.target.closest('#suPreset')){ su.prOn=true; Object.keys(PRESET).forEach(function(c){ su.books[c]=PRESET[c].slice(); }); su.open=null; suRender(); toast('נבחרה התוכנית המוצעת – אפשר לפתוח כל תחום ולשנות'); return; }
  if((t=e.target.closest('[data-acat]'))){ su.open = su.open===t.dataset.acat ? null : t.dataset.acat; su.bopen=null; suRender(); return; }
  if((t=e.target.closest('[data-bo]'))){ su.bopen = su.bopen===t.dataset.bo ? null : t.dataset.bo; suRender(); return; }
  if((t=e.target.closest('[data-plan]'))){ var kk=t.dataset.plan, ci=kk.indexOf('|'), cc=kk.slice(0,ci), nn=kk.slice(ci+1);
    cfgOf(cc,nn).plan=t.dataset.v; var ar=su.books[cc]||(su.books[cc]=[]); if(ar.indexOf(nn)<0) ar.push(nn); suRender(); return; }
  if((t=e.target.closest('[data-rmsingle]'))){ su.books[t.dataset.rmsingle]=[]; suRender(); return; }
  if((t=e.target.closest('[data-pick]'))){ addCustom(t.dataset.cat, t.dataset.pick, t.dataset.out==='1'); return; }
  if((t=e.target.closest('[data-comm]'))){ var cm=su.cfg[t.dataset.key].comms, i=cm.indexOf(t.dataset.comm); if(i>-1) cm.splice(i,1); else cm.push(t.dataset.comm); suRender(); return; }
  if((t=e.target.closest('[data-popt]'))){ var k=su.prayOpts.indexOf(t.dataset.popt); if(k>-1) su.prayOpts.splice(k,1); else su.prayOpts.push(t.dataset.popt); suRender(); return; }
  if((t=e.target.closest('[data-lt]'))){ su.lt.plan=t.dataset.lt; suRender(); return; }
  if((t=e.target.closest('[data-dkey]'))){ var arr = t.dataset.dkey==='__lt' ? su.lt.days : su.cfg[t.dataset.dkey].days; arr[t.dataset.d]=arr[t.dataset.d]?0:1; suRender(); return; }
});

function normTime(v){
  v=String(v||'').trim(); if(!v) return '';
  var h,m, p=v.split(/[:.\s]/);
  if(p.length>1){ h=+p[0]; m=+(p[1]||0); }
  else { var d=v.replace(/\D/g,''); if(!d) return ''; if(d.length<=2){ h=+d; m=0; } else { h=+d.slice(0,d.length-2); m=+d.slice(-2); } }
  if(isNaN(h)||isNaN(m)||h>23||m>59) return '';
  return (h<10?'0':'')+h+':'+(m<10?'0':'')+m;
}
$('suIn').addEventListener('change',function(e){ var t=e.target; if(t.classList&&t.classList.contains('tm')){ var n=normTime(t.value); if(t.value&&!n) toast('שעה לא תקינה – כתוב למשל 9:30'); t.value=n; } },true);
$('suIn').addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='schedOn'){ sched.enabled=t.checked; suRender(); return; }
  if(t.id==='sStart'){ sched.start=t.value; suRender(); return; }
  if(t.id==='sEnd'){ sched.end=t.value; suRender(); return; }
  if(t.dataset.sx){ sched.extra=sched.extra||{}; if(t.checked) sched.extra[t.dataset.sx]=1; else delete sched.extra[t.dataset.sx]; suRender(); return; }
  if(t.dataset.at){ if(t.value) sched.at[t.dataset.at]=t.value; else delete sched.at[t.dataset.at]; return; }
  if(t.dataset.bn){ sched.breaks[+t.dataset.bn].n=t.value; return; }
  if(t.dataset.bt){ sched.breaks[+t.dataset.bt].t=t.value; suRender(); return; }
  if(t.dataset.bm){ sched.breaks[+t.dataset.bm].m=+t.value||5; suRender(); return; }
  if(t.dataset.sdur){ sched.dur[t.dataset.sdur]=Math.max(1,+t.value||1); suRender(); return; }
  if(t.dataset.bk!==undefined){ var c=t.dataset.bc, arr=su.books[c], j=arr.indexOf(t.dataset.bk), k=c+'|'+t.dataset.bk;
    if(t.checked&&j<0){ arr.push(t.dataset.bk); su.bopen=k; } if(!t.checked&&j>-1){ arr.splice(j,1); if(su.bopen===k) su.bopen=null; } suRender(); return; }
  if(t.id==='prOn'){ su.prOn=t.checked; suRender(); return; }
  if(t.id==='ltOn'){ su.lt.on=t.checked; suRender(); return; }
  if(t.id==='ltMins'){ su.lt.mins=t.value; return; }
  if(t.dataset.mins){ su.cfg[t.dataset.mins].mins=t.value; return; }
  if(t.dataset.ex && t.tagName==='SELECT'){ su.cfg[t.dataset.key].ex[t.dataset.ex]=t.value; if(t.dataset.ex==='start'){ su.cfg[t.dataset.key].ex.chap=''; suRender(); } return; }
  if(t.dataset.out){ su.cfg[t.dataset.out].out=t.checked; return; }
});
$('suIn').addEventListener('input',function(e){ var t=e.target;
  if(t.dataset.srch!==undefined){ showResults(t.dataset.srch,t.value); return; }
  if(t.dataset.ex && t.tagName==='INPUT') su.cfg[t.dataset.key].ex[t.dataset.ex]=t.value; });
$('suIn').addEventListener('keydown',function(e){ var t=e.target; if(t.dataset.srch!==undefined && e.key==='Enter'){ var f=document.querySelector('[data-sres="'+t.dataset.srch.replace(/"/g,'\\"')+'"] [data-pick]'); if(f) f.click(); } });
function showResults(c,v){
  var box=[].slice.call(document.querySelectorAll('[data-sres]')).find(function(x){return x.dataset.sres===c;}); v=v.trim();
  if(!v){ box.innerHTML=''; box.classList.remove('on'); return; }
  var m=DEMO_LIB.filter(function(n){return n.indexOf(v)>-1;}).slice(0,8);
  var h=m.map(function(n){return '<button data-pick="'+q(n)+'" data-cat="'+q(c)+'">'+n.replace(v,'<b>'+v+'</b>')+'</button>';}).join('');
  if(m.indexOf(v)<0) h+='<button class="outside" data-pick="'+q(v)+'" data-cat="'+q(c)+'" data-out="1">לא במאגר? הוסף "'+v+'" כספר מחוץ לתוכנה</button>';
  box.innerHTML=h; box.classList.add('on');
}
function addCustom(c,name,out){
  if(!specOf(c,name)) SPEC[c].push({n:name,p:['פרק ליום','שני פרקים ליום',TIME,'לסיים בשנה'],x:c==='מוסר'?[WHEN]:[],out:out,custom:true});
  var ar=su.books[c]||(su.books[c]=[]); if(ar.indexOf(name)<0) ar.push(name);
  var cf=cfgOf(c,name); if(out) cf.out=true; su.bopen=c+'|'+name; suRender(); toast('נוסף: '+name);
}
$('suNext').onclick=function(){
  if(su.step===1){ if(!activeCats().length && !su.personal.length){ toast('בחר לפחות לימוד אחד או קניין אישי'); return; } su.step=2; }
  else { items=buildPlan(); render(); $('setup').classList.remove('on'); applySchedTab(); document.querySelector(sched.enabled?'.tab[data-v=sched]':'.tab[data-v=today]').click(); toast('התוכנית והלו"ז נבנו – בהצלחה!'); return; }
  suRender(); $('suIn').parentNode.scrollTop=0;
};
$('suBack').onclick=function(){ su.step=Math.max(1,su.step-1); suRender(); };
$('suClose').onclick=function(){ $('setup').classList.remove('on'); };
$('setupBtn').onclick=function(){ su.step=1; suRender(); $('setup').classList.add('on'); };

/* ============ לו"ז יומי ============ */
var sched={enabled:false, start:'', end:'', breaks:[], dur:{}, at:{}, extra:{}};
function isMz(it){ var o=items.find(function(x){return x.id===it.id;})||it; return (o.t||'k')==='m'; }
function toMin(t){ var a=t.split(':'); return (+a[0])*60+(+a[1]); }
function toHM(m){ m=Math.round(m); var h=Math.floor(m/60)%24, x=m%60; return (h<10?'0':'')+h+':'+(x<10?'0':'')+x; }
function estMin(it){
  if(sched.dur[it.id]) return +sched.dur[it.id];
  var t=(it.sub||'')+' '+(it.title||''), mm=t.match(/(\d+) דקות/);
  if(it.time && mm) return +mm[1];
  if(it.id==='pr') return 5; if(it.id==='po') return 3; if(it.personal) return 10;
  if(/ג׳ פרקים/.test(t)) return 60; if(/דף/.test(t)) return 60; if(/עמוד/.test(t)) return 30;
  if(/שני סימנים/.test(t)) return 40; if(/סימן/.test(t)) return 20; if(/סעיפים|הלכות/.test(t)) return 15;
  if(/משניות/.test(t)) return 10; if(/פרק|שער|תפילה/.test(t)) return 15;
  return 20;
}
function buildSchedule(){
  var list=items.filter(function(it){ return (!it.days || it.days[todayDow()]) && (!isMz(it) || (sched.extra||{})[it.id]); });   // מזדמן – רק אם בחרת להכניס
  var anchors=sched.breaks.filter(function(b){return b.t;}).map(function(b){return {type:'break',s:toMin(b.t),e:toMin(b.t)+(+b.m),n:b.n};});
  list.forEach(function(it){ if(sched.at[it.id]){ var s0=toMin(sched.at[it.id]), d=estMin(it); anchors.push({type:'item',s:s0,e:s0+d,it:it,d:d,fixed:true}); } });
  anchors.sort(function(a,b){return a.s-b.s;});
  var after=list.filter(function(it){return it.id==='po' && !sched.at[it.id];});
  var flow=list.filter(function(it){return !sched.at[it.id] && it.id!=='po';});
  var first = sched.start ? toMin(sched.start) : (anchors.length ? Math.min(anchors[0].s, 8*60) : 8*60);
  var cur=first, out=[], ai=0, end=sched.end?toMin(sched.end):null; if(end!=null && end<=first) end+=1440;
  if(end!=null && end>1440) anchors.forEach(function(a){ if(a.s<first){ a.s+=1440; a.e+=1440; } }); anchors.sort(function(a,b){return a.s-b.s;});
  function flushAnchor(){ var a=anchors[ai++]; if(a.s>cur+4) out.push({type:'free',s:cur,e:a.s}); var s0=Math.max(cur,a.s); out.push(Object.assign({},a,{s:s0,e:s0+(a.e-a.s)})); cur=s0+(a.e-a.s); }
  flow.forEach(function(it){
    var d=estMin(it);
    while(ai<anchors.length && cur+d>anchors[ai].s) flushAnchor();
    out.push({type:'item',s:cur,e:cur+d,it:it,d:d}); cur+=d;
  });
  while(ai<anchors.length) flushAnchor();
  after.forEach(function(it){ var d=estMin(it); out.push({type:'item',s:cur,e:cur+d,it:it,d:d}); cur+=d; });
  if(end!=null && cur<end-4) out.push({type:'free',s:cur,e:end,last:true});
  return {slots:out, over:end!=null?Math.max(0,cur-end):0, first:first, last:end!=null?end:cur};
}
var DEMO_NOW=null;
function renderSched(){
  var el=$('schedList'); if(!el) return;
  var r=buildSchedule(), d0=new Date(), now = DEMO_NOW!=null ? DEMO_NOW : d0.getHours()*60+d0.getMinutes(); if(now<r.first) now+=1440;
  $('schedHead').innerHTML='<b>'+toHM(r.first)+' – '+toHM(r.last)+'</b> <span class="sub" style="margin:0">· '+(r.over?'<span style="color:var(--red);font-weight:700">התוכנית ארוכה ב-'+r.over+' דקות מהזמן שהגדרת – כדאי להקטין הספק</span>':(sched.end?'הכל נכנס בזמן שהגדרת':(sched.start?'':'לא נקבעה שעת התחלה – הלו"ז מתחיל ב-08:00')))+'</span>';
  var nextShown=false;
  el.innerHTML=r.slots.map(function(sl,i){
    var isNow = now>=sl.s && now<sl.e, past = sl.e<=now, tag='';
    if(isNow) tag='<span class="nowtag">עכשיו</span>';
    else if(!past && !nextShown && sl.type==='item'){ nextShown=true; tag='<span class="nexttag">הבא בתור</span>'; }
    var time='<div class="stime"><b>'+toHM(sl.s)+'</b><span>'+toHM(sl.e)+'</span></div>';
    if(sl.type==='break') return '<div class="slot brk'+(isNow?' now':'')+(past?' past':'')+'">'+time+'<div class="sbody"><b>'+sl.n+'</b> '+tag+'<div class="sub">הפסקה · '+(sl.e-sl.s)+' דקות</div></div></div>';
    if(sl.type==='free') return '<div class="slot free'+(isNow?' now':'')+(past?' past':'')+'">'+time+'<div class="sbody"><b>'+(sl.last?'זמן פנוי / חזרה':'זמן פנוי')+'</b> '+tag+'<div class="sub">'+(sl.e-sl.s)+' דקות</div></div></div>';
    var it=sl.it;
    return '<div class="slot'+(isNow?' now':'')+(past?' past':'')+'" data-sid="'+it.id+'">'+time+
      '<button class="box s'+it.st+'" title="'+ST_NAME[it.st]+'">'+(CHECK[it.st]||'')+'</button>'+
      '<div class="sbody"><b title="לחץ לפרטים">'+kvIcon(it)+it.title+'</b> <span class="cat">'+it.cat+'</span> '+tag+'<div class="sub">'+it.sub+'</div>'+kvToday(it)+'</div>'+
      '<label class="dur" title="משך בדקות – אפשר לשנות"><input type="number" min="1" value="'+sl.d+'" data-dur="'+it.id+'"'+(it.time?' disabled':'')+'> דק\'</label>'+
      (it.st&&!(it.prayer||it.id==='po')?'<button class="btn sum">סיכום</button>':'')+(it.personal||it.outside?'':'<button class="btn pri open">פתח באוצריא</button>')+'</div>';
  }).join('');
}
$('schedList').addEventListener('click',function(e){
  var row=e.target.closest('[data-sid]'); if(!row) return;
  var it=items.find(function(x){return x.id===row.dataset.sid;}); if(!it) return;
  if(e.target.closest('.box')){ it.st=(it.st+1)%4; render(); return; }
  if(e.target.closest('.sum')){ openSummary(it); return; }
  if(e.target.closest('.open')){ openReader(it); return; }
});
$('schedList').addEventListener('change',function(e){ var t=e.target; if(t.dataset.dur){ sched.dur[t.dataset.dur]=Math.max(1,+t.value||1); renderSched(); } });
function applySchedTab(){ $('schedTab').style.display=sched.enabled?'':'none'; }
$('schedEdit').onclick=function(){ su.step=2; suRender(); $('setup').classList.add('on'); };

/* ============ קניין אישי מהרשימה ============ */
var pDays=[1,1,1,1,1,0,0];
function renderPDays(){ $('persDays').innerHTML=DAYS.map(function(d,i){return '<button class="'+(pDays[i]?'on':'')+'" data-d="'+i+'">'+d+'</button>';}).join(''); }
$('persDays').onclick=function(e){var b=e.target.closest('[data-d]'); if(b){pDays[b.dataset.d]=pDays[b.dataset.d]?0:1; renderPDays();}};
function openPers(){ $('persName').value=''; renderPDays(); $('persOv').classList.add('on'); setTimeout(function(){$('persName').focus();},30); }
$('persSave').onclick=function(){
  var v=$('persName').value.trim(); if(!v){ toast('כתוב שם לקניין'); return; }
  var at=items.findIndex(function(x){return x.prayer;}); items.splice(at+1,0,{id:'p'+Date.now(),cat:'אישי',title:v,sub:'קניין אישי',st:0,book:v,personal:true});
  $('persOv').classList.remove('on'); render(); toast('הקניין האישי נוסף מיד אחרי התפילה');
};

render();
suRender();
