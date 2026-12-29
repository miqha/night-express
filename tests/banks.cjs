// Run with Node.js. The game itself has no Node dependencies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { inflateSync } = require('node:zlib');
const { createHash } = require('node:crypto');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const license = fs.readFileSync(path.join(__dirname, '..', 'LICENSE'), 'utf8').trim();
assert(html.includes(`<!--\n${license}\n-->`), 'Missing license in standalone HTML');
const source = html.split('<script>')[1].split('</script>')[0];
const digest = createHash('sha256').update(source).digest('base64');
assert(html.includes(`script-src 'sha256-${digest}'`));
assert(html.includes("connect-src 'none'"));

function unpack(id) {
  const blob = html.split(`id="deck-${id}">`)[1].split('</script>')[0];
  return inflateSync(Buffer.from(blob, 'base64')).toString('utf8');
}

for (const [id, count] of [600, 300, 300].entries()) {
  const [ru, en] = JSON.parse(unpack(id));
  assert.equal(ru.length, count);
  assert.equal(en.length, count);
}

const evt = { addEventListener() {} };
const storage = new Map();
const context = {
  assert, console, unpack, window: evt,
  document: { ...evt, querySelector() { return null }, documentElement: { dataset: {} } },
  localStorage: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  },
};

// Run the exact bundled game functions, replacing only the DOM startup.
const startup = source.lastIndexOf('\ninitLanguage();');
assert(startup > 0);
function checks() {
 loadQuiz(JSON.parse(unpack('quiz')));
 [wordsRU,wordsEN]=JSON.parse(unpack('words'));
 function langCheck(arr,size){
  assert.equal(arr.length,size);
  for(const lang of ['ru','en']){
   const visible=arr.map(x=>tr(x,lang));
   const flat=visible.join(' ');
   assert(!/[\ue000-\ue004]|undefined|NaN|TARGET/.test(flat),flat);
   if(lang==='en')assert(!/[а-яё]/i.test(flat),flat);
   if(size>3)assert.equal(new Set(visible.slice(1,4).map(x=>x.toLowerCase())).size,3,flat)
  }
 }
 assert(!validKinds([])&&!validKinds([1,1])&&!validKinds([17])&&!validKinds([1,-1]));
 for(let bits=1;bits<2**modes.length;bits++){
  const allowed=allKinds.filter(k=>bits&(1<<k));
  assert(validKinds(allowed));
  const types=initialKinds(allowed);
  assert.equal(types.length,13);
  assert(types.every(k=>allowed.includes(k)));
  const distribution=allowed.map(k=>types.filter(v=>v===k).length);
  assert(Math.max(...distribution)-Math.min(...distribution)<=1);
  const nodes=types.map(kind=>({kind}));
  for(const played of [types[0],allowed[0]]){
   const next=nextKind(allowed,nodes,0,played);
   assert(allowed.includes(next));
   if(allowed.length>1)assert(next!==played);
   if(allowed.length>2)assert(next!==nodes[0].kind)
  }
 }
 console.log('65535 station sets OK');
 assert.equal(mapRU.length,928);assert.equal(mapEN.length,928);
 for(let i=0;i<10;i++){
  const drawn=new Set();
  for(let j=0;j<mapRU.length;j++){
   const q=quizQuestion(),id=quizRecent.at(-1);
   langCheck(q,4);assert(!drawn.has(id));drawn.add(id)
  }
  assert.equal(drawn.size,928)
 }
 for(let i=0;i<100;i++){
  for(let j=0;j<44;j++)langCheck(logicTask(),5);
  for(let j=0;j<20;j++){
   const {start,goal,solution,apply}=enginePuzzle();
   assert.equal(solution.reduce(apply,start),goal);
   assert(solution.length<=5);
   const {path,mines,totals}=minePuzzle();
   const sols=range(3**5).map(x=>range(5).map(i=>Math.floor(x/3**i)%3)).filter(a=>a.every((c,r)=>!mines.has(3*r+c)&&(!r||Math.abs(c-a[r-1])<=1))&&totals.every((v,i)=>v===a.filter(x=>x===i).length));
   assert.deepEqual(sols,[path]);
  }
 }
 for(const [field,key] of [['hat','hat'],['joins','links'],['anagrams','words']]){
  const n=wordsRU[field].length;assert.equal(n,wordsEN[field].length);
  put('deck-'+key,{size:n/2,bag:[]});
  for(let i=0;i<n/2;i++){
   const [ru,en]=wordPair(key,field);
   assert(wordsRU[field].indexOf(ru)>=n/2);
   assert.equal(wordsRU[field].indexOf(ru),wordsEN[field].indexOf(en))
  }
  assert.equal(read('deck-'+key).bag.length,0)
 }
 for(const deck of [wordsRU,wordsEN])assert.deepEqual(Object.keys(deck).sort(),['anagrams','hat','joins']);
 put('deck-wordstyle',{size:5,bag:[4]});
 const styles=['Unscramble the letters','What word connects these three clues?'];
 const seen=styles.map(()=>0);
 for(let i=0;i<400;i++){
  const [v,words]=hatCard();assert.equal(words.length,3);langCheck([v,...words],4);
  const task=wordTask();langCheck(task,3);
  const style=styles.indexOf(tr(task[0],'en'));assert(style>=0);seen[style]++;
  for(const lang of ['ru','en']){
   const clue=tr(task[1],lang),answer=tr(task[2],lang);
   if(style===0){assert.notEqual(clue,answer);assert.deepEqual([...clue].sort(),[...answer].sort())}
   else assert.equal(clue.split(' · ').length,3)
  }
 }
 assert.equal(read('deck-wordstyle').size,2);assert.deepEqual(seen,[200,200]);
 for(const size of [284,414,464]){
  quizBag=null;quizRecent=[];put('deck-general',{size,bag:[],recent:[size-1]});quizQuestion();
  const bag=read('deck-general');assert.equal(bag.size,928);assert.equal(bag.bag.length,927-size);
  assert(bag.bag.every(id=>id>=size));assert(quizRecent.at(-1)>=size)
 }
 console.log('10 full quiz cycles x 928, 4400 logic tasks, 2000 unique mine solutions and engine routes, hat, words and migration OK');
}
vm.runInNewContext(source.slice(0, startup) + '\n(' + checks.toString() + ')();})();', context);
