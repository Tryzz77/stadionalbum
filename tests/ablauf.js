/* Ablauftest im Browser: node tests/ablauf.js [Ordner für Bildschirmfotos]
   Braucht Playwright; CHROME kann auf eine vorhandene Chrome-Datei zeigen. */
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');const http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert');
const R=path.join(__dirname,'..'),AUS=process.argv[2],P='/stadionalbum/',TMP=fs.mkdtempSync(os.tmpdir()+'/album-');
const ART={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(R,u===P?'index.html':u.slice(P.length));if(!u.startsWith(P)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ART[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
const TEAMS=[['Bayer 04 Leverkusen',10,1,3],['SC Freiburg',9,3,2],['Borussia Dortmund',9,3,2],['FC Bayern München',8,5,1],['RB Leipzig',8,1,5],['FC Augsburg',6,3,5],['SV 07 Elversberg',6,2,6],['Eintracht Frankfurt',5,5,4],['SV Werder Bremen',5,4,5],['TSG Hoffenheim',5,4,5],['1. FC Köln',4,5,5],['1. FSV Mainz 05',4,5,5],['VfB Stuttgart',4,5,5],['Hamburger SV',4,5,5],['SC Paderborn 07',3,4,7],['FC Schalke 04',3,4,7],['1. FC Union Berlin',1,4,9],['Borussia Mönchengladbach',1,3,10]];
const LIGA=TEAMS.map(([teamName,won,draw,lost])=>({teamName,won,draw,lost,matches:14,points:won*3+draw,goals:20,opponentGoals:20}));
// Pokalspiel von gestern, Schalke gewinnt im Elfmeterschießen (OpenLigaDB zählt die Tore aus dem Spiel mit)
const g=new Date(Date.now()-864e5),GESTERN=`${g.getFullYear()}-${String(g.getMonth()+1).padStart(2,'0')}-${String(g.getDate()).padStart(2,'0')}`;let anfragen=0;
const SPIELE=u=>{anfragen++;const E=(resultName,pointsTeam1,pointsTeam2)=>({resultName,pointsTeam1,pointsTeam2});return u.includes('/dfb/')?[{matchDateTime:GESTERN+'T20:45:00',matchIsFinished:true,team1:{teamName:'SV Testdorf'},team2:{teamName:'FC Schalke 04'},matchResults:[E('Halbzeit',0,1),E('Endergebnis',1,1),E('Verlängerung',2,2),E('Elfmeterschießen',5,6)]}]:u.includes('/bl1/')?[{matchDateTime:GESTERN+'T15:30:00',matchIsFinished:true,team1:{teamName:'TSG Hoffenheim'},team2:{teamName:'SV Testgast'},matchResults:[E('Endergebnis',3,0)]}]:[]};
(async()=>{await new Promise(f=>srv.listen(0,f));const URL_=`http://localhost:${srv.address().port}${P}`;
const b=await chromium.launch({executablePath:process.env.CHROME||undefined}),err=[];
const neu=async(x={})=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,acceptDownloads:true,...x});await c.addInitScript(()=>{navigator.share=undefined;navigator.canShare=undefined});await c.route('https://api.openligadb.de/**',r=>r.fulfill({json:/getmatchdata/.test(r.request().url())?SPIELE(r.request().url()):LIGA,headers:{'access-control-allow-origin':'*'}}));const p=await c.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>err.push(e.stack));p.on('console',m=>m.type()==='error'&&err.push(m.text()+' '+m.location().url));p.on('request',q=>{if(/^http/.test(q.url())&&!q.url().startsWith(URL_)&&!q.url().includes('openligadb'))err.push('fremde Anfrage '+q.url())});return[c,p]};
const foto=async(p,n)=>{await p.waitForTimeout(400);if(AUS)await p.screenshot({path:path.join(AUS,n+'.png')})};
const bilder=p=>p.$$eval('#app article img, .fotos img, .ticketbild img',a=>Promise.all(a.map(async i=>{i.loading='eager';await i.decode();return i.naturalWidth})));
const[c,p]=await neu();
await p.goto(URL_);await p.waitForSelector('.knopf');await foto(p,'1-leer');
// Besuch mit zwei Fotos und PDF-Ticket
const png=path.join(R,'icons/icon-512.png'),pdf=TMP+'/ticket.pdf';{const q=await b.newPage();await q.setContent('<h1>Ticket Block 13</h1>');fs.writeFileSync(pdf,await q.pdf({width:'400px',height:'200px'}));await q.close()}
await p.click('.plus');await p.fill('#suche','schalke dortmund 2022');await p.waitForSelector('.treffer button');await p.click('.treffer button >> nth=0');
await p.setInputFiles('[data-datei=fotos]',[png,path.join(R,'icons/icon-192.png')]);await p.waitForFunction(()=>document.querySelectorAll('#dateien .fotos>div').length===2);
await p.setInputFiles('[data-datei=ticket]',pdf);await p.waitForSelector('#dateien img[alt="Dein Ticket"]');
await p.fill('#f-block','13');await p.click('form .knopf:has-text("Besuch speichern")');await p.waitForSelector('article');await foto(p,'2-besuch');
await p.reload();await p.waitForSelector('article');let l=await bilder(p);assert(l.length>=3&&l.every(w=>w>0),'Bilder nach Neuladen '+l);
let[d]=await Promise.all([p.waitForEvent('download'),p.click('[data-do=pdfauf]')]);assert.equal(fs.readFileSync(await d.path()).subarray(0,4).toString(),'%PDF');
// Sammelkarte: Foto verschieben, vergrößern, Datei in 10 x 15 cm
await p.click('text=Sammelkarte zum Drucken');await p.waitForSelector('.wahlfotos');await p.waitForTimeout(700);
const punkt=()=>p.$eval('#druck',c=>c.toDataURL().length),v0=await punkt();await p.fill('#dzoom','2');const k0=await p.locator('#druck').boundingBox();await p.mouse.move(k0.x+100,k0.y+60);await p.mouse.down();await p.mouse.move(k0.x+140,k0.y+90,{steps:4});await p.mouse.up();await p.waitForTimeout(100);assert.notEqual(await punkt(),v0);
for(const[art,B,H]of[['ticket',2400,3600],['plakat',2400,3600],['eintritt',3600,2400],['abzug',2400,3600],['sammelbild',2400,3600],...['holo','gold','trikot','flutlicht','regennacht','bauplan','retro'].map(n=>[n,2400,3600])]){await p.click(`[data-w=${art}]`);[d]=await Promise.all([p.waitForEvent('download'),p.click('#druckgeben')]);const j=fs.readFileSync(await d.path());assert.equal(j.readUInt16BE(0),0xFFD8);assert.equal(j.readUInt16BE(14),610);let i=2;while(j[i+1]!==0xC0)i+=2+j.readUInt16BE(i+2);assert.deepEqual([j.readUInt16BE(i+7),j.readUInt16BE(i+5)],[B,H],art)}
await foto(p,'7-karte');await p.click('[data-w=eintritt]');await foto(p,'8-quer');await p.reload();await p.waitForSelector('[data-w=eintritt][aria-pressed=true]');await p.click('[data-do=zurueck]');await p.waitForSelector('article');
// Tabelle
await p.click('#nav [data-geh=zahlen]');await p.click('text=Bundesliga-Tabelle');await p.waitForFunction(()=>/OpenLigaDB/.test(document.querySelector('#app').textContent));assert.equal(await p.$$eval('.tab tbody tr',a=>a.length),18);await foto(p,'3-tabelle');
// Sicherung erstellen
await p.click('#nav [data-geh=zahlen]');await p.click('[data-do=zahlen], .chip:has-text("Meine")').catch(()=>{});if(!await p.$('[data-do=sicherung]')){await p.goto(URL_+'#zahlen');await p.reload()}
await p.click('[data-do=sicherung]');await p.waitForSelector('[data-do=sichergeben]');[d]=await Promise.all([p.waitForEvent('download'),p.click('[data-do=sichergeben]')]);
const zip=TMP+'/'+d.suggestedFilename();await d.saveAs(zip);await p.waitForSelector('text=Letzte Sicherung');await p.locator('.sicher').scrollIntoViewIfNeeded();await p.waitForTimeout(4500);await foto(p,'4-sicherung');
// Offline
await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>navigator.serviceWorker.controller);await c.setOffline(true);const vorher=err.length;await p.goto(URL_+'#tickets');await p.reload();await p.waitForSelector('.karte,.zeile');assert(await p.evaluate(()=>document.fonts.load('16px Archivo').then(f=>f.length)));err.length=vorher;await c.setOffline(false);
// Sicherung auf einem anderen Gerät einspielen
const[c2,q]=await neu({colorScheme:'dark'});await q.goto(URL_+'#zahlen');await q.waitForSelector('.sicher');
await q.setInputFiles('[data-datei=sicherung]',png);await q.waitForSelector('#meldung.da:has-text("keine Sicherung")');
await q.setInputFiles('[data-datei=sicherung]',zip);await q.waitForSelector('#frage[open]');await foto(q,'5-einspielen');await q.click('[data-do=ja]');await q.waitForSelector('#meldung.da:has-text("eingespielt")');
await q.goto(URL_+'#tickets');await q.reload();await q.click('.karte,.zeile');await q.waitForSelector('article');l=await bilder(q);assert(l.length>=3&&l.every(w=>w>0),'Bilder nach Einspielen '+l);
// Löschen räumt auch die Bilder weg
await q.click('text=Bearbeiten');await q.click('text=Besuch löschen');await q.click('[data-do=ja]');await q.waitForTimeout(400);
assert.deepEqual(await q.evaluate(()=>new Promise(f=>{const o=indexedDB.open('stadionalbum');o.onsuccess=()=>{const t=o.result.transaction(['eintraege','bilder']),a=t.objectStore('eintraege').count(),z=t.objectStore('bilder').count();t.oncomplete=()=>f([a.result,z.result])}})),[0,0]);
// Pokalspiel ohne Ergebnis selbst eintragen: nach dem Neuladen steht das Ergebnis da, die Suche findet es ebenfalls
const[,k]=await neu();await k.goto(URL_+'#eintragen');await k.click('[data-do=selbst]');await k.fill('#f-datum',GESTERN);await k.fill('#f-heim','SV Testdorf');await k.fill('#f-gast','FC Schalke 04');await k.selectOption('#f-wettbewerb','DFB-Pokal');await k.selectOption('#f-stadion','dresden');await foto(k,'9-pokal');
await k.evaluate(()=>localStorage.removeItem('stadionalbum-ergebnisse'));await k.click('form .knopf:has-text("Besuch speichern")');await k.waitForSelector('article');await k.reload();await k.waitForSelector('#meldung.da:has-text("Ergebnis ergänzt")');await k.waitForFunction(()=>/2:2/.test(document.querySelector('article').textContent)&&/i\. E\. 3:4/.test(document.querySelector('#app').textContent));await foto(k,'10-ergaenzt');
const vorAnfragen=anfragen;await k.reload();await k.waitForTimeout(2500);assert.equal(anfragen,vorAnfragen,'unnötig nachgeladen');
await k.click('text=Sammelkarte zum Drucken');await k.waitForSelector('[data-w=blau][aria-pressed=true],.designs [aria-pressed=true]:has-text("Königsblau")');
for(const[q,wo]of[['dresden schalke pokal','2:0'],['pokal bayern stuttgart 23.5.2026',''],['testdorf','2:2'],['hoffenheim testgast','3:0']]){await k.waitForTimeout(600);await k.goto(URL_+'#tickets');await k.waitForSelector('#nav .plus:visible');await k.click('.plus');await k.fill('#suche',q);await k.waitForFunction(w=>document.querySelector('.treffer button')?.textContent.includes(w),wo);if(q[0]==='d'){await foto(k,'11-suche');await k.click('.treffer button');assert.deepEqual(await k.$$eval('#f-datum,#f-wettbewerb,#f-stadion,#f-t1,#f-t2',a=>a.map(x=>x.value)),['2026-10-28','2','0','DFB-Pokal','dresden']);await k.click('[data-do=abbruch]')}else if(q[0]==='p'){await k.click('.treffer button');assert.equal(await k.inputValue('#f-stadion'),'berlin-oly');await k.click('[data-do=abbruch]')}if(await k.$('#frage[open]'))await k.click('[data-do=ja]')}
// Hinweis im Browser des iPhones
const[,s]=await neu({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari'});await s.goto(URL_);await s.waitForSelector('.hinweis:has-text("Home-Bildschirm")');await foto(s,'6-safari');
assert.deepEqual(err,[]);console.log('Alles in Ordnung.',zip);await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
