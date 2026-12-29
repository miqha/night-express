// Каждой колоде соответствует очередь неиспользованных индексов.
const decks=new Map();
function pull(tag,size){
 let bag=decks.get(tag);
 if(!bag){
   const old=read('deck-'+tag);
   if(old&&Number.isInteger(old.size)&&old.size>0&&old.size<=size&&Array.isArray(old.bag)&&old.bag.length<=size&&new Set(old.bag).size===old.bag.length&&old.bag.every(n=>Number.isInteger(n)&&n>=0&&n<old.size))bag=old.size===size?old.bag:shuffle(old.bag.concat(range(size-old.size).map(i=>i+old.size)));
 }
 if(!bag||!bag.length)bag=shuffle(range(size));
 const i=bag.pop();decks.set(tag,bag);put('deck-'+tag,{size,bag});
 return i
}

// Cache the two map decks only for the current match. The draw order survives in storage.
let mapRU,mapEN,wordsRU,wordsEN,pairStart,pairEnd,quizTopics;
function releaseDecks(){
 mapRU=mapEN=wordsRU=wordsEN=quizTopics=null
}
function loadQuiz([ru,en]){
 mapRU=ru;mapEN=en;
 pairStart=ru.findIndex(row=>row.length===3);
 pairEnd=ru.findIndex((row,i)=>i>pairStart&&row.length===5);
 quizTopics=ru.map(row=>row[0])
}
function prepareTrial(kind,play){
 if(kind===0&&!mapRU)return openDeck('quiz',cards=>{loadQuiz(cards);play()});
 if((kind===2||kind===3)&&!wordsRU)return openDeck('words',cards=>{[wordsRU,wordsEN]=cards;play()});
 play()
}
function pairQuestion(id){
 let start=id,end=id+1;while(start>pairStart&&quizTopics[start-1]===quizTopics[id])start--;while(end<pairEnd&&quizTopics[end]===quizTopics[id])end++;
 const i=id-start,capitals=quizTopics[id]==='Столицы';
 const [lo,hi]=capitals?(i<14?[0,14]:i<35?[14,35]:i<51?[35,51]:[51,end-start]):[0,end-start];
 const reverse=Math.random()<.45&&mapRU.slice(start,end).filter(x=>x[2]===mapRU[id][2]).length===1;
 const slot=reverse?1:2,chosen=[id];
 for(const j of shuffle(range(hi-lo))){
  const k=start+lo+j;
  if(chosen.some(m=>mapRU[m][slot]===mapRU[k][slot]||mapEN[m][slot]===mapEN[k][slot]||mapRU[m][2]===mapRU[k][2]))continue;
  chosen.push(k);if(chosen.length===3)break
 }
 const formats={
 'Столицы':[['~. В каком городе находится правительство страны?','~ — город, в котором находится правительство какой страны?'],['Which city is the seat of government of ~?','Which country has its seat of government in ~?']],
 'Книги':[['Кто автор произведения «~»?','~. Какое произведение принадлежит этому автору?'],['Who wrote “~”?','Which work is by ~?']],
 'Элементы':[['Какой элемент обозначают символом ~?','~. Какой символ у этого элемента?'],['Which element has the symbol ~?','What is the chemical symbol for ~?']]
 };
 const make=(deck,l)=>[formats[quizTopics[id]][l][+reverse].replace('~',deck[id][3-slot]),...chosen.map(k=>deck[k][slot])];
 return rowPair(make(mapRU,0),make(mapEN,1))
}
let quizBag,quizRecent=[];
function quizQuestion(){
 const count=mapRU.length;
 if(!quizBag){
  const old=read('deck-general');
  if(old&&[count,464,414,pairEnd].includes(old.size)&&Array.isArray(old.bag)&&old.bag.length<=old.size&&new Set(old.bag).size===old.bag.length&&old.bag.every(i=>Number.isInteger(i)&&i>=0&&i<old.size)){
   quizBag=old.bag;
   if(Array.isArray(old.recent))quizRecent=old.recent.slice(-2).filter(i=>Number.isInteger(i)&&i>=0&&i<old.size);
   if(old.size<count)quizBag=orderQuiz([...quizBag,...range(count-old.size).map(i=>i+old.size)])
  }
 }
 if(!quizBag?.length)quizBag=orderQuiz(range(count));
 const i=quizBag.pop();quizRecent.push(i);if(quizRecent.length>2)quizRecent.shift();
 put('deck-general',{size:count,bag:quizBag,recent:quizRecent});
 quizQuestion.topic=bi(quizTopics[i],mapEN[i][0]);
 return mapRU[i].length===3?pairQuestion(i):rowPair(mapRU[i].slice(1),mapEN[i].slice(1))
}
function orderQuiz(source){
 const groups=new Map(),out=[],recent=quizRecent.map(i=>quizTopics[i]);
 const isPair=i=>i>=pairStart&&i<pairEnd;
 let pairs=0;
 for(const i of shuffle(source)){
  const name=quizTopics[i]+(isPair(i)?"/pairs":"");
  if(!groups.has(name))groups.set(name,{name:quizTopics[i],pair:isPair(i),cards:[],credit:Math.random()*.5});
  groups.get(name).cards.push(i);
  if(isPair(i))pairs++
 }
 // Равномерно распределяем темы по всей колоде. Формат пар занимает не более одного места из трёх.
 const sets=[[],[]];
 for(const item of groups.values()){
  item.rate=item.cards.length/(item.pair?pairs:source.length-pairs);
  sets[+item.pair].push(item)
 }
 const prev=quizRecent.slice().reverse().findIndex(isPair);
 let phase=prev===0?0:prev===1?1/3:quizRecent.length?2/3:Math.random();
 for(let j=0;j<source.length;j++){
  phase+=pairs/source.length;
  const pair=phase>=1-1e-8;
  if(pair)phase--;
  let best,score=-Infinity;
  for(const item of sets[+pair]){
   if(!item.cards.length)continue;
   item.credit+=item.rate;
   const val=item.credit-(recent.includes(item.name)?20:0)+(Math.random()-.5)*.6;
   if(val>score){score=val;best=item}
  }
  best.credit--;out.push(best.cards.pop());recent.push(best.name);if(recent.length>2)recent.shift()
 }
 return out.reverse()
}

function wordPair(tag,field){
 const id=pull(tag,wordsRU[field].length);
 return [wordsRU[field][id],wordsEN[field][id]]
}
function hatCard(){
 const [[word,ban],[term,taboo]]=wordPair('hat','hat');
 return [bi(word,term),rowPair(ban.split(/,\s*/),taboo.split(/,\s*/))]
}
function wordTask(){
 // An older five-slot style queue is discarded by pull. Both card queues keep their progress.
 const type=pull('wordstyle',2);
 if(type===0){
   const [ru,en]=wordPair('words','anagrams');
   const scramble=a=>{const s=shuffle([...a]).join('');return s===a?a.slice(1)+a[0]:s};
   return [bi('Соберите слово из букв','Unscramble the letters'),bi(scramble(ru),scramble(en)),bi(ru,en)]
 }
 const [[a,q],[b,r]]=wordPair('links','joins');
 return [bi('Что объединяет три подсказки?','What word connects these three clues?'),bi(q.replace(/,\s*/g,' · '),r.replace(/,\s*/g,' · ')),bi(a,b)]
}
function quantity(n,one,few,many){
 const last=n%10,teens=n%100>=11&&n%100<=14;
 return n+' '+(!teens&&last===1?one:!teens&&last>=2&&last<=4?few:many)
}
