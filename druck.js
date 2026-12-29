/* Sammelkarten 10 × 15 cm: Foto, Ticket und Spielinfos in einem druckfertigen Bild, in fünf Designs, sieben weitere in edition.js. Alle Maße in Millimetern. */
const Druck=(()=>{
const PX=24; // 24 Pixel je mm, das sind 610 dpi
const ENG="'Archivo Schmal'",NORMAL='Archivo',ERSATZ=",'Helvetica Neue',Arial,sans-serif";
const laden=()=>Promise.all([`680 20px ${ENG}`,`600 20px ${NORMAL}`,`450 20px ${NORMAL}`,"800 20px 'Archivo Breit'",'20px Caprasimo'].map(f=>document.fonts.load(f,'Äg0:')));
const schrift=(g,gr,fett,eng)=>{g.font=`${fett} ${gr}px ${eng?ENG:NORMAL}${ERSATZ}`};
// Schreibt Text und verkleinert ihn, bis er in die Breite passt; gibt die Breite zurück. lage: links, rechts oder mitte
function text(g,t,x,y,gr,{breite=999,fett=600,eng=false,lage='links',deck=1}={}){
 schrift(g,gr,fett,eng);let w=g.measureText(t).width;if(w>breite){schrift(g,gr*breite/w,fett,eng);w=breite}
 g.globalAlpha=deck;g.textAlign={links:'left',rechts:'right',mitte:'center'}[lage];g.textBaseline='alphabetic';g.fillText(t,x,y);g.globalAlpha=1;return w}
const E=o=>({eng:true,fett:680,...o});
// Zwei Vereinsnamen untereinander in gemeinsamer Größe
function vereine(g,k,x,y1,y2,gr,breite,lage){schrift(g,gr,680,true);const w=Math.max(g.measureText(k.heim.kurz).width,g.measureText(k.gast.kurz).width),n=gr*Math.min(1,breite/w);text(g,k.heim.kurz,x,y1,n,E({lage}));text(g,k.gast.kurz,x,y2,n,E({lage}))}
function zeichnung(g,s,v,x,y,b,h){const d=baudaten(s),[kx,ky,kb,kh]=d.kasten,q=Math.min(b/kb,h/kh);g.save();g.translate(x+(b-kb*q)/2,y+(h-kh*q)/2);g.scale(q,q);g.translate(-kx,-ky);baumalen(g,d.L,baustil(v,d.L));g.restore()}
function wellen(g,name,farbe,x,y,b,h){g.save();g.beginPath();g.rect(x,y,b,h);g.clip();g.translate(x,y);g.scale(b/400,h/300);g.globalAlpha=.11;g.strokeStyle=farbe;g.lineWidth=1.1;g.stroke(new Path2D(/ d="([^"]+)"/.exec(muster(name))[1]));g.restore()}
function strich(g,farbe,x1,y1,x2,y2){g.save();g.strokeStyle=farbe;g.globalAlpha=.65;g.lineWidth=.45;g.setLineDash([2,1.6]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.restore()}
const feld=(g,x,y,b,h,r=0)=>{g.beginPath();g.roundRect(x,y,b,h,r)};
const verlauf=(g,y1,y2,...f)=>{const v=g.createLinearGradient(0,y1,0,y2);f.forEach(([o,c])=>v.addColorStop(o,c));return v};
// Farbe eines Vereins, die sich vom Untergrund abhebt
const streif=(v,grund)=>[v.farbe,v.zweit,v.schrift].find(f=>Math.abs(helligkeit(f)-helligkeit(grund))>.09)||v.farbe;
// Angaben in Spalten: kleiner Name, darunter der Wert
function angaben(g,F,x,y,breite,spalten,schritt,gr=4){F.forEach(([n,w],i)=>{const b=breite/spalten,X=x+(i%spalten)*b,Y=y+Math.floor(i/spalten)*schritt;text(g,n,X,Y,gr*.6,{fett:500,breite:b-1.5,deck:.88});text(g,w,X,Y+gr*.96,gr,E({breite:b-1.5}))})}
// Das Foto füllt sein Feld immer ganz. a = {x, y, zoom}, x und y von 0 bis 1
function ausschnitt(f,a,[,,B,H]){const q=Math.max(B/f.naturalWidth,H/f.naturalHeight)*a.zoom,b=f.naturalWidth*q,h=f.naturalHeight*q;return{b,h,x:(B-b)*a.x,y:(H-h)*a.y}}
function bild(g,foto,a,F,r=0){const p=ausschnitt(foto,a,F);g.save();feld(g,...F,r);g.clip();g.drawImage(foto,F[0]+p.x,F[1]+p.y,p.b,p.h);g.restore()}

/* k: {heim, gast, tore, tag, datum, zeit, saison, wettbewerb, stadion, ort, fakten:[[Name, Wert]], bau (Stadion mit id)}
   foto: geladenes Bild oder null. Jedes Design: b × h, Feld des Fotos, malen */
const DESIGNS={
ticket:{name:'Ticket',b:100,h:150,foto:[0,0,100,82],malen(g,k,foto,a){
 const v=k.heim,R=93;g.fillStyle=v.farbe;g.fillRect(0,0,100,150);
 if(foto){wellen(g,k.stadion,v.schrift,0,82,100,68);bild(g,foto,a,this.foto);g.fillStyle=streif(k.gast,v.farbe);g.fillRect(0,82,100,1.7)}
 else{wellen(g,k.stadion,v.schrift,0,0,100,150);zeichnung(g,k.bau,v,7,8,86,69)}
 g.fillStyle=v.schrift;const w=k.wettbewerb?text(g,k.wettbewerb,R,91.2,3.3,{lage:'rechts',breite:32}):0;text(g,k.tag,7,91.2,3.3,{breite:82-w});
 const t=k.tore?text(g,k.tore,R,111,23,E({lage:'rechts',breite:44})):0;vereine(g,k,7,101.6,111.4,10,86-(t?t+5:0));
 strich(g,v.schrift,7,117.5,R,117.5);
 let x=7;if(foto){zeichnung(g,k.bau,v,6,120,36,23.5);x=46}
 text(g,k.stadion,x,125.2,5.2,E({breite:R-x}));if(k.ort)text(g,k.ort,x,129.7,3.1,{fett:450,breite:R-x});
 const n=k.fakten.length,s=n>4||n===3||!foto&&n>3?3:2;angaben(g,k.fakten,x,n>s?133.6:135.4,R-x,s,6.9)}},

plakat:{name:'Plakat',b:100,h:150,foto:[0,0,100,150],malen(g,k,foto,a){
 const v=k.heim,d=mischen(v.farbe,'#05080f',.86);g.fillStyle=mischen(v.farbe,'#05080f',.55);g.fillRect(0,0,100,150);
 if(foto){bild(g,foto,a,this.foto);g.fillStyle=verlauf(g,58,150,[0,d+'00'],[.42,d+'c4'],[1,d+'f6']);g.fillRect(0,58,100,92);g.fillStyle=verlauf(g,0,28,[0,d+'c8'],[1,d+'00']);g.fillRect(0,0,100,28)}
 else{wellen(g,k.stadion,'#ffffff',0,0,100,150);zeichnung(g,k.bau,v,6,19,88,66);g.fillStyle=verlauf(g,84,150,[0,d+'00'],[1,d+'ff']);g.fillRect(0,84,100,66)}
 g.fillStyle='#fff';const o=k.ort?text(g,k.ort,93,12,3.3,{lage:'rechts',breite:32}):0;text(g,k.stadion,7,12.2,5.4,E({breite:82-o}));
 if(k.tore){const t=text(g,k.tore,6,115,35,E({fett:700,breite:47}));vereine(g,k,93,104,114.6,9.4,82-t,'rechts')}else vereine(g,k,7,103,115,12,86);
 g.fillStyle=streif(v,d);g.fillRect(7,121,43,1.4);g.fillStyle=streif(k.gast,d);g.fillRect(50,121,43,1.4);g.fillStyle='#fff';
 const w=k.wettbewerb?text(g,k.wettbewerb,93,128.6,3.3,{lage:'rechts',breite:32}):0;text(g,k.tag,7,128.6,3.3,{breite:82-w});
 const n=k.fakten.length;angaben(g,k.fakten,7,n>4?133.4:135.4,86,n>4?3:Math.max(3,n),6.7,n>4?3.9:4.6)}},

sammelbild:{name:'Sammelbild',b:100,h:150,foto:[9,21,82,76],malen(g,k,foto,a){
 const v=k.heim,hell=helligkeit(v.farbe)>.82,rahmen=hell?v.schrift:'#ffffff',tinte=v.schrift;
 g.fillStyle='#fff';g.fillRect(0,0,100,150);g.save();feld(g,5,5,90,140,4);g.clip();g.fillStyle=v.farbe;g.fillRect(5,5,90,140);
 g.fillStyle=hell?v.schrift+'0d':'#ffffff1c';for(let i=-3;i<12;i++){g.beginPath();g.moveTo(i*14,150);g.lineTo(i*14+7,150);g.lineTo(i*14+67,0);g.lineTo(i*14+60,0);g.fill()}g.restore();
 if(hell){g.strokeStyle=v.schrift;g.lineWidth=.7;feld(g,5,5,90,140,4);g.stroke()}
 g.fillStyle=tinte;const s=text(g,k.saison,90,16.2,4.6,E({lage:'rechts'}));text(g,k.stadion,10,16.4,6.6,E({breite:76-s}));
 if(foto)bild(g,foto,a,this.foto,2.5);else{g.fillStyle='#00000018';feld(g,...this.foto,2.5);g.fill()}
 g.strokeStyle=rahmen;g.lineWidth=.9;feld(g,...this.foto,2.5);g.stroke();
 if(foto){g.beginPath();g.arc(28,97,17.5,0,7);g.fillStyle=rahmen;g.fill();g.beginPath();g.arc(28,97,16.3,0,7);g.fillStyle=v.farbe;g.fill();zeichnung(g,k.bau,v,13.5,85.5,29,22)}
 else zeichnung(g,k.bau,v,12,k.tore?25:28,76,62);
 if(k.tore){const x=foto?49:31;feld(g,x,89.5,38,15,2);g.fillStyle=rahmen;g.fill();if(!foto){g.strokeStyle=v.farbe;g.lineWidth=.9;g.stroke()}
  g.fillStyle=hell?'#fff':helligkeit(v.farbe)>.5?'#15181b':v.farbe;text(g,k.tore,x+19,101.6,13,E({fett:700,lage:'mitte',breite:34}))}
 const n=k.fakten.length,zwei=n>4;g.fillStyle=tinte;text(g,`${k.heim.kurz} – ${k.gast.kurz}`,50,zwei?121.4:123,8.4,E({lage:'mitte',breite:82}));
 text(g,[k.datum+(k.zeit?`, ${k.zeit} Uhr`:''),k.wettbewerb].filter(Boolean).join(', '),50,zwei?126.6:129,3.2,{lage:'mitte',breite:80});
 const sp=zwei?3:Math.max(1,n),b=Math.min(78,sp*(zwei?26:19.5));angaben(g,k.fakten,50-b/2+(zwei?3:2.5),zwei?131.4:135,b,sp,6.7,zwei?3.9:4.6)}},

eintritt:{name:'Eintrittskarte',b:150,h:100,foto:[0,0,108,55],malen(g,k,foto,a){
 const v=k.heim;g.fillStyle=v.farbe;g.fillRect(0,0,150,100);wellen(g,k.stadion,v.schrift,0,0,150,100);
 if(foto){bild(g,foto,a,this.foto);g.fillStyle=streif(k.gast,v.farbe);g.fillRect(0,55,108,1.6)}else zeichnung(g,k.bau,v,7,4,94,51);
 g.fillStyle=v.schrift;const w=k.wettbewerb?text(g,k.wettbewerb,101,64.5,3.3,{lage:'rechts',breite:32}):0;text(g,k.tag,7,64.5,3.3,{breite:90-w});
 const t=k.tore?text(g,k.tore,101,88,27,E({fett:700,lage:'rechts',breite:52})):0;vereine(g,k,7,76.5,88,11,94-(t?t+5:0));
 strich(g,v.schrift,108,6,108,94);g.fillStyle=helligkeit(v.farbe)>.82?'#c3cad0':'#fff';for(const y of[0,100]){g.beginPath();g.arc(108,y,4,0,7);g.fill()}
 g.fillStyle=v.schrift;let y=foto?41:17;if(foto)zeichnung(g,k.bau,v,111,7,35,25);
 text(g,k.stadion,113.5,y,5.2,E({breite:30}));if(k.ort)text(g,k.ort,113.5,y+4.8,3.1,{fett:450,breite:30});
 const n=Math.ceil(k.fakten.length/2),s=n>2&&foto?13.5:16;angaben(g,k.fakten,113.5,y+(n>2&&foto?14:18),32,2,s,n>2&&foto?6:7)}},

abzug:{name:'Fotoabzug',b:100,h:150,foto:[7,7,86,80],malen(g,k,foto,a){
 const v=k.heim,papier='#f6f3ec',tinte='#17202b';g.fillStyle=papier;g.fillRect(0,0,100,150);
 if(foto)bild(g,foto,a,this.foto);else{g.fillStyle=v.farbe;g.fillRect(...this.foto);wellen(g,k.stadion,v.schrift,...this.foto);zeichnung(g,k.bau,v,11,12,78,70)}
 g.fillStyle=tinte;text(g,`${k.heim.kurz} ${k.tore||'–'} ${k.gast.kurz}`,7,99.5,9.6,E({breite:86}));text(g,[k.stadion,k.ort].filter(Boolean).join(', '),7,106.2,3.7,{breite:86});
 g.fillStyle=streif(v,papier);g.fillRect(7,111,43,.8);g.fillStyle=streif(k.gast,papier);g.fillRect(50,111,43,.8);g.fillStyle=tinte;
 const F=Object.fromEntries(k.fakten),Z=[['Datum',k.datum],['Anstoß',k.zeit&&k.zeit+' Uhr'],['Wettbewerb',k.wettbewerb],['Halbzeit',F.Halbzeit],['Ende',F.Ende],['Platz',['Block','Reihe','Platz'].filter(n=>F[n]).map(n=>n+' '+F[n]).join(', ')],['Zuschauer',F.Zuschauer]].filter(z=>z[1]),s=Math.min(5.3,26/Math.max(1,Z.length-1));
 Z.forEach(([n,w],i)=>{const y=118.3+i*s;text(g,n,7,y,2.9,{fett:450,deck:.75});text(g,w,25,y,2.9,{breite:foto?37:68})});
 if(foto)zeichnung(g,k.bau,v,63,117,30,23)}}};

function malen(c,breite,art,k,foto,a){const d=DESIGNS[art],g=c.getContext('2d');c.width=breite;c.height=Math.round(breite*d.h/d.b);g.scale(breite/d.b,breite/d.b);g.imageSmoothingQuality='high';d.malen(g,k,foto,a)}

// Trägt die Auflösung in die JPEG-Datei ein, damit Druckprogramme 10 × 15 cm erkennen
async function mitMass(b){const u=new Uint8Array(await b.arrayBuffer()),d=Math.round(PX*25.4);
 if(u[2]===0xFF&&u[3]===0xE0&&u[6]===0x4A&&u[7]===0x46){u[13]=1;u[14]=u[16]=d>>8;u[15]=u[17]=d&255;return new Blob([u],{type:'image/jpeg'})}
 const j=new Uint8Array([0xFF,0xD8,0xFF,0xE0,0,16,0x4A,0x46,0x49,0x46,0,1,1,1,d>>8,d&255,d>>8,d&255,0,0]);return new Blob([j,u.subarray(2)],{type:'image/jpeg'})}
async function datei(art,k,foto,a,name){const c=document.createElement('canvas');malen(c,DESIGNS[art].b*PX,art,k,foto,a);const b=await new Promise(f=>c.toBlob(f,'image/jpeg',.93));c.width=c.height=0;if(!b)throw new Error('Bild');return new File([await mitMass(b)],name,{type:'image/jpeg'})}
return{helfer:{NORMAL,ENG,ERSATZ,feld,wellen,streif,vereine,bild},laden,malen,datei,ausschnitt,DESIGNS}})();
