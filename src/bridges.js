function bridges(){
 const wc=[4,5,6],units=[1,2,3,2,1],army=three.map(()=>ids.map(()=>0));
 let turn=0,choice,closed=false;
 function leaders(j){
  const max=Math.max(...army[j]),leaders=ids.filter(i=>army[j][i]===max);
  return leaders.length===1?leaders[0]:-1
 }
 function score(i){return three.reduce((s,j)=>s+(leaders(j)===i?wc[j]:0),0)}
 function round(){
  closed=false;choice=ids.map(()=>-1);
  frame('Рубежи · '+(turn+1)+' из 5','<div class="brFlow"><b>Подкрепление</b>'+units.map((v,k)=>'<strong class="'+(k===turn?'current':k<turn?'past':'')+'">+'+v+'</strong>').join('')+'</div><div class="answers">'+three.map(j=>'<div class="brZone" id="bridge'+j+'"><div class="spread"><b>'+['Запад','Центр','Восток'][j]+'</b><strong class="row gold">'+icon('star')+wc[j]+'</strong></div><div class="brSpan">'+icon('bridge')+'</div>'+ids.map(i=>'<div class="brForce player" '+tone(i)+'>'+avatar(i)+'<div class="brLine"><i></i></div><b>0</b></div>').join('')+'<div class="keys">'+ids.map(i=>'<button class="keyChoice" '+tone(i)+' id="post'+i+j+'">'+groups[i][j]+'</button>').join('')+'</div></div>').join('')+'</div><div class="racers">'+ids.map(i=>'<div class="racer player" '+tone(i)+'>'+avatar(i)+'<div><b>'+playerName(i)+'</b><small id="send'+i+'">Выбирает…</small></div><strong id="sum'+i+'">'+score(i)+'</strong></div>').join('')+'</div><p class="msg" id="brMsg">Тайно выберите мост. Очки получит тот, у кого там больше всех бойцов.</p>');
  paint();
  ids.forEach(i=>three.forEach(j=>bind('post'+i+j,()=>choose(i,j))));
  press=(_,i,j)=>choose(i,j);until(6,reveal)
 }
 function paint(){
  three.forEach(j=>{
   const zone=$('#bridge'+j),lead=leaders(j);
   zone.style.setProperty('--flag',colors[lead]||'#60759e');
   zone.querySelectorAll('.brForce').forEach((el,i)=>{
    const v=army[j][i];el.querySelector('i').style.width=v/9*100+'%';el.querySelector('b').textContent=v
   })
  })
 }
 function choose(i,j){
  if(closed||i<0||j<0||j>2||choice[i]>=0)return;
  choice[i]=j;$('#send'+i).textContent='Готово';fx('tap');
  if(choice.every(v=>v>=0))reveal()
 }
 function reveal(){
  if(closed)return;closed=true;press=null;
  choice.forEach((j,i)=>{
   if(j>=0){army[j][i]+=units[turn];$('#post'+i+j).classList.add('brPick')}
   $('#send'+i).textContent=j<0?'Пропуск':['Запад','Центр','Восток'][j]+' +'+units[turn]
  });
  paint();ids.forEach(i=>$('#sum'+i).textContent=score(i));fx('beep');
  turn++;$('#brMsg').textContent=turn<5?'Цвет моста показывает лидера. Серый мост пока ничей.':'Считаем очки за удержанные мосты';
  until(2.1,()=>turn<5?round():award(ids.map(i=>({score:score(i),stat:quantity(score(i),'очко','очка','очков'),extra:three.filter(j=>leaders(j)===i).map(j=>['Запад','Центр','Восток'][j]).join(' · ')||'Нет мостов'})),'Учитывается только расстановка после пятого хода. При равенстве сил на мосту его очки не достаются никому.'))
 }
 round()
}
