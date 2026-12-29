const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const root=$('#root'),tools=$('#tools'),veil=$('#veil'),notice=$('#notice');
const pick=a=>a[Math.floor(Math.random()*a.length)],range=n=>Array.from({length:n},(_,i)=>i),rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function shuffle(list){let x=list.slice();for(let j=x.length-1;j>0;j--){let k=rnd(0,j);[x[j],x[k]]=[x[k],x[j]]}return x}
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function modeText(m){return m===modes[3]&&ids.length===2?'Один объясняет, другой угадывает. За успех угадавший получает станцию, ведущий — 2 очка. Если станция уже принадлежит угадавшему, он её сохраняет.':m.text}
const three=[0,1,2],KEY='express3-v1-';
let sound=true,ctx,canStore=true,toastID;
const sessionFallback=new Map();
function read(k){
 try{return JSON.parse(sessionFallback.has(k)?sessionFallback.get(k):localStorage.getItem(KEY+k))}catch{return null}
}
function put(k,v){
 const value=JSON.stringify(v);
 try{localStorage.setItem(KEY+k,value);sessionFallback.delete(k)}
 catch{canStore=false;sessionFallback.set(k,value)}
}
function wipe(k){
 try{localStorage.removeItem(KEY+k);sessionFallback.delete(k)}
 catch{sessionFallback.set(k,null)}
}
function toast(txt){notice.textContent=txt;notice.classList.add('show');clearTimeout(toastID);toastID=setTimeout(()=>notice.classList.remove('show'),3700)}
function unlock(){
 if(!sound)return;
 try{if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
}
const fxBank={tap:[520,350,.06,.034],go:[450,870,.14,.05],ok:[740,1100,.11,.047],bad:[190,80,.22,.07],win:[360,980,.34,.06],hit:[160,36,.12,.19],power:[310,38,.22,.19],jump:[185,370,.12,.04],beep:[540,540,.095,.044],puff:[93,42,.13,.06]};
 function fx(what='tap'){
 if(!sound||!ctx||ctx.state!=='running')return;
 try{
 let [a,b,t,v]=fxBank[what]||fxBank.tap;
 let o=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime;
 o.type=['hit','power','puff'].includes(what)?'sawtooth':'triangle';
 o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+t);
 g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(v,now+.008);g.gain.exponentialRampToValueAtTime(.0001,now+t);
 o.connect(g);g.connect(ctx.destination);o.start();o.stop(now+t+.01)
 }catch{}
}
const modes=[
 {name:'Квиз',ic:'help',text:'Три вопроса подряд. Нажмите клавишу под верным вариантом. На каждый вопрос по одной попытке. Больше верных ответов — выше место. При равенстве решает суммарное время верных ответов.'},
 {name:'Логика',ic:'puzzle',text:'Решите задачу и нажмите свою клавишу под ответом. Станцию получит самый быстрый из тех, кто ответит верно. Попытка одна.'},
 {name:'Слова',ic:'word',text:'Соберите слово из букв или найдите общее слово по трём подсказкам. Кто первым нажмёт среднюю клавишу, получит 5 секунд на ответ вслух. После паса могут ответить остальные. Соперники проверяют ответ.'},
 {name:'Шляпа',ic:'hat',text:'Кто выбрал станцию, тот объясняет слово за 20 секунд. Нельзя называть само слово, однокоренные и три слова с карточки. Первый угадавший забирает станцию, ведущий получает 2 очка.'},
 {name:'Сигнал',ic:'bolt',text:'Проверьте реакцию, память или чувство времени. Смотрите условия перед стартом. В ход идут три клавиши каждого игрока.'},
 {name:'Бой',ic:'fight',text:'Деритесь на крыше 30 секунд. Побеждает последний на ногах или игрок с наибольшим здоровьем. При равенстве побеждает тот, кто нанёс больше урона.'},
 {name:'Налёт',ic:'crown',text:'Четыре налёта. Все тайно выбирают один из трёх сейфов. Если один и тот же сейф выбрали несколько игроков, все они получают ноль. Побеждает самая большая добыча. При равенстве решает число удачных налётов.'},
 {name:'Машинист',ic:'speed',text:'Доведите скорость поезда до цели. Тремя клавишами выбирайте действия, верхней отменяйте последний шаг. Победит ближайший к цели, при равенстве важны число действий и время.'},
 {name:'Дрезина',ic:'train',text:'За 10 секунд пройдите как можно дальше. По очереди нажимайте левую и правую клавиши, начните с левой. За сбой потеряете часть пути.'},
 {name:'Аукцион',ic:'flag',text:'У каждого 5 жетонов на 5 лотов. Тайно ставьте 0, 1 или 2. Все ставки сгорают. Самая высокая ставка без ничьей забирает лот. При ничьей или общем пасе приз переходит в следующий раунд. Побеждает сумма выигранных очков.'},
 {name:'Сапёр',ic:'mine',text:'В каждом ряду один безопасный путь. Числа сверху показывают, сколько раз нужно пройти по каждому столбцу. Мины отмечены лишь частично. Идите сверху вниз, прямо или на соседний путь. Введите пять шагов. Победит тот, у кого больше верных шагов, при равенстве — самый быстрый.'},
 {name:'Рикошет',ic:'bounce',text:'Ловите мяч 20 секунд. Три клавиши ставят ракетку слева, по центру или справа. Перед каждым ударом выберите полосу заново. За отскок получите очко. При равном счёте победит игрок с самой длинной серией.'},
 {name:'Сыщики',ic:'search',text:'Два дела по 16 секунд. Один из трёх пассажиров спрятал билет. Вы знаете, сколько показаний правдивы. Найдите виновника и нажмите свою клавишу под его портретом. При равном числе верных ответов решает их суммарное время.'},
 {name:'Рубежи',ic:'bridge',text:'За пять ходов захватите мосты ценой в 4, 5 и 6 очков. Все тайно выбирают, куда отправить отряд. Его численность по ходам — 1, 2, 3, 2 и 1. Бойцы остаются на месте. После последнего хода каждый мост получает тот, у кого на нём больше всех бойцов. При равенстве лидеров мост ничей.'},
 {name:'Баланс',ic:'balance',text:'Загрузите два вагона до одинаковой массы. Грузы идут слева направо. Левая и правая клавиши грузят в свой вагон, средняя оставляет груз на перроне. Верхняя отменяет шаг до последнего груза. Побеждает самый тяжёлый равный состав. При равенстве решает время.'},
 {name:'Реле',ic:'relay',text:'Зажгите все пять ламп. Каждая клавиша переключает сразу несколько ламп, их номера указаны на кнопке. Горящие гаснут, тёмные загораются. Будет три схемы. Побеждает тот, кто решит больше схем, затем учитываются число нажатий и время.'}
];
const allKinds=range(modes.length);
const validKinds=a=>Array.isArray(a)&&a.length>0&&a.length<=modes.length&&new Set(a).size===a.length&&a.every(k=>allKinds.includes(k));
function initialKinds(allowed){
 const kinds=[];
 while(kinds.length<positions.length)kinds.push(...shuffle(allowed).slice(0,positions.length-kinds.length));
 return shuffle(kinds)
}
function nextKind(allowed,nodes,id,played){
 if(allowed.length===1)return allowed[0];
 const former=nodes[id].kind;
 const choices=allowed.filter(k=>k!==played&&(k!==former||allowed.length===2));
 const counts=modes.map(()=>0);
 nodes.forEach((node,i)=>{if(i!==id)counts[node.kind]++});
 const min=Math.min(...choices.map(k=>counts[k]));
 return pick(choices.filter(k=>counts[k]===min))
}
let ids=three, lengths=[9,18,30];
const playerKey=()=>ids.length===2?'party2':'party';
const profileKey=key=>ids.length===2?key+'2':key;
const validNames=a=>Array.isArray(a)&&a.length===ids.length&&a.every(n=>typeof n==='string'&&n.length>0&&n.length<=16);
let names=[],total=18;
function selectCount(n){
 ids=n===2?[0,1]:three;
 lengths=n===2?[10,18,30]:[9,18,30];
 document.documentElement.dataset.players=ids.length;
 const profile=read(profileKey('names')),length=read(profileKey('length'));
 names=validNames(profile)?profile:nickDefaults.slice(0,ids.length);
 total=lengths.includes(length)?length:18;
 groups[1]=baseGroups[n===2?2:1];codes[1]=baseCodes[n===2?2:1];
 const last=read(playerKey());saved=validGame(last)?last:null;
 put('players',ids.length)
}
function playerSelector(){
 return '<div class="countSwitch" role="group" aria-label="Число игроков">'+[2,3].map(n=>'<button id="count'+n+'" aria-pressed="'+(ids.length===n)+'">'+(n===2?'2 игрока':'3 игрока')+'</button>').join('')+'</div>'
}
let g=null,saved=null,mode='',press=null,release=null,loop=null,held=new Set(),back=null,dialogExit=null,active=false,then=0,screenAt=0,free=false;
let selected=-1,trial=null;
const playerName=i=>esc(localizedName(names[i],i)),tone=i=>'style="--p:'+colors[i]+'"',label=i=>'<b style="color:'+colors[i]+'">'+playerName(i)+'</b>';
const key=(i,n)=>'<kbd data-key="'+codes[i][n]+'">'+groups[i][n]+'</kbd>',keys=(i,n=[0,1,2])=>'<div class="keys player" '+tone(i)+'>'+n.map(j=>key(i,j)).join('')+'</div>';
function button(id,txt,ic='',style='btn'){return '<button class="'+style+'" id="'+id+'">'+(ic?icon(ic):'')+txt+'</button>'}
function utility(id,txt,ic,cls=''){return '<button class="iconBtn '+cls+'" id="'+id+'" title="'+txt+'" aria-label="'+txt+'">'+icon(ic)+'</button>'}
function bind(id,func){const b=document.getElementById(id);if(b)b.onclick=func}
function toolRow(){
 const full=!!(document.fullscreenElement||document.webkitFullscreenElement);
 tools.innerHTML=(active?utility('pause','Пауза (Esc)','pause'):'')+utility('audio',sound?'Выключить звук':'Включить звук',sound?'sound':'mute')+utility('full',full?'Выйти из полноэкранного режима':'На весь экран',full?'shrink':'expand');
 bind('audio',()=>{sound=!sound;put('muted',!sound);if(!sound&&ctx)ctx.suspend().catch(()=>{});unlock();fx();toolRow()});
 bind('full',async()=>{try{if(full){await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{let e=document.documentElement;await(e.requestFullscreen||e.webkitRequestFullscreen).call(e)}}catch{toast('В браузере можно развернуть окно через ⌃ ⌘ F')}});
 bind('pause',pause)
}
function show(where,html,inGame=false){
 clearTimerRefs();
 closeDialog();mode=where;press=release=loop=back=null;held.clear();active=inGame;
 screenAt=performance.now();if(active)wake();document.body.className=where;root.innerHTML=html;toolRow();paintFaces(root);window.scrollTo(0,0);
}
function pop(content,exit=closeDialog){
 held.clear();dialogExit=exit;root.inert=true;tools.inert=true;
 veil.hidden=false;veil.innerHTML='<section class="sheet dialog" role="dialog" aria-modal="true">'+utility('close','Закрыть','close','close')+content+'</section>';
 paintFaces(veil);bind('close',exit);$('#close').focus({preventScroll:true});
}
function closeDialog(){root.inert=tools.inert=false;veil.hidden=true;veil.replaceChildren();dialogExit=null;then=performance.now();if(active&&loop)wake()}
function pause(){
 if(!active||!veil.hidden)return;
 pop('<h2>Пауза</h2><p>'+(free?'Бой можно начать заново из меню.':canStore?'Можно вернуться в меню. Если бой не закончен, продолжите с карты до этого хода.':'Сохранение в этом браузере отключено. Партия останется в этой вкладке.')+'</p><div class="stack foot">'+button('resume','Продолжить','play','primary')+button('leave','В меню','home')+'</div>');
 bind('resume',closeDialog);bind('leave',home)
}
function rules(){
 const pool=g?.allowed||allKinds;
 pop('<h2>Как играть</h2><p>'+(ids.length===2?'Один игрок пользуется клавишами A, S, D и W, другой — стрелками. Станцию выбирайте по очереди.':'Разделите клавиатуру на три части. Каждые три хода право первого выбора переходит к следующему игроку.')+' В каждом испытании участвуют все.</p>'+
 ids.map(i=>'<div class="controlsHelp player" '+tone(i)+'>'+avatar(i)+keys(i)+'<b>'+playerName(i)+'</b></div>').join('')+
 '<h3>Как победить</h3><p>Наберите больше всех очков. Если кто-то захватит все 13 станций, партия закончится досрочно. Станция даёт <b class="gold">2</b>, центральный вокзал со звездой — <b class="gold">3</b>. За каждый прямой путь между двумя вашими станциями получите ещё <b class="gold">1</b>. При захвате чужой станции её очки и связи пересчитываются сразу.</p>'+
 '<h3>Ход на карте</h3><p>Выберите свободную или чужую станцию. Победитель испытания забирает её. Если хозяин победит или никто не справится, станция останется у владельца. На карте и при замене доступны только выбранные перед партией испытания.</p>'+
 (pool.length>1?'<p>Один раз за партию каждый может <b>перевести стрелку</b> и заменить испытание перед боем. Замена засчитывается в конце хода.</p>':'')+
 '<h3>'+(g?'Испытания этой партии':'Шестнадцать испытаний')+'</h3>'+pool.map(k=>'<p><b class="gold">'+modes[k].name+'.</b> '+modeText(modes[k])+'</p>').join('')+
 '<h3>Ничья и пауза</h3><p>При равенстве очков побеждает тот, кто выиграл больше испытаний. Если и здесь ничья, делите победу. Нажмите Esc для паузы. После хода игра сохраняет карту в этом браузере, если доступно локальное хранилище.</p><div class="foot">'+button('okRules','Понятно','check','primary wide')+'</div>');
 bind('okRules',closeDialog)
}
function home(){
 free=false;trial=null;g=null;landscape=null;releaseDecks();
 const cont=!!saved;
 show('home','<section class="lobby"><h1 class="wordmark" aria-label="Ночной экспресс">'+wordmark()+'</h1>'+playerSelector()+'<nav class="menu">'+
 '<button class="primary" id="start">'+icon('play')+(cont?'Продолжить':'Новая игра')+icon('next','end')+'</button>'+
 (cont?button('new','Новая игра','train'):'')+button('dilemmas','Дилеммы','word')+button('team','Командный квиз','puzzle')+button('estimates','Кто ближе?','balance')+button('arcade','Бой на крыше','fight')+button('rules','Как играть','book')+
 '</nav><div class="homefoot"><span class="miniheads">'+ids.map(avatar).join('')+'</span><span>'+(cont?'Ход '+(saved.turn+1)+' из '+saved.total:(ids.length===2?'Два игрока · одна клавиатура':'Три игрока · одна клавиатура'))+'</span></div></section>');
 const start=()=>{if(cont){g=JSON.parse(JSON.stringify(saved));g.allowed??=allKinds.slice();names=g.names.slice();total=g.total;board()}else setup(false)};
 for(const n of [2,3])bind('count'+n,()=>{if(n!==ids.length){selectCount(n);home()}});
 ['dilemmas','team','estimates'].forEach((id,k)=>bind(id,()=>openDeck(k,cards=>lounge(k,cards))));
 bind('start',start);bind('new',()=>setup(false));bind('arcade',()=>setup(true));bind('rules',rules);
 press=(c)=>{if(c==='Enter'||c==='Space')start()}
}
function stationControls(){
 return '<section class="stationOptions" aria-labelledby="stationTitle"><div class="spread stationHeader"><div class="row"><strong id="stationTitle">Виды станций</strong><span id="stationCount" aria-live="polite"></span></div><div class="row">'+
 button('allStations','Выбрать все','','quiet')+button('clearStations','Снять все','','quiet')+'</div></div>'+
 '<div class="stationGrid">'+modes.map((m,k)=>'<button class="stationOption" data-kind="'+k+'" title="'+modeText(m)+'">'+icon(m.ic)+m.name+'<span class="stationTick">'+icon('check')+'</span></button>').join('')+'</div></section>'
}
function setup(arcade){
 free=arcade;
 const last=read(profileKey('stationKinds'));
 const selectedKinds=new Set(validKinds(last)?last:allKinds);
 function updateKinds(){
  const n=selectedKinds.size;
  for(const el of $$('[data-kind]'))el.setAttribute('aria-pressed',selectedKinds.has(+el.dataset.kind));
  $('#stationCount').textContent=n?n+' / '+modes.length:'Выберите хотя бы один вид';
  $('#stationCount').classList.toggle('danger',!n);
  $('#launch').disabled=!n;
  $('#allStations').disabled=n===modes.length;
  $('#clearStations').disabled=!n
 }
 show('settings','<section class="sheet startup'+(arcade?'':' routeSetup')+'"><h2>'+(arcade?'Бой на крыше':'Кто едет?')+'</h2><p>Впишите имена и проверьте свои клавиши. Работает и русская раскладка.</p>'+
 '<div class="picker">'+ids.map(i=>'<div class="player" '+tone(i)+'>'+avatar(i)+'<input autocomplete="off" spellcheck="false" aria-label="Имя игрока '+(i+1)+'" maxlength="12" id="name'+i+'" value="'+fieldName(i)+'">'+keys(i)+'</div>').join('')+'</div>'+
 (arcade?'<div class="strip"><div class="stack"><strong>Свободный бой · 30 секунд</strong><p>Карта и счёт основной партии сохранятся.</p></div></div>':
 '<div class="strip"><div class="stack"><strong>Длина партии</strong><span class="small" id="duration"></span></div><div class="segments">'+lengths.map(x=>'<button data-total="'+x+'">'+x+' ходов</button>').join('')+'</div></div>'+stationControls())+
 '<div class="spread foot">'+button('prev','В меню','prev','quiet')+button('launch',arcade?'К управлению':'Поехали!','play','primary')+'</div></section>');
 function lengthSelect(n){total=n;$('#duration').textContent='Каждый выбирает станцию '+quantity(n/ids.length,'раз','раза','раз');for(let b of $$('[data-total]')){b.classList.toggle('selected',+b.dataset.total===n);b.setAttribute('aria-pressed',+b.dataset.total===n)}}
 if(!arcade){
  $$('[data-total]').forEach(b=>b.onclick=()=>lengthSelect(+b.dataset.total));lengthSelect(total);
  $$('[data-kind]').forEach(el=>el.onclick=()=>{
   const k=+el.dataset.kind;
   if(selectedKinds.has(k))selectedKinds.delete(k);else selectedKinds.add(k);
   updateKinds()
  });
  bind('allStations',()=>{allKinds.forEach(k=>selectedKinds.add(k));updateKinds()});
  bind('clearStations',()=>{selectedKinds.clear();updateKinds()});
  updateKinds()
 }
 $$('.picker input').forEach(el=>{el.onfocus=()=>el.select();el.onkeydown=e=>{if(e.code==='Enter'||e.code==='Escape'){e.preventDefault();e.stopPropagation();el.blur()}}});
 const launch=()=>{
  if(!arcade&&!selectedKinds.size)return;
  const vals=ids.map(i=>getName($('#name'+i),i));
  if(!distinctNames(vals)){toast('Выберите разные имена');return}
  function begin(){
   names=vals;put(profileKey('names'),names);put(profileKey('length'),total);
   if(arcade){trial={kind:5};intro()}else{
    const allowed=allKinds.filter(k=>selectedKinds.has(k));
    put(profileKey('stationKinds'),allowed);newGame(allowed)
   }
  }
  if(saved&&!arcade){pop('<h2>Начать заново?</h2><p>В сохранённой партии осталось ходов — '+(saved.total-saved.turn)+'. Новая партия заменит её.</p><div class="spread foot">'+button('cancel','Отмена')+button('yes','Новая игра','train','primary')+'</div>');bind('yes',begin);bind('cancel',closeDialog)}
  else begin()
 };
 bind('launch',launch);bind('prev',home);back=home;
 function test(c,down){let k=$('.picker [data-key="'+c+'"]');if(k)k.classList.toggle('isdown',down)}
 press=c=>{if(c==='Enter')launch();else test(c,true)};release=c=>test(c,false)
}
function decode(code){for(let i of ids){let j=codes[i].indexOf(code);if(j>=0)return[i,j]}return[-1,-1]}
function onKey(e){
 if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing||e.target.tagName==='INPUT')return;
 const c=e.code;
 if(e.target.closest?.('#language')&&['Space','Enter'].includes(c))return;
 if(!veil.hidden){if(c==='Escape'){e.preventDefault();if(!e.repeat)dialogExit?.()}return}
 if(root.inert)return;
 if(c==='Escape'){e.preventDefault();if(!e.repeat){if(active)pause();else back?.()}return}
 if((c==='Enter'||c==='Space')&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&!active)return;
 const [i,j]=decode(c);
 if(i===-1&&!['Enter','Space'].includes(c))return;
 e.preventDefault();if(e.repeat||held.has(c))return;
 unlock();held.add(c);press?.(c,i,j)
}
document.addEventListener('keydown',onKey);
document.addEventListener('keyup',e=>{held.delete(e.code);if(veil.hidden)release?.(e.code,...decode(e.code))});
document.addEventListener('pointerdown',()=>{unlock()},{passive:true});
document.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled)')&&!e.target.closest('#audio'))fx()},{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){held.clear();if(active)pause()}});
window.addEventListener('blur',()=>{held.clear();if(active)pause();$$('.isdown').forEach(k=>k.classList.remove('isdown'))});
document.addEventListener('fullscreenchange',toolRow);document.addEventListener('webkitfullscreenchange',toolRow);
let raf=0;
function wake(){if(!raf&&veil.hidden)raf=requestAnimationFrame(tick)}
function tick(now){
 raf=0;
 if(!veil.hidden||!loop)return;
 if(now-then<15.5){wake();return}
 const dt=Math.max(0,Math.min((now-then)/1000,.12));then=now;
 if(veil.hidden&&loop)loop(dt,now);
 if(loop)wake()
}
function validGame(v){
 const ints=(a,b,n)=>Number.isInteger(n)&&n>=a&&n<=b;
 const pool=v?.allowed===undefined?allKinds:v.allowed;
 return !!v&&validKinds(pool)&&validNames(v.names)&&lengths.includes(v.total)&&ints(0,v.total-1,v.turn)&&ints(0,ids.length-1,v.first)&&ints(1,1e8,v.terrain)&&Array.isArray(v.nodes)&&v.nodes.length===13&&v.nodes.every(n=>n&&ints(-1,ids.length-1,n.owner)&&pool.includes(n.kind))&&['passes','bonus','wins'].every(k=>Array.isArray(v[k])&&v[k].length===ids.length&&v[k].every(x=>ints(0,60,x)))
}
const user=()=> (g.first+g.turn+(ids.length===3?Math.floor(g.turn/3):0))%ids.length;
function save(){
 saved=JSON.parse(JSON.stringify(g));put(playerKey(),saved)
}
function newGame(allowed){
 const kinds=initialKinds(allowed);
 g={names:names.slice(),allowed,total,terrain:rnd(1,1e8),turn:0,first:pick(ids),nodes:kinds.map(kind=>({kind,owner:-1})),passes:ids.map(()=>1),bonus:ids.map(()=>0),wins:ids.map(()=>0)};free=false;save();board();
 if(!canStore)toast('Хранилище недоступно. Не закрывайте эту вкладку до конца партии.')
}
function connections(i){
 let count=0;
 for(const [a,b] of links)if(g.nodes[a].owner===i&&g.nodes[b].owner===i)count++;
 return count
}
function scores(){
 const s=g.bonus.slice();
 g.nodes.forEach(({owner},i)=>{if(owner>=0)s[owner]+=i===6?3:2});
 for(let i of ids)s[i]+=connections(i)
 return s
}
function scoreboard(){
 const pts=scores();
 return '<div class="scores">'+ids.map(i=>'<div class="score player '+(user()===i?'current':'')+'" '+tone(i)+'>'+avatar(i)+'<b>'+playerName(i)+'</b><strong>'+pts[i]+'</strong></div>').join('')+'</div>'
}
function board(){
 selected=-1;trial=null;
 show('board','<div class="topbar">'+utility('menuBtn','В меню','home')+button('how','Правила','book')+'</div><section class="boardShell">'+scoreboard()+
 '<div class="mapHeading"><h2>'+label(user())+' выбирает станцию</h2><span class="turncount">Ход <b class="gold">'+(g.turn+1)+'</b> из '+g.total+'</span></div>'+
 '<div class="mapFrame"><canvas width="580" height="210" id="terrain"></canvas>'+
 g.nodes.map(({kind,owner},i)=>'<button data-node="'+i+'" style="left:'+positions[i][0]/5.8+'%;top:'+positions[i][1]/2.1+'%;--p:'+(owner===-1?'#fff0c4':colors[owner])+'" class="node '+(owner===-1?'':'owned')+(i===6?' special':'')+'" aria-label="'+places[i]+', '+modes[kind].name+(owner>=0?', '+playerName(owner):', свободна')+'"><span class="station">'+(i===6?icon('star','star'):'')+icon(modes[kind].ic)+(owner>=0?avatar(owner):'')+'</span><span class="caption"><span>'+modes[kind].name+'</span></span></button>').join('')+
 '</div><div class="spread boardFooter" id="info"></div></section>');
 drawMap();
 bind('menuBtn',home);bind('how',rules);
 $$('[data-node]').forEach(n=>n.onclick=()=>selectNode(+n.dataset.node));
 selectNode(-1);back=()=>selected<0?home():selectNode(-1);
 press=c=>{if(c==='Enter'||c==='Space'){if(selected>=0)$('#duel')?.click();return}
 let delta=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4})[c];if(delta){document.activeElement?.blur();selectNode(selected<0?6:(selected+delta+13)%13)}}
}
function selectNode(i,override=-1){
 selected=i;
 $$('[data-node]').forEach(el=>{el.classList.toggle('mark',+el.dataset.node===i);el.setAttribute('aria-pressed',+el.dataset.node===i)});
 let info=$('#info'),u=user();
 if(i===-1){
  info.innerHTML='<div class="stack"><h3>Выберите свободную или чужую станцию</h3><p>За станцию +2, за вокзал со звездой +3. Прямой путь между своими станциями даёт ещё +1.</p></div>'+button('standings','Счёт','crown');
  bind('standings',()=>pop('<h2>Счёт партии</h2>'+table()+ '<p class="foot">Станция даёт 2 очка, вокзал — 3, каждая связь — ещё 1. В столбце «Шляпа» видны бонусные очки за объяснения. Число побед решает при ничьей.</p>'));return
 }
 let {owner,kind}=g.nodes[i],chosen=g.allowed.includes(override)?override:kind;
 const val=i===6?3:2;
 function gain(o){return val+links.filter(([a,b])=>(a===i&&g.nodes[b].owner===o)||(b===i&&g.nodes[a].owner===o)).length}
 let caption=owner===u?'Ваша станция. Для атаки выберите другую.':owner<0?'Свободна. При захвате вы получите '+quantity(gain(u),'очко','очка','очков')+'.':'Владелец — '+label(owner)+'. При вашем захвате вы получите +'+gain(u)+', владелец потеряет '+gain(owner)+'.';
 if(chosen===3&&owner!==u)caption='Вы объясняете за +2 очка. Станцию забирает угадавший.'+(owner<0?'':' Сейчас здесь '+label(owner)+'.');
 info.innerHTML='<div class="stack"><h3>'+icon(modes[chosen].ic)+places[i]+' · '+modes[chosen].name+'</h3><p>'+caption+'</p></div><div class="row">'+
 (owner===u?button('cancelSel','Снять выбор','close'):
 (g.passes[u]&&g.allowed.length>1?button('change',chosen===kind?'Сменить игру':'Отменить замену','switch'):'')+button('duel','В бой!','play','primary'))+'</div>';
 bind('cancelSel',()=>selectNode(-1));
 bind('change',()=>{
   if(chosen!==kind){selectNode(i);return}
   pop('<h2>Перевести стрелку</h2><p>Раз за партию можно заменить испытание на выбранной станции. До старта вы можете передумать.</p><div class="options">'+g.allowed.map(k=>k===kind?'':button('swap'+k,modes[k].name,modes[k].ic,'btn choice')).join('')+'</div>');
   g.allowed.forEach(k=>bind('swap'+k,()=>{closeDialog();selectNode(i,k)}))
 });
 bind('duel',()=>{trial={id:i,kind:chosen,swap:chosen!==kind,actor:u};intro()})
}
function table(old){
 const pts=scores(),order=ids.slice().sort((a,b)=>pts[b]-pts[a]||g.wins[b]-g.wins[a]);
 return '<div class="resultRow header"><span>Игрок</span><span>Станции</span><span class="detail">Связи</span><span class="detail">Шляпа</span><span>Победы</span><span>Очки</span></div>'+order.map(i=>{
 let d=old?pts[i]-old[i]:0;
 return '<div class="resultRow"><div class="row player" '+tone(i)+'>'+avatar(i)+'<b>'+playerName(i)+'</b></div><b>'+g.nodes.filter(n=>n.owner===i).length+'</b><b class="detail">'+connections(i)+'</b><b class="detail">'+(g.bonus[i]?'+'+g.bonus[i]:'0')+'</b><b>'+g.wins[i]+'</b><strong>'+(d?'<small class="delta" style="color:'+(d>0?'var(--pos)':'var(--red)')+'">'+(d>0?'+':'')+d+'</small>':'')+pts[i]+'</strong></div>'
 }).join('')
}
function finish(winner,details=''){
 fx(winner>=0?'win':'bad');
 if(free){arcadeEnd(winner,details);return}
 const {id,kind,actor,swap}=trial, old=scores(), n=g.nodes[id],before=n.owner;
 if(swap)g.passes[actor]=0;
 let title=winner===-1?'Станция устояла':before===winner?'Станция защищена!':'Станция захвачена!';
 if(winner===-1&&before<0)title='Станция свободна';
 if(winner>=0){
  n.owner=winner;g.wins[winner]++;
  if(kind===3)g.bonus[actor]+=2
 }
 n.kind=nextKind(g.allowed,g.nodes,id,kind);
 const sub=winner<0?'Никто не победил.':label(winner)+(before===winner?' удерживает станцию':' получает станцию')+' «'+places[id]+'».'+(kind===3?' '+label(actor)+' получает +2 за объяснение.':'');
 g.turn++;
 const ended=g.turn>=g.total||g.nodes.every(v=>v.owner===n.owner&&n.owner>=0);
 if(!ended)save();else{saved=null;wipe(playerKey())}
 show('result','<section class="sheet"><h2>'+title+'</h2><p style="margin-top:.62em;font-size:1.13em">'+sub+'</p>'+(details?'<div>'+details+'</div>':'')+table(old)+
 '<div class="spread foot"><span class="fine">'+(ended?'Партия окончена':'Дальше выбирает '+label(user()))+'</span>'+button('next',ended?'К итогам':'На карту','next','primary')+'</div></section>');
 const proceed=()=>ended?finals():board();bind('next',proceed);back=proceed;
 press=c=>{if((c==='Enter'||c==='Space')&&performance.now()-screenAt>270)proceed()}
}
function finals(){
 const pts=scores(),lead=ids.filter(i=>pts[i]===Math.max(...pts)),best=lead.filter(i=>g.wins[i]===Math.max(...lead.map(j=>g.wins[j])));
 show('final','<section class="sheet"><div class="champion">'+best.map(i=>'<div class="medal">'+icon('crown')+avatar(i)+'</div>').join('')+'</div><h2 class="centre" style="margin:.5em 0">'+(best.length===1?'Победитель — '+label(best[0]):'Общая победа!')+'</h2><p class="centre">'+(best.length===1&&lead.length>1?'При равном счёте решили победы в испытаниях.':'Экспресс прибыл на конечную.')+'</p>'+table()+'<div class="spread foot">'+button('menuBtn','В меню','home','quiet')+button('again','Ещё партия','play','primary')+'</div></section>');
 bind('again',()=>setup(false));bind('menuBtn',home);back=home;press=c=>{if(c==='Enter')setup(false)}
}
