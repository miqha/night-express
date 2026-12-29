const sessions=Object.create(null);
function lounge(k,cards){
 const [deck,english,duoQuestions]=cards;
 const keyName='lounge'+k+(k===2&&ids.length===2?'-duo':''),size=deck.length,title=['Дилеммы','Командный квиз','Кто ближе?'][k];
 let s=sessions[keyName]||read(keyName);
 // The deck only grows at the end. Keep the current card and all answers in place.
 function mix(pool,last=[],firstNew=-1){
  const remaining=shuffle(pool),result=[];
  while(remaining.length){
   let j=remaining.findIndex(v=>(result.length||v>=firstNew)&&!last.includes(deck[v][0]));
   if(j<0)j=remaining.findIndex(v=>!last.slice(-1).includes(deck[v][0]));
   if(j<0)j=0;
   const [id]=remaining.splice(j,1);result.push(id);last.push(deck[id][0]);if(last.length>2)last.shift()
  }
  return result
 }
 if(s&&Array.isArray(s.order)&&s.order.length<size&&Number.isInteger(s.n)&&s.n>=0&&s.n<=s.order.length+1&&new Set(s.order).size===s.order.length&&s.order.every(i=>Number.isInteger(i)&&i>=0&&i<s.order.length)){
  const prev=s.order.length,used=Math.min(s.n,prev),kept=s.order.slice(0,used);
  s.order=kept.concat(mix(s.order.slice(used).concat(range(size-prev).map(i=>prev+i)),kept.slice(-2).map(i=>deck[i][0]),prev));
  if(s.n>prev){s.n=k===0?prev:prev+1;s.shown=false;s.picks=[]}
 }
 if(!s||!Array.isArray(s.order)||s.order.length!==size||new Set(s.order).size!==size||!s.order.every(i=>Number.isInteger(i)&&i>=0&&i<size)||
    !Number.isInteger(s.n)||s.n<0||s.n>size+1||
    (k===2&&(!Array.isArray(s.points)||s.points.length!==ids.length||!s.points.every(x=>Number.isInteger(x)&&x>=0&&x<=size)||
    !Array.isArray(s.picks)||s.picks.length>ids.length||!s.picks.every(Number.isFinite)||(s.n>0&&!validNames(s.players)))))s={order:mix(range(size)),n:0,points:ids.map(()=>0),correct:0,picks:[],shown:false,players:null};
 sessions[keyName]=s;
 function saveSide(){put(keyName,s)}
 function page(body,footer=''){
  saveSide();
  show('side','<section class="sheet saloon"><div class="spread">'+button('exitSide','В меню','prev','quiet')+'<h3>'+title+'</h3><b class="gold">'+Math.min(s.n,size)+' / '+size+'</b></div><div class="timer"><i style="transform:scaleX('+Math.min(1,s.n/size)+')"></i></div>'+body+'<div class="spread foot">'+button('resetSide','Сначала','','quiet')+footer+'</div>'+(!canStore?'<p>Прогресс доступен только в этой вкладке.</p>':'')+'</section>');
  bind('exitSide',home);back=home;
  bind('resetSide',()=>{pop('<h2>Начать заново?</h2><p>Обнулятся только счёт и история игры «'+title+'». Все вопросы снова попадут в колоду.</p><div class="foot center">'+button('cancelSide','Отмена')+button('clearSide','Начать заново','play','primary')+'</div>');bind('cancelSide',closeDialog);bind('clearSide',()=>{wipe(keyName);sessions[keyName]=null;lounge(k,cards)})})
 }
 const nextBtn=()=>button('nextSide',s.n===size?'Итоги':'Дальше','next','primary');
 function scoreboard(){return '<div class="answers foot">'+ids.map(i=>'<div class="player centre" '+tone(i)+'>'+avatar(i)+'<b class="nick">'+esc(localizedName(s.players[i],i))+'</b><h3>'+s.points[i]+'</h3></div>').join('')+'</div>'}
 function next(){s.n++;s.picks=[];s.shown=false;render()}
 function render(){
  if(s.n>size){
   page('<h2 class="centre foot">'+(k===0?'Все '+size+' вопросов обсуждены':k===1?'Команда · '+s.correct+' из '+size:'Победа · '+ids.filter(i=>s.points[i]===Math.max(...s.points)).map(i=>esc(localizedName(s.players[i],i))).join(' и '))+'</h2>'+(k===2?scoreboard():'')+'<p class="centre foot">Колода закончилась. Для повтора нажмите «Сначала».</p>',button('doneSide','В меню','home','primary'));bind('doneSide',home);return
  }
  if(k===2&&!s.players){
   page('<h2 class="centre foot">Кто ближе к ответу?</h2><p class="centre foot">Передавайте клавиатуру по очереди. Догадки откроются вместе. За самую точную оценку — одно очко каждому из ближайших.</p><div class="picker">'+ids.map(i=>'<div class="player" '+tone(i)+'>'+avatar(i)+'<input id="guest'+i+'" aria-label="Игрок '+(i+1)+'" maxlength="12" value="'+fieldName(i)+'"></div>').join('')+'</div>',button('goSide','Начать','play','primary'));
   bind('goSide',()=>{const a=ids.map(i=>getName($('#guest'+i),i));if(!distinctNames(a))return toast('Введите разные имена');s.players=a;next()});return
  }
  if(!s.n||k===0&&!s.showing){s.n++;s.showing=true}
  const id=s.order[s.n-1],card=rowPair(deck[id],english[id]);
  if(k===0&&ids.length===2&&duoQuestions[id])card[1]=bi(...duoQuestions[id]);
  const [theme,q,a,info]=card;
  let html='<div class="sideTopic">'+esc(theme)+'</div><h2 class="sideQ">'+esc(q)+'</h2>';
  if(k===0){
   page(html+'<p class="centre">По очереди ответьте и объясните свой выбор.</p>',nextBtn());
   bind('nextSide',next);press=c=>{if(c==='Space'||c==='Enter')next()};return
  }
  if(k===1){
   html+='<p class="centre">Команда · '+s.correct+' верно из '+(s.n-1)+'</p>';
   if(!s.shown){page(html+'<p class="centre">Обсудите и назовите один общий ответ.</p>',button('revealSide','Узнать ответ','help','primary'));bind('revealSide',()=>{s.shown=true;render()})}
   else{page(html+'<div class="sideAnswer"><h3>'+esc(a)+'</h3><p>'+esc(info)+'</p></div>','<div class="row">'+button('noSide','Не угадали','close')+button('yesSide','Угадали','check','primary')+'</div>');bind('noSide',next);bind('yesSide',()=>{s.correct++;fx('ok');next()})}
   return
  }
  const i=(s.n-1+s.picks.length)%ids.length;
  if(s.picks.length<ids.length){
   page(html+'<div class="center player" '+tone(i)+'>'+avatar(i)+'<b>'+esc(localizedName(s.players[i],i))+' · '+(s.picks.length+1)+' из '+ids.length+'</b><input inputmode="decimal" id="guess" type="text" autocomplete="off" maxlength="22" aria-label="Оценка" placeholder="Ваше число"></div><p class="centre foot">Не подглядывайте. После отправки число скроется.</p>',button('submitSide','Принять','check','primary'));
   const input=$('#guess');input.focus();
   function submit(){
    let raw=input.value.trim().replace(/\s/g,'').replace(',','.');
    if(!/^[+-]?(?:\d+(?:\.\d{1,4})?|\.\d{1,4})$/.test(raw)||Math.abs(+raw)>1e11){toast('Введите число, до 4 знаков после запятой');return}
    s.picks.push(+raw);render()
   }
   input.onkeydown=e=>{if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.repeat)return;e.key==='Enter'?submit():home()}};
   bind('submitSide',submit)
  }else{
   const vals=ids.map(j=>s.picks[(j-(s.n-1)%ids.length+ids.length)%ids.length]),diff=vals.map(x=>Math.abs(Math.round(x*10000)-Math.round(a*10000))),best=Math.min(...diff),w=ids.filter(j=>diff[j]===best);
   if(!s.shown){w.forEach(j=>s.points[j]++);s.shown=true;fx('win')}
   page(html+'<h3 class="gold centre">Ответ · '+localNumber(a)+'</h3><div class="answers foot">'+ids.map(j=>'<div class="answer player" '+tone(j)+'>'+esc(localizedName(s.players[j],j))+'<strong>'+localNumber(vals[j])+'</strong><small>Промах · '+localNumber(diff[j]/10000)+'</small><b>'+(w.includes(j)?'+1 · ':'')+'Счёт '+s.points[j]+'</b></div>').join('')+'</div>',nextBtn());bind('nextSide',next)
  }
 }
 if(k===0&&s.n>0&&s.n<=size)s.n++;
 render()
}
