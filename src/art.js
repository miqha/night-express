const colors=['#ff9974','#62e4be','#bc9aff'],nickDefaults=['Лис','Жабыч','Барсик'];
const baseGroups=[['A','S','D','W'],['G','H','J','Y'],['←','↓','→','↑']];
const baseCodes=[['KeyA','KeyS','KeyD','KeyW'],['KeyG','KeyH','KeyJ','KeyY'],['ArrowLeft','ArrowDown','ArrowRight','ArrowUp']];
const groups=baseGroups.slice(),codes=baseCodes.slice();
const icons={
 balance:'M8 1h2v2h7v2h-2v2h1v2h2v3h-1v1h-5v-1h-1V9h1V7h1V5h-3v10h4v2H4v-2h4V5H5v2h1v2h1v3H6v1H1v-1H0V9h2V7h1V5H1V3h7z',
 relay:'M6 1h6v1h2v2h2v6h-2v2h-2v2H6v-2H4v-2H2V4h2V2h2zM6 4v2H5v3h2V6h2V4zM6 15h6v2H6z',
 bridge:'M0 11h2V5h2v2h2v2h6V7h2V5h2v6h2v2h-2v3h-2v-3H4v3H2v-3H0zM4 9v2h2V9zm8 0v2h2V9z',
 search:'M4 1h7v1h2v2h1v7h-1v1h2v2h2v3h-3v-2h-2v-2h-1v1H4v-1H2v-2H1V4h1V2h2zM5 4v1H4v5h1v1h5v-1h1V5h-1V4z',
 speed:'M1 7h1V5h2V3h3V2h4v1h3v2h2v2h1v8h-3V8h-1V6h-2V5H7v1H5v2H4v7H1zM7 12h1v-2h2V8h2v4h-1v3H7z',
 mine:'M8 1h2v3h3V2h2v3h-1v2h2v1h2v2h-3v3h2v2h-4v-1h-2v2h-1v2H8v-3H5v2H3v-3h1v-3H1V8h3V5H2V3h3v1h3zM6 6h4v2H8v2H6z',
 bounce:'M1 14h16v3H1zM9 2h5v1h1v5h-1v1H9V8H8V3h1zM3 9h2v2H3zM5 7h2v2H5zM10 4v2h2V4z',
 play:'M4 2h3v2h3v2h3v2h2v2h-2v2h-3v2H7v2H4z',
 next:'M5 2h3v2h2v2h2v2h2v2h-2v2h-2v2H8v2H5v-3h2v-2h2V7H7V5H5z',
 prev:'M13 2h-3v2H8v2H6v2H4v2h2v2h2v2h2v2h3v-3h-2v-2H9V7h2V5h2z',
 sound:'M1 6h3V5h2V3h2V2h1v14H8v-1H6v-2H4v-1H1zM11 6h2v6h-2zM13 3h2v2h-2zM15 5h2v8h-2zM13 13h2v2h-2z',
 mute:'M1 6h3V5h2V3h2V2h1v14H8v-1H6v-2H4v-1H1z M11 6h2v2h2V6h2v2h-2v2h2v2h-2v-2h-2v2h-2v-2h2V8h-2z',
 expand:'M1 1h6v2H3v4H1zM11 1h6v6h-2V3h-4zM1 11h2v4h4v2H1zM15 11h2v6h-6v-2h4z',
 shrink:'M1 5h4V1h2v6H1z M11 1h2v4h4v2h-6zM1 11h6v6H5v-4H1zM11 11h6v2h-4v4h-2z',
 fight:'M1 1h4v2h2v2h2v2h2V5h2V3h2V1h2v4h-2v2h-2v2h-2v2h2V9h2v2h-1v2h2v2h1v2h-3v-2h-2v-2h-2v2H8v-2H6v2H4v2H1v-3h2v-2h1v-1H3V9h2v2h2V9H5V7H3V5H1z',
 book:'M1 3h6v1h4V3h6v12h-6v1H7v-1H1z M3 5v8h4v1h1V6H7V5z M10 6v8h1v-1h4V5h-4v1z',
 help:'M4 2h10v2h2v5h-2v1h-3v2H8V8h4V5H6v2H3V4h1zM8 14h3v3H8z',
 puzzle:'M5 1h3v3H7v1h5V3h4v4h-2v4h2v5h-5v-3H8v3H2v-5h2V8H2V5h3z',
 word:'M1 2h16v12H9v1H7v2H4v-3H1zM3 4v8h12V4z M6 6h6v2h1v3h-2V9H7v2H5V8h1z M8 7v1h2V7z',
 hat:'M5 2h8v1h1v8H4V3h1zM3 12h12v1h2v2H1v-2h2zM6 4v4h1V4z',
 bolt:'M8 1h6l-4 6h6L5 18l3-8H2z',
 close:'M3 2h2v2h2v2h1v1h2V6h1V4h2V2h2v1h1v2h-2v2h-2v1h-1v2h1v1h2v2h2v2h-1v1h-2v-2h-2v-2h-1v-1H8v1H7v2H5v2H3v-1H2v-2h2v-2h2v-1h1V8H6V7H4V5H2V3h1z',
 flag:'M2 1h2v1h5v1h7v8H9v-1H4v7H2z',
 check:'M1 9h3v2h2v1h1v-2h2V8h2V6h2V4h2V2h2v5h-2v2h-2v2h-2v2H9v2H7v1H5v-2H3v-2H1z',
 train:'M6 1h6v1h3v11h-2v2h2v2h-3v-2H6v2H3v-2h2v-2H3V2h3z M5 4v4h8V4zM5 10v2h2v-2zM11 10v2h2v-2z',
 pause:'M3 2h4v14H3zM11 2h4v14h-4z',
 star:'M8 1h2v3h1v2h6v2h-2v2h-2v3h1v3h-2v-1h-2v-1H8v1H6v1H4v-3h1v-3H3V8H1V6h6V4h1z',
 switch:'M11 1h2v2h2v2h2v2h-2v2h-2v2h-2V8H3V6H1V5h10zM7 9v3h9v2H7v3H5v-2H3v-1H1v-2h2v-1h2V9z',
 home:'M8 1h2v2h2v2h2v2h2v2h1v2h-2v6h-5v-5H8v5H3v-6H1V9h1V7h2V5h2V3h2z',
 crown:'M1 4h2v2h2v2h1V6h1V4h1V2h2v2h1v2h1v2h1V6h2V4h2v6h-1v4H2v-4H1zM2 15h14v2H2z',
 time:'M7 1h4v2h3v2h2v2h1v5h-1v2h-2v2h-3v1H7v-1H4v-2H2v-2H1V7h1V5h2V3h3zM6 5H5v1H4v1H3v5h1v1h1v1h2v1h4v-1h2v-1h1v-1h1V7h-1V6h-1V5h-2V4H7v1zM8 6h2v3h3v2H8z',
 heart:'M2 3h5v2h4V3h5v2h1v5h-2v2h-2v2h-2v2H7v-2H5v-2H3v-2H1V5h1z'
};
function icon(id,c=''){return '<svg viewBox="0 0 18 18" aria-hidden="true" class="'+c+'"><path fill="currentColor" fill-rule="evenodd" d="'+icons[id]+'"/></svg>'}
const wordmarks=Object.create(null);
function wordmark(){
 if(wordmarks[language])return wordmarks[language];
 const alphabet={
 'Н':'1100011 1100011 1100011 1111111 1111111 1100011 1100011 1100011 1100011',
 'О':'0111110 1111111 1100011 1100011 1100011 1100011 1100011 1111111 0111110',
 'Ч':'1100011 1100011 1100011 1100011 1111111 0111111 0000011 0000011 0000011',
 'Й':'1100011 1100011 1100111 1101111 1111111 1111011 1110011 1100011 1100011',
 'Э':'0111110 1111111 0000011 0011111 0011111 0000011 1100011 1111111 0111110',
 'К':'1100011 1100011 1100110 1111100 1111100 1100110 1100011 1100011 1100011',
 'С':'0111110 1111111 1100011 1100000 1100000 1100000 1100011 1111111 0111110',
 'П':'1111111 1111111 1100011 1100011 1100011 1100011 1100011 1100011 1100011',
 'Р':'1111110 1111111 1100011 1100011 1111111 1111110 1100000 1100000 1100000',
 'Е':'1111111 1111111 1100000 1111110 1111110 1100000 1100000 1111111 1111111'
 };
 Object.assign(alphabet,{H:alphabet['Н'],E:alphabet['Е'],P:alphabet['Р'],
 N:'1100011 1110011 1110011 1111011 1101111 1100111 1100111 1100011 1100011',
 I:'1111111 1111111 0011100 0011100 0011100 0011100 0011100 1111111 1111111',
 G:'0111110 1111111 1100011 1100000 1101111 1100111 1100011 1111111 0111110',
 T:'1111111 1111111 0011100 0011100 0011100 0011100 0011100 0011100 0011100',
 X:'1100011 1100011 0110110 0111110 0011100 0111110 0110110 1100011 1100011',
 R:'1111110 1111111 1100011 1100011 1111110 1111100 1101110 1100111 1100011',
 S:'0111111 1111111 1100000 1111110 0111111 0000011 0000011 1111111 1111110'});
 const en=language==='en';
 let svg='<svg aria-hidden="true" viewBox="0 0 '+(en?60:68)+' 27" xmlns="http://www.w3.org/2000/svg"><g transform="translate(3.2 2.8) skewX(-5)">';
 (en?['NIGHT','EXPRESS']:['НОЧНОЙ','ЭКСПРЕСС']).forEach((line,i)=>{
  let d='',hi='',d2='',y=i*11.7;
  function block(x,b,w,h){d+='M'+x+' '+b+'h'+w+'v'+h+'h-'+w+'Z'}
  for(let j=0;j<line.length;j++){
    let lines=alphabet[line[j]].split(' ');
    lines.forEach((s,k)=>{for(let m of s.matchAll(/1+/g))block(j*8+m.index,k,m[0].length,1);
      for(let f=0;f<7;f++)if(s[f]==='1'){
       if(!k||lines[k-1][f]==='0')hi+='M'+(j*8+f)+' '+k+'h1v.42h-1Z';
       if(k===8||lines[k+1][f]==='0')d2+='M'+(j*8+f)+' '+(k+.42)+'h1v.58h-1Z';
      }
    });
    if(line[j]==='Й'){block(j*8+1,-2.55,5,1.35);block(j*8+2,-1.2,3,.48)}
  }
  if(!i&&en){block(41,2,9,1.12);block(41,4,7,1.12);block(41,6,5,1.12);block(52.3,1,1.5,6.6);block(49.75,3.55,6.6,1.5);block(51.3,2.55,3.5,3.5)}else if(!i){block(49,2,9,1.12);block(49,4,7,1.12);block(49,6,5,1.12);block(60.3,1,1.5,6.6);block(57.75,3.55,6.6,1.5);block(59.3,2.55,3.5,3.5)}
  svg+='<g transform="translate(0 '+y+')">'+
   '<path transform="translate(.25 1.65)" fill="#04091f" stroke="#04091f" stroke-width="1.25" d="'+d+'"/>'+
   '<path fill="#060a23" stroke="#060a23" stroke-width="1.24" d="'+d+'"/>'+
   '<path transform="translate(0 1.05)" fill="'+(i?'#ad4728':'#6c73b3')+'" d="'+d+'"/>'+
   '<path stroke-width=".08" stroke="'+(i?'#ffcd52':'#fff1c9')+'" fill="'+(i?'#ffcd52':'#fff1cf')+'" d="'+d+'"/>'+
   '<path fill="'+(i?'#fff39e':'#fffef3')+'" d="'+hi+'"/><path fill="'+(i?'#ff9837':'#ffc992')+'" d="'+d2+'"/></g>';
 });
 return wordmarks[language]=svg+'</g></svg>'
}
const sprites=[
 ['.##............##.','.#+#..........#+#.','.#oa#..####..#ao#.','.#ota##aaaa##ato#.','.#ottppaaaaappt o#.'.replace(' ',''),'.#opaaaaaaaaaapo#.','.#aaaaaaaaaaaaaa#.','#paaawaaaaaawaaap#','#aaa##aaaaaa##aaa#','#oaa#wawwwwa#w aao#'.replace(' ',''),'#woa##wwwwww##aow#','.#wawwww##wwwwaw#.','..#wwwww##wwwww#..','...#wwwwwwwwww#...','....##wwwwww##....','......######......'],
 ['..................','...####....####...','..#pppp#..#pppp#..','.#paawwa##awwaap#.','.#awwwwwaawwwwwa#.','.#aww##waaw##wwa#.','.#aww##waaw##wwa#.','.#paawwaaaawwaap#.','#paaaaaaaaaaaaaap#','#aaattattttatttaa#','#aoo##########ooa#','#aaawwwwwwwwwwaaa#','.#awwwwwwwwwwwwa#.','..#pwwwwwwwwwwp#..','...############...','..................'],
 ['..##..........##..','..#a#........#a#..','..#pa#......#ap#..','..#pta######atp#..','..#otaapaapaato#..','.#oaaaapaapaaaao#.','.#aaaaapaapaaaaa#.','#paaawaaaaaawaaap#','#aaa##aaaaaa##aaa#','#aaa##aaaaaa##aaa#','##pa##aawwaa##ap##','#aapawwttwwapaaaa#','.##apwww##wwwpa##.','..#ppwwwwwwwwpp#..','...##pppppppp##...','.....########.....']
];
const palettes=[{a:'#ff9252',p:'#d64d32',o:'#9f3c38',t:'#ffbd9f','+':'#351d32'}, {a:'#6fe6a7',p:'#2baa87',o:'#ff9984',t:'#a2f1ac'}, {a:'#ba92ff',p:'#895ddf',o:'#6443ad',t:'#ff9bb6'}];
function paintHead(c,i,x,y,s=1){
 const pal={...palettes[i],'#':'#0a0d26',w:'#fff4d3'};
 sprites[i].forEach((row,n)=>{for(let j=0;j<row.length;j++){let v=pal[row[j]];if(v){c.fillStyle=v;c.fillRect(x+j*s,y+n*s,s,s)}}})
}
function avatar(i){return '<canvas class="face" data-head="'+i+'" width="18" height="18" aria-hidden="true"></canvas>'}
const faces=[];
function paintFaces(parent){
 for(const el of parent.querySelectorAll('canvas[data-head]')){
  const index=Number(el.dataset.head);
  if(!faces[index]){
   const face=faces[index]=document.createElement('canvas');
   face.width=face.height=18;
   paintHead(face.getContext('2d'),index,0,1)
  }
  el.getContext('2d').drawImage(faces[index],0,0)
 }
}
function randGen(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function stars(){
 const r=randGen(73);
 for(let i=0;i<18;i++){
  const el=document.createElement('i');
  if(i<5){el.className='fire';el.style.left=(68+r()*6)+'%';el.style.top=(22+r()*8)+'%'}
  else{el.style.left=r()*95+'%';el.style.top=r()*38+'%'}
  el.style.animationDelay=-r()*5+'s';
  el.style.animationDuration=2+r()*4+'s';
  document.getElementById('sparks').append(el);
 }
}
const positions=[[94,38],[225,38],[355,38],[486,38],[34,105],[165,105],[290,105],[415,105],[546,105],[94,172],[225,172],[355,172],[486,172]];
const links=[[0,1],[1,2],[2,3],[4,5],[5,6],[6,7],[7,8],[9,10],[10,11],[11,12],[0,4],[0,5],[1,5],[1,6],[2,6],[2,7],[3,7],[3,8],[4,9],[5,9],[5,10],[6,10],[6,11],[7,11],[7,12],[8,12]];
const places=['Кедры','Лунная','Перевал','Вьюга','Западная','Речная','Вокзал','Сосны','Восточная','Утёс','Мосты','Залив','Маяк'].map((s,i)=>bi(s,['Cedars','Moonrise','The Pass','Blizzard','West End','Riverside','Terminal','Pines','East End','The Cliff','Bridges','The Bay','Beacon'][i]));
// The landscape never changes within a match. Keep just one terrain bitmap.
let landscape,landscapeSeed;
function paintLandscape(c,seed){
 const r=randGen(seed);
 const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h))};
 const rr=(a,b)=>a+Math.floor(r()*(b-a+1));
 box(0,0,580,210,'#173952');
 for(let y=0;y<210;y+=2)for(let x=0;x<580;x+=3){
  let h=Math.sin(x*.04)+Math.sin(y*.121+x*.04)*.55+Math.sin(y*.21)*.4+r()*.45;
  box(x,y,3,2,h>1.3?'#1f4659':h>.6?'#1c4056':h>-.5?'#1a3b54':'#193654');
 }
 for(let i=0;i<1700;i++)box(rr(0,579),rr(0,210),rr(1,4),1,r()>.6?'#2a5363':'#152f4c');
 const river=y=>Math.round(282+Math.sin(y/30)*46+Math.sin(y/13)*8);
 for(let y=0;y<210;y++){
  let x=river(y),w=Math.round(9+Math.cos(y/16)*3+r()*2+Math.max(0,y-180)*.65);
  box(x-w-3,y,2*w+6,1,'#112642');box(x-w-1,y,2*w+2,1,'#4686a5');box(x-w+1,y,2*w-2,1,'#204b82');
  if(y%3===0)box(x+rr(-w,w-6),y,rr(2,7),1,'#447baa')
 }
 function mountain(x,y,h){
  for(let k=0;k<h;k++){
   let w=Math.round(k*.84),m=rr(-2,2);
   box(x-w,y+k,2*w+2,1,'#0e203f');box(x-w+1,y+k,w+1,1,'#3b5279');box(x,y+k,w+1,1,'#273965');
   if(k<h*.32+m){box(x-w,y+k,w+1,1,'#8da1bf');box(x,y+k,w,1,'#607eaa')}
   else if(k<h*.61){box(x-w+2,y+k,rr(0,3),1,'#5a7396');box(x+Math.floor(w*.5),y+k,rr(1,3),1,'#394e7d')}
  }
 }
 for(let x=0;x<610;x+=22)if(Math.abs(river(5)-x)>30)mountain(x,rr(-16,2),rr(22,39));
 for(let L of [[27,8,36],[42,22,25],[545,14,39],[572,22,27],[21,137,28],[7,148,34],[547,166,43],[571,177,30],[416,166,25],[146,54,23],[188,50,27],[385,49,26]])mountain(...L);
 function fir(x,y,h){
  box(x-1,y-4,2,5,'#101e38');box(x-3,y,7,1,'#132b44');
  for(let k=0;k<h;k++){
   let w=Math.floor(k*.28-(k%4===0?0:1));w=Math.max(w,0);
   box(x-w,y-h+k-2,2*w+1,1,'#0c2136');
   if(k<h-1)box(x-w,y-h+k-2,w+1,1,k%4===1?'#29605c':'#164044')
  }
 }
 let forest=[];
 for(let z=0;z<76;z++){
  let a=rr(0,579),b=rr(0,209);
  for(let j=0;j<rr(6,23);j++){
   let x=a+rr(-26,26),y=b+rr(-11,11);
   if(Math.abs(x-river(y))>17&&positions.every(([px,py])=>Math.hypot(px-x,py-y)>25))forest.push([x,y,rr(5,14)])
  }
 }
 forest.sort((a,b)=>a[1]-b[1]).forEach(v=>fir(...v));
 for(let j=0;j<170;j++){
  let x=rr(-5,586),y=rr(0,18);
  if(x>230&&x<305)continue;
  fir(x,210-y+6,rr(8,20))
 }
 function cabin(x,y){
  box(x-6,y-6,13,7,'#102038');box(x-5,y-6,11,6,'#884e49');box(x-2,y-5,2,3,'#ffb74c');box(x+2,y-5,2,3,'#ffe792');box(x+2,y-13,2,6,'#192139');
  for(let n=0;n<6;n++){box(x-n-2,y-12+n,n*2+4,1,'#1a233e');box(x-n-1,y-12+n,n+2,1,'#b34f45')}
  box(x-2,y-13,5,1,'#ffb471')
 }
 for(let [x,y] of [[121,103],[194,106],[74,130],[329,60],[256,58],[389,111],[474,104],[518,65],[145,160],[367,121]]){cabin(x,y);cabin(x+14,y+3);cabin(x+6,y-9)}
}
function drawMap(){
 const canvas=$('#terrain'),c=canvas.getContext('2d');
 if(!landscape||landscapeSeed!==g.terrain){
  landscape=document.createElement('canvas');
  landscape.width=canvas.width;landscape.height=canvas.height;
  paintLandscape(landscape.getContext('2d'),g.terrain);
  landscapeSeed=g.terrain
 }
 c.drawImage(landscape,0,0);
 const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,Math.floor(w),h)};
 function track(i,j,t){
  const [x,y]=positions[i],[u,v]=positions[j],a=Math.atan2(v-y,u-x),len=Math.hypot(v-y,u-x);
  c.save();c.translate(x,y);c.rotate(a);
  box(0,-5,len,11,'#081730');
  for(let n=0;n<len;n+=5)box(n,-4,3,9,t||'#57627b');
  box(0,-3,len,1,t||'#a6a0a0');box(0,2,len,1,t||'#a6a0a0');
  if(t)box(0,-1,len,2,t);
  c.restore()
 }
 for(let [i,j] of links)track(i,j,g.nodes[i].owner>=0&&g.nodes[i].owner===g.nodes[j].owner?colors[g.nodes[i].owner]:null);
}
