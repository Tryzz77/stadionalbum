{
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MON=['Jan.','Feb.','März','Apr.','Mai','Juni','Juli','Aug.','Sept.','Okt.','Nov.','Dez.'],MONL=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],TAG=['So','Mo','Di','Mi','Do','Fr','Sa'];
const WETT=['','Bundesliga','2. Bundesliga','3. Liga','DFB-Pokal'];
const heute=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const teile=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?[+m[1],+m[2],+m[3]]:null};
const datum=(d,lang)=>{const t=teile(d);if(!t)return 'Ohne Datum';return `${lang?TAG[new Date(t[0],t[1]-1,t[2]).getDay()]+', ':''}${t[2]}. ${(lang?MONL:MON)[t[1]-1]} ${t[0]}`};
const saison=d=>{const t=teile(d);if(!t)return 'Ohne Datum';const j=t[1]>=7?t[0]:t[0]-1;return `${j}/${String(j+1).slice(2)}`};
const glatt=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
const NAMEN={};for(const k in VEREINE){NAMEN[glatt(VEREINE[k].name)]=k;NAMEN[glatt(VEREINE[k].kurz)]=k}
const NEUTRAL={farbe:'#2b3238',schrift:'#ffffff',zweit:'#9aa3aa'};
const verein=n=>VEREINE[n]||VEREINE[NAMEN[glatt(n)]]||{name:n||'',kurz:n||'',...NEUTRAL};
const farbe=farbStil;
const neueId=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);

// ---------- Daten ----------
let db=null,assets=null,bereit=false,problem='',demo=false;
let besuche={},orte={},ich={},tab={};
const SP={col:'bl1',jahr:'',filter:'alle'};
const BEISPIEL=[['2025-05-18','15:30','koe','fck','4:0','2:0','koeln','2. Bundesliga'],['2025-05-10','20:30','hsv','ulm','6:1','3:1','hamburg-vps','2. Bundesliga'],['2024-11-30','18:30','bvb','fcb','1:1','1:0','dortmund','Bundesliga','Süd 13','24','Steh',81365,'Erstes Mal auf der Süd. Unfassbar laut.'],['2024-11-09','15:30','stp','fcb','0:1','0:1','hamburg-mill','Bundesliga'],['2024-10-18','20:30','bvb','stp','2:1','1:0','dortmund','Bundesliga','42','11','7'],['2024-10-06','17:30','sge','fcb','3:3','2:2','frankfurt','Bundesliga'],['2024-10-05','15:30','fcu','bvb','2:1','2:0','berlin-union','Bundesliga'],['2024-09-22','17:30','vfb','bvb','5:1','2:0','stuttgart','Bundesliga']].map((a,i)=>({id:'beispiel-'+i,datum:a[0],zeit:a[1],heim:VEREINE[a[2]].name,gast:VEREINE[a[3]].name,tore:a[4],hz:a[5],stadion:a[6],wettbewerb:a[7],block:a[8]||'',reihe:a[9]||'',platz:a[10]||'',zuschauer:a[11]||'',notiz:a[12]||'',fotos:[]}));
let alleM=null,alleQ=null;
const alle=()=>{const q=demo?BEISPIEL:besuche;if(alleQ!==q||!alleM){alleQ=q;alleM=alleBau();ortM={};for(const b of alleM)if(war(b))(ortM[b.stadion]??=[]).push(b)}return alleM};let ortM={};
const alleBau=()=>(demo?BEISPIEL:Object.entries(besuche).map(([id,b])=>({...b,id}))).sort((a,b)=>(b.datum||'').localeCompare(a.datum||'')||(b.zeit||'').localeCompare(a.zeit||''));
const war=b=>!b.datum||b.datum<=heute();
const stadion=id=>{const e=orte[id]||{},s=STADIEN[id];return s?{...s,id,...(e.foto?{foto:e.foto}:{}),frueher:!!e.besucht}:{id,name:e.name||'Unbekanntes Stadion',ort:e.ort||'',form:'flach',verein:'',land:'',plaetze:+e.plaetze||0,x:e.x,y:e.y,foto:e.foto,frueher:!!e.besucht,eigen:true}};
const stadien=()=>[...Object.keys(STADIEN),...Object.keys(orte).filter(k=>!STADIEN[k]&&orte[k].name)];
const inStadion=id=>(alle(),ortM[id]||[]);
const besucht=id=>inStadion(id).length>0||(!demo&&!!orte[id]?.besucht);
const bildVon=id=>{if(demo)return null;const s=stadion(id);if(s.foto)return s.foto;for(const b of inStadion(id))if(b.fotos?.length)return b.fotos[0];return null};
const farbVon=id=>{const s=stadion(id);if(s.verein)return VEREINE[s.verein];const b=inStadion(id)[0];return b?verein(b.heim):NEUTRAL};
const blob=id=>Lokal.url(id);
const img=(f,klein,alt='')=>`<img loading="lazy" alt="${esc(alt)}" src="${blob(klein&&f.t||f.id)}">`;

let spiele=null;
async function baueSpiele(){const r=await fetch('data/spiele.json');if(!r.ok)throw 0;return Ergebnisse.mische(await r.json()).map(a=>{const[d,z,h,g,t,hz,w,e]=a,H=verein(h),G=verein(g);const p=teile(d);return{d,z,h,g,t,hz,w,e,H:H.name,G:G.name,such:glatt(`${H.name} ${H.kurz} ${G.name} ${G.kurz} ${WETT[w]} ${p[2]}.${p[1]}.${p[0]} ${String(p[2]).padStart(2,'0')}.${String(p[1]).padStart(2,'0')}.${p[0]} ${MONL[p[1]-1]}`)}})}
async function ladeSpiele(){return spiele??=await baueSpiele()}
// Neue Ergebnisse holen, eine offene Trefferliste auffrischen und vergangene Besuche ohne Ergebnis ergänzen
async function auffrischen(){try{if(await Ergebnisse.holen()&&spiele)spiele=await baueSpiele();if($('#stand'))$('#stand').innerHTML=stand();if($('#treffer')&&!$('#treffer').hidden)suche();await ergaenze()}catch(e){}}
async function ergaenze(){
 if(!bereit||!db)return;const offen=Object.entries(besuche).filter(([id,b])=>!b.tore&&b.datum&&b.datum<=heute()&&F?.id!==id);if(!offen.length)return;
 await ladeSpiele();const da=[];
 for(const[id,b]of offen){const h=verein(b.heim).name,g=verein(b.gast).name,s=spiele.find(s=>s.t&&s.d===b.datum&&s.H===h&&s.G===g);
  if(s&&besuche[id]===b&&F?.id!==id&&await speicher('besuche',id,{...b,tore:s.t,hz:b.hz||s.hz,zusatz:b.zusatz||s.e||''}))da.push(`${verein(h).kurz} – ${verein(g).kurz} ${s.t}`)}
 if(da.length)sag(da.length>1?`${da.length} Ergebnisse ergänzt.`:`Ergebnis ergänzt: ${da[0]}`)}
