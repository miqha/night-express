function ricochet(){
 const hits=ids.map(()=>0),streak=hits.slice(),best=hits.slice(),bat=ids.map(()=>-1);
 const targets=[0,...shuffle([...three,...three,...three,...three,1,2,2])];
 const paths=targets.map((lane,n)=>({lane,end:24+48*lane+rnd(-5,5),right:!!rnd(0,1),span:1.70-.06*n}));
 frame('Рикошет','<div class="answers foot">'+ids.map(i=>'<div class="answer player" '+tone(i)+'><div class="racer" style="width:100%">'+avatar(i)+'<b>'+playerName(i)+'</b><strong id="hits'+i+'" style="flex:none;margin-left:auto">0</strong></div><canvas id="court'+i+'" width="144" height="128" style="width:100%;display:block;image-rendering:pixelated;border-radius:4px" aria-label="Поле игрока '+playerName(i)+'"></canvas><div class="keys" style="width:100%">'+three.map(j=>'<button class="keyChoice" style="flex:1" id="bat'+i+j+'">'+groups[i][j]+'</button>').join('')+'</div><small id="rally'+i+'">Выберите полосу</small></div>').join('')+'</div><div class="msg">Ловите мяч внизу. На каждый отскок ставьте ракетку заново.</div>');
 const courts=ids.map(i=>$('#court'+i).getContext('2d'));
 const buttons=ids.map(i=>three.map(j=>$('#bat'+i+j)));
 const scores=ids.map(i=>$('#hits'+i)),hints=ids.map(i=>$('#rally'+i));
 let round=0,elapsed=0,flight=0;
 function move(i,j){
  if(i<0||j>2||round>=paths.length||bat[i]===j)return;
  if(bat[i]>=0){
   const old=buttons[i][bat[i]];
   old.style.background=old.style.color=''
  }
  bat[i]=j;
  if(j>=0){
   const b=buttons[i][j];
   b.style.background=colors[i];b.style.color='#09112c'
  }
 }
 ids.forEach(i=>buttons[i].forEach((b,j)=>b.onclick=()=>move(i,j)));
 press=(_,i,j)=>move(i,j);
 const bg=document.createElement('canvas');bg.width=144;bg.height=128;
 const sky=bg.getContext('2d');
 sky.fillStyle='#080e27';sky.fillRect(0,0,144,128);
 sky.fillStyle='#101b37';sky.fillRect(48,0,48,128);
 sky.fillStyle='#233762';
 for(let y=5;y<114;y+=7){sky.fillRect(47,y,1,3);sky.fillRect(96,y,1,3)}
 for(let j=0;j<39;j++)sky.fillRect(rnd(2,141),rnd(4,108),1,1);
 sky.fillStyle='#4b6596';
 for(let j=0;j<144;j+=9)sky.fillRect(j,0,7,2);
 for(let y=3;y<116;y+=8){sky.fillRect(0,y,2,6);sky.fillRect(142,y,2,6)}
 sky.fillStyle='#405580';sky.fillRect(0,119,144,1);
 // All courts use the same path. Sample the trail once per frame.
 const trail=['','#ffbf56','#bc7546','#835248','#442e40'];
 const x=new Int16Array(5),y=new Int16Array(5);
 function draw(){
  const p=paths[round],u=flight/p.span,from=round?paths[round-1].end:72;
  const to=p.right?278-p.end:10-p.end;
  for(let j=0;j<5;j++){
   const v=Math.max(0,u-j*.022);
   x[j]=Math.round(139-Math.abs(134-Math.abs(from+(to-from)*v-5)));
   y[j]=Math.round(7+Math.abs(2*v-1)*105)
  }
  for(let i=0;i<courts.length;i++){
   const c=courts[i];
   c.drawImage(bg,0,0);
   if(u>.75){
    c.fillStyle='#ffcb5c29';c.fillRect(48*p.lane,103,48,24);
    c.fillStyle='#ffcb5c';c.fillRect(48*p.lane+3,125,42,2)
   }
   if(bat[i]>=0){
    c.fillStyle=colors[i];c.fillRect(48*bat[i]+2,117,44,6);
    c.fillStyle='#fff9da';c.fillRect(48*bat[i]+4,117,40,2)
   }
   for(let j=4;j>0;j--){
    c.fillStyle=trail[j];
    c.fillRect(x[j]-2,y[j]-2,5,5)
   }
   const a=x[0],b=y[0];
   c.fillStyle='#ffc65a';c.fillRect(a-3,b-5,6,10);c.fillRect(a-5,b-3,10,6);
   c.fillStyle='#fff6bf';c.fillRect(a-3,b-3,5,5)
  }
 }
 draw();bar(20,20);
 loop=dt=>{
  flight+=dt;elapsed+=dt;bar(20-elapsed,20);
  let p=paths[round];
  if(flight+1e-8>=p.span){
   fx(bat.includes(p.lane)?'hit':'bad');
   ids.forEach(i=>{
    const yes=bat[i]===p.lane;
    if(yes){hits[i]++;best[i]=Math.max(best[i],++streak[i])}else streak[i]=0;
    if(yes)scores[i].textContent=hits[i];
    const hint=hints[i];
    hint.textContent=yes?'+1 · Серия '+streak[i]:'Мимо · '+groups[i][p.lane];
    hint.style.color=yes?'var(--pos)':'var(--red)';
    move(i,-1)
   });
   flight=Math.max(0,flight-p.span);round++;
   if(round===paths.length){
    press=loop=null;
    award(ids.map(i=>({score:100*hits[i]+best[i],valid:hits[i]>0,stat:'Отбито '+hits[i]+' из '+round,extra:'Лучшая серия · '+best[i]})),'При равном числе попаданий решает самая длинная серия.');
    return
   }
  }
  draw()
 }
}
