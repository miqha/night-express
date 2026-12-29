const signals=[
 ['Светофор','Нажмите свою среднюю клавишу, когда загорится зелёный и появится «ЖМИ!». Любой другой сигнал — ловушка. За фальстарт выбываете из этого испытания.'],
 ['Внутренние часы','Нажмите среднюю клавишу ровно через TARGET секунд после «Старт!». Секундомер скроется через секунду. Победит тот, кто окажется ближе к цели.'],
 ['Память','Запомните цепочку из стрелок. Когда она исчезнет, повторите её тремя своими клавишами слева направо. Левая — ←, средняя — ↓, правая — →. Ошибка сбрасывает вашу цепочку.']
];
function intro(){
 const {kind,actor}=trial;
 if(kind===4&&trial.signal==null){trial.signal=pull('signal',signals.length);trial.target=rnd(5,9)}
 let m=modes[kind],txt=modeText(m),title=m.name;
 if(kind===4){title=signals[trial.signal][0];txt=trial.signal===1?bi(...ui[144].map(x=>x.replace('TARGET',trial.target))):signals[trial.signal][1]}
 if(kind===5){title='Бой на крыше';txt='Крайние клавиши — движение, верхняя — прыжок. Средняя — удар. Зажмите её до вспышки и отпустите для выстрела. Боец сам поворачивается к сопернику и блокирует часть урона в покое.'}
 if(kind===3)txt=label(actor)+(ids.length===2?' объясняет, второй игрок угадывает.':' объясняет, двое остальных угадывают.')+' Нельзя называть само слово, однокоренные и три слова с карточки. Угадавший забирает станцию, ведущий получает 2 очка.';
 if(kind===0||kind===1)title=kind===0?'Квиз на скорость':'Логика';
 let displayKeys=i=>kind===3?'<p class="job">'+(i===actor?'Объясняет':'Угадывает')+'</p>':([5,7,10,14].includes(kind)?'<div class="jump">'+key(i,3)+'</div>':'')+keys(i,kind===8?[0,2]:kind===2||(kind===4&&trial.signal!==2)?[1]:[0,1,2]);
 show('intro','<section class="sheet introBox"><h2>'+icon(m.ic)+title+'</h2><p>'+txt+'</p><div class="picker">'+ids.map(i=>'<div class="player" '+tone(i)+'>'+avatar(i)+'<b>'+playerName(i)+'</b>'+displayKeys(i)+'</div>').join('')+'</div><p>'+(kind===5?'Бой длится 30 с. Попадайте каждые 1,8 с. Третий удар пробивает блок и даёт +5 урона. Сочетайте кулак, пинок в прыжке и выстрел для +10.':kind===3?'Угадывающие, отвернитесь! Только ведущий смотрит на экран.':kind===4?'Будьте готовы после обратного отсчёта.':'Каждый играет на своей части клавиатуры.')+'</p>'+
 '<div class="foot spread">'+button('retreat',free?'В меню':'На карту','prev','quiet')+button('begin',kind===3?'Показать слово':'Старт','play','primary')+'</div></section>');
 const leave=()=>{if(free)home();else{let {id,kind}=trial;board();selectNode(id,kind)}};
 const start=()=>prepareTrial(kind,()=>{fx('go');if(kind===0||kind===1)quiz(kind);if(kind===2)wordRound();if(kind===3)hatRound();if(kind===4)signalRound();if(kind===5)fight();if(kind===6)heist();if(kind===7)engineRound();if(kind===8)sprintRace();if(kind===9)auction();if(kind===10)sapper();if(kind===11)ricochet();if(kind===12)detectiveRound();if(kind===13)bridges();if(kind===14)balanceCars();if(kind===15)relayGame()});
 bind('begin',start);bind('retreat',leave);back=leave;press=c=>{if(c==='Enter'||c==='Space')start()}
}
let timerBar,timerClock,lastTimerValue,lastTimerAlert;
function clearTimerRefs(){
 timerBar=timerClock=null;
 lastTimerValue=lastTimerAlert=undefined
}
function frame(title,html,small=false){
 show('playing','<section class="sheet scene '+(small?'narrow':'')+'"><div class="questionBar"><h3>'+icon(modes[trial.kind].ic)+title+'</h3><span class="time" id="clock"></span></div><div class="timer"><i></i></div>'+html+'</section>',true);timerBar=$('.timer i');timerClock=$('#clock')
}
function bar(rem,total,text){
 const p=clamp(rem/total,0,1),alert=p<.24,value=text??Math.max(0,Math.ceil(rem));
 timerBar.style.transform='scaleX('+p+')';
 if(alert!==lastTimerAlert){
  timerBar.style.background=alert?'var(--red)':'var(--gold)';
  lastTimerAlert=alert
 }
 if(value!==lastTimerValue){
  timerClock.textContent=text??value+' с';
  lastTimerValue=value
 }
}
function until(seconds,cb){
 let time=seconds;bar(time,seconds);
 loop=dt=>{time-=dt;bar(time,seconds);if(time<=0){loop=null;cb()}}
}
function calls(list,title=''){
 return '<div class="callers">'+ids.map(i=>'<button id="call'+i+'" class="press player" '+tone(i)+(list.includes(i)?'':' disabled')+'>'+avatar(i)+'<span><b>'+playerName(i)+'</b>'+key(i,1)+'</span><small id="status'+i+'">'+(list.includes(i)?title:'Вне игры')+'</small></button>').join('')+'</div>'
}
function connectKeys(cb,idx=1){
 press=(c,i,j)=>{if(i>=0&&j===idx)cb(i)};
 ids.forEach(i=>bind('call'+i,()=>cb(i)))
}