const stand=()=>{const t=Ergebnisse.stand(),d=new Date(t);return `Bundesliga, 2. Liga, 3. Liga und DFB-Pokal.${t?` Stand: ${d.getDate()}. ${MON[d.getMonth()]}, ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')} Uhr.`:''}`};
// Endspiele des Pokals: immer in Berlin
const finale=d=>d==='2020-07-04'||/-05-(1[3-9]|2|3)|-06-0[1-7]/.test(d);
function heimStadion(k,d,w){if(w===4&&finale(d))return 'berlin-oly';if(k==='scf'&&d<'2021-10-16')return 'freiburg-alt';if(k==='m05'&&d<'2011-07-01')return 'mainz-alt';if(k==='ssv'&&d<'2015-07-01')return '';return HEIM[k]||''}

// ---------- Rahmen ----------
const roll=(e,ab)=>{app.scrollTop=Math.max(0,e.getBoundingClientRect().top+app.scrollTop-ab)};
let sagT;const sag=t=>{const m=$('#meldung');m.textContent=t;m.classList.add('da');clearTimeout(sagT);sagT=setTimeout(()=>m.classList.remove('da'),4200)};
const fehlertext=e=>({quota_or_state:'Der Speicher ist voll oder gerade nicht verfügbar.',too_large:'Die Datei ist zu groß (höchstens 32 MB).',rate_limited:'Zu viele Anfragen. Bitte kurz warten.',unsupported_type:'Dieses Dateiformat geht nicht. Nimm ein Foto oder ein PDF.'}[e?.code]||'Das hat nicht geklappt. Bitte versuche es noch einmal.');
let jaTun=null;const frag=(t,ja,knopf='Löschen')=>{$('#frage p').textContent=t;$('#frage [data-do=ja]').textContent=knopf;jaTun=ja;$('#frage').showModal()};
// Eigener Verlauf: die Ansicht wechselt sofort, die Adresse zieht nur nach (für die Zurück-Geste)
let wo=location.hash.slice(1)||'tickets',stapel=[],zuletzt=0,richtung='';const stelle={};
const adresse=()=>{zuletzt=Date.now();try{if(location.hash.slice(1)!==wo)location.hash=wo}catch(e){}};
const haupt=h=>['tickets','stadien','karte','zahlen'].includes(h);
const geh=(h,ersetzen)=>{stelle[wo]=app.scrollTop;if(h!==wo&&!ersetzen)stapel.push(wo);richtung=haupt(h)?'':'vor';if(!haupt(h))delete stelle[h];wo=h;zeig();adresse()};
const zurueck=z=>{wo=stapel.pop()||z;richtung='zurueck';zeig();adresse()};
// In ruhigen Momenten die übrigen Zeichnungen vorbereiten, damit beim Scrollen nichts mehr zu rechnen ist
let ruheUhr=0,ruhig=0;app.addEventListener('scroll',()=>{ruhig=performance.now()},{passive:true});document.addEventListener('touchstart',()=>{ruhig=performance.now()},{passive:true});
function vorbereiten(){clearTimeout(ruheUhr);const l=[...new Set(SAMMLUNGEN.flatMap(x=>x.stadien))];const los=()=>{if(performance.now()-ruhig<500||document.hidden||imFormular()){ruheUhr=setTimeout(los,600);return}
 const id=l.shift();if(id===undefined)return;const da=besucht(id);if(!(da&&bildVon(id)))leinwand(id,da);ruheUhr=setTimeout(los,40)};ruheUhr=setTimeout(los,900)}
const NAV=[['tickets','ticket','Tickets'],['stadien','stadion','Stadien'],['eintragen','plus',''],['karte','karte','Karte'],['zahlen','zahlen','Zahlen']];
function nav(w){const n=$('#nav');if(!n.firstChild)n.innerHTML=NAV.map(([h,i,t])=>h==='eintragen'?`<button class="plus" data-geh="${h}" aria-label="Besuch eintragen">${ic(i,28)}</button>`:`<button data-geh="${h}">${ic(i)}${t}</button>`).join('');
 const an={tabelle:'zahlen'}[w]||w;for(const b of n.children)b.dataset.geh===an?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')}
let alt='';
function zeig(){
 const h=wo,[w,...r]=h.split('-'),id=r.join('-');
 alleM=null;const reihen=[...app.querySelectorAll('.reihe')].map(e=>e.scrollLeft);
 document.body.className={karte:'landkarte',eintragen:'voll',bearbeiten:'voll',druck:'voll'}[w]||'';
 nav(w);
 if(!bereit&&!demo){app.innerHTML=`<p class="lade"><img src="logo.svg" alt="" width="96" height="96">${problem?esc(problem):'Dein Album wird geöffnet …'}</p>`;return}
 ({tickets:vTickets,stadien:vStadien,karte:vKarte,zahlen:vZahlen,tabelle:vTabelle,besuch:()=>vBesuch(id),stadion:()=>vStadion(id),eintragen:()=>vForm('',id),bearbeiten:()=>vForm(id),druck:()=>vDruck(id)}[w]||vTickets)();
 // gleiche Ansicht: Stelle und Filterleiste behalten; neue Ansicht: gemerkte Stelle oder oben
 const R=[...app.querySelectorAll('.reihe')];
 if(alt!==h){app.scrollTop=stelle[h]||0;R.forEach(e=>mitteln(e));wechsel(w)}else R.forEach((e,i)=>{e.scrollLeft=reihen[i]||0;mitteln(e,1)});
 richtung='';alt=h;male_lw()
}
const mitteln=(e,sanft)=>{const c=e.querySelector('[aria-pressed=true]');if(c)e.scrollTo({left:c.offsetLeft-(e.clientWidth-c.offsetWidth)/2,behavior:sanft?'smooth':'instant'})};
function wechsel(w){const d=richtung;richtung='';if(!alt||w==='karte'||!app.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 app.animate(d?[{opacity:.3,transform:`translateX(${d==='vor'?28:-28}px)`},{opacity:1,transform:'none'}]:[{opacity:.35},{opacity:1}],{duration:d?200:120,easing:'cubic-bezier(.2,.7,.3,1)'})}
// Zeichnungen in Listen: erst malen, wenn sie in die Nähe des Bildschirms kommen
let warte=new Set(),malt=0;
function einMalen(c){warte.delete(c);const q=leinwand(c.dataset.lw,!!+c.dataset.da).c;q.setAttribute('aria-hidden','true');c.replaceWith(q)}
// Gemalt wird in kleinen Häppchen, eingehängt gesammelt: jedes Einhängen kostet einen Neuaufbau, egal ob eine oder zwanzig Zeichnungen
function weiter(){malt=0;const h=app.clientHeight,l=[...warte].filter(c=>c.isConnected).map(c=>[c,Math.abs(c.getBoundingClientRect().top-h/2)]).sort((a,b)=>a[1]-b[1]);if(!l.length){warte.clear();return}
 const da=c=>lwMerk[lwKey(c.dataset.lw,!!+c.dataset.da)],t=performance.now();for(const[c]of l){if(performance.now()-t>8)break;if(!da(c))leinwand(c.dataset.lw,!!+c.dataset.da)}
 const fertig=l.filter(x=>da(x[0]));if(fertig.length===l.length||fertig.length&&l[0][1]<h*1.1)fertig.forEach(x=>einMalen(x[0]));
 if(warte.size)malt=requestAnimationFrame(weiter)}
// Fertige und sichtbare Zeichnungen sofort einhängen, den Rest danach
function male_lw(){warte.clear();const h=app.clientHeight,l=[...app.querySelectorAll('canvas[data-lw]')].map(c=>[c,c.getBoundingClientRect().top]);
 for(const[c,y]of l)if(y<h&&y>-200||lwMerk[lwKey(c.dataset.lw,!!+c.dataset.da)])einMalen(c);else warte.add(c);if(warte.size&&!malt)malt=requestAnimationFrame(weiter)}
const demoHinweis=()=>demo?`<div class="hinweis"><span>Das sind Beispiele. Sie werden nicht gespeichert.</span><button data-do="demoaus">Beenden</button></div>`:Lokal.imSafari()?`<div class="hinweis"><span>Lege die App zuerst auf deinen Home-Bildschirm: Teilen, dann „Zum Home-Bildschirm“. Was du hier im Browser einträgst, erscheint dort nicht.</span></div>`:'';

// ---------- Tickets ----------
const zeile=b=>{const h=verein(b.heim),g=verein(b.gast),t=teile(b.datum);return `<button class="zeile" data-geh="besuch-${esc(b.id)}" style="${farbe(h)};--g:${g.farbe===h.farbe?g.zweit:g.farbe}"><span class="stub">${t?`<b>${t[2]}</b>${MON[t[1]-1]}`:'?'}</span><span class="mitte"><b>${esc(h.kurz)} – ${esc(g.kurz)}</b><span>${esc(stadion(b.stadion).name)}</span><span>${esc(b.wettbewerb||'')}</span></span><span class="tor eng">${b.tore?esc(b.tore):war(b)?'':'geplant'}</span><span class="gast"></span></button>`};
function karteGross(b,detail){const h=verein(b.heim),g=verein(b.gast),s=stadion(b.stadion),f=b.fotos?.[0];
 return `<div class="oben"><span>${datum(b.datum,1)}</span><span>${esc(detail&&b.zeit?b.zeit+' Uhr':b.wettbewerb)}</span></div><div class="spiel"><div class="eng${/\S{13}/.test(h.kurz+' '+g.kurz)?' klein':''}">${esc(h.kurz)}<br>${esc(g.kurz)}</div><div class="tor eng${b.tore?b.tore.length>4?' lang':'':' wort'}">${b.tore?esc(b.tore):war(b)?'':'Geplant'}</div></div>${f&&!detail?`<div class="foto">${img(f,0,'Dein Foto vom Spiel')}</div>`:`<div class="bau">${zeichnung(b.stadion)}</div>`}`}
function vTickets(){
 const a=alle();
 if(!a.length){app.innerHTML=demoHinweis()+`<div class="kopf"><h1 class="marke"><img src="logo.svg" alt="" width="44" height="44">Mein Stadionalbum</h1></div><div class="karte" style="${farbe({farbe:'#1b2b3a',schrift:'#ffffff',zweit:'#9fb4c6'})}">${muster('start')}<div class="oben"><span>Dein erstes Spiel</span></div><div class="spiel"><div class="eng">Heim<br>Gast</div><div class="tor eng">0:0</div></div><div class="bau">${bau({id:'dortmund'})}</div><div class="kerbe"><div class="riss"></div></div><div class="unten"><span>Suche ein Spiel seit 2010 oder trage es selbst ein.</span></div></div><div style="display:grid;gap:10px;margin-top:14px"><button class="knopf" data-geh="eintragen">Ersten Besuch eintragen</button><button class="knopf leise" data-geh="stadien">Besuchte Stadien ankreuzen</button><button class="knopf leise" data-do="demo">Erst Beispiele ansehen</button></div>`;return}
 const S=[...new Set(a.map(b=>saison(b.datum)))];if(SP.jahr&&!S.includes(SP.jahr))SP.jahr='';
 const l=SP.jahr?a.filter(b=>saison(b.datum)===SP.jahr):a,erst=l.find(war)||l[0];let o='',s0='';
 const nach=l.filter(b=>b!==erst);
 for(const b of nach){const s=war(b)?saison(b.datum):'Demnächst';if(s!==s0){o+=`${s0?'</div>':''}<div class="saison"><h2>${s==='Demnächst'||s==='Ohne Datum'?s:'Saison '+s}</h2><span class="mut kl">${s==='Demnächst'?'':((n=>n+(n===1?' Spiel':' Spiele'))(a.filter(x=>war(x)&&saison(x.datum)===s).length))}</span></div><div class="zeilen">`;s0=s}o+=zeile(b)}
 const s=stadion(erst.stadion),nr=inStadion(erst.stadion).length;
 app.innerHTML=demoHinweis()+`<div class="kopf"><h1 class="marke"><img src="logo.svg" alt="" width="40" height="40">Meine Tickets</h1><span class="mut">${a.filter(war).length} ${a.filter(war).length===1?'Spiel':'Spiele'}</span></div>${S.length>1?`<div class="reihe">${['',...S].map(j=>`<button class="chip" data-do="jahr" data-w="${j}" aria-pressed="${SP.jahr===j}">${j||'Alle'}</button>`).join('')}</div>`:''}<button class="karte" data-geh="besuch-${esc(erst.id)}" style="${farbe(verein(erst.heim))}">${muster(s.name)}${karteGross(erst)}<div class="kerbe"><div class="riss"></div></div><div class="unten"><span><b>${esc(s.name)}</b><br>${esc(s.ort)}</span><span style="text-align:right">${war(erst)?nr===1?'Neues Stadion':nr+' Besuche dort':''}</span></div></button>${o}${s0?'</div>':''}`}

// ---------- Besuch ----------
function vBesuch(id){
 const b=alle().find(x=>x.id===id);if(!b){app.innerHTML=`<div class="leiste"><button class="rund" data-do="zurueck" data-w="tickets" aria-label="Zurück">${ic('zurueck')}</button></div><p>Diesen Besuch gibt es nicht mehr.</p>`;return}
 const h=verein(b.heim),g=verein(b.gast),s=stadion(b.stadion),dort=inStadion(b.stadion).slice().reverse(),nr=dort.findIndex(x=>x.id===id)+1;
 const F=[['Block',b.block],['Reihe',b.reihe],['Platz',b.platz],['Halbzeit',b.hz],['Ende',b.zusatz],['Zuschauer',b.zuschauer?Number(b.zuschauer).toLocaleString('de-DE'):'']].filter(x=>x[1]);
 app.innerHTML=`<div class="leiste"><button class="rund" data-do="zurueck" data-w="tickets" aria-label="Zurück">${ic('zurueck')}</button>${demo?'':`<button class="chip" data-geh="bearbeiten-${esc(id)}">Bearbeiten</button>`}</div>
 <article class="karte" style="${farbe(h)}">${muster(s.name)}${karteGross(b,1)}<div class="kerbe"><div class="riss"></div></div>${F.length?`<div class="fakten">${F.map(([a,c])=>`<div><span>${a}</span><b>${esc(c)}</b></div>`).join('')}</div>`:''}<div class="unten"><span>${esc(h.name)}<br>${esc(g.name)}</span><span style="text-align:right">${esc(b.wettbewerb||'')}</span></div></article>
 ${war(b)?`<button class="knopf leise" style="margin-top:12px" data-geh="druck-${esc(id)}">${ic('karte10',20)}Sammelkarte zum Drucken</button>`:''}
 ${b.fotos?.length?`<section class="block"><h2>Fotos</h2><div class="fotos">${b.fotos.map(f=>`<button data-do="gross" data-w="${esc(f.id)}" aria-label="Foto groß ansehen">${img(f,1)}</button>`).join('')}</div></section>`:''}
 ${b.ticket?`<section class="block"><h2>Ticket</h2>${b.ticket.bild?`<button class="ticketbild" data-do="gross" data-w="${esc(b.ticket.bild)}" aria-label="Ticket groß ansehen"><img alt="Dein Ticket" src="${blob(b.ticket.bild)}"></button>`:''}${b.ticket.pdf?`<button class="knopf leise" style="margin-top:10px" data-do="pdfauf" data-w="${esc(b.ticket.pdf)}">PDF öffnen</button>`:''}</section>`:''}
 ${b.begleitung?`<section class="block"><h2>Mit dabei</h2><p>${esc(b.begleitung)}</p></section>`:''}${b.notiz?`<section class="block"><h2>Notiz</h2><p>${esc(b.notiz)}</p></section>`:''}
 <button class="block" style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:12px" data-geh="stadion-${esc(b.stadion)}"><span><b>${esc(s.name)}</b><br><span class="mut">${[esc(s.ort),nr&&`${s.ort?'dein':'Dein'} ${nr}. Besuch dort`].filter(Boolean).join(', ')}</span></span><span class="mini" style="${farbe(farbVon(b.stadion))}">${zeichnung(b.stadion)}</span></button>
 ${!demo&&(!b.fotos?.length||!b.ticket)?`<button class="knopf leise" style="margin-top:12px" data-geh="bearbeiten-${esc(id)}">${!b.fotos?.length&&!b.ticket?'Fotos und Ticket':b.ticket?'Fotos':'Ticket'} hinzufügen</button>`:''}`}

// ---------- Sammelkarten 10 × 15 cm ----------
let DK=null;
// Zuletzt gewähltes Design je Besuch, für neue Besuche das letzte überhaupt
// Schalker Siege zählen auch nach Elfmeterschießen
const schalkeSieg=b=>{const m=/^(\d+):(\d+)/.exec(b.tore||'');if(!m)return false;let d=m[1]-m[2];if(!d){const e=/(i\.?\s*E|n\.?\s*E|Elf)/i.test(b.zusatz||'')&&/(\d+):(\d+)/.exec(b.zusatz);if(e)d=e[1]-e[2]}return d>0&&verein(b.heim)===VEREINE.s04||d<0&&verein(b.gast)===VEREINE.s04};
const designs=k=>Object.entries(Druck.DESIGNS).filter(([,d])=>!d.nur||d.nur(k));
const wahlDesign={lies(id,k){let m={};try{m=JSON.parse(localStorage.getItem('stadionalbum-karten'))||{}}catch(e){}const d=m[id]||(k.siegNr?'koenigsblau':m.letztes);return designs(k).some(([n])=>n===d)?d:'sammelbild'},
 merke(id,d){try{const m=JSON.parse(localStorage.getItem('stadionalbum-karten'))||{};localStorage.setItem('stadionalbum-karten',JSON.stringify({...m,[id]:d,letztes:d}))}catch(e){}}};
function vDruck(id){
 const b=alle().find(x=>x.id===id);if(!b||!war(b))return vBesuch(id);
 const f=b.fotos||[],s=stadion(b.stadion);
 if(DK?.id!==id)DK={id,art:'',foto:f.length?0:-1,a:{x:.5,y:.5,zoom:1},bild:null,datei:null,lauf:0};
 if(DK.foto>=f.length)DK.foto=f.length-1;
 DK.k={heim:verein(b.heim),gast:verein(b.gast),tore:b.tore||'',tag:datum(b.datum,1)+(b.zeit?`, ${b.zeit} Uhr`:''),datum:datum(b.datum,1).replace(/^\D+, /,''),zeit:b.zeit||'',saison:b.datum?saison(b.datum):'',wettbewerb:b.wettbewerb||'',stadion:s.name,ort:s.ort||'',bau:{...s,id:b.stadion},
  fakten:[['Block',b.block],['Reihe',b.reihe],['Platz',b.platz],['Halbzeit',b.hz],['Ende',b.zusatz],['Zuschauer',b.zuschauer?Number(b.zuschauer).toLocaleString('de-DE'):'']].filter(x=>x[1]).map(([n,w])=>[n,String(w)])};
 const vorher=alle().filter(x=>war(x)&&(x===b||(x.datum+(x.zeit||'')).localeCompare(b.datum+(b.zeit||''))<0));DK.k.nr=vorher.length;DK.k.siegNr=schalkeSieg(b)?vorher.filter(schalkeSieg).length:0;DK.k.auswaerts=verein(b.heim)!==VEREINE.s04;
 if(!designs(DK.k).some(([n])=>n===DK.art))DK.art=wahlDesign.lies(id,DK.k);
 DK.name=`Stadionalbum ${b.datum} ${DK.k.heim.kurz} ${DK.k.gast.kurz}`.replace(/[^\wäöüÄÖÜß -]/g,'')+'.jpg';
 app.innerHTML=`<div class="leiste"><button class="rund" data-do="zurueck" data-w="besuch-${esc(id)}" aria-label="Zurück">${ic('zurueck')}</button></div><h1 style="margin-bottom:14px">Sammelkarte</h1>
 <canvas id="druck" role="img" aria-label="Vorschau der Karte: ${esc(DK.k.heim.kurz)} gegen ${esc(DK.k.gast.kurz)}"></canvas>
 <h2 class="wt">Design</h2><div class="reihe designs">${designs(DK.k).map(([n,d])=>`<button data-do="design" data-w="${n}" aria-pressed="${DK.art===n}"><canvas data-mini="${n}" width="${d.b}" height="${d.h}"></canvas><span>${d.name}</span></button>`).join('')}</div>
 ${f.length?`<h2 class="wt">Foto</h2><div class="wahlfotos">${f.map((x,i)=>`<button data-do="druckfoto" data-w="${i}" aria-pressed="${DK.foto===i}" aria-label="Foto ${i+1}">${img(x,1)}</button>`).join('')}<button data-do="druckfoto" data-w="-1" aria-pressed="${DK.foto<0}">Nur Stadion</button></div>
 <div id="regler"${DK.foto<0?' hidden':''}><label for="dzoom">Foto auf der Karte verschieben, hier vergrößern<input id="dzoom" type="range" min="1" max="3" step="0.02" value="${DK.a.zoom}"></label></div>`:`<p class="mut" style="margin:14px 0 0">Mit einem Foto vom Spiel wird die Karte noch persönlicher. Du kannst es beim Besuch unter „Bearbeiten“ hinzufügen.</p>`}
 <p class="mut kl" style="margin:14px 0 0">Tippe nach „Sichern oder drucken“ auf „Bild sichern“, um die Karte in deinen Fotos abzulegen, oder auf „Drucken“. Das Bild hat genau das Format 10 × 15 cm.</p>
 <button class="knopf" id="druckgeben" data-do="druckgeben">Sichern oder drucken</button>`;
 zieh($('#druck'));mitteln($('.designs'));DK.geladen=druckBild()}
async function druckBild(){const d=DK,b=alle().find(x=>x.id===d.id),n=++d.lauf;d.bild=d.datei=d.fertig=null;clearTimeout(d.uhr);
 try{await Druck.laden();if(d.foto>=0&&b.fotos[d.foto]){const i=new Image();i.src=blob(b.fotos[d.foto].id);await i.decode();if(n!==d.lauf)return;d.bild=i}}catch(e){if(n!==d.lauf)return;d.foto=-1;sag('Das Foto ließ sich nicht laden.');if(DK===d&&$('#druck'))return zeig()}
 if(DK===d&&n===d.lauf){druckMalen();druckMinis()}}
// Beim Schieben grob (grob = 1), in Ruhe scharf. Vorschau sofort, die große Druckdatei erst in Ruhe: so liegt sie beim Tippen schon bereit
function druckMalen(grob){const c=$('#druck'),d=DK;if(!c)return;const D=Druck.DESIGNS[d.art];c.style.setProperty('--r',D.h/D.b);c.style.touchAction=d.bild?'none':'auto';Druck.malen(c,D.b*(grob===1?4:8),d.art,d.k,d.bild,d.a);d.datei=d.fertig=null;clearTimeout(d.uhr);if(grob!==1)d.uhr=setTimeout(()=>druckDatei(d),350);else d.uhr=setTimeout(druckMalen,220)}
// Kleine Vorschauen nacheinander, die sichtbaren zuerst, damit die Seite dabei bedienbar bleibt
let miniLauf=0;function druckMinis(){const n=++miniLauf,R=$('.designs');if(!R)return;const m=R.scrollLeft+R.clientWidth/2,L=[...R.querySelectorAll('[data-mini]')].sort((a,b)=>Math.abs(a.parentNode.offsetLeft-m)-Math.abs(b.parentNode.offsetLeft-m));
 const s=()=>{const c=L.shift();if(!c||n!==miniLauf||!c.isConnected)return;Druck.malen(c,Druck.DESIGNS[c.dataset.mini].b*2.4,c.dataset.mini,DK.k,DK.bild,DK.a);setTimeout(s)};s()}
function druckDatei(d){clearTimeout(d.uhr);if(d.datei)return d.datei;const p=d.datei=Druck.datei(d.art,d.k,d.bild,{...d.a},d.name);p.then(f=>{if(d.datei===p)d.fertig=f},()=>{if(d.datei===p)d.datei=null});return p}
function zieh(c){let p=null,r=0;const D=()=>Druck.DESIGNS[DK.art];
 c.onpointerdown=e=>{if(!DK.bild)return;const q=D().b/c.clientWidth,x=e.offsetX*q,y=e.offsetY*q,[X,Y,B,H]=D().foto;if(x<X||x>X+B||y<Y||y>Y+H)return;p=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(!p||!DK.bild)return;const q=D().b/c.clientWidth,F=D().foto,m=Druck.ausschnitt(DK.bild,DK.a,F),a=DK.a,um=(w,d,frei)=>frei<-.01?Math.min(1,Math.max(0,w+d*q/frei)):w;
  a.x=um(a.x,e.clientX-p[0],F[2]-m.b);a.y=um(a.y,e.clientY-p[1],F[3]-m.h);p=[e.clientX,e.clientY];cancelAnimationFrame(r);r=requestAnimationFrame(()=>druckMalen(1))};
 c.onpointerup=c.onpointercancel=()=>{if(p){cancelAnimationFrame(r);druckMalen();druckMinis()}p=null}}

// ---------- Stadien ----------
const sammlung=()=>SP.col==='meine'?{name:'Meine Stadien',stadien:stadien().filter(besucht)}:SAMMLUNGEN.find(s=>s.id===SP.col);
const sammelChips=()=>`<div class="reihe">${[...SAMMLUNGEN,{id:'meine',name:'Alle meine'}].map(s=>`<button class="chip" data-do="col" data-w="${s.id}" aria-pressed="${SP.col===s.id}">${s.name}</button>`).join('')}</div>`;
const zeichnung=id=>bau({...stadion(id),id});
const lwFeld=(id,da)=>`<canvas data-lw="${esc(id)}" data-da="${da}" width="150" height="108" aria-hidden="true"></canvas>`;
const bildFeld=(id,liste)=>{const f=bildVon(id);return f?img(f,1):`${muster(stadion(id).name)}${liste?lwFeld(id,1):zeichnung(id)}`};
const trenn=n=>n.replace(/([a-zäöüß])(?=[A-ZÄÖÜ]|stadion\b|arena\b)/g,'$1\u00ad'); // Umbruch nur an der Wortfuge
const stadionKachel=id=>{const s=stadion(id),n=inStadion(id).length,da=besucht(id);return `<button class="stadion${da?'':' offen'}" data-geh="stadion-${esc(id)}"><span class="bild" style="${farbe(farbVon(id))}">${da?bildFeld(id,1):lwFeld(id,0)}</span><span class="t"><b>${esc(trenn(s.name))}</b><span>${s.ort?esc(s.ort)+', ':''}${n?n+(n===1?'\u00a0Besuch':'\u00a0Besuche'):da?'früher besucht':'fehlt noch'}</span></span></button>`};
function vStadien(){
 const c=sammlung(),da=c.stadien.filter(besucht),off=c.stadien.filter(k=>!besucht(k)),m=SP.col==='meine';
 app.innerHTML=demoHinweis()+`<div class="kopf"><h1>Stadien</h1></div>${sammelChips()}<div class="stand"><span class="mut">${m?'Insgesamt besucht':esc(c.name+' '+c.saison).replace('Europa bekannte Stadien','Bekannte Stadien in Europa')}</span><span class="eng">${m?da.length:da.length+' von '+c.stadien.length}</span></div>${m?'':`<div class="balken">${c.stadien.map((_,i)=>{const v=da[i]&&farbVon(da[i]);return `<i${v?` style="background:${v.farbe};box-shadow:inset 0 0 0 1px #8886"`:''}></i>`}).join('')}</div>`}
 ${da.length||off.length?`<div class="gitter">${[...da,...off].map(stadionKachel).join('')}</div>`:'<p class="mut">Noch kein Stadion besucht. Tippe in einer Liga auf ein Stadion, um es anzukreuzen.</p>'}
 ${demo?'':`<button class="knopf leise" style="margin-top:16px" data-geh="stadion-neu">Anderes Stadion anlegen</button>`}`}
function vStadion(id){
 const zr=`<div class="leiste"><button class="rund" data-do="zurueck" data-w="stadien" aria-label="Zurück">${ic('zurueck')}</button></div>`;
 if(id==='neu'){app.innerHTML=zr+`<h1 style="margin-bottom:16px">Stadion anlegen</h1><form data-form="stadion"><fieldset><label for="n1">Name<input id="n1" name="name" required maxlength="80"></label><label for="n2">Ort<input id="n2" name="ort" maxlength="60"></label><label for="n3">Plätze (freiwillig)<input id="n3" name="plaetze" inputmode="numeric" pattern="[0-9]*" maxlength="6"></label></fieldset><button class="knopf">Stadion speichern</button></form>`;return}
 const s=stadion(id),l=inStadion(id),da=besucht(id),f=bildVon(id),v=farbVon(id);
 app.innerHTML=zr+`<div class="karte" style="${farbe(v)}">${f?`<button class="foto" style="display:block;width:100%;height:230px;margin:0" data-do="gross" data-w="${esc(f.id)}" aria-label="Bild groß ansehen">${img(f,0,s.name)}</button>`:`${muster(s.name)}<div class="bau weit">${zeichnung(id)}</div>`}<div class="unten" style="padding-top:16px"><span><span class="eng" style="font-size:31px;line-height:1.05">${esc(s.name)}</span><br>${esc(s.ort)}${s.plaetze?`, ${s.plaetze.toLocaleString('de-DE')} Plätze`:''}</span></div></div>
 ${l.length?`<div class="saison"><h2>Deine Besuche</h2><span class="mut kl">${l.length}</span></div><div class="zeilen">${l.map(zeile).join('')}</div>`:`<p class="mut" style="margin:18px 0 4px">${da?'Du warst früher schon hier.':'Hier warst du noch nicht.'}</p>`}
 ${demo?'':`<div style="display:grid;gap:10px;margin-top:16px"><button class="knopf" data-geh="eintragen-${esc(id)}">Besuch hier eintragen</button>${l.length?'':`<button class="knopf leise" data-do="frueher" data-w="${esc(id)}">${da?'Haken entfernen':'Hier war ich früher schon'}</button>`}<span class="knopf leise hoch">${ic('foto',20)}${s.foto?'Stadionbild ändern':'Eigenes Stadionbild wählen'}<input type="file" accept="image/*" data-datei="stadion" data-w="${esc(id)}" aria-label="Stadionbild wählen"></span>${s.x==null?`<button class="knopf leise" data-do="setzen" data-w="${esc(id)}">Auf der Karte platzieren</button>`:''}${s.eigen&&!alle().some(b=>b.stadion===id)?`<button class="knopf warn" data-do="ortweg" data-w="${esc(id)}">Stadion löschen</button>`:''}</div>`}`}

// ---------- Karte ----------
const DE=[606,781,206,262],EU=[290,610,820,740];let sicht=null,wahl='',setzId='';
function vKarte(){
 app.innerHTML=`<div id="land" class="see"><svg aria-hidden="true"><g class="lg">${KARTE.eu.map(d=>`<path d="${d}"/>`).join('')}<path class="naht" d="${LANDKARTE.naht}"/><path class="de" d="${KARTE.de}"/></g><g class="lw"><path class="seen" d="${LANDKARTE.seen}"/><path class="fern" d="${LANDKARTE.fern}"/><path class="bach" d="${LANDKARTE.baeche}"/><path class="fluss" d="${LANDKARTE.fluesse}"/></g><path class="laender" d="${LANDKARTE.laender}"/><path class="rand" d="${KARTE.de}"/></svg><div id="orte" aria-hidden="true"></div><div id="pins" role="group" aria-label="Landkarte mit Stadien"></div><div class="kk"><h1>${setzId?'Tippe auf den Ort':'Karte'}</h1>${setzId?`<p>${esc(stadion(setzId).name)} wird dort gesetzt.</p>`:sammelChips()}</div><div class="kz"><button class="rund txt" data-do="sicht" data-w="${SP.eu?'de':'eu'}">${SP.eu?'Deutschland':'Europa'}</button><button class="rund" style="justify-self:end" data-do="nah" data-w=".6" aria-label="Näher">+</button><button class="rund" style="justify-self:end" data-do="nah" data-w="1.65" aria-label="Weiter weg">−</button></div><div class="kd"></div></div>`;
 const feld=$('#pins');if(!sicht)sicht=[...DE];
 const P=new Map();let bewegt=0;
 const pt=(X,Y)=>{const r=feld.getBoundingClientRect(),m=mass();return[(X-r.left)*m.k+m.x,(Y-r.top)*m.k+m.y]};
 feld.onpointerdown=e=>{cancelAnimationFrame(flug);feld.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===1)bewegt=0};
 feld.onpointermove=e=>{if(!P.has(e.pointerId))return;const v=P.get(e.pointerId),n=[e.clientX,e.clientY];
  if(P.size===1){const dx=n[0]-v[0],dy=n[1]-v[1],k=mass().k;bewegt+=Math.hypot(dx,dy);if(bewegt>6){sicht[0]-=dx*k;sicht[1]-=dy*k}}
  else{ // zwei Finger: der Punkt zwischen den Fingern bleibt unter den Fingern
   const o=[...P.entries()].find(([i])=>i!==e.pointerId)[1],a=Math.hypot(v[0]-o[0],v[1]-o[1]),b=Math.hypot(n[0]-o[0],n[1]-o[1]);bewegt+=9;
   if(a>0&&b>0){zoom(a/b,anker(pt((v[0]+o[0])/2,(v[1]+o[1])/2)));const k=mass().k;sicht[0]-=(n[0]-v[0])/2*k;sicht[1]-=(n[1]-v[1])/2*k}}
  P.set(e.pointerId,n);if(bewegt>6)bewege()};
 feld.onpointerup=feld.onpointercancel=e=>{const klick=P.size===1&&bewegt<=6&&e.type==='pointerup';P.delete(e.pointerId);if(!klick)return;const p=pt(e.clientX,e.clientY);
  if(setzId){const id=setzId;setzId='';speicher('stadien',id,{...orte[id],x:+p[0].toFixed(2),y:+p[1].toFixed(2)}).then(ok=>{if(ok)sag('Stadion ist auf der Karte.');zeig()});return}
  const r=feld.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top;let n='',d0=1;for(const q of pins){const d=Math.hypot(q.px-X,q.py-Y)/Math.max(24,q.t>.5?q.w*.5:0)-(q.da?.1:0);if(d<d0){d0=d;n=q.id}}wahl=n;male()};
 feld.onwheel=e=>{e.preventDefault();cancelAnimationFrame(flug);zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0024),anker(pt(e.clientX,e.clientY)));bewege()};
 pins=[];orteBau();male()}
