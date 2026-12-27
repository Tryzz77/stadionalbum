/* Speicher auf dem Gerät: Einträge, Fotos und Tickets liegen in der IndexedDB dieses Browsers.
   Stellt app.js die Schnittstellen „db“ und „assets“ bereit und kümmert sich um Sicherung und Tabelle. */
(()=>{
'use strict';
const D={},urls={},dateien={},hoerer=[];let idb=null;
const warte=r=>new Promise((ja,nein)=>{r.onsuccess=()=>ja(r.result);r.onerror=()=>nein(r.error)});
const fertig=t=>new Promise((ja,nein)=>{t.oncomplete=()=>ja();t.onabort=t.onerror=()=>nein(Object.assign(new Error('Speicher'),{code:'quota_or_state'}))});
const schreib=async f=>{const t=idb.transaction(['eintraege','bilder'],'readwrite'),ende=fertig(t);f(t.objectStore('eintraege'),t.objectStore('bilder'));await ende};
const merkBild=(id,b)=>{if(urls[id])URL.revokeObjectURL(urls[id]);dateien[id]=b;urls[id]=URL.createObjectURL(b)};
const melde=c=>hoerer.filter(h=>h.c===c).forEach(h=>h.f());

const offen=(async()=>{
 const q=indexedDB.open('stadionalbum',1);
 q.onupgradeneeded=()=>{q.result.createObjectStore('eintraege');q.result.createObjectStore('bilder')};
 idb=await warte(q);idb.onversionchange=()=>idb.close();
 const t=idb.transaction(['eintraege','bilder']),e=t.objectStore('eintraege'),b=t.objectStore('bilder');
 const [ek,ew,bk,bw]=await Promise.all([e.getAllKeys(),e.getAll(),b.getAllKeys(),b.getAll()].map(warte));
 ek.forEach((k,i)=>D[k]=ew[i]);bk.forEach((k,i)=>merkBild(k,bw[i]));
})();
offen.catch(()=>{});

const db={
 doc:p=>({
  set:async d=>{await schreib(e=>e.put(d,p));D[p]=d;navigator.storage?.persist?.().catch(()=>{});melde(p.split('/')[0])},
  delete:async()=>{await schreib(e=>e.delete(p));delete D[p];melde(p.split('/')[0])}}),
 collection:c=>({onSnapshot:cb=>{
  const f=()=>cb({docs:Object.keys(D).filter(k=>k.startsWith(c+'/')).map(k=>({id:k.slice(c.length+1),data:()=>D[k]}))});
  hoerer.push({c,f});setTimeout(f)}})};
const assets={
 upload:async b=>{const id=crypto.randomUUID();await schreib((e,s)=>s.put(b,id));merkBild(id,b);return{id}},
 delete:async id=>{await schreib((e,s)=>s.delete(id));if(urls[id])URL.revokeObjectURL(urls[id]);delete urls[id];delete dateien[id]}};
window.claude={use:async n=>{await offen;return{db,assets}[n]}};

// ---------- Sicherung: eine normale ZIP-Datei mit album.json und allen Bildern ----------
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0});
const crc=u=>{let c=~0;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^c>>>8;return~c>>>0};
const ENDE={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'};
async function zip(liste){
 const teile=[],verz=[];let ort=0;
 for(const[name,blob]of liste){
  const n=new TextEncoder().encode(name),c=crc(new Uint8Array(await blob.arrayBuffer()));
  const kopf=(sig,laenge)=>{const v=new DataView(new ArrayBuffer(laenge)),z=sig===0x02014b50?2:0;v.setUint32(0,sig,true);if(z)v.setUint16(4,20,true);
   v.setUint16(4+z,20,true);v.setUint16(6+z,0x800,true);v.setUint16(12+z,0x21,true);v.setUint32(14+z,c,true);v.setUint32(18+z,blob.size,true);v.setUint32(22+z,blob.size,true);v.setUint16(26+z,n.length,true);if(z)v.setUint32(42,ort,true);return v};
  verz.push(kopf(0x02014b50,46),n);teile.push(kopf(0x04034b50,30),n,blob);ort+=30+n.length+blob.size}
 const e=new DataView(new ArrayBuffer(22)),g=verz.reduce((s,x)=>s+x.byteLength,0);
 e.setUint32(0,0x06054b50,true);e.setUint16(8,liste.length,true);e.setUint16(10,liste.length,true);e.setUint32(12,g,true);e.setUint32(16,ort,true);
 return new Blob([...teile,...verz,e],{type:'application/zip'})}
async function entpacken(d){
 const sicht=async(a,b)=>new DataView(await d.slice(a,b).arrayBuffer()),e=await sicht(d.size-22,d.size);
 if(e.getUint32(0,true)!==0x06054b50)throw new Error('kein Archiv');
 const v=await sicht(e.getUint32(16,true),d.size-22),aus={};
 for(let i=0,p=0;i<e.getUint16(10,true);i++){
  if(v.getUint32(p,true)!==0x02014b50||v.getUint16(p+10,true))throw new Error('fremdes Archiv');
  const g=v.getUint32(p+20,true),n=v.getUint16(p+28,true),x=v.getUint16(p+30,true)+v.getUint16(p+32,true),o=v.getUint32(p+42,true),l=await sicht(o,o+30),a=o+30+l.getUint16(26,true)+l.getUint16(28,true),b=d.slice(a,a+g);
  if(crc(new Uint8Array(await b.arrayBuffer()))!==v.getUint32(p+16,true))throw new Error('beschädigt');
  aus[new TextDecoder().decode(new Uint8Array(v.buffer,p+46,n))]=b;p+=46+n+x}
 return aus}

const Lokal=window.Lokal={
 url:id=>urls[id]||'',
 datei:(id,name)=>new File([dateien[id]],name,{type:dateien[id].type}),
 imSafari:()=>/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode:standalone)').matches,
 letzte(){try{return JSON.parse(localStorage.getItem('stadionalbum-sicherung'))}catch(e){return null}},
 merke(n){try{localStorage.setItem('stadionalbum-sicherung',JSON.stringify({tag:new Date().toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'}),n}))}catch(e){}},
 async packen(){
  const bilder=Object.entries(dateien).map(([id,b])=>({id,typ:b.type,name:`bilder/${id}.${ENDE[b.type]||'bin'}`})),h=new Date();
  const kopf=new Blob([JSON.stringify({app:'stadionalbum',version:1,eintraege:D,bilder})]);
  const z=await zip([['album.json',kopf],...bilder.map(b=>[b.name,dateien[b.id]])]);
  return new File([z],`Stadionalbum-${h.getFullYear()}-${String(h.getMonth()+1).padStart(2,'0')}-${String(h.getDate()).padStart(2,'0')}.zip`,{type:'application/zip'})},
 async lesen(d){
  const f=await entpacken(d),k=JSON.parse(await f['album.json'].text());
  if(k.app!=='stadionalbum'||k.version!==1)throw new Error('fremd');
  const eintraege=Object.entries(k.eintraege).filter(([p,w])=>/^(besuche|stadien|einstellungen)\/[\w-]+$/.test(p)&&w&&typeof w==='object');
  const bilder=k.bilder.map(b=>{if(!f[b.name])throw new Error('unvollständig');return[String(b.id),new Blob([f[b.name]],{type:ENDE[b.typ]?b.typ:'application/octet-stream'})]});
  return{eintraege,bilder,besuche:eintraege.filter(([p])=>p.startsWith('besuche/')).length}},
 async uebernehmen(x){
  await schreib((e,s)=>{for(const[p,w]of x.eintraege)e.put(w,p);for(const[id,b]of x.bilder)s.put(b,id)});
  x.bilder.forEach(([id,b])=>merkBild(id,b));x.eintraege.forEach(([p,w])=>D[p]=w);['besuche','stadien','einstellungen'].forEach(melde);
  await new Promise(r=>setTimeout(r))},
 // true, sobald die Datei übergeben wurde; false, wenn der Teilen-Dialog abgebrochen wurde
 async teilen(datei){
  if(navigator.canShare?.({files:[datei]}))try{await navigator.share({files:[datei]});return true}catch(e){if(e.name==='AbortError')return false;if(e.name!=='NotAllowedError')throw e}
  const a=document.createElement('a'),u=URL.createObjectURL(datei);a.href=u;a.download=datei.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return true}};

// ---------- Bundesliga-Tabelle: frisch von OpenLigaDB, sonst die zuletzt bekannte ----------
const KENN=[['b04','leverkusen'],['scf','freiburg'],['bvb','dortmund'],['fcb','bayern m'],['rbl','leipzig'],['fca','augsburg'],['elv','elversberg'],['sge','eintracht frankfurt'],['tsg','hoffenheim'],['svw','bremen'],['koe','koln'],['m05','mainz'],['vfb','stuttgart'],['hsv','hamburger'],['scp','paderborn'],['s04','schalke'],['fcu','union berlin'],['bmg','monchengladbach'],['stp','pauli'],['fch','heidenheim'],['wob','wolfsburg'],['boc','bochum'],['d98','darmstadt'],['ksv','kiel'],['bsc','hertha'],['h96','hannover'],['f95','dusseldorf'],['fcn','nurnberg'],['fck','kaiserslautern'],['ksc','karlsruher'],['fcm','magdeburg'],['ebs','braunschweig'],['sgf','furth'],['sgd','dresden'],['dsc','bielefeld'],['osn','osnabruck'],['fce','cottbus']];
const glatt=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const PLATZ='stadionalbum-tabelle';let geholt=0;
const setzTab=t=>{if(!Array.isArray(t?.zeilen)||t.zeilen.length!==18||D['tabelle/bl1']?.geprueft>=t.geprueft)return false;D['tabelle/bl1']=t;melde('tabelle');return true};
function ausLiga(roh,jahr){
 const zeilen=roh.map((r,i)=>({pl:i+1,v:KENN.find(k=>glatt(r.teamName).includes(k[1]))?.[0]||r.teamName,name:r.teamName,sp:r.matches,s:r.won,u:r.draw,n:r.lost,t:r.goals,g:r.opponentGoals,p:r.points}));
 const summe=k=>zeilen.reduce((s,z)=>s+z[k],0);
 if(zeilen.length!==18||new Set(zeilen.map(z=>z.v)).size!==18||!zeilen.every(z=>['sp','s','u','n','t','g','p'].every(k=>Number.isInteger(z[k]))&&z.sp===z.s+z.u+z.n)||summe('t')!==summe('g')||!summe('sp'))throw new Error('Tabelle unvollständig');
 return{saison:`${jahr}/${String(jahr+1).slice(2)}`,quelle:'OpenLigaDB',geprueft:new Date().toISOString().slice(0,19)+'Z',zeilen}}
async function holeTabelle(){
 if(Date.now()-geholt<600000)return;geholt=Date.now();
 try{
  const h=new Date(),jahr=h.getFullYear()-(h.getMonth()<6?1:0),r=await fetch(`https://api.openligadb.de/getbltable/bl1/${jahr}`,{signal:AbortSignal.timeout?.(12000),referrerPolicy:'no-referrer'});
  if(!r.ok)throw new Error(r.status);const t=ausLiga(await r.json(),jahr);
  if(setzTab(t))localStorage.setItem(PLATZ,JSON.stringify(t))
 }catch(e){geholt=Date.now()-540000}}
(async()=>{
 try{setzTab(JSON.parse(localStorage.getItem(PLATZ)))}catch(e){}
 try{const r=await fetch('data/tabelle.json');if(r.ok)setzTab(await r.json())}catch(e){}
 holeTabelle()})();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)holeTabelle()});

if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
