// Localize only marked text and attributes. Keep live DOM controls, canvas and timers intact.
let language='en';
const bi=(ru,en)=>ru===en?String(ru):'\ue002'+ru+'\ue003'+en+'\ue004';
const rowPair=(ru,en)=>ru.map((v,j)=>typeof v==='string'?bi(v,en[j]):v);
const tr=(s,lang=language)=>String(s).replace(/\ue000(\d+)\ue001|\ue002([^\ue003]*)\ue003([^\ue004]*)\ue004/g,(_,idx,ru,en)=>idx==null?(lang==='ru'?ru:en):ui[+idx][+(lang==='en')]);
const displayLength=s=>Math.max(tr(s,'ru').length,tr(s,'en').length);
const localNumber=x=>bi(x.toLocaleString('ru-RU',{maximumFractionDigits:4}),x.toLocaleString('en-US',{maximumFractionDigits:4}));
const cleanName=s=>s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069\ue000-\ue004]/g,'').trim();
const localizedName=(name,i)=>name===nickDefaults[i]?bi(name,['Fox','Froggy','Tiger'][i]):cleanName(name);
const distinctNames=values=>['ru','en'].every(lang=>new Set(values.map((v,i)=>tr(localizedName(v,i),lang).toLowerCase())).size===values.length);
const fieldName=i=>esc(tr(localizedName(names[i],i)));
function getName(el,i){
 const val=cleanName(el.value);
 return !val||(!el.dataset.edited&&val===tr(localizedName(nickDefaults[i],i)))?nickDefaults[i]:val
}
function initLanguage(){
 const doc=document.documentElement,bar=$('#language'),attrs=['title','aria-label','placeholder'];
 language=read('language')==='ru'?'ru':'en';
 const records=new WeakMap();
 function paint(node,attr=''){
  const value=attr?node.getAttribute(attr):node.data;
  if(value==null)return;
  const prior=records.get(node)?.[attr],raw=prior&&value===prior.last?prior.source:value;
  if(!/[\ue000\ue002]/.test(raw))return;
  const translated=tr(raw);
  if(!records.has(node))records.set(node,Object.create(null));
  records.get(node)[attr]={source:raw,last:translated};
  if(value===translated)return;
  if(attr)node.setAttribute(attr,translated);else node.data=translated
 }
 function localize(node){
  if(node.nodeType===3){paint(node);return}
  if(node.nodeType!==1||node.tagName==='SCRIPT'||node.localName==='svg')return;
  for(const a of attrs)if(node.hasAttribute(a))paint(node,a);
  for(let child=node.firstChild;child;child=child.nextSibling)localize(child)
 }
 const observer=new MutationObserver(changes=>{
  for(const m of changes){
   if(m.type==='childList'){for(const n of m.addedNodes)if(n.isConnected)localize(n)}
   else if(m.target.isConnected)paint(m.target,m.attributeName||'')
  }
 });
 for(const el of [root,tools,veil,notice])observer.observe(el,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrs});
 function apply(){
  doc.lang=language;document.title=tr(bi('Ночной экспресс · Для двоих и троих','Night Express · 2–3 players'));
  bar.setAttribute('aria-label',language==='ru'?'Язык':'Language');
  for(const btn of bar.children)btn.setAttribute('aria-pressed',btn.lang===language);
  const mark=$('.wordmark');if(mark)mark.innerHTML=wordmark();
  for(const node of [root,tools,veil,notice])localize(node);
  $$('.picker input').forEach((el,i)=>{
   if(!el.dataset.edited&&names[i]===nickDefaults[i]){
    const all=el.selectionStart===0&&el.selectionEnd===el.value.length;
    el.value=tr(localizedName(names[i],i));if(all&&el===document.activeElement)el.select()
   }
  })
 }
 document.addEventListener('input',e=>{if(e.target.matches('.picker input'))e.target.dataset.edited='1'});
 for(const btn of bar.children){
  btn.onmousedown=e=>e.preventDefault();
  btn.onclick=()=>{if(language===btn.lang)return;language=btn.lang;put('language',language);apply()}
 }
 apply()
}