function mass(){const r=$('#land').getBoundingClientRect(),flach=r.height<520,ob=flach?112:setzId?100:150,un=flach?70:90,k=Math.max(sicht[2]/r.width,sicht[3]/Math.max(120,r.height-ob-un));return{k,x:sicht[0]-(r.width*k-sicht[2])/2,y:sicht[1]-ob*k-((r.height-ob-un)*k-sicht[3])/2,w:r.width*k,h:r.height*k}}
function zoom(f,c){const n=Math.min(1100,Math.max(3.5,sicht[2]*f));f=n/sicht[2];c=c||[sicht[0]+sicht[2]/2,sicht[1]+sicht[3]/2];sicht=[c[0]-(c[0]-sicht[0])*f,c[1]-(c[1]-sicht[1])*f,sicht[2]*f,sicht[3]*f]}
// Liegt beim Zoomen ein Stadion nah an den Fingern, bleibt genau dieses stehen und läuft nicht aus dem Bild
const anker=c=>{const k=mass().k;let n=null,d0=38;for(const q of pins){const d=Math.hypot((q.x-c[0])/k+q.ox,(q.y-c[1])/k+q.oy);if(d<d0){d0=d;n=q}}return n?[n.x,n.y]:c};
let flug=0;function gleite(f){cancelAnimationFrame(flug);if(matchMedia('(prefers-reduced-motion:reduce)').matches){zoom(f);return bewege()}
 let t0=0,war1=0;const z=pins.find(q=>q.id===wahl),c=z?()=>[z.x,z.y]:()=>null,s=t=>{t0=t0||t;const u=Math.min(1,(t-t0)/260),e=1-(1-u)**3;if(!$('#land'))return;zoom(f**(e-war1),c());war1=e;bewege();if(u<1)flug=requestAnimationFrame(s)};flug=requestAnimationFrame(s)}
