// Only paths with the stated column totals and visible mines may survive.
function minePuzzle(){
 const paths=[];
 function extend(a){
  if(a.length===5){if(new Set(a).size===3)paths.push(a);return}
  for(const x of three)if(!a.length||Math.abs(x-a[a.length-1])<=1)extend([...a,x])
 }
 extend([]);
 const path=pick(paths),count=a=>three.map(c=>a.filter(x=>x===c).length),totals=count(path);
 let others=paths.filter(a=>a!==path&&count(a).every((v,i)=>v===totals[i]));
 const mines=new Set(),cells=shuffle(range(15).filter(k=>path[Math.floor(k/3)]!==k%3));
 const add=k=>{mines.add(k);others=others.filter(a=>a[Math.floor(k/3)]!==k%3)};
 const start=rnd(0,4);
 cells.filter(k=>Math.floor(k/3)===start).forEach(add);
 while(others.length){
  const hits=k=>others.filter(a=>a[Math.floor(k/3)]===k%3).length;
  add(cells.reduce((best,k)=>hits(k)>hits(best)?k:best))
 }
 for(const k of cells)if(mines.size<5&&!cells.some(m=>mines.has(m)&&Math.floor(m/3)===Math.floor(k/3)))add(k);
 return {path,mines,totals}
}
function sapper(){
 const {path,mines,totals}=minePuzzle(),moves=ids.map(()=>[]),times=ids.map(()=>null);
 let t=0,over=false;
 const arrows=['←','↓','→'];
 const grid='<div class="mineGrid"><span></span>'+totals.map(n=>'<b class="mineNum">'+n+'</b>').join('')+range(5).map(r=>'<small>'+(r+1)+'</small>'+three.map(c=>'<div id="tile'+r+c+'" class="mineTile '+(mines.has(3*r+c)?'dangerTile':'')+'">'+(mines.has(3*r+c)?icon('mine'):'')+'</div>').join('')).join('')+'</div>';
 frame('Сапёр','<div class="mineBody">'+grid+'<div class="mineGuide"><h3>Проложите маршрут</h3><p>Числа сверху — сколько раз пройти по каждому столбцу. В каждом ряду один проход.</p><p>Начните с ряда 1. На каждом шаге выберите столбец. Между крайними перепрыгивать нельзя.</p><p class="gold" id="mineTip">После пятого шага маршрут закрывается.</p></div></div><div class="mineHands">'+ids.map(i=>'<div class="player mineHand" '+tone(i)+'><div class="racer">'+avatar(i)+'<b>'+playerName(i)+'</b></div><div class="mineSteps" id="steps'+i+'">'+range(5).map(()=>'<span>·</span>').join('')+'</div><div class="keys">'+three.map(j=>'<button class="keyChoice" id="dig'+i+j+'">'+groups[i][j]+'</button>').join('')+'</div><small id="mstat'+i+'">Отмена · '+groups[i][3]+'</small></div>').join('')+'</div>');
 function reveal(){
  if(over)return;
  over=true;press=null;
  const rows=ids.map(i=>{
   const hits=moves[i].filter((x,r)=>x===path[r]).length;
   const tm=times[i];
   $('#mstat'+i).textContent=hits+' из 5 верно';
   [...$('#steps'+i).children].forEach((el,r)=>el.style.color=moves[i][r]===path[r]?'var(--pos)':'var(--red)');
   return {score:hits*100000-(tm===null?30000:Math.round(tm*1000)),valid:hits>0,stat:hits+' из 5 верно',extra:tm===null?'Не закончил':seconds(tm)}
  });
  path.forEach((c,r)=>{const el=$('#tile'+r+c);el.classList.add('safeTile');el.innerHTML=icon('check')});
  $('#mineTip').textContent='Верный путь отмечен зелёным.';
  fx('beep');
  until(3,()=>award(rows,'Путь сверху вниз · '+path.map(c=>arrows[c]).join('  ')+'  ·  При равенстве решает время.'))
 }
 function move(i,j){
  if(over||i<0||j<0||times[i]!==null)return;
  const a=moves[i],s=$('#mstat'+i);
  if(j===3){if(!a.length)return;a.pop()}
  else{
   if(mines.has(a.length*3+j)||a.length&&Math.abs(a[a.length-1]-j)>1){
    s.textContent=mines.has(a.length*3+j)?'Здесь мина!':'Только соседний путь';fx('bad');return
   }
   a.push(j)
  }
  fx('tap');
  [...$('#steps'+i).children].forEach((el,r)=>el.textContent=arrows[a[r]]||'·');
  s.textContent='Отмена · '+groups[i][3];
  if(a.length===5){
   times[i]=instant(t);s.textContent='Готово · '+seconds(times[i]);
   if(times.every(x=>x!==null))reveal()
  }
 }
 ids.forEach(i=>{three.forEach(j=>bind('dig'+i+j,()=>move(i,j)));bind('mstat'+i,()=>move(i,3))});
 press=(_,i,j)=>move(i,j);bar(28,28);
 loop=dt=>{t+=dt;bar(28-t,28);if(t>=28)reveal()}
}
