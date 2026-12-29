function fight(){
 const order=free?(trial.positions||ids):ids.map(i=>(user()+i)%ids.length);trial.positions=[...order.slice(1),order[0]];
 show('arena','<section class="ring"><div class="ringHeader"><h2>Бой на крыше</h2><strong id="roundTime">30</strong></div>'+
 '<div class="hud">'+ids.map(i=>'<div class="player" id="fighter'+i+'" '+tone(i)+'>'+avatar(i)+'<div><div class="spread"><b>'+playerName(i)+'</b><span class="combo" id="combo'+i+'"></span><b id="hp'+i+'">100</b></div><div class="health"><div id="bar'+i+'"></div></div><div class="comboLine" id="chain'+i+'"></div></div></div>').join('')+'</div>'+
 '<div class="ringScreen"><canvas class="fightCanvas" id="fightCanvas" width="512" height="187"></canvas><div id="announce">3</div></div>'+
 '<div class="arenaControls">'+ids.map(i=>'<div class="shortcuts player" '+tone(i)+'>'+key(i,0)+key(i,2)+'<span>шаг</span>'+key(i,3)+'<span>прыжок</span>'+key(i,1)+'<span>удар</span></div>').join('')+'</div><p class="tip"><b>Комбо за 3 попадания</b> с паузами до 1,8 с. Третий удар пробивает блок. За три разных приёма +10 урона, иначе +5.</p></section>',true);
 const cv=$('#fightCanvas');let c=cv.getContext('2d');const announce=$('#announce'),timer=$('#roundTime'),floor=143;
 const W=512,H=187,rr=randGen(g?.terrain||12345);
 c.imageSmoothingEnabled=false;
 const f=ids.map(i=>({i,x:(ids.length===2?[150,362]:[99,256,413])[order[i]],z:0,vz:0,vx:0,walk:0,face:order[i]===ids.length-1?-1:1,hp:100,hurt:0,shake:0,guard:false,immune:0,charging:-1,cd:0,attack:0,power:0,jump:0,damage:0,tap:0,dir:0,motion:0,combo:0,peak:0,mask:0,ttl:0,bonus:0,
    badge:$('#combo'+i),line:$('#chain'+i),queued:false,
    hpText:$('#hp'+i),health:$('#bar'+i),panel:$('#fighter'+i),
    jacket:['#d74833','#239573','#7142ce'][i],shade:['#982941','#186162','#482675'][i]}));
 let age=0,time=30,delay=2.6,shake=0,stun=0,ended=false,remaining=f.length,exitTime=1.26;
 const bullets=[],sparks=[];
 const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const disk=(x,y,R,t)=>{for(let k=-R;k<=R;k++){const a=Math.round(Math.sqrt(R*R-k*k));box(x-a,y+k,a*2+1,1,t)}};
 // Store only the rows covered by each scrolling forest.
 const offsets=[0,65,76];
 const layer=[H,83,92].map(height=>{
  const cc=document.createElement('canvas');cc.width=W;cc.height=height;return cc
 });
 function bake(){
  const restore=c;
  c=layer[0].getContext('2d');
  const sky=['#101938','#1d2853','#2b3873','#434783','#684c89','#995080','#d96477','#ff936b','#ffc77c'];
  for(let i=0;i<sky.length;i++)box(0,i*12,W,13,sky[i]);
  for(let i=0;i<110;i++)box(rr()*W,rr()*56,1,1,rr()<.5?'#7885c7':'#ffe6b6');
  disk(375,42,27,'#714e82');disk(375,42,24,'#ffd181');disk(375,40,22,'#fff0af');
  for(let a=0;a<15;a++)box(360+rr()*28,25+rr()*31,rr()*7,2,'#ffde9a');
  for(let i=0;i<28;i++){
   let x=rr()*W,y=32+rr()*62;
   for(let j=0;j<6;j++)box(x+rr()*44,y+rr()*6,rr()*38+4,1+rr()*2,y>59?'#f68a7b':'#8c659b')
  }
  for(let j=0;j<2;j++)for(let x=0;x<W;x++){
   let y=99+17*j;
   for(let k=0;k<4;k++){
    let d=Math.abs(128*k+38+j*69-x);
    y=Math.min(y,(j?72:56)+d*.74+(k%2)*9+rr()*2)
   }
   box(x,y,1,160,j?'#243868':'#4a4b86');
   if(y<75&&!j)box(x,y,1,rr()*6+1,'#e69baf');
   if(y<86&&j)box(x,y,1,rr()*5+1,'#696596');
  }
  for(let i=0;i<150;i++){
   let x=rr()*W,y=99+rr()*30;
   box(x,y,7+rr()*9,28,'#192e55');box(x+2,y-2,4,2,'#152648');
   for(let j=0;j<9;j++)if(rr()>.6)box(x+2+j%3*3,y+3+Math.floor(j/3)*4,1,2,rr()>.3?'#ffc278':'#bb6f64')
  }
  for(let j=1;j<=2;j++){
   c=layer[j].getContext('2d');c.translate(0,-offsets[j]);
   for(let i=0;i<130;i++){
    let x=rr()*W,y=(j===1?116:136)-rr()*14,h=(j===1?26:35)*rr()+9;
    let col=j===1?'#152648':'#0a1a34';
    box(x-1,y-h,2,h+30,col);
    for(let n=0;n<h;n+=2){
     let w=Math.max(0,Math.floor(n/5-(n%5)*.4));
     box(x-w,y-h+n,w*2+1,3,col)
    }
   }
  }
  c=restore;
 }
 bake();
 const wires=document.createElement('canvas'),train=document.createElement('canvas');
 wires.width=224;wires.height=96;train.width=512;train.height=49;
 const faces=ids.map(i=>{let h=document.createElement('canvas');h.width=h.height=18;paintHead(h.getContext('2d'),i,0,0);return h});
 function precache(){
  const restore=c;
  c=wires.getContext('2d');c.translate(12,-62);
  for(let i=-1;i<=1;i++){
   const x=i*224;
   box(x,62,3,95,'#131d35');box(x-9,66,21,3,'#131d35');
   for(let j=0;j<3;j++){box(x-8+8*j,62,3,4,'#0e122a');box(x-8+8*j,62,2,1,'#a56978')}
   for(let n=0;n<224;n+=2){
    let h=Math.sin(n/224*Math.PI);
    box(x+n,64+h*20,2,1,'#14223e');box(x+n,67+h*30,2,1,'#14223e')
   }
  }

  c=train.getContext('2d');c.translate(0,-floor);
  box(0,floor+5,W,48,'#080d26');
  for(let x=-32;x<560;x+=192){
   box(x,floor+5,186,45,'#0c1226');box(x+4,floor+2,178,15,'#2a3d60');
   box(x+6,floor,174,2,'#ffc37f');box(x+5,floor+2,176,3,'#657297');
   for(let j=0;j<174;j+=6)box(x+j+6,floor+6,3,6,'#1c2b4a');
   box(x+2,floor+12,182,32,'#67243c');box(x+2,floor+12,182,2,'#d66140');box(x+2,floor+15,182,2,'#ffbf6d');
   box(x+4,floor+20,178,23,'#a73835');
   for(let j=0;j<6;j++){
    let q=x+10+j*29;
    box(q,floor+22,22,22,'#17192e');box(q+2,floor+24,18,19,'#ffae46');box(q+3,floor+25,16,14,'#ffe79d');
    box(q+10,floor+24,2,19,'#ab5030');box(q+2,floor+29,18,2,'#b35932');
    if(j%2){box(q+4,floor+33,5,7,'#6d3944');box(q+3,floor+38,8,7,'#6d3944')}
   }
  }

  c=restore;
 }
 precache();
 function world(){
  c.drawImage(layer[0],0,0);
  for(let j=1;j<=2;j++){
   let x=Math.floor(age*(j===1?13:37))%W;
   c.drawImage(layer[j],x,offsets[j]);c.drawImage(layer[j],x-W,offsets[j])
  }
  let shift=Math.floor(age*64)%224;
  for(let x=shift-224;x<W;x+=224)c.drawImage(wires,x,62);
  c.drawImage(train,0,floor);
  for(let i=0;i<30;i++){
   let x=(i*i*79+age*(78+21*(i%4)))%534-9;
   box(x,(i*77)%132,3+i%7,1,i%4===0?'#ffc457':'#ffffff58')
  }
 }
 function burst(x,y,n,col,p=1){
  for(let i=0;i<n;i++)sparks.push({x,y,vx:rnd(-65,65)*p,vy:rnd(-103,34)*p,life:Math.random()*.32+.08,col:i%3===0?'#fff5bf':col})
 }
 function drawFighter(a){
  const i=a.i,x=Math.round(a.x),y=Math.round(floor-a.z),flip=a.face,
    col=colors[i],jacket=a.jacket,shade=a.shade,
    black='#090f27',tan='#ffdc96';
  box(x-16,floor-1,32,2,'#080e20');
  if(!a.hp){
   c.save();c.translate(x,floor-4);c.rotate(-Math.PI/2);c.globalAlpha=.68;c.drawImage(faces[i],0,-12);c.restore();
   return
  }
  const moving=a.motion&&a.z===0,bob=a.hurt>0?3:a.guard?2:moving?Math.round(Math.sin(a.walk)*1.6):Math.round(Math.sin(age*5+i)*.76);
  c.save();c.translate(x,y);c.scale(flip,1);
  if(a.hurt>0)c.rotate(-.16);
  let step=a.z>0?4:moving?Math.round(Math.sin(a.walk)*4):0;
  let fist=a.attack>0,charged=a.charging>=.55,kick=fist&&a.power===1;
  function glove(xx,yy,s=1){
   box(xx-5*s,yy-6*s,11*s,12*s,black);box(xx-6*s,yy-4*s,13*s,8*s,black);
   box(xx-4*s,yy-4*s,9*s,8*s,jacket);box(xx-3*s,yy-4*s,7*s,4*s,col);box(xx-2*s,yy-4*s,4*s,2*s,'#fff1c7')
  }
  for(let k=-1;k<=1;k+=2){
   let xx=k*(6+step)-(k===1&&kick?-12:0),yy=(a.z>0?-4:0)-(k===1&&kick?11:0);
   box(k===1?2:-10,-13,9,10,black);box(k===1?4:-8,-12,5,7,shade);
   box(xx-5,yy-7,12,7,black);box(xx-4,yy-6,9,4,'#465680');box(xx-4,yy-2,10,1,tan);
   if(k===1&&kick)box(7,yy-4,13,5,jacket)
  }
  c.translate(0,bob);
  const end=fist?30:a.guard?14:16;
  const height=fist?-22:a.guard?-27:-21;
  box(6,-25,end-5,9,black);box(7,-23,end-8,5,jacket);
  glove(end,height,fist&&a.power===2?1.25:1);
  box(-11,-28,22,19,black);box(-9,-27,18,15,jacket);box(-8,-27,5,15,shade);
  box(2,-24,2,13,black);box(3,-23,1,10,tan);box(-9,-14,18,3,black);
  box(-1,-14,5,3,'#f8bd5b');box(-8,-27,18,4,col);
  for(let k=0;k<6;k++)box(-11-3*k,-28+Math.sin(k*1.1+age*13)*2,4,k<4?5:3,k%3?col:jacket);
  c.drawImage(faces[i],-18,-56,36,36);box(-15,-27,30,3,jacket);box(-14,-27,28,1,col);
  if(i===1){box(-10,-50,21,2,'#f9d56d');box(-11,-49,3,3,col)}
  const gx=a.charging>=0?-13:a.guard?4:-6;
  glove(gx,a.guard?-25:-20);
  if(a.charging>=0){
    box(-14,-62,28,4,black);box(-13,-61,Math.min(26,a.charging*47),2,charged?'#fff196':col);
    if(charged)for(let k=0;k<7;k++){
     let ang=age*14+k*.89;box(gx+Math.cos(ang)*9,-21+Math.sin(ang)*9,3,3,'#ffda56')
    }
  }
  if(a.immune>0&&Math.floor(age*22)%2===0){box(-15,-44,31,2,'#ffda9988');box(-11,-20,22,2,'#ffc19a88')}
  const dy=a.charging>=0?-70:-63;
  box(-5,dy,10,2,black);box(-4,dy,8,2,col);box(-2,dy+2,4,2,col);
  c.restore()
 }
 function paint(){
  c.save();
  if(shake>0)c.translate(rnd(-2,2),rnd(-2,2));
  world();for(let a of f)drawFighter(a);
  for(let b of bullets){
    let col=colors[b.i];box(b.x-b.dir*9-6,b.y-3,13,7,col);
    disk(b.x,b.y,8,col);disk(b.x,b.y,5,'#fffbd3');
    box(b.x-b.dir*18-4,b.y-2,9,2,col)
  }
  for(let o of sparks)box(o.x,o.y,o.life<.12?1:3,o.life<.12?2:3,o.col);
  c.restore();
 }
 function target(a){
  let nearest=null,best=Infinity;
  for(let j=0;j<f.length;j++){const v=f[j];if(v===a||!v.hp)continue;
   const distance=Math.abs(a.x-v.x);
   if(distance<best||(distance===best&&(v.x-a.x)*a.face>0)){best=distance;nearest=v}
  }
  return nearest
 }
 // Одно попадание за приём, даже когда в радиусе удара два противника.
 function comboHit(a,kind){
  if(!a.hp)return 0;
  a.mask|=1<<kind;
  a.combo++;a.peak=Math.max(a.combo,a.peak);
  const finisher=a.combo%3===0,bonus=finisher?(a.mask===7?10:5):0;
  a.ttl=1.8;
  a.badge.textContent='×'+a.combo+' '+(bonus?'Пробой +'+bonus:['Кулак','Пинок','Выстрел'][kind]);
  a.badge.classList.toggle('finish',finisher);
  a.line.style.transform='scaleX(1)';
  if(finisher){
   a.mask=0;burst(a.x,floor-a.z-28,14,'#ffde68',1.45);
   fx('win')
  }
  return bonus
 }
 function hurt(a,b,base,dir,heavy,move){
  if(!b.hp||b.immune>0)return;
  if(move.bonus==null)move.bonus=comboHit(a,move.kind);
  const bonus=move.bonus;
  if(bonus){b.guard=false;burst(b.x,floor-b.z-25,18,'#ffde68',2)}
  const amount=Math.min(b.hp,b.guard?Math.ceil(base*.52):base+bonus);
  b.hp-=amount;a.damage+=amount;b.hurt=b.guard?.075:.16;b.immune=.28;
  b.vx=dir*(heavy?166:104)*(b.guard?.52:1);b.vz=Math.max(b.vz,heavy?86:39);
  b.charging=-1;b.queued=false;b.guard=false;
  shake=heavy?.14:.05;stun=heavy?.047:.018;
  fx(heavy?'power':'hit');burst(b.x-dir*12,floor-b.z-25,heavy?22:14,colors[a.i],heavy?1.7:1);
  b.hpText.textContent=b.hp;b.health.style.transform='scaleX('+b.hp/100+')';
  if(!b.hp){remaining--;b.badge.textContent='Нокаут';b.line.style.transform='scaleX(0)';b.panel.classList.add('out');burst(b.x,floor-22,36,colors[b.i],2)}
 }
 function attack(a){
  if(a.charging>=0&&a.cd>0&&a.cd<=.11&&a.hp&&a.hurt<=0&&!ended){a.queued=true;return}
  a.queued=false;
  if(a.charging<0||!a.hp||a.hurt>0||a.cd>0||ended||delay>0){a.charging=-1;return}
  let heavy=a.charging>=.55,air=a.z>4;
  a.charging=-1;a.cd=heavy?.66:.36;a.attack=heavy?.23:.15;a.power=heavy?2:air?1:0;a.guard=false;
  const near=target(a);if(near)a.face=Math.sign(near.x-a.x)||a.face;
  let d=a.face;
  if(heavy){
   bullets.push({i:a.i,x:a.x+d*21,y:floor-a.z-24,dir:d,kind:2});
   burst(a.x+d*22,floor-a.z-24,9,'#ffdc62');fx('power');a.vx=-d*50
  }else{
   const move={kind:air?1:0};a.vx=d*58;fx('puff');
   for(let b of f)if(b.hp&&b!==a&&(b.x-a.x)*d>=-6&&Math.abs(b.x-a.x)<(air?61:54)&&Math.abs(b.z-a.z)<(air?46:32))hurt(a,b,air?18:13,d,false,move)
  }
 }
 press=(code,i,j)=>{
  if(i<0||delay>0||ended||!f[i].hp)return;
  const a=f[i];
  if(j===0||j===2){a.tap=.103;a.dir=j-1;return}
  if(j===3&&a.z<=0&&a.hurt<=0){a.vz=239;a.z=.1;burst(a.x,floor,7,'#a4c9f9');fx('jump')}
  if(j===1&&a.cd<=.11&&a.hurt<=0&&!a.queued)a.charging=0;
 };
 release=(code,i,j)=>{if(j===1&&i>=0)attack(f[i])};
 function end(){
  if(ended)return;
  ended=true;
  const ranked=f.slice().sort((a,b)=>b.hp-a.hp||b.damage-a.damage);
  const win=(ranked[0].hp===ranked[1].hp&&ranked[0].damage===ranked[1].damage)?-1:ranked[0].i;
  announce.textContent=remaining<=1?'Нокаут!':'Время!';
  const rows=f.map(a=>({score:a.hp*1000+a.damage,stat:a.hp+' HP · урон '+a.damage,extra:a.peak>1?'Комбо ×'+a.peak:'Без комбо'}));
  press=release=null;
  loop=dt=>{exitTime-=dt;age+=dt;paint();if(exitTime<=0)finish(win,podium(rows))}
 }
 function step(dt){
  const drag=Math.exp(-dt*5);
  for(let a of f){
   if(!a.hp)continue;
   const near=target(a);
   if(near&&a.attack<=0&&a.hurt<=0)a.face=Math.sign(near.x-a.x)||a.face;
   a.cd=Math.max(0,a.cd-dt);a.immune=Math.max(0,a.immune-dt);
   a.hurt=Math.max(0,a.hurt-dt);a.attack=Math.max(0,a.attack-dt);
   const k=codes[a.i];let d=Number(held.has(k[2]))-Number(held.has(k[0]));
   if(!d&&a.tap>0)d=a.dir;
   a.tap-=dt;a.motion=d;
   if(a.queued){if(!a.cd)attack(a)}else if(a.charging>=0){if(!held.has(k[1]))a.charging=-1;else{
      const charged=a.charging>=.55;a.charging=Math.min(1,a.charging+dt);
      if(!charged&&a.charging>=.55)fx('ok')
   }}
   a.guard=!d&&a.z===0&&a.hurt<=0&&a.charging<0&&a.cd===0;
   if(d)a.walk+=dt*17;
   a.x+=a.vx*dt+(a.hurt>0?0:d*dt*(a.charging>=0?60:111));
   a.vx*=drag;
   a.vz-=dt*512;a.z+=a.vz*dt;
   if(a.z<=0){if(a.vz<-145)burst(a.x,floor,3,'#6d91b9');a.z=0;a.vz=0}
  }
  for(let a of f)if(a.hp)for(let b of f)if(b.hp){
   if(b.i<=a.i||Math.abs(a.z-b.z)>31)continue;
   const d=(b.x-a.x),over=27-Math.abs(d);
   if(over>0){a.x-=(Math.sign(d)||1)*over/2;b.x+=(Math.sign(d)||1)*over/2}
  }
  for(let a of f)a.x=clamp(a.x,18,494);
  // Compact in place without changing hit order between physics steps.
  let live=0;
  shots:for(let i=0;i<bullets.length;i++){
   const b=bullets[i];
   b.x+=dt*254*b.dir;
   for(let a of f)if(a.hp){
    if(b.i!==a.i&&Math.abs(b.x-a.x)<20&&Math.abs(b.y-(floor-a.z-23))<28){
     hurt(f[b.i],a,30,b.dir,true,b);continue shots
    }
   }
   if(b.x>-14&&b.x<526)bullets[live++]=b
  }
  if(live!==bullets.length)bullets.length=live;
  live=0;
  for(let i=0;i<sparks.length;i++){
   const o=sparks[i];o.x+=dt*o.vx;o.y+=dt*o.vy;o.vy+=dt*240;o.life-=dt;
   if(o.life>0)sparks[live++]=o
  }
  if(live!==sparks.length)sparks.length=live
 }
 const caps=$$('.shortcuts kbd').map(el=>({el,code:el.dataset.key,down:false}));
 let shownTime=30,showingStart=true,anyHeld=false;
 loop=dt=>{
  age+=dt;shake-=dt;
  if(anyHeld||held.size){
   for(const cap of caps){
    const down=held.has(cap.code);
    if(cap.down!==down){cap.el.classList.toggle('isdown',down);cap.down=down}
   }
   anyHeld=held.size>0
  }
  if(delay>0){const prev=Math.ceil(delay);delay-=dt;if(prev!==Math.ceil(delay)){announce.textContent=delay>0?Math.ceil(delay):'Бой!';fx(delay>0?'beep':'go')}paint();return}
  time=Math.max(0,time-dt);if(Math.ceil(time)!==shownTime)timer.textContent=shownTime=Math.ceil(time);if(showingStart&&time<29.55){announce.textContent='';showingStart=false}
  for(const a of f)if(a.hp&&a.ttl>0){
   a.ttl=Math.max(0,a.ttl-dt);
   a.line.style.transform='scaleX('+a.ttl/1.8+')';
   if(!a.ttl){a.combo=a.mask=0;a.badge.textContent=''}
  }
  if(stun>0)stun-=dt;else{let n=Math.ceil(dt*100);for(let i=0;i<n;i++)step(dt/n)}
  paint();
  if(remaining<=1||time===0)end()
 };
 paint()
}
function arcadeEnd(w,note){
 show('result','<section class="sheet narrow"><div class="champion">'+(w>=0?'<div class="medal">'+icon('crown')+avatar(w)+'</div>':'')+'</div><h2 class="centre" style="margin:.6em 0">'+(w<0?'Ничья!':'Победитель — '+label(w))+'</h2><div>'+note+'</div><div class="spread foot">'+button('menuBtn','В меню','home','quiet')+button('rematch','Реванш','fight','primary')+'</div></section>');
 bind('menuBtn',home);bind('rematch',fight);back=home;press=c=>{if(c==='Enter'||c==='Space')fight()}
}