const pinListe=()=>[...new Set([...sammlung().stadien,...stadien().filter(besucht)])].filter(k=>stadion(k).x!=null);
// Ausgleich, damit jeder Baukörper gleich groß wirkt (Masten, Vorplätze und Schatten zählen beim Bildmaß mit)
const GLEICH={'hoffenheim-alt':1.32,verl:1.3,'koeln-hoehe':1.28,aspach:1.27,jena:1.27,'hannover-eil':1.25,lotte:1.25,oberhausen:1.25,unterhaching:1.25,'freiburg-alt':1.23,gelsenkirchen:1.22,wuerzburg:1.22,elversberg:1.2,wuppertal:1.2,muenster:1.19,'koeln-sued':1.17,meppen:1.17,sandhausen:1.17,schweinfurt:1.16,zwickau:1.16,krefeld:1.14,ulm:1.14,aalen:1.13,duisburg:1.13,'frankfurt-fsv':1.13,freiburg:1.13,sinsheim:1.13,cottbus:1.12,braunschweig:1.1,'hamburg-mill':1.1,heidenheim:1.1,'mainz-alt':1.1,saarbruecken:1.1,augsburg:1.09,darmstadt:1.09,kiel:1.09,offenbach:1.09,leverkusen:1.07,mannheim:1.07,paderborn:1.06,'berlin-oly':1.04,'berlin-union':1.04,fuerth:1.04,halle:1.04,'muenchen-gruen':1.04,wien:1.04,glasgow:.96,'istanbul-fb':.96,muenchen:.96,barcelona:.95,hannover:.95,'istanbul-gs':.95,kaiserslautern:.95,amsterdam:.94,bielefeld:.94,lissabon:.94,'london-spurs':.94,mailand:.94,rotterdam:.94,'hamburg-vps':.93,'london-arsenal':.93,'madrid-real':.93,'manchester-ot':.93,neapel:.93,paris:.93,stuttgart:.93,'manchester-city':.92,'madrid-atl':.91,marseille:.91,porto:.91,turin:.91,leipzig:.9,'london-wembley':.9};
// Stadionzeichnung einmal auf eine Leinwand malen, danach wird sie nur noch verschoben und skaliert
const lwMerk={};
const grau=f=>{const o=/^oklab\(([\d.]+) \S+ [^\s/)]+(.*)\)$/.exec(f);if(o)return`oklab(${o[1]} 0 0${o[2]})`;const m=/^(rgba?|color)\((?:srgb )?([^)]*)\)/.exec(f);if(!m)return f;const[r,g,b,a=1]=m[2].split(/[\s,/]+/).filter(Boolean).map(Number),k=m[1]==='color'?255:1,y=Math.round((r*.3+g*.59+b*.11)*k);return`rgba(${y},${y},${y},${a})`};
const lwFarbe=(id,da)=>da?farbVon(id):{farbe:'#8b949b',schrift:'#fff',zweit:'#b9c0c6'},lwKey=(id,da)=>[id,da?lwFarbe(id,da).farbe:'grau',stadion(id).plaetze].join('|');
function leinwand(id,da){
 const v=lwFarbe(id,da),s=stadion(id),key=lwKey(id,da);if(lwMerk[key])return lwMerk[key];
 const{L,kasten:[x,y,b,t]}=baudaten(s),c=document.createElement('canvas'),q=Math.min(3,devicePixelRatio||1)*150/b,g=c.getContext('2d');
 c.width=Math.ceil(b*q);c.height=Math.ceil(t*q);g.scale(q,q);g.translate(-x,-y);baumalen(g,L,baustil(v,L),da?undefined:grau);
 return lwMerk[key]={c,hoch:t/b}}
