function sprintRace(){
 const dist=[0,0,0],miss=[0,0,0],next=[0,0,0];
 let t=0;
 frame('Дрезина','<p class="centre foot">Чередуйте крайние клавиши, начиная с левой. Ошибка отнимает 2 метра.</p><div class="answers foot">'+ids.map(i=>'<div class="answer player" '+tone(i)+'><div class="racer">'+avatar(i)+'<b>'+playerName(i)+'</b></div><strong id="metres'+i+'" style="font-size:2em">0 м</strong><div style="width:95%;height:6px;background:#090f26"><div id="rail'+i+'" style="background:var(--p);height:100%;transform-origin:left;transform:scaleX(0)"></div></div><div class="keys">'+[0,2].map(j=>'<button class="keyChoice" id="pump'+i+j+'" data-i="'+i+'" data-j="'+j+'">'+groups[i][j]+'</button>').join('')+'</div><small id="fault'+i+'">Ошибок · 0</small></div>').join('')+'</div><div class="msg">Жмите подсвеченную клавишу!</div>');
 const buttons=ids.map(i=>[0,2].map(j=>$('#pump'+i+j)));
 function light(i){
  buttons[i].forEach((el,k)=>el.style.cssText=k*2===next[i]?'background:var(--p);color:#091330':'opacity:.5')
 }
 function pump(i,j){
  if(i<0||![0,2].includes(j)||t>=10)return;
  if(next[i]===j){dist[i]++;next[i]=2-j;light(i)}
  else{miss[i]++;dist[i]=Math.max(0,dist[i]-2);$('#fault'+i).textContent='Ошибок · '+miss[i];fx('bad')}
  $('#metres'+i).textContent=dist[i]+' м';
  const max=Math.max(15,...dist);
  ids.forEach(k=>$('#rail'+k).style.transform='scaleX('+dist[k]/max+')')
 }
 ids.forEach(light);
 press=(_,i,j)=>pump(i,j);
 buttons.flat().forEach(b=>b.onclick=()=>pump(+b.dataset.i,+b.dataset.j));
 bar(10,10);
 loop=dt=>{t+=dt;bar(10-t,10);if(t>=10){
  press=loop=null;
  award(ids.map(i=>({score:dist[i],valid:dist[i]>0,stat:dist[i]+' м',extra:'Ошибок · '+miss[i]})),'Заезд длился 10 секунд.')
 }}
}
