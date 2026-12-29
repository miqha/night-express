// Unpack a single local deck on demand. No fetch, worker, or network access.
async function unpackCards(id){
 const encoded=document.getElementById('deck-'+id).textContent;
 let bytes;
 if(typeof Uint8Array.fromBase64==='function')bytes=Uint8Array.fromBase64(encoded);
 else{
  const raw=atob(encoded);
  bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 }
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
 return new Response(stream).json()
}

async function openDeck(id,ready){
 if(root.inert)return;
 root.inert=true;
 root.setAttribute('aria-busy','true');
 let cards;
 try{cards=await unpackCards(id)}
 catch(error){
  console.error(error);
  toast(bi('Не удалось открыть колоду. Обновите браузер или скачайте игру ещё раз.','Could not open this deck. Try a newer browser or download the game again.'));
  return
 }finally{
  root.removeAttribute('aria-busy');
  root.inert=false
 }
 ready(cards)
}

/* GAME_SOURCES */

initLanguage();
sound=read('muted')!==true;
put('check',1);
wipe('check');
selectCount(read('players')===2?2:3);
stars();
home();
