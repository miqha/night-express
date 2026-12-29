function auction(){
 const lots=shuffle([2,3,4,5,6]),cash=ids.map(()=>5),pts=[0,0,0];
 let pot=0,n=0;
 function round(){
  pot+=lots[n++];
  const bids=cash.map(x=>x?-1:0);
  let done=false;
  frame('Аукцион · '+n+' из 5','<div class="centre foot"><h2 class="gold">'+icon('star')+' Приз · '+pot+'</h2><p>'+(n<5?'Дальше · '+lots.slice(n).join(' → '):'Последний лот · при ничьей приз сгорит')+'</p></div><div class="answers foot">'+ids.map(i=>'<div class="answer player" '+tone(i)+'>'+avatar(i)+'<b>'+playerName(i)+'</b><small id="bid'+i+'">'+pts[i]+' очк. · жетонов '+cash[i]+'</small><div class="keys">'+three.map(j=>'<button class="keyChoice" data-bid="'+i+j+'" '+(cash[i]<j?'disabled style="opacity:.3"':'')+'>'+groups[i][j]+'<br>'+j+'</button>').join('')+'</div></div>').join('')+'</div><div class="msg" id="msg">Ставка · 0 — пас, 1 или 2 жетона. На выбор 6 секунд.</div>');
  function reveal(){
   if(done)return;
   done=true;press=null;
   const high=Math.max(0,...bids),top=ids.filter(i=>bids[i]===high),w=high&&top.length===1?top[0]:-1;
   if(w>=0)pts[w]+=pot;
   ids.forEach(i=>{
    let b=Math.max(0,bids[i]);cash[i]-=b;
    $('#bid'+i).textContent=(b?'Ставка '+b:'Пас')+' · '+pts[i]+' очк.';
    if(i===w)$('#bid'+i).parentElement.classList.add('correct')
   });
   $('#msg').innerHTML=w>=0?label(w)+' забирает '+pot+' очк.':n===5?'Лот сгорел':'Приз добавлен к следующему лоту';
   if(w>=0)pot=0;
   fx(w>=0?'ok':'beep');
   until(1.8,()=>n<5?round():award(ids.map(i=>({score:pts[i],stat:pts[i]+' очк.',extra:'Потрачено жетонов · '+(5-cash[i])}))))
  }
  function bid(i,j){
   if(done||i<0||j<0||j>2||bids[i]>=0||j>cash[i])return;
   bids[i]=j;$('#bid'+i).textContent='Ставка принята';fx('tap');
   if(!bids.includes(-1))reveal()
  }
  press=(_,i,j)=>bid(i,j);
  $$('[data-bid]').forEach(x=>x.onclick=()=>bid(+x.dataset.bid[0],+x.dataset.bid[1]));
  if(!bids.includes(-1))reveal();else until(6,reveal)
 }
 round()
}