const breite=(()=>{const g=document.createElement('canvas').getContext('2d'),m={};return t=>{g.font='650 13px Archivo,Arial,sans-serif';return m[t]??=g.measureText(t).width+3}})();
// Fehlende Stadien treten deckend zurück, damit weder Flüsse noch Nachbarn durchscheinen
const dunkel=matchMedia('(prefers-color-scheme:dark)');dunkel.addEventListener('change',()=>{for(const q of pins){q.c?.remove();q.c=null}if($('#pins'))setze()});
let pins=[],paare=[],ruhe=0,rahmen=0;
// Baut die Punkte neu auf (andere Liste, neue Daten, andere Auswahl)
function male(){
 const feld=$('#pins');if(!feld)return;const vor=Object.fromEntries(pins.map(q=>[q.id,q])),L=pinListe();
 pins=L.map(id=>{const s=stadion(id),da=besucht(id),v=farbVon(id),sig=[da,v.farbe,s.name,s.ort].join('|');let q=vor[id];
  if(!q||q.sig!==sig){q?.el.remove();const el=document.createElement('div');el.className='pin'+(da?' da':'');el.innerHTML=`<i${da?` style="background:${v.farbe}"`:''}>${da?`<u style="background:${v.zweit===v.farbe?v.schrift:v.zweit}"></u>`:''}</i><span></span>`;feld.append(el);q={id,sig,da,el,i:el.firstChild,s:el.lastChild,lage:'',w:0,t:0}}
  delete vor[id];q.x=s.x;q.y=s.y;q.name=s.name;q.ort=s.ort;q.el.classList.toggle('wahl',id===wahl);q.el.style.zIndex=Math.round((da?2000:0)+(1500-s.y));return q});
 for(const k in vor)vor[k].el.remove();
 // Paare, die sich beim Zeichnen berühren können
 paare=[];pins.forEach((a,i)=>{for(let j=0;j<i;j++)if(Math.hypot(a.x-pins[j].x,a.y-pins[j].y)<22)paare.push([a,pins[j]])});
 setze();namen();
const kd=$('.kd'),kz=$('.kz');if(wahl&&stadion(wahl).x!=null){const s=stadion(wahl),n=inStadion(wahl).length;kd.innerHTML=`<div class="zeile" style="${farbe(farbVon(wahl))}"><span class="bild">${bildFeld(wahl)}</span><button class="mitte" data-geh="stadion-${esc(wahl)}"><b>${esc(s.name)}</b><span>${esc(s.ort)}</span><span>${n?n+(n===1?'\u00a0Besuch':'\u00a0Besuche'):besucht(wahl)?'früher besucht':'fehlt noch'}, ansehen</span></button><button data-do="wahlweg" aria-label="Auswahl schließen" style="font-size:26px;text-align:center">×</button></div>`;kz.style.marginBottom='90px'}else{kd.innerHTML='';kz.style.marginBottom=''}}
const bewege=()=>{if(!rahmen)rahmen=requestAnimationFrame(()=>{rahmen=0;if($('#pins'))setze(1)})};
// Verschiebt alles passend zum Ausschnitt. Namen wechseln dabei nie die Seite, sie werden höchstens ausgeblendet
function setze(laeuft){
 sicht[0]=Math.min(1250,Math.max(150,sicht[0]));sicht[1]=Math.min(1450,Math.max(250,sicht[1]));
 const m=mass(),W=m.w/m.k,H=m.h/m.k;$('#land svg').setAttribute('viewBox',`${m.x} ${m.y} ${m.w} ${m.h}`);
 for(const q of pins){q.px=(q.x-m.x)/m.k;q.py=(q.y-m.y)/m.k}
 orteSetzen(m,laeuft);
 // Alle Zeichnungen sind bei gleichem Zoom gleich groß. Wo es eng wird, rücken sie auseinander statt zu schrumpfen
 const S=Math.min(120,44*(.2/m.k)**.56),t=setzId?0:Math.min(1,Math.max(0,(S-41)/6)),da=t===1?1:0;
 for(const q of pins){q.w=S*(GLEICH[q.id]||1);q.t=da}
 for(let n=0;n<24;n++){let ruhig=1;for(const[a,b]of paare){const p=a.da&&b.da?17*(1-t):0,g=(a.w+b.w)/2*t,nx=p+g*.93,ny=p+g*.74;if(!nx)continue;let dx=(a.px-b.px)/nx,dy=(a.py-b.py)/ny,d=Math.hypot(dx,dy);if(d>=.995)continue;ruhig=0;if(d<.001){dx=d=.001;dy=0}const e=(1-d)/2/d;a.px+=dx*e*nx;a.py+=dy*e*ny;b.px-=dx*e*nx;b.py-=dy*e*ny}if(ruhig)break}
 for(const q of pins){
  const sichtbar=q.px>-90&&q.px<W+90&&q.py>-90&&q.py<H+90;
  q.ox=q.px-(q.x-m.x)/m.k;q.oy=q.py-(q.y-m.y)/m.k;q.el.style.transform=`translate(${q.px.toFixed(2)}px,${q.py.toFixed(2)}px)`;q.el.style.visibility=sichtbar?'':'hidden';q.i.style.opacity=1-q.t;
  if(q.t&&sichtbar&&!q.c){const l=leinwand(q.id,q.da);q.c=document.createElement('canvas');q.c.width=l.c.width;q.c.height=l.c.height;const g=q.c.getContext('2d');g.drawImage(l.c,0,0);if(!q.da){g.globalCompositeOperation='source-atop';g.globalAlpha=dunkel.matches?.36:.16;g.fillStyle=dunkel.matches?'#262b2f':'#fff';g.fillRect(0,0,q.c.width,q.c.height)}q.hoch=l.hoch;q.c.style.width='150px';q.el.prepend(q.c)}
  if(q.c){q.c.style.opacity=q.t;q.c.style.transform=`translate(-50%,-50%) scale(${(q.w/150).toFixed(4)})`}
  if(mittig(q.lage))q.s.style.top=oberkante(q,q.lage)}
 if(laeuft){const z=[];for(const q of [...pins].sort((a,b)=>b.da-a.da)){if(!q.lage)continue;const k=kasten(q,q.lage,q.text);const zu=z.some(o=>stoss(k,o))||mittig(q.lage)&&q.t<.4||!mittig(q.lage)&&q.t>.6;q.s.classList.toggle('an',!zu);if(!zu)z.push(k)}clearTimeout(ruhe);ruhe=setTimeout(()=>{if($('#pins'))namen()},170)}
}
const mittig=l=>l==='unten'||l==='ueber',oberkante=(q,l)=>(l==='unten'?q.w*(q.hoch||.7)/2+3:-q.w*(q.hoch||.7)/2-21).toFixed(1)+'px';
const stoss=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const kasten=(q,lage,t)=>{const b=breite(t),y=lage==='unten'?q.py+q.w*(q.hoch||.7)/2+12:lage==='ueber'?q.py-q.w*(q.hoch||.7)/2-12:q.py,x=mittig(lage)?q.px-b/2:lage==='rechts'?q.px+13:q.px-13-b;return[x-1,y-7,x+b+1,y+7]};
// Beschriftung der Landkarte: Bundesländer, Staaten, Städte ohne Stadion, Flüsse und Seen. Sie weichen den Stadien aus.
// Größe des Ausschnitts (Karteneinheiten je Bildpunkt), in der jede Art zu sehen ist
const ORT_VON={land:.13,staat:.16,stadt:0,fluss:.05,wasser:.05},ORT_BIS={land:.9,staat:3.4,stadt:.3,fluss:.34,wasser:.8};
let orte_=[];
function orteBau(){const f=$('#orte');orte_=LANDKARTE.orte.map(([art,name,P])=>{const e=document.createElement('span');e.className=art;e.innerHTML=(art==='stadt'?'<i></i>':'')+esc(name).replace('|','<br>');f.append(e);return{art,name,P,e,p:P[0],an:false}});for(const o of orte_){o.b=o.e.offsetWidth;o.h=o.e.offsetHeight}}
const ortZoom=(o,k)=>k>ORT_VON[o.art]&&k<ORT_BIS[o.art];
const ortKasten=(o,p,m)=>{const x=(p[0]-m.x)/m.k,y=(p[1]-m.y)/m.k;return o.art==='stadt'?[x-4,y-o.h/2,x+o.b+1,y+o.h/2]:[x-o.b/2-2,y-o.h/2-1,x+o.b/2+2,y+o.h/2+1]};
function orteSetzen(m,laeuft){$('#land').dataset.stufe=m.k<.34?'nah':m.k<1?'mitte':'fern';
 for(const o of orte_){if(!o.an)continue;if(laeuft&&!ortZoom(o,m.k)){o.an=false;o.e.classList.remove('an')}const k=ortKasten(o,o.p,m);o.e.style.transform=`translate(${(o.art==='stadt'?k[0]:k[0]+2).toFixed(1)}px,${(o.art==='stadt'?k[1]:k[1]+1).toFixed(1)}px)`}}
// Nur in Ruhe: freie Stellen suchen. Wer schon steht und Platz hat, bleibt stehen
function orteWaehlen(m,W,H,belegt){const Z=belegt.map(b=>b.slice(0,4)),frei=k=>k[0]>4&&k[2]<W-4&&k[1]>4&&k[3]<H-76&&!Z.some(o=>stoss(k,o)),R={staat:0,land:1,wasser:2,fluss:3,stadt:4};
 for(const o of [...orte_].sort((a,b)=>R[a.art]-R[b.art]||b.an-a.an)){let neu=null;
  if(!setzId||o.art!=='fluss')if(ortZoom(o,m.k)&&!(o.art==='stadt'&&pins.some(q=>q.ort===o.name)))for(const p of o.an?[o.p,...o.P]:o.P){const k=ortKasten(o,p,m);if(frei(k)){neu=p;Z.push([k[0]-3,k[1]-2,k[2]+3,k[3]+2]);break}}
  if(neu&&(!o.an||neu!==o.p)&&o.an){o.an=false;o.e.classList.remove('an');clearTimeout(o.t);o.t=setTimeout(()=>{if($('#pins'))namen()},180);continue}
  o.an=!!neu;if(neu)o.p=neu;o.e.classList.toggle('an',o.an)}
 orteSetzen(m)}
