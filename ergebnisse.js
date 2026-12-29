/* Neue Spiele und Ergebnisse der laufenden Saison: kostenlos und ohne Anmeldung von OpenLigaDB.
   Gesendet werden nur Liga und Saison. Ohne Netz gilt der zuletzt geholte Stand, sonst data/spiele.json. */
(()=>{
'use strict';
const LIGA={1:'bl1',2:'bl2',3:'bl3',4:'dfb'},ERSTE=2026,PLATZ='stadionalbum-ergebnisse',MIN=60000,TAG=864e5;
// Schreibweisen von OpenLigaDB, die anders heißen als in daten.js (erzeugt mit stadion-app-werkzeug/pokal.py)
const ANDERS={"1. FC Heidenheim 1846":"fch","1899 Hoffenheim":"tsg","1899 Hoffenheim II":"tsg2","Bayer Leverkusen":"b04","Bayern München":"fcb","Bayern München II":"fcb2","Bor. M'gladbach":"bmg","Bor. Mönchengladbach":"bmg","DSC Arminia Bielefeld":"dsc","Eintracht Celle":"MTV Eintracht Celle","F.C. Hansa Rostock":"han","FC Energie Cottbus":"fce","FC Erzgebirge Aue":"aue","FC Hansa Rostock":"han","FC Oberneuland 1948":"FC Oberneuland","FC Rot-Weiß Koblenz":"Rot-Weiß Koblenz","FC St. Pauli 1910":"stp","FSV Union Fürstenwalde":"Union Fürstenwalde","Hertha BSC Berlin":"bsc","MSV Duisburg 02":"msv","SC Preußen 06 Münster":"scpr","SC Preußen Münster":"scpr","SC Wiedenbrück 2000":"SC Wiedenbrück","SG Dynamo Dresden":"sgd","SSV Jahn Regensburg":"ssv","SSV Jeddeloh":"SSV Jeddeloh II","SV Sandhausen 1916":"svs","SV Waldhof Mannheim":"svwm","SpVgg Greuther Fürth 1903":"sgf","SpVgg Oberfranken Bayreuth":"SpVgg Bayreuth","TSG 1899 Hoffenheim II":"tsg2","TSG Hoffenheim":"tsg","TSV Steinbach":"TSV Steinbach Haiger","Teutonia Ottensen":"FC Teutonia 05","TuS RW Koblenz":"Rot-Weiß Koblenz","VSG Altglienicke Berlin":"VSG Altglienicke","VfB 1921 Krieschow":"VfB Krieschow","VfL Bochum 1848":"boc","Werder Bremen":"svw"};
const glatt=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const ID={};for(const k in VEREINE){ID[glatt(VEREINE[k].name)]=k;ID[glatt(VEREINE[k].kurz)]=k}for(const n in ANDERS)ID[glatt(n)]=ANDERS[n];
let D={};try{D=JSON.parse(localStorage.getItem(PLATZ))||{}}catch(e){}
const saison=(d=new Date())=>d.getFullYear()-(d.getMonth()<6?1:0);
const beginn=r=>{const[j,m,t]=r[0].split('-'),[h,n]=(r[1]||'15:30').split(':');return+new Date(j,m-1,t,h,n)};
// Ein Spiel der Schnittstelle als Zeile wie in data/spiele.json: [Datum, Zeit, Heim, Gast, Tore, Halbzeit, Wettbewerb, Zusatz]
function zeile(m,w){
 const z=/^(\d{4}-\d\d-\d\d)T(\d\d:\d\d)/.exec(m?.matchDateTime||''),n=[m?.team1?.teamName,m?.team2?.teamName];
 if(!z||!n.every(x=>typeof x==='string'&&x.trim()&&x.length<80&&!/^(noch )?offen\b|unbekannt|sieger |\btbd\b/i.test(x)))return null;
 const[h,g]=n.map(x=>ID[glatt(x.trim())]||x.trim()),R={};
 if(m.matchIsFinished)for(const r of m.matchResults||[]){const a=r.pointsTeam1,b=r.pointsTeam2;if([a,b].every(x=>Number.isInteger(x)&&x>=0&&x<100))R[/halb/i.test(r.resultName)?'h':/elf/i.test(r.resultName)?'e':/verl/i.test(r.resultName)?'v':'z']=[a,b]}
 const t=R.v||R.z;let x='';
 if(t&&R.e){let e=[R.e[0]-t[0],R.e[1]-t[1]];if(e[0]<0||e[1]<0)e=R.e;x='i. E. '+e.join(':')} // dort zählen die Tore aus dem Spiel mit
 else if(t&&R.v)x='n. V.';
 return[z[1],z[2],h,g,t?t.join(':'):'',t&&R.h?R.h.join(':'):'',+w,x]}
const fertig=r=>r.length>50&&r.every(x=>x[4]);
function faellig(k,jahr){
 const s=D[k],jetzt=Date.now();if(!s)return true;const alt=jetzt-s.t;if(alt<0)return true;if(alt<10*MIN)return false;
 if(jahr<saison()&&fertig(s.r))return false;
 return alt>TAG||s.r.some(r=>{if(r[4])return false;const v=jetzt-beginn(r);return v>105*MIN&&v<7*TAG})}
let laeuft=null,fehlt=0;
async function lade(){
 let neu=false;
 for(let j=saison();j>=ERSTE;j--)for(const w in LIGA){
  const k=LIGA[w]+'-'+j;if(!faellig(k,j))continue;
  const a=await fetch(`https://api.openligadb.de/getmatchdata/${LIGA[w]}/${j}`,{signal:AbortSignal.timeout?.(25000),referrerPolicy:'no-referrer'});
  if(!a.ok)throw new Error(a.status);const roh=await a.json();if(!Array.isArray(roh))throw new Error('Antwort');
  const r=roh.map(m=>zeile(m,w)).filter(Boolean),vor=D[k]?.r||[];
  // Eine deutlich kürzere Antwort als zuletzt ist unvollständig: dann bleibt der alte Stand
  const gut=r.length>=vor.length*.9?r:vor;if(JSON.stringify(gut)!==JSON.stringify(vor))neu=true;
  D[k]={t:Date.now(),r:gut};try{localStorage.setItem(PLATZ,JSON.stringify(D))}catch(e){}}
 return neu}
window.Ergebnisse={
 // true, wenn etwas Neues dabei war. Nach einem Fehler frühestens in einer Minute wieder
 holen(){if(laeuft)return laeuft;if(Date.now()-fehlt<MIN)return Promise.resolve(false);
  const vor=JSON.stringify(Object.values(D).map(s=>s.r));
  return laeuft=lade().catch(()=>{fehlt=Date.now();return JSON.stringify(Object.values(D).map(s=>s.r))!==vor}).finally(()=>{laeuft=null})},
 // Ganze Saisons ersetzen, sobald sie geholt sind
 mische(liste){
  const da={};for(const s of Object.values(D))for(const r of s.r)(da[r[6]+'-'+saison(new Date(beginn(r)))]??=[]).push(r);
  if(!Object.keys(da).length)return liste;
  const art=r=>r[6]+'-'+(r[0].slice(0,4)-(r[0].slice(5,7)<'07')),bekannt={};
  const rest=liste.filter(r=>{const k=art(r);if(!da[k])return true;if(r[4])bekannt[k+r[2]+'|'+r[3]]=r;return false});
  for(const k in da)for(const r of da[k]){const n=k+r[2]+'|'+r[3];rest.push(!r[4]&&bekannt[n]||r);delete bekannt[n]}
  rest.push(...Object.values(bekannt));
  return rest.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)},
 stand(){const t=Object.entries(D).filter(([k])=>k.endsWith('-'+saison())).map(([,s])=>s.t);return t.length?Math.min(...t):0}};
})();