function quiz(kind){
 let count=kind?1:3,round=0,correct=[0,0,0],times=[0,0,0],lastHint='',right='',attempts=[0,0,0],spent=[0,0,0],chosen=['','',''];
 function ask(){
  round++;
  const [q,a,b,c,hint]=kind?logicTask():quizQuestion();
  let options=shuffle([a,b,c]),answer=options.indexOf(a),choices=ids.map(()=>-1),t=0,limit=kind?23:12,closed=false;
  lastHint=hint;right=a;
  frame(kind?'Логика':(typeof quizQuestion==='function'&&quizQuestion.topic?esc(quizQuestion.topic):'Квиз')+' · '+round+' из 3','<div class="ask" style="'+(displayLength(q)>110?'font-size:1.65em':'')+'">'+esc(q)+'</div><div class="answers">'+options.map((v,j)=>'<div id="ans'+j+'" class="answer"><strong>'+esc(v)+'</strong><div class="keys">'+ids.map(i=>'<button class="keyChoice" '+tone(i)+' data-i="'+i+'" data-j="'+j+'" aria-label="'+playerName(i)+' — '+esc(v)+'">'+groups[i][j]+'</button>').join('')+'</div></div>').join('')+'</div>'+
  '<div class="racers">'+ids.map(i=>'<div class="racer player" '+tone(i)+'>'+avatar(i)+'<div><b>'+playerName(i)+'</b><small id="status'+i+'">Думает…</small></div>'+(kind?'':'<strong id="points'+i+'">'+correct[i]+'</strong>')+'</div>').join('')+'</div><div class="msg" id="msg">Нажмите свою клавишу под ответом</div>');
  function choose(i,j){
   if(closed||j<0||j>2||i<0||choices[i]>=0)return;
   choices[i]=j;attempts[i]++;spent[i]=instant(t);chosen[i]=options[j];
   if(j===answer){correct[i]++;times[i]+=spent[i]}
   $('#status'+i).textContent='Ответ принят';fx('tap');
   if(choices.every(k=>k!==-1))reveal()
  }
  function reveal(){
   if(closed)return;closed=true;press=null;
   $$('.answer').forEach((el,j)=>el.classList.add(j===answer?'correct':'wrong'));
   ids.forEach(i=>{
    let hit=choices[i]===answer;
    let s=$('#status'+i);s.textContent=choices[i]===-1?'Время вышло':hit?'Верно':('Мимо · '+groups[i][choices[i]]);
    s.className=hit?'good':'danger';
    if(!kind)$('#points'+i).textContent=correct[i]
   });
   fx(choices.includes(answer)?'ok':'bad');$('#msg').textContent=hint||'Верный ответ — '+a+'.';
   $('#clock').textContent=round<count?'Дальше…':'Итог';
   let delay=kind?2.45:1.95;loop=dt=>{delay-=dt;if(delay<=0){loop=null;round===count?over():ask()}}
  }
  bar(limit,limit);loop=dt=>{t+=dt;bar(limit-t,limit);if(t>=limit)reveal()};
  press=(code,i,j)=>choose(i,j);$$('[data-j]').forEach(x=>x.onclick=()=>choose(+x.dataset.i,+x.dataset.j))
 }
 function over(){
  let rows=ids.map(i=>({score:correct[i]*100000-Math.round(times[i]*1000),valid:!!correct[i],
   stat:kind?(attempts[i]?(correct[i]?'Верно':'Мимо')+' · '+seconds(spent[i]):'Нет ответа'):correct[i]+' из 3 верно',
   extra:kind?(attempts[i]?'Ответ · '+chosen[i]:'Время вышло'):(correct[i]?'За верные · '+seconds(times[i]):'Ответов · '+attempts[i])}));
  award(rows,kind?'Ответ — <b class="gold">'+esc(right)+'</b>. '+esc(lastHint):'При равном числе верных ответов решает их суммарное время.')
 }
 ask()
}
function wordRound(){
 const [question,clue,answer]=wordTask();let left=23,ready=ids.slice(),stats=ids.map(()=>'Не нажал');
 function end(w){finish(w,podium(ids.map(i=>({score:i===w?1:0,role:i===w?'Победа':'',stat:stats[i]})),'Ответ — <b class="gold">'+esc(answer)+'</b>.'))}
 function run(){
  frame('Слова','<div class="centre"><p style="margin-top:1.25em;font-size:1.2em">'+question+'</p><div class="clue '+(displayLength(clue)<14?'big':'')+'">'+esc(clue)+'</div>'+calls(ready,'Знаю!')+'<div class="msg">Нажмите свою среднюю клавишу и ответьте вслух</div></div>');
  bar(left,23);loop=dt=>{left-=dt;bar(left,23);if(left<=0)end(-1)};
  connectKeys(i=>{if(ready.includes(i))buzz(i)})
 }
 function buzz(i){
  fx('go');ready=ready.filter(x=>x!==i);
  frame('Слово за вами','<div class="centre"><h2 style="margin-top:.8em">'+label(i)+', отвечайте вслух!</h2><div class="clue">'+esc(clue)+'</div><div class="center">'+button('miss','Пас','close')+button('checkWord','Сверить ответ','check','primary')+'</div></div>',true);
  const reveal=()=>{
   frame('Проверка ответа','<div class="centre"><p class="foot">На карточке</p><div class="focal gold">'+esc(answer)+'</div><p>'+label(i)+' отвечает верно? Решают остальные.</p><div class="center foot">'+button('wrongWord','Нет','close')+button('yesWord','Да, засчитать','check','primary')+'</div></div>',true);
   bar(1,1,'');
   const decide=ok=>{stats[i]=ok?'Верно':'Ошибка';end(ok?i:-1)};
   bind('yesWord',()=>decide(true));bind('wrongWord',()=>decide(false))
  };
  const pass=()=>{stats[i]='Пас';if(ready.length&&left>0)run();else end(-1)};
  bind('miss',pass);bind('checkWord',reveal);press=c=>{if(c==='Enter'||c==='Space')reveal()};until(5,reveal)
 }
 run()
}
function hatRound(){
 let [word,ban]=hatCard(),a=trial.actor,guessers=ids.filter(i=>i!==a);
 function secret(){
  frame('Шляпа · '+playerName(a),'<div class="centre"><p style="margin-top:1em">Угадывающие, не подглядывайте!</p><div id="secret">'+esc(word)+'</div><b>Запрещённые слова</b><div class="banned">'+ban.map(v=>'<span>'+esc(v)+'</span>').join('')+'</div>'+button('hideWord','Скрыть и начать','play','primary')+'<p class="foot">Когда карточка скроется, позовите остальных.</p></div>',true);
  bar(1,1,'');bind('hideWord',start);press=c=>{if(c==='Space'||c==='Enter')start()}
 }
 function start(){
  frame('Шляпа','<div class="centre"><h2 style="margin-top:1.2em">'+label(a)+' объясняет</h2><p class="focal" style="font-size:1.35em;margin:1em 0 1.4em">Угадывайте вслух. Ведущий остановит таймер.</p>'+button('found','Есть ответ!','check','primary')+'<div class="foot">'+button('skip','Пас или запретное слово','','quiet')+'</div></div>',true);
  bind('found',()=>judge(false));bind('skip',()=>judge(true));press=c=>{if(c==='Space'||c==='Enter')judge(false)};
  until(20,()=>judge(false))
 }
 function judge(skip){
  fx('beep');
  frame('Шляпа','<div class="centre"><div id="secret">'+esc(word)+'</div><p>'+(skip?'Если был пропуск, выберите «Никто».':'Кто первым угадал до сигнала?')+'</p><div class="center foot">'+guessers.map(i=>'<button class="btn player" id="who'+i+'" '+tone(i)+'>'+avatar(i)+'<b>'+playerName(i)+'</b></button>').join('')+'</div><div class="foot">'+button('none','Никто или нарушены правила','close','quiet')+'</div></div>',true);
  bar(0,1,'');
  const end=i=>finish(i,podium(ids.map(j=>({score:j===a?-1:j===i?1:0,role:j===a?'Ведущий':'',stat:j===a?(i>=0?'+2 очка':'Без бонуса'):j===i?'Угадал':'Не угадал'})),'На карточке — «'+esc(word)+'».'));
  guessers.forEach(i=>bind('who'+i,()=>end(i)));bind('none',()=>end(-1))
 }
 secret()
}
function signalRound(){
 const {signal,target}=trial;
 let state=0,t=0,count=2.5,shownCount=3,clockHidden=false;
 const seq=range(rnd(5,7)).map(()=>rnd(0,2)),progress=[0,0,0],done=ids.map(()=>false),marks=[null,null,null];
 let stage=0,lights=rnd(1,3),wait=rnd(9,17)/10;
 frame(signals[signal][0],'<div class="centre"><div class="signalSign" id="sign">3</div><div class="msg" id="hint" style="margin:0 0 1em"></div>'+
 (signal!==2?calls(ids,'Готовность'):'<div class="callers">'+ids.map(i=>'<div class="player stack" '+tone(i)+'><b class="nick">'+playerName(i)+'</b><div class="liveSeq" id="prog'+i+'">'+seq.map(()=>'<i></i>').join('')+'</div><div class="keys">'+groups[i].slice(0,3).map((v,j)=>'<button class="keyChoice" data-i="'+i+'" data-j="'+j+'">'+v+'</button>').join('')+'</div><small>←　 ↓　 →</small></div>').join('')+'</div>')+'</div>');
 const sign=$('#sign'),hint=$('#hint');
 const arrows=()=>seq.map((j,k)=>'<span class="seqitem '+(j===1?'flip':'')+'">'+icon(j===0?'prev':'next')+'</span>').join('');
 const sayTime=v=>fixedTime(v)+' с';
 hint.textContent=signal===0?'Только на зелёный':signal===1?'Цель — '+target+' секунд':'Сначала смотрите, затем повторяйте';
 const misses=[0,0,0],best=[0,0,0];
 function settle(){
  const rows=ids.map(i=>{
   let m=marks[i],ok=m!==null;
   if(signal===0)return {score:ok?100000-Math.round(m*1000):done[i]?-2:-1,valid:ok,stat:ok?Math.round(m*1000)+' мс':done[i]?'Фальстарт':'Не успел',extra:ok?'Реакция':'Без зачёта'};
   if(signal===1)return {score:ok?100000-Math.round(Math.abs(m-target)*1000):-1,valid:ok,stat:ok?sayTime(m):'Не успел',extra:ok?'Промах · '+Math.round(Math.abs(m-target)*1000)+' мс':''};
   return {score:ok?100000-Math.round(m*1000):best[i]*100-misses[i],valid:ok,stat:ok?sayTime(m):'Цепочка '+best[i]+'/'+seq.length,extra:'Ошибок · '+misses[i]}
  });
  award(rows,signal===2?'Цепочка — '+seq.map(j=>groups[2][j]).join(' '):signal===1?'Цель — '+target+' с.':'Побеждает самая быстрая реакция без фальстарта.')
 }
 function record(i){
  marks[i]=instant(t);done[i]=true;fx('ok');
  if(signal!==2){$('#status'+i).textContent='Готово';$('#call'+i).disabled=true}
  else $('#prog'+i).parentElement.lastElementChild.textContent='Готово!';
  if(done.every(Boolean))settle()
 }
 function hit(i,j){
  if(i<0||j<0||j>2||state===0||done[i])return;
  if(signal===0&&j===1){
   if(state===2){record(i);return}
   done[i]=true;fx('bad');$('#status'+i).textContent='Фальстарт';$('#call'+i).disabled=true;
   if(done.every(Boolean))settle()
  }else if(signal===1&&j===1){
   record(i)
  }else if(signal===2&&state===2){
   if(j===seq[progress[i]]){progress[i]++;best[i]=Math.max(best[i],progress[i]);fx('ok')}else{progress[i]=0;misses[i]++;fx('bad')}
   Array.from($('#prog'+i).children).forEach((e,k)=>e.classList.toggle('done',k<progress[i]));
   if(progress[i]===seq.length)record(i)
  }
 }
 if(signal!==2)connectKeys(i=>hit(i,1));else{
  press=(c,i,j)=>hit(i,j);$$('[data-j]').forEach(x=>x.onclick=()=>hit(+x.dataset.i,+x.dataset.j))
 }
 function light(){
  t=0;stage++;
  if(stage===lights+1){state=2;sign.innerHTML='<i class="lamp"></i>ЖМИ!';sign.style.color='var(--pos)';fx('go');return}
  const yellow=stage>1&&Math.random()>.4;
  sign.style.color=yellow?'var(--gold)':'var(--red)';
  sign.innerHTML='<i class="lamp"></i>'+(yellow?'ЖДИ':'СТОП');
  wait=rnd(6,18)/10;fx('puff')
 }
 bar(1,1,'');
 loop=dt=>{
  if(!state){
   count-=dt;
   const number=Math.max(1,Math.ceil(count));
   if(number!==shownCount)sign.textContent=shownCount=number;
   bar(count,2.5,'');
   if(count<=0){
    state=1;t=0;fx('beep');
    if(signal===0){light();bar(1,1,'')}
    if(signal===1){sign.textContent='Старт!';hint.textContent='Нажмите через '+target+' секунд';bar(1,1,'')}
    if(signal===2){sign.innerHTML=arrows();hint.textContent='Запоминайте!'}
   }return
  }
  t+=dt;
  if(signal===0){if(state===1&&t>=wait)light();else if(state===2&&t>4)settle()}
  if(signal===1){
   if(!clockHidden&&t>.28){
    clockHidden=t>=1;
    sign.textContent=clockHidden?'?,?? с':sayTime(t)
   }
   if(t>=target+4)settle()
  }
  if(signal===2){
   if(state===1){
    const showTime=seq.length*.61;bar(showTime-t,showTime);
    if(t>=showTime){t=0;state=2;sign.textContent='Повторите';hint.textContent='Левая · средняя · правая';fx('go')}
   }else{bar(12-t,12);if(t>=12)settle()}
  }
 }
}