// Verteilt die Namen neu, sobald die Karte ruht. Die bisherige Seite hat Vorrang
function namen(){
 const m=mass(),W=m.w/m.k,H=m.h/m.k,nah=m.k<.115,belegt=pins.map(q=>{const r=q.da?9:5.5,b=q.t>.5?q.w*.43:r,h=q.t>.5?q.w*.29:r;return[q.px-b,q.py-h,q.px+b,q.py+h,q]}),orteDa=new Set(),O=$('#pins').getBoundingClientRect();
 for(const e of document.querySelectorAll('.kz button,.kk .chip,.kk h1,.kd .zeile')){const q=e.getBoundingClientRect();belegt.push([q.left-O.left-4,q.top-O.top-2,q.right-O.left+4,q.bottom-O.top+2])}
 const R=[...pins].sort((a,b)=>(b.id===wahl)-(a.id===wahl)||b.da-a.da||!!b.lage-!!a.lage);
 for(const q of R){let neu='',text='';
  if(q.px>-20&&q.px<W+20&&q.py>-20&&q.py<H+20&&(q.da||m.k<.33||q.id===wahl)){
   text=nah||q.t>.5?q.name:q.ort;
   if(nah||q.t>.5||!orteDa.has(text)){const wege=q.t>.5?(q.lage==='ueber'?['ueber','unten']:['unten','ueber']):[...new Set([q.lage==='links'?'links':'rechts','rechts','links'])];
    for(const l of wege){const k=kasten(q,l,text);if(l!==q.lage&&!mittig(l)&&(k[0]<2||k[2]>W-2))continue;if(!belegt.some(o=>o[4]!==q&&stoss(k,o))){neu=l;belegt.push(k);orteDa.add(q.ort);break}}}}
  if(neu===q.lage&&text===q.text||!neu&&!q.lage){if(neu)q.s.classList.add('an');continue}
  const setz=()=>{q.wechsel=0;q.s.textContent=q.text=text;q.lage=neu;q.s.className=neu?neu+' an':'';q.s.style.top=mittig(neu)?oberkante(q,neu):''};
  clearTimeout(q.wechsel);if(q.lage&&q.s.classList.contains('an')){q.s.classList.remove('an');q.wechsel=setTimeout(setz,130)}else setz()}
 orteWaehlen(m,W,H,belegt)}
addEventListener('resize',()=>{if($('#pins')){setze();namen()}});

// ---------- Tabelle ----------
// Wird nach den Spieltagen von außen in tabelle/bl1 geschrieben, die Seite liest nur
const zahlenChips=w=>`<div class="reihe">${[['zahlen','Meine Zahlen'],['tabelle','Bundesliga-Tabelle']].map(([h,t])=>`<button class="chip" data-geh="${h}" aria-pressed="${w===h}">${t}</button>`).join('')}</div>`;
const ZONE=[[4,'cl','Champions League'],[5,'el','Europa League'],[6,'ec','Conference League'],[15,'',''],[16,'re','Relegation'],[18,'ab','Abstieg']];
function vTabelle(){
 const t=tab.bl1,l=Array.isArray(t?.zeilen)?t.zeilen:[],mein=verein(demo?'Borussia Dortmund':ich.verein||'').name;
 const kopf=demoHinweis()+`<div class="kopf"><h1>Zahlen</h1></div>${zahlenChips('tabelle')}`;
 if(!l.length){app.innerHTML=kopf+'<p class="mut">Die Tabelle ist noch nicht da. Sie erscheint nach der nächsten Aktualisierung.</p>';return}
 const sp=l.map(z=>+z.sp||0),max=Math.max(...sp),voll=Math.min(...sp)===max,lokal=x=>{const d=new Date(x);return isNaN(d)?'':`${d.getDate()}. ${MONL[d.getMonth()]}, ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')} Uhr`};
 app.innerHTML=kopf+`<div class="stand"><span class="mut">Bundesliga ${esc(t.saison)}</span><span class="eng">${voll?`${max}. Spieltag`:`${max}. Spieltag läuft`}</span></div>
 <table class="tab"><thead><tr><th scope="col"><span class="nurlese">Platz</span></th><th scope="col">Verein</th><th scope="col"><abbr title="Spiele">Sp.</abbr></th><th scope="col">Tore</th><th scope="col"><abbr title="Tordifferenz">Diff.</abbr></th><th scope="col"><abbr title="Punkte">Pkt.</abbr></th></tr></thead><tbody>${l.map((z,i)=>{const v=verein(z.v),n=x=>+z[x]||0,d=n('t')-n('g'),zo=ZONE.find(q=>i<q[0])||ZONE[3],st=HEIM[z.v];return `<tr class="${zo[1]}${v.name===mein?' mein':''}"><td class="eng">${n('pl')||i+1}</td><td><${st?`button data-geh="stadion-${esc(st)}"`:'span'} class="ver"><i style="background:${v.farbe}"></i><span><b>${esc(v.kurz||z.name)}</b><span class="mut">${n('s')} S, ${n('u')} U, ${n('n')} N</span></span></${st?'button':'span'}></td><td>${n('sp')}</td><td>${n('t')}:${n('g')}</td><td>${d>0?'+'+d:d<0?'−'+-d:0}</td><td class="eng">${n('p')}</td></tr>`}).join('')}</tbody></table>
 <div class="legende">${ZONE.filter(q=>q[1]).map(q=>`<span class="${q[1]}">${q[2]}</span>`).join('')}</div><p class="mut kl">Zuletzt geprüft am ${lokal(t.geprueft)}. Quelle: ${esc(t.quelle)}. Tippe auf einen Verein, um sein Stadion zu sehen.</p>`}

// ---------- Zahlen ----------
function vZahlen(){
 const a=alle().filter(war),mit=a.filter(b=>/^\d+:\d+$/.test(b.tore||'')),z=b=>b.tore.split(':').map(Number),tore=mit.reduce((s,b)=>s+z(b)[0]+z(b)[1],0);
 const zaehl=(l)=>{const m={};for(const k of l)if(k)m[k]=(m[k]||0)+1;return Object.entries(m).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0]))};
 const S=zaehl(a.map(b=>saison(b.datum))).sort((x,y)=>y[0].localeCompare(x[0])),T=zaehl(a.flatMap(b=>[verein(b.heim).name,verein(b.gast).name])).slice(0,6);
 const best=mit.slice().sort((x,y)=>z(y)[0]+z(y)[1]-z(x)[0]-z(x)[1])[0],mein=demo?'Borussia Dortmund':ich.verein||'';let bil='';
 const saule=(n,w,x,v)=>`<div class="saule"><span>${esc(n)}</span><i style="width:${w/x*100}%${v?`;background:${v.farbe};--rand:#8888`:''}"></i><span>${w}</span></div>`;
 if(mein){const n=verein(mein).name,q=[0,0,0];let k=0;for(const b of mit){const[h,g]=z(b),i=verein(b.heim).name===n?h-g:verein(b.gast).name===n?g-h:null;if(i===null)continue;k++;q[i>0?0:i<0?2:1]++}
  const v=verein(mein);bil=k?`<div class="bilanz">${[[q[0],v.farbe,v.schrift],[q[1],'var(--lin)','var(--ink)'],[q[2],'var(--mut)','var(--bg)']].map(([w,f,s])=>w?`<i style="flex:${w};background:${f};color:${s};box-shadow:inset 0 0 0 1px #8884">${w}</i>`:'').join('')}</div><p>${q[0]} ${q[0]===1?'Sieg':'Siege'}, ${q[1]} Unentschieden, ${q[2]} ${q[2]===1?'Niederlage':'Niederlagen'}</p>`:'<p class="mut">Noch kein Spiel mit diesem Verein eingetragen.</p>'}
 app.innerHTML=demoHinweis()+`<div class="kopf"><h1>Zahlen</h1></div>${zahlenChips('zahlen')}<div class="grosszahl">${[[a.length,'Spiele'],[stadien().filter(besucht).length,'Stadien'],[tore,'Tore gesehen'],[mit.length?(tore/mit.length).toLocaleString('de-DE',{maximumFractionDigits:1}):'–','Tore pro Spiel']].map(([n,t])=>`<div><b class="eng">${n}</b>${t}</div>`).join('')}</div>
 ${best?`<div class="saison"><h2>Torreichstes Spiel</h2></div>${zeile(best)}`:''}
 <section class="block"><h2>Bilanz mit deinem Verein</h2>${demo?`<p>${mein}</p>`:`<select id="mein" aria-label="Dein Verein"><option value="">Verein wählen</option>${Object.values(VEREINE).map(v=>v.name).sort((x,y)=>x.localeCompare(y,'de')).map(n=>`<option${n===mein?' selected':''}>${esc(n)}</option>`).join('')}</select>`}${bil}</section>
 ${a.length?`<section class="block"><h2>Spiele pro Saison</h2>${S.map(([k,n])=>saule(k,n,Math.max(...S.map(x=>x[1])))).join('')}</section><section class="block lang"><h2>Am häufigsten gesehen</h2>${T.map(([k,n])=>saule(verein(k).kurz,n,T[0][1],verein(k))).join('')}</section>`:''}
 <section class="block"><h2>Sammlungen</h2>${SAMMLUNGEN.map(s=>`<button class="saule" style="width:100%;min-height:44px;grid-template-columns:118px minmax(0,1fr) 62px" data-do="zucol" data-w="${s.id}"><span>${s.name}</span><span style="background:var(--lin);height:18px;border-radius:2px;overflow:hidden"><i style="width:${s.stadien.filter(besucht).length/s.stadien.length*100}%"></i></span><span>${s.stadien.filter(besucht).length} / ${s.stadien.length}</span></button>`).join('')}</section>${demo?'':vSicherung()}`}

// ---------- Sicherung ----------
let paket=null;
function vSicherung(){const n=Object.keys(besuche).length,l=Lokal.letzte();
 return `<section class="block sicher"><h2>Sicherung</h2><p>Dein Album liegt nur auf diesem Gerät. Sichere es ab und zu in „Dateien“, damit nichts verloren geht. ${l?`Letzte Sicherung: ${l.tag}, mit ${l.n} ${l.n===1?'Besuch':'Besuchen'}.`:'Bisher gibt es keine Sicherung.'}</p>
 ${paket?'<button class="knopf" data-do="sichergeben">Sicherung speichern</button>':`<button class="knopf"${n||Object.keys(orte).length?'':' disabled style="opacity:.45"'} data-do="sicherung">Sicherung erstellen</button>`}
 <span class="knopf leise hoch">Sicherung einspielen<input type="file" data-datei="sicherung" aria-label="Sicherung einspielen"></span></section>`}
async function einspielen(d){let x;try{x=await Lokal.lesen(d)}catch(e){return sag('Das ist keine Sicherung aus dem Stadionalbum.')}
 frag(`Sicherung mit ${x.besuche} ${x.besuche===1?'Besuch':'Besuchen'} und ${x.bilder.length} ${x.bilder.length===1?'Datei':'Dateien'} einspielen? Gleiche Einträge werden ersetzt, alle anderen bleiben erhalten.`,async()=>{try{await Lokal.uebernehmen(x);zeig();sag('Sicherung eingespielt.')}catch(e){sag(fehlertext(e))}},'Einspielen')}

