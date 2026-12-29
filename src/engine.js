function enginePuzzle(){
 const start=rnd(5,14),a=rnd(4,9),b=rnd(2,7);
 const ops=['+'+a,'−'+b,'×2'],apply=(v,j)=>[v+a,v-b,v*2][j];
 let seen=new Map([[start,[]]]);
 for(let d=0;d<5;d++){
  for(const [v,path] of [...seen])if(path.length===d)for(const j of three){
   const w=apply(v,j);
   if(w>=0&&w<=250&&!seen.has(w))seen.set(w,[...path,j])
  }
 }
 const choices=[...seen].filter(([v,p])=>v>=32&&v<=160&&p.length>=4&&new Set(p).size===3);
 const [goal,solution]=pick(choices.length?choices:[...seen].filter(([v,p])=>p.length>=4&&v>30));
 return {goal,solution,apply,ops,start}
}
function engineRound(){
 const {goal,solution,apply,ops,start}=enginePuzzle(),history=ids.map(()=>[start]),times=[0,0,0];
 let t=0;
 frame('Машинист','<div class="enGoal">'+icon('train')+'<strong>'+start+' → '+goal+' км/ч</strong></div><p class="centre">До пяти действий. Дойдите до цели как можно точнее. Верхняя клавиша отменяет шаг.</p><div class="answers foot">'+ids.map(i=>'<div class="answer player enCab" '+tone(i)+'><div class="racer">'+avatar(i)+'<b>'+playerName(i)+'</b></div><strong id="vel'+i+'">'+start+'</strong><small id="hintE'+i+'">Осталось 5 шагов</small><div class="keys">'+three.map(j=>'<button class="keyChoice" id="eng'+i+j+'">'+ops[j]+'<br>'+groups[i][j]+'</button>').join('')+'</div><button class="quiet" id="undoE'+i+'">Отмена · '+groups[i][3]+'</button></div>').join('')+'</div><p class="msg">Точное попадание фиксирует результат. Скорость от 0 до 250 км/ч.</p>');
 const last=i=>history[i][history[i].length-1];
 function end(){
  press=loop=null;
  award(ids.map(i=>{let n=history[i].length-1,d=Math.abs(goal-last(i));
   return {score:n?100000000-d*300000-n*30000-Math.round(times[i]*1000):-1,valid:n>0,stat:n?last(i)+' км/ч · '+(d?'мимо на '+d:'точно!'):'Нет действий',extra:n?'Шагов · '+n+' · '+seconds(times[i]):''}
  }),'Один из маршрутов · '+start+' → '+solution.map(j=>ops[j]).join(' → ')+' → '+goal+' км/ч.')
 }
 function move(i,j){
  if(i<0||j<0||last(i)===goal)return;
  const h=history[i],hint=$('#hintE'+i);
  if(j===3){if(h.length===1)return;h.pop()}
  else{
   if(h.length===6)return;
   const v=apply(last(i),j);
   if(v<0||v>250){hint.textContent='За пределами шкалы';fx('bad');return}
   h.push(v)
  }
  times[i]=instant(t);$('#vel'+i).textContent=last(i);
  const win=last(i)===goal;
  hint.textContent=win?'Точно!':h.length===6?'Можно отменить шаг':'Осталось шагов · '+(6-h.length);
  three.forEach(k=>$('#eng'+i+k).disabled=win||h.length===6);
  $('#undoE'+i).disabled=win||h.length===1;
  fx(win?'ok':'tap');
  if(ids.every(k=>last(k)===goal))end()
 }
 ids.forEach(i=>{three.forEach(j=>bind('eng'+i+j,()=>move(i,j)));bind('undoE'+i,()=>move(i,3))});
 press=(_,i,j)=>move(i,j);bar(25,25);loop=dt=>{t+=dt;bar(25-t,25);if(t>=25)end()}
}
