function detectiveCase(level){
 const cast=shuffle([['Лев','Льва'],['Мира','Миры'],['Ян','Яна'],['Кира','Киры'],['Стас','Стаса'],['Зоя','Зои'],['Тим','Тима'],['Ника','Ники']]).slice(0,3);
 const options=[];
 // Direct claims 0..2 identify a holder, 3..5 exclude one.
 for(let a=0;a<6;a++)for(let b=0;b<6;b++){
  if(a%3===b%3)continue;
  for(let c=level?6:0;c<(level?10:6);c++){
   if(c===a||c===b)continue;
   const facts=three.map(holder=>{
    const f=[a,b].map(x=>(x%3===holder)===(x<3));
    f.push(c<6?(c%3===holder)===(c<3):f[c%2]===(c<8));
    return f
   });
   for(const count of [1,2]){
    const winners=three.filter(i=>facts[i].filter(Boolean).length===count);
    if(winners.length===1)options.push({a,b,c,count,holder:winners[0],truth:facts[winners[0]]})
   }
  }
 }
 const {a,b,c,count,holder,truth}=pick(options),order=shuffle(three);
 const claims=[],proof=[];
 [a,b,c].forEach((x,k)=>{
  const speaker=order[k],who=x%3===speaker?'меня':cast[x%3][1];
  claims[speaker]=x<6?'Билет '+(x<3?'':'не ')+'у '+who:cast[order[x%2]][0]+(x<8?' говорит правду':' лжёт');
  proof[speaker]=truth[k]
 });
 return {cast,claims,proof,holder,count}
}
function detectiveRound(){
 const hits=[0,0,0],times=[0,0,0],attempts=[0,0,0];
 function playCase(n){
  const {cast,claims,proof,holder,count}=detectiveCase(n);
  const choices=ids.map(()=>-1);
  let elapsed=0,locked=false;
  frame('Сыщики · Дело '+(n+1)+' из 2','<div class="detTitle"><h2>У кого билет?</h2><p class="gold">'+(count===1?'Правду говорит только один пассажир.':'Правду говорят ровно двое.')+'</p></div><div class="answers">'+three.map(j=>'<div class="answer detCard" id="suspect'+j+'"><div class="detPortrait">'+
   '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="'+['#b57455','#805ba0','#467f95'][j]+'" d="M2 16v-3h3v-2h6v2h3v3z"/><path fill="#f3bd8b" d="M4 4h8v6h-1v1H5v-1H4z"/><path fill="'+['#7d442f','#cc7b39','#433659'][j]+'" d="'+['M3 3h2V1h6v1h2v5h-2V4H6v1H5v2H3z','M3 4h1V2h2V1h5v2h2v6h-1V5H8V4H7v1H4v4H3z','M3 2h2V1h6v1h2v4h-1V4H4v2H3z'][j]+'"/><path fill="#19182c" d="M5 6h2v2H5zm4 0h2v2H9zM7 9h2v1H7z"/></svg>'+
   cast[j][0]+'</div><strong>«'+claims[j]+'»</strong><small id="evidence'+j+'">Показание '+(j+1)+'</small><div class="keys">'+ids.map(i=>'<button class="keyChoice" '+tone(i)+' id="det'+i+j+'">'+groups[i][j]+'</button>').join('')+'</div></div>').join('')+'</div><div class="racers">'+ids.map(i=>'<div class="racer player" '+tone(i)+'>'+avatar(i)+'<div><b>'+playerName(i)+'</b><small id="detective'+i+'">Думает…</small></div><strong id="detScore'+i+'">'+hits[i]+'</strong></div>').join('')+'</div><div id="detNote" class="msg">Нажмите свою клавишу под портретом владельца билета.</div>');
  function reveal(){
   if(locked)return;
   locked=true;press=null;
   $('#suspect'+holder).classList.add('correct');
   three.forEach(i=>{
    const e=$('#evidence'+i);
    e.textContent=proof[i]?'Правда':'Ложь';e.style.color=proof[i]?'var(--pos)':'var(--red)';
    if(!ids.includes(i))return;
    $('#detective'+i).textContent=choices[i]<0?'Время вышло':choices[i]===holder?'Верно':'Мимо · '+cast[choices[i]][0];
    $('#detScore'+i).textContent=hits[i]
   });
   $('#detNote').textContent='Билет у '+cast[holder][1]+'. '+(n?'Подводим итоги…':'Дальше второе дело.');
   fx(choices.includes(holder)?'ok':'bad');
   until(3,()=>n?award(ids.map(i=>({score:hits[i]*100000-Math.round(times[i]*1000),valid:hits[i]>0,stat:'Раскрыто · '+hits[i]+' из 2',extra:hits[i]?'За верные · '+seconds(times[i]):'Ответов · '+attempts[i]})),'При равенстве решает сумма времени верных ответов.'):playCase(1))
  }
  function choose(i,j){
   if(locked||i<0||j<0||j>2||choices[i]>=0)return;
   choices[i]=j;attempts[i]++;
   if(j===holder){hits[i]++;times[i]+=instant(elapsed)}
   $('#detective'+i).textContent='Ответ принят';fx('tap');
   if(!choices.includes(-1))reveal()
  }
  ids.forEach(i=>three.forEach(j=>bind('det'+i+j,()=>choose(i,j))));
  press=(_,i,j)=>choose(i,j);bar(16,16);
  loop=dt=>{elapsed+=dt;bar(16-elapsed,16);if(elapsed>=16)reveal()}
 }
 playCase(0)
}