// ---------- Eintragen ----------
let F=null,laeuft=0;
const leer=st=>({start:st||'',id:'',neu:true,datum:'',zeit:'',heim:'',gast:'',t1:'',t2:'',h1:'',h2:'',zusatz:'',wettbewerb:'',wettname:'',stadion:st||'',ortname:'',ort:'',block:'',reihe:'',platz:'',zuschauer:'',begleitung:'',notiz:'',fotos:[],ticket:null,frisch:[],weg:[],offen:!1,suche:st&&stadion(st).verein&&VEREINE[stadion(st).verein].kurz||''});
function vForm(id,st){
 if(demo){demo=false;if(id)return geh('tickets')}
 if(!F||F.id!==(id||'')||(!id&&F.start!==(st||'')&&!(F.geaendert&&!st))){
  if(id){const b=besuche[id];if(!b)return geh('tickets');const[t1,t2]=(b.tore||':').split(':'),[h1,h2]=(b.hz||':').split(':');F={...leer(),...structuredClone(b),id,neu:false,t1,t2,h1,h2,frisch:[],weg:[],offen:true}}else F=leer(st)}
 const f=(n,l,x='')=>`<label for="f-${n}">${l}<input id="f-${n}" name="${n}" value="${esc(F[n])}" ${x}></label>`,z='inputmode="numeric" pattern="[0-9]*" maxlength="2"';
 const W=['Bundesliga','2. Bundesliga','3. Liga','DFB-Pokal','Champions League','Europa League','Conference League','Länderspiel','Regionalliga','Testspiel'];if(F.wettbewerb&&F.wettbewerb!=='+'&&!W.includes(F.wettbewerb))W.push(F.wettbewerb);
 const opt=(a)=>a.map(k=>`<option value="${esc(k)}"${F.stadion===k?' selected':''}>${esc(stadion(k).ort)}: ${esc(stadion(k).name)}</option>`).join(''),sort=a=>a.sort((x,y)=>(stadion(x).ort+stadion(x).name).localeCompare(stadion(y).ort+stadion(y).name,'de')),K=Object.keys(STADIEN),E=stadien().filter(k=>!STADIEN[k]);
 app.innerHTML=`<div class="leiste"><button class="rund" data-do="abbruch" aria-label="Abbrechen">×</button><button class="chip" data-do="sichern" style="background:var(--ink);color:var(--bg)">Speichern</button></div><h1 style="margin-bottom:16px">${id?'Besuch bearbeiten':'Besuch eintragen'}</h1>
 <form data-form="besuch" novalidate>${id?'':`<fieldset><legend>Spiel suchen</legend><label for="suche" style="clear:both">Vereine, Wettbewerb oder Datum<input id="suche" type="search" autocomplete="off" placeholder="z. B. Schalke Pokal 2026" value="${esc(F.suche)}"></label><p class="mut kl" id="stand">${stand()}</p><div class="treffer" id="treffer" hidden></div></fieldset>${F.offen?'':'<button type="button" class="knopf leise" data-do="selbst">Spiel selbst eintragen</button>'}`}
 <div id="felder" style="display:${F.offen?'grid':'none'};gap:14px">
 <fieldset><legend>Spiel</legend><div class="sp2" style="clear:both">${f('datum','Datum','type="date" required')}${f('zeit','Anstoß','type="time"')}</div>${f('heim','Heim','list="vereine" autocomplete="off" required')}${f('gast','Gast','list="vereine" autocomplete="off" required')}<div class="sp2"><div class="feld"><span>Ergebnis</span><div class="sp2">${`<input id="f-t1" name="t1" aria-label="Tore Heim" value="${esc(F.t1)}" ${z}><input id="f-t2" name="t2" aria-label="Tore Gast" value="${esc(F.t2)}" ${z}>`}</div></div><div class="feld"><span>Halbzeit</span><div class="sp2">${`<input id="f-h1" name="h1" aria-label="Halbzeit Heim" value="${esc(F.h1)}" ${z}><input id="f-h2" name="h2" aria-label="Halbzeit Gast" value="${esc(F.h2)}" ${z}>`}</div></div></div><label for="f-wettbewerb">Wettbewerb<select id="f-wettbewerb" name="wettbewerb"><option value="">Bitte wählen</option>${W.map(v=>`<option${F.wettbewerb===v?' selected':''}>${esc(v)}</option>`).join('')}<option value="+"${F.wettbewerb==='+'?' selected':''}>Anderer Wettbewerb</option></select></label><div id="neuwett" ${F.wettbewerb==='+'?'':'hidden'}>${f('wettname','Name des Wettbewerbs','maxlength="40"')}</div>${f('zusatz','Verlängerung oder Elfmeterschießen','placeholder="z. B. n. V. oder i. E. 5:4" maxlength="20"')}</fieldset>
 <fieldset><legend>Stadion und Platz</legend><label for="f-stadion" style="clear:both">Stadion<select id="f-stadion" name="stadion" required><option value="">Bitte wählen</option>${E.length?`<optgroup label="Von dir angelegt">${opt(sort(E))}</optgroup>`:''}<optgroup label="Deutschland">${opt(sort(K.filter(k=>STADIEN[k].land==='DE')))}</optgroup><optgroup label="Europa">${opt(sort(K.filter(k=>STADIEN[k].land!=='DE')))}</optgroup><option value="+"${F.stadion==='+'?' selected':''}>Anderes Stadion</option></select></label><div id="neuort" class="sp2" ${F.stadion==='+'?'':'hidden'} style="${F.stadion==='+'?'':'display:none'}">${f('ortname','Name des Stadions','maxlength="80"')}${f('ort','Ort','maxlength="60"')}</div><div class="sp3">${f('block','Block','maxlength="20"')}${f('reihe','Reihe','maxlength="10"')}${f('platz','Platz','maxlength="12"')}</div>${f('zuschauer','Zuschauer','inputmode="numeric" pattern="[0-9]*" maxlength="6"')}</fieldset>
 <fieldset><legend>Ticket und Fotos</legend><div id="dateien" style="clear:both;display:grid;gap:12px"></div></fieldset>
 <fieldset><legend>Erinnerung</legend><label for="f-begleitung" style="clear:both">Mit wem warst du dort?<input id="f-begleitung" name="begleitung" value="${esc(F.begleitung)}" maxlength="120"></label><label for="f-notiz">Notiz<textarea id="f-notiz" name="notiz" maxlength="3000">${esc(F.notiz)}</textarea></label></fieldset>
 <p class="fehler" id="formfehler" role="alert"></p><button class="knopf">Besuch speichern</button>${id?`<button type="button" class="knopf warn" data-do="besuchweg" data-w="${esc(id)}">Besuch löschen</button>`:''}</div>
 <datalist id="vereine">${Object.values(VEREINE).map(v=>`<option value="${esc(v.name)}">`).join('')}</datalist></form>`;
 dateien();if(!id&&F.suche&&!F.offen)suche()}
function dateien(){const d=$('#dateien');if(!d)return;const t=F.ticket;
 d.innerHTML=`${t?`<div>${t.bild?`<img alt="Dein Ticket" src="${blob(t.bild)}" style="display:block;width:100%;max-height:220px;object-fit:contain;background:var(--bg);border-radius:4px">`:'<p>PDF-Ticket gespeichert</p>'}<button type="button" class="knopf leise" style="margin-top:8px" data-do="ticketweg">Ticket entfernen</button></div>`:`<span class="knopf leise hoch">${ic('ticket',20)}Ticket hinzufügen (Foto oder PDF)<input type="file" accept="image/*,application/pdf" data-datei="ticket" aria-label="Ticket hinzufügen"></span>`}${F.fotos.length?`<div class="fotos">${F.fotos.map((f,i)=>`<div>${img(f,1,'Foto '+(i+1))}<button type="button" class="weg rund" data-do="fotoweg" data-w="${i}" aria-label="Foto ${i+1} entfernen">×</button></div>`).join('')}</div>`:''}<span class="knopf leise hoch">${ic('foto',20)}Fotos hinzufügen<input type="file" accept="image/*" multiple data-datei="fotos" aria-label="Fotos hinzufügen"></span>${laeuft?`<p class="mut" role="status">Wird hochgeladen …</p>`:''}`}
let suchT;
async function suche(){
 const box=$('#treffer'),q=glatt(F.suche).split(/\s+/).filter(Boolean);if(!box)return;if(!q.length||q.join('').length<3){box.hidden=true;return}
 box.hidden=false;try{if(!spiele)box.innerHTML='<p class="mut">Spiele werden geladen …</p>';await ladeSpiele()}catch(e){box.innerHTML='<p>Die Spielliste ließ sich nicht laden. Trage das Spiel unten selbst ein.</p>';return}
 const h=heute(),l=[];for(let i=spiele.length-1;i>=0;i--)if(q.every(w=>spiele[i].such.includes(w)))l.push(i);
 l.sort((a,b)=>(spiele[a].d>h)-(spiele[b].d>h)||(spiele[a].d>h?a-b:b-a));
 const g=l.filter(i=>!F.nur||spiele[i].h===F.nur);
 box.innerHTML=g.slice(0,40).map(i=>{const s=spiele[i];return `<button type="button" data-do="nimm" data-w="${i}"><b>${esc(verein(s.h).kurz)} – ${esc(verein(s.g).kurz)}</b><span class="eng">${s.t||'offen'}</span><span class="mut kl">${datum(s.d,1)}, ${WETT[s.w]}</span></button>`}).join('')||'<p>Kein Spiel gefunden. Trage es unten selbst ein.</p>'}
function nimm(i){const s=spiele[i],[t1,t2]=(s.t||':').split(':'),[h1,h2]=(s.hz||':').split(':');Object.assign(F,{datum:s.d,zeit:s.z,heim:s.H,gast:s.G,t1,t2,h1,h2,zusatz:s.e||'',wettbewerb:WETT[s.w],stadion:heimStadion(s.h,s.d,s.w),offen:true,suche:''});vForm('',F.start);roll($('#felder'),20);sag(s.t?'Übernommen. Bitte kurz prüfen.':'Übernommen. Das Ergebnis fehlt in der Spielliste noch.')}

