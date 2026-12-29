function fixedTime(t){return bi(t.toFixed(2).replace('.',','),t.toFixed(2))}
function seconds(t){return fixedTime(t)+' с'}
function instant(t){return t+clamp((performance.now()-then)/1000,0,.03)}
function podium(rows,note=''){
 const sorted=ids.slice().sort((i,j)=>rows[j].score-rows[i].score);
 return '<div class="places">'+sorted.map(i=>{
  let r=rows[i],place=1+rows.filter(x=>x.score>r.score).length;
  return '<div class="place player" '+tone(i)+'><div class="row"><strong class="gold">'+(r.role||place+bi('-е',['','st','nd','rd'][place]))+'</strong><b>'+playerName(i)+'</b></div><strong>'+esc(r.stat)+'</strong><small>'+esc(r.extra||'')+'</small></div>'
 }).join('')+'</div>'+(note?'<p class="roundNote">'+note+'</p>':'')
}
function award(rows,note=''){
 let order=ids.slice().sort((i,j)=>rows[j].score-rows[i].score),best=rows[order[0]];
 finish(best.score>rows[order[1]].score&&best.valid!==false?order[0]:-1,podium(rows,note))
}
function heist(){
 let total=[0,0,0],solo=[0,0,0],turn=0;
 function round(){
  let values=shuffle([rnd(2,3),rnd(4,5),rnd(6,9)]),picks=ids.map(()=>-1),t=0,locked=false;
  frame('Налёт · '+(++turn)+' из 4','<p class="centre foot">Выберите сейф тайком. Если выбор совпал, добыча сгорит.</p><div class="answers foot">'+values.map((v,j)=>'<div id="vault'+j+'" class="answer"><strong class="gold" style="font-size:2em">'+icon('star')+v+'</strong><div class="keys">'+ids.map(i=>'<button class="keyChoice" '+tone(i)+' data-i="'+i+'" data-j="'+j+'">'+groups[i][j]+'</button>').join('')+'</div></div>').join('')+'</div><div class="racers">'+ids.map(i=>'<div class="racer player" '+tone(i)+'>'+avatar(i)+'<div><b>'+playerName(i)+'</b><small id="status'+i+'">Выбирает…</small></div><strong id="points'+i+'">'+total[i]+'</strong></div>').join('')+'</div><div id="msg" class="msg">На выбор 7 секунд</div>');
  function choose(i,j){
   if(locked||i<0||j>2||j<0||picks[i]>=0)return;
   picks[i]=j;$('#status'+i).textContent='Готово';fx('tap');
   if(picks.every(v=>v>=0))reveal()
  }
  function reveal(){
   locked=true;press=null;fx('beep');
   three.forEach(j=>{
    let team=ids.filter(i=>picks[i]===j),box=$('#vault'+j);
    box.classList.add(team.length===1?'correct':'wrong');
    box.lastElementChild.innerHTML=team.map(i=>avatar(i)).join('')||'Пусто';paintFaces(box);
    for(let i of team){if(team.length===1){solo[i]++;total[i]+=values[j]}
     $('#points'+i).textContent=total[i];$('#status'+i).textContent=team.length===1?'Добыча +'+values[j]:'Засада · 0'
    }
   });
   ids.forEach(i=>{if(picks[i]<0)$('#status'+i).textContent='Не успел'});
   $('#msg').textContent=turn<4?'Следующий налёт…':'Делим добычу';
   until(2.15,()=>turn<4?round():award(ids.map(i=>({score:total[i]*10+solo[i],stat:'Добыча · '+total[i],extra:'Удачных налётов '+solo[i]+'/4'})),'При равной добыче решает число удачных налётов.'))
  }
  press=(_,i,j)=>choose(i,j);$$('[data-j]').forEach(x=>x.onclick=()=>choose(+x.dataset.i,+x.dataset.j));
  bar(7,7);loop=dt=>{t+=dt;bar(7-t,7);if(t>=7)reveal()}
 }
 round()
}
