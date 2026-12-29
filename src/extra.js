function freightBoard(labels,undo){
 return '<div class="answers foot">'+ids.map(i=>'<div class="answer player enCab" '+tone(i)+'><div class="racer" style="max-width:100%">'+avatar(i)+'<b>'+playerName(i)+'</b></div><div style="font-size:1.55em;font-weight:800" id="lamp'+i+'"></div><small id="trail'+i+'"></small><div class="keys">'+three.map(j=>'<button class="keyChoice" id="pickX'+i+j+'" style="padding:.4em .25em">'+labels[j]+'<br>'+groups[i][j]+'</button>').join('')+'</div>'+(undo?'<button class="quiet" id="pickX'+i+'3">Отмена · '+groups[i][3]+'</button>':'')+'</div>').join('')+'</div>'
}
function freightInput(move){
 press=(_,i,j)=>{if(i>=0&&j>=0)move(i,j)};
 ids.forEach(i=>range(4).forEach(j=>bind('pickX'+i+j,()=>move(i,j))))
}
function balanceCars(){
 const a=rnd(2,7),b=rnd(3,8),cargo=shuffle([a,b,a+b,rnd(4,11),rnd(3,10),rnd(5,14)]);
 const hands=ids.map(()=>[]),times=ids.map(()=>0);
 const sum=(h,j)=>h.reduce((s,x,k)=>s+(x===j?cargo[k]:0),0);
 let optimum=0,example='';
 for(let k=0;k<729;k++){
  const h=range(6).map(r=>Math.floor(k/3**r)%3),v=sum(h,0);
  if(v>optimum&&v===sum(h,2)){
   optimum=v;example=[0,2].map(j=>cargo.filter((_,r)=>h[r]===j).join(' + ')).join(' = ')
  }
 }
 let elapsed=0,closed=false;
 frame('Баланс','<div class="brFlow"><b>Грузы, т</b>'+cargo.map(x=>'<strong>'+x+'</strong>').join('')+'</div><p class="centre">Распределите все 6 грузов. Средняя клавиша оставляет груз на перроне.</p>'+freightBoard(['Лев.','Пас','Прав.'],true)+'<p class="msg">После шестого решения вагоны отправляются. Нужна одинаковая масса.</p>');
 function paint(i){
  const h=hands[i],x=sum(h,0),y=sum(h,2);
  $('#lamp'+i).textContent=x+' т  /  '+y+' т';
  $('#trail'+i).textContent=h.map(v=>['←','×','→'][v]).join(' ')+' · '+(h.length===6?'Готово':'Сейчас '+cargo[h.length]+' т');
  range(4).forEach(j=>$('#pickX'+i+j).disabled=h.length===6||j===3&&!h.length)
 }
 function end(){
  if(closed)return;closed=true;press=loop=null;
  award(hands.map((h,i)=>{
   const x=sum(h,0),y=sum(h,2),valid=h.length===6&&x===y&&x>0;
   return {score:valid?x*30000-Math.round(times[i]*1000):0,valid,stat:x+' т / '+y+' т',extra:h.length<6?'Не успел':valid?seconds(times[i]):'Без зачёта'}
  }),'Максимум по '+optimum+' т · '+example)
 }
 ids.forEach(paint);
 freightInput((i,j)=>{
  if(closed||hands[i].length===6)return;
  if(j===3)hands[i].pop();else hands[i].push(j);
  times[i]=instant(elapsed);paint(i);fx('tap');
  if(hands.every(h=>h.length===6))end()
 });
 bar(25,25);loop=dt=>{elapsed+=dt;bar(25-elapsed,25);if(elapsed>=25)end()}
}
function relayGame(){
 const solved=[0,0,0],moves=[0,0,0],times=[0,0,0];let n=0;
 function round(){
  const columns=shuffle(range(5)),bits=columns.map(x=>1<<x);
  const buttons=shuffle([bits[0]|bits[3],bits[1]|bits[3]|bits[4],bits[2]|bits[4]]);
  const solution=shuffle(three).slice(0,n===2?3:2).sort();
  const start=solution.reduce((s,j)=>s^buttons[j],31);
  const lights=ids.map(()=>start),count=[0,0,0];
  let elapsed=0,closed=false;
  const labels=buttons.map(b=>range(5).filter(k=>b&(1<<k)).map(k=>k+1).join('·'));
  frame('Реле · '+(++n)+' из 3','<p class="centre foot">Зажгите все пять ламп. Кнопка меняет состояние всех указанных на ней ламп.</p>'+freightBoard(labels,false)+'<p class="msg" id="relayTip">Лампы пронумерованы слева направо.</p>');
  function paint(i){
   $('#lamp'+i).innerHTML=range(5).map(k=>'<span style="display:inline-block;text-align:center;margin:0 .06em;width:1.28em;border-radius:4px;'+(lights[i]&(1<<k)?'background:#ffcf63;color:#101933':'background:#0b1533;color:#98a9c7')+'">'+(k+1)+'</span>').join('');
   $('#trail'+i).textContent=(lights[i]===31?'Готово':'Нажатий · '+count[i])+' · Решено '+solved[i]
  }
  function finishRound(){
   if(closed)return;closed=true;press=null;
   $('#relayTip').textContent='Решение · '+solution.map(j=>labels[j]).join(' + ');
   until(1.8,()=>n<3?round():award(ids.map(i=>({score:solved[i]*1e10-moves[i]*30000-Math.round(times[i]*1000),valid:solved[i]>0,stat:'Решено '+solved[i]+' из 3',extra:'Нажатий · '+moves[i]+' · '+seconds(times[i])})),'Нажатия и время считаются только для решённых схем.'))
  }
  ids.forEach(paint);
  freightInput((i,j)=>{
   if(closed||j>2||lights[i]===31)return;
   count[i]++;lights[i]^=buttons[j];
   if(lights[i]===31){solved[i]++;moves[i]+=count[i];times[i]+=instant(elapsed);fx('ok')}else fx('tap');
   paint(i);if(lights.every(x=>x===31))finishRound()
  });
  bar(9,9);loop=dt=>{elapsed+=dt;bar(9-elapsed,9);if(elapsed>=9)finishRound()}
 }
 round()
}