// Bilder verkleinern und hochladen
async function verkleinern(q,w,h,max,g=.86){const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(q,0,0,c.width,c.height);return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('Bild')),'image/jpeg',g))}
async function bildLaden(d){const u=URL.createObjectURL(d);try{const i=new Image();i.src=u;await i.decode();return i}finally{setTimeout(()=>URL.revokeObjectURL(u),30000)}}
async function hoch(b){const r=await assets.upload(b,{type:b.type});return r.id}
async function fotoHoch(d,max=1800){const i=await bildLaden(d),id=await hoch(await verkleinern(i,i.naturalWidth,i.naturalHeight,max)),t=await hoch(await verkleinern(i,i.naturalWidth,i.naturalHeight,520,.8));return{id,t}}
const skript=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
async function pdfBild(d){const B='pdf/';if(!window.pdfjsLib)await skript(B+'pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=B+'pdf.worker.min.js';const p=await(await pdfjsLib.getDocument({data:await d.arrayBuffer()}).promise).getPage(1),v0=p.getViewport({scale:1}),v=p.getViewport({scale:1800/Math.max(v0.width,v0.height)}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;return verkleinern(c,c.width,c.height,1800,.9)}
async function datei(el){
 const L=[...el.files],art=el.dataset.datei,wid=el.dataset.w;el.value='';if(!L.length)return;if(art==='sicherung')return einspielen(L[0]);
 if(!assets){sag('Bilder lassen sich hier gerade nicht speichern.');return}
 if(art==='stadion'){sag('Bild wird hochgeladen …');try{const f=await fotoHoch(L[0]),a=orte[wid]?.foto;if(await speicher('stadien',wid,{...orte[wid],foto:f})){if(a)loesche([a.id,a.t]);sag('Stadionbild gespeichert.');zeig()}else loesche([f.id,f.t])}catch(e){sag(fehlertext(e))}return}
 const Z=F;laeuft++;dateien();
 try{for(const d of L){
  if(art==='fotos'){const f=await fotoHoch(d);Z.fotos.push(f);Z.frisch.push(f.id,f.t)}
  else if(d.type==='application/pdf'||/\.pdf$/i.test(d.name)){const pdf=await hoch(new Blob([d],{type:'application/pdf'}));Z.frisch.push(pdf);let bild='';try{bild=await hoch(await pdfBild(d));Z.frisch.push(bild)}catch(e){}Z.ticket={pdf,bild}}
  else{const f=await bildLaden(d),bild=await hoch(await verkleinern(f,f.naturalWidth,f.naturalHeight,2200,.9));Z.frisch.push(bild);Z.ticket={bild,pdf:''}}
  if(Z===F)dateien()}}catch(e){sag(fehlertext(e))}
 laeuft--;if(Z===F)dateien();else if(!Z.ok)loesche(Z.frisch)}
const loesche=l=>{for(const i of l)if(i&&assets)assets.delete(i).catch(()=>{})};
async function speicher(c,id,d){if(!db){sag('Der Speicher auf diesem Gerät ist gerade nicht verfügbar. Bitte öffne die App neu.');return false}try{await db.doc(c+'/'+id).set(JSON.parse(JSON.stringify(d)));({besuche,stadien:orte})[c]&&(({besuche,stadien:orte})[c][id]=d);return true}catch(e){sag(fehlertext(e));return false}}
let sichert=false;
async function sichern(){
 if(sichert)return;const m=t=>{const p=$('#formfehler');if(p){p.textContent=t;roll(p,innerHeight/2)}};
 if(!F.offen)return sag('Wähle zuerst ein Spiel oder trage es selbst ein.');
 if(laeuft)return m('Bitte warte, bis alle Bilder hochgeladen sind.');
 if(!F.datum||!F.heim.trim()||!F.gast.trim())return m('Datum, Heim und Gast fehlen noch.');
 if(!F.stadion||F.stadion==='+'&&!F.ortname.trim())return m('Bitte wähle ein Stadion.');
 const erg=(a,b)=>/^\d+$/.test(a)&&/^\d+$/.test(b)?`${+a}:${+b}`:a===''&&b===''||a==null&&b==null?'':null,tore=erg(F.t1||'',F.t2||''),hz=erg(F.h1||'',F.h2||'');
 if(tore===null||hz===null)return m('Beim Ergebnis fehlt eine Zahl.');
 sichert=true;m('');
 try{let st=F.stadion;if(st==='+'){st=neueId();if(!await speicher('stadien',st,{name:F.ortname.trim(),ort:F.ort.trim()}))return;F.stadion=st}
 const id=F.id||neueId(),b={};for(const k of['datum','zeit','wettbewerb','zusatz','block','reihe','platz','begleitung','notiz'])b[k]=(F[k]||'').trim();if(b.wettbewerb==='+')b.wettbewerb=(F.wettname||'').trim();
 Object.assign(b,{heim:verein(F.heim.trim()).name,gast:verein(F.gast.trim()).name,tore,hz,stadion:st,zuschauer:String(F.zuschauer||'').replace(/\D/g,''),fotos:F.fotos,ticket:F.ticket,erstellt:F.erstellt||new Date().toISOString()});
 if(!await speicher('besuche',id,b))return;
 loesche(F.weg);F.ok=true;const neu=F.neu,erst=inStadion(st).length===1&&b.datum<=heute();F=null;stapel=['tickets'];geh('besuch-'+id,1);sag(neu?erst?`Gespeichert. Neues Stadion: ${stadion(st).name}`:'Besuch gespeichert.':'Änderungen gespeichert.')
 }finally{sichert=false}}

// ---------- Bedienung ----------
const TUN={
 demo(){demo=true;SP.jahr='';geh('tickets')},demoaus(){demo=false;geh('tickets')},
 jahr(w){SP.jahr=w;zeig()},col(w){SP.col=w;if($('#land')){wahl='';if(w==='eu'){SP.eu=1;sicht=[...EU]}else if(w!=='meine'&&SP.eu){SP.eu=0;sicht=[...DE]}}zeig()},zucol(w){SP.col=w;geh('stadien')},
 zurueck(w){zurueck(w)},
 gross(w){const d=$('#gross');d.classList.remove('nah');d.querySelector('img').src=blob(w);d.showModal()},zu(){$('#gross').close()},
 nein(){$('#frage').close()},ja(){$('#frage').close();jaTun?.()},
 sicht(w){SP.eu=w==='eu';sicht=[...(SP.eu?EU:DE)];wahl='';zeig()},nah(w){gleite(+w)},wahlweg(){wahl='';male()},
 setzen(w){setzId=w;SP.eu=0;sicht=[...DE];wahl='';geh('karte')},
 async frueher(w){const n=!orte[w]?.besucht;if(await speicher('stadien',w,{...orte[w],besucht:n})){sag(n?'Als besucht markiert.':'Haken entfernt.');zeig()}},
 ortweg(w){frag('Dieses Stadion löschen?',async()=>{try{const f=orte[w]?.foto;await db.doc('stadien/'+w).delete();delete orte[w];if(f)loesche([f.id,f.t]);geh('stadien',1)}catch(e){sag(fehlertext(e))}})},
 besuchweg(w){frag('Diesen Besuch mit Ticket und Fotos löschen?',async()=>{try{const b=besuche[w];await db.doc('besuche/'+w).delete();delete besuche[w];loesche([...(b.fotos||[]).flatMap(f=>[f.id,f.t]),b.ticket?.bild,b.ticket?.pdf,...(F?.frisch||[])]);F=null;stapel=[];geh('tickets',1);sag('Besuch gelöscht.')}catch(e){sag(fehlertext(e))}})},
 selbst(){F.offen=true;vForm('',F.start);roll($('#felder'),20)},
 nimm(w){nimm(+w)},sichern(){sichern()},
 abbruch(){const raus=()=>{const z=F?.id?'besuch-'+F.id:'tickets';if(F)loesche(F.frisch);F=null;zurueck(z)};if(F&&(F.geaendert||F.frisch.length))frag('Eingaben verwerfen?',raus,'Verwerfen');else raus()},
 design(w){DK.art=w;wahlDesign.merke(DK.id,w);for(const b of app.querySelectorAll('.designs button'))b.setAttribute('aria-pressed',b.dataset.w===w);mitteln($('.designs'),1);druckMalen()},
 druckfoto(w){DK.foto=+w;DK.a={x:.5,y:.5,zoom:1};zeig()},
 async druckgeben(){const d=DK;try{if(!d.fertig)sag('Karte wird vorbereitet …');await d.geladen;const f=await druckDatei(d);$('#meldung').classList.remove('da');await Lokal.teilen(f)}catch(e){sag('Die Karte ließ sich nicht sichern. Bitte versuche es noch einmal.')}},
 pdfauf(w){Lokal.teilen(Lokal.datei(w,'Ticket.pdf')).catch(()=>sag('Das PDF ließ sich nicht öffnen.'))},
 async sicherung(){sag('Sicherung wird erstellt …');try{paket=await Lokal.packen();zeig();sag('Fertig. Tippe jetzt auf „Sicherung speichern“.')}catch(e){sag(fehlertext(e))}},
 async sichergeben(){try{if(await Lokal.teilen(paket)){Lokal.merke(Object.keys(besuche).length);paket=null;zeig()}}catch(e){sag('Die Sicherung ließ sich nicht speichern.')}},
 ticketweg(){const t=F.ticket;for(const i of[t.bild,t.pdf])if(i)F.weg.push(i);F.ticket=null;F.geaendert=1;dateien()},
 fotoweg(w){const f=F.fotos.splice(+w,1)[0];F.weg.push(f.id,f.t);F.geaendert=1;dateien()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-geh],[data-do]');if(b){if(b.dataset.geh){if(b.dataset.geh===wo&&b.closest('#nav')){app.scrollTo({top:0,behavior:'smooth'});return}if(F&&!wo.startsWith('bearbeiten')&&!b.dataset.geh.startsWith('eintragen'))F=F.geaendert?F:null;geh(b.dataset.geh)}else TUN[b.dataset.do]?.(b.dataset.w)}else if(e.target.closest('#gross img'))$('#gross').classList.toggle('nah')});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target;if(f.dataset.form==='besuch')sichern();else if(f.dataset.form==='stadion'){const d=Object.fromEntries(new FormData(f)),id=neueId();if(!d.name.trim())return;if(await speicher('stadien',id,{name:d.name.trim(),ort:d.ort.trim(),plaetze:d.plaetze.replace(/\D/g,'')})){sag('Stadion gespeichert.');geh('stadion-'+id,1)}}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='dzoom'){DK.a.zoom=+t.value;return druckMalen(1)}if(t.id==='suche'){F.suche=t.value;clearTimeout(suchT);suchT=setTimeout(suche,160)}else if(F&&t.name&&t.closest('[data-form=besuch]')){F[t.name]=t.value;F.geaendert=1}});
document.addEventListener('change',async e=>{const t=e.target;if(t.dataset.datei)datei(t);
 else if(t.id==='mein'){const v=t.value;if(!db)return sag('Der Speicher auf diesem Gerät ist gerade nicht verfügbar. Bitte öffne die App neu.');try{await db.doc('einstellungen/ich').set({verein:v});ich={verein:v};zeig()}catch(x){sag(fehlertext(x))}}
 else if(t.name==='wettbewerb'&&F)$('#neuwett').hidden=t.value!=='+';
 else if(t.name==='stadion'&&F){const n=$('#neuort'),a=t.value==='+';n.hidden=!a;n.style.display=a?'':'none'}
 else if(t.name==='heim'&&F&&!F.stadion){const k=NAMEN[glatt(t.value)],s=k&&heimStadion(k,F.datum||heute(),0);if(s){F.stadion=s;$('#f-stadion').value=s}}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1)||'tickets';if(h===wo||Date.now()-zuletzt<500)return;stelle[wo]=app.scrollTop;if(stapel.at(-1)===h){stapel.pop();richtung='zurueck'}else stapel.push(wo);wo=h;zeig()});
$('#gross').addEventListener('close',()=>{$('#gross img').removeAttribute('src')});

// ---------- Start ----------
const imFormular=()=>/^(eintragen|bearbeiten|stadion-neu)/.test(wo);
async function start(d){
 if(d){F=d.F||null;Object.assign(SP,d.SP||{});demo=!!d.demo;if(d.wo){wo=d.wo;stapel=d.stapel||[]}}
 zeig();const uhr=setTimeout(()=>{if(!bereit){problem='Das Album lädt länger als sonst. Bitte prüfe deine Verbindung.';zeig()}},10000);
 const U=window.claude?.use?n=>window.claude.use(n).catch(()=>null):async()=>null;
 U('assets').then(a=>{assets=a});db=await U('db');
 if(!db){clearTimeout(uhr);problem='';bereit=true;zeig();if(!demo)sag('Der Speicher auf diesem Gerät ist gerade nicht verfügbar. Bitte öffne die App neu.');return}
 const da={};const fertig=k=>{da[k]=1;if(da.b&&da.s&&da.e){const erst=!bereit;bereit=true;clearTimeout(uhr);problem='';if(erst||!imFormular()&&!$('#land')&&!document.activeElement?.matches('select'))zeig();else if($('#land'))male();if(erst){vorbereiten();setTimeout(auffrischen,1500)}}};
 const lies=(c,k,setz)=>db.collection(c).onSnapshot(s=>{if(s.metadata?.fromCache&&!s.docs.length)return;const m={};for(const x of s.docs)m[x.id]=x.data();setz(m);fertig(k)},()=>{problem='Dein Album ließ sich nicht laden. Bitte öffne die Seite neu.';if(!bereit)zeig()});
 lies('besuche','b',m=>besuche=m);lies('stadien','s',m=>orte={...m});lies('einstellungen','e',m=>ich=m.ich||{});
 db.collection('tabelle').onSnapshot(s=>{if(s.metadata?.fromCache&&!s.docs.length)return;tab={};for(const x of s.docs)tab[x.id]=x.data();if(bereit&&wo==='tabelle')zeig()},()=>{})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)auffrischen()});addEventListener('online',auffrischen);
const hot=window.claude?.hot;hot?.snapshot?.(()=>({F,SP,demo,wo,stapel}));
if(hot?.ready)hot.ready(start);else start(hot?.data);
}
