/* Sammelkarte 10 × 15 cm: Foto, Ticket und Spielinfos in einem druckfertigen Bild. Alle Maße in Millimetern. */
const Druck=(()=>{
const B=100,H=150,FOTO=82,RAND=7,PX=24; // 24 Pixel je mm, das sind 610 dpi
const ENG="'Archivo Schmal'",NORMAL='Archivo',ERSATZ=",'Helvetica Neue',Arial,sans-serif";
const laden=()=>Promise.all([`680 20px ${ENG}`,`600 20px ${NORMAL}`,`450 20px ${NORMAL}`].map(f=>document.fonts.load(f,'Äg0:')));
// Schreibt Text und verkleinert ihn, bis er in die Breite passt; gibt die Breite zurück
function text(g,t,x,y,gr,{breite=999,fett=600,eng=false,rechts=false,deck=1}={}){
 const setz=n=>g.font=`${fett} ${n}px ${eng?ENG:NORMAL}${ERSATZ}`;setz(gr);let w=g.measureText(t).width;if(w>breite){setz(gr*breite/w);w=breite}
 g.globalAlpha=deck;g.textAlign=rechts?'right':'left';g.textBaseline='alphabetic';g.fillText(t,x,y);g.globalAlpha=1;return w}
function zeichnung(g,s,v,x,y,b,h){const d=baudaten(s),[kx,ky,kb,kh]=d.kasten,q=Math.min(b/kb,h/kh);g.save();g.translate(x+(b-kb*q)/2,y+(h-kh*q)/2);g.scale(q,q);g.translate(-kx,-ky);baumalen(g,d.L,baustil(v,d.L));g.restore()}
function wellen(g,name,farbe,y,h){g.save();g.beginPath();g.rect(0,y,B,h);g.clip();g.translate(0,y);g.scale(B/400,h/300);const p=new Path2D(/ d="([^"]+)"/.exec(muster(name))[1]);g.globalAlpha=.11;g.strokeStyle=farbe;g.lineWidth=1.1;g.stroke(p);g.restore()}
// Erlaubter Ausschnitt: das Foto füllt immer die ganze Fläche. a = {x, y, zoom}, x und y von 0 bis 1
function ausschnitt(f,a){const q=Math.max(B/f.naturalWidth,FOTO/f.naturalHeight)*a.zoom,b=f.naturalWidth*q,h=f.naturalHeight*q;return{b,h,x:(B-b)*a.x,y:(FOTO-h)*a.y}}

/* k: {heim, gast, tore, zeile1, wettbewerb, stadion, ort, fakten:[[Name, Wert]], bau (Stadion mit id)} ; foto: geladenes Bild oder null */
function malen(c,breite,k,foto,a){
 c.width=breite;c.height=breite*1.5;const g=c.getContext('2d'),q=breite/B,v=k.heim,gf=k.gast.farbe===v.farbe?k.gast.zweit:k.gast.farbe;
 g.scale(q,q);g.imageSmoothingQuality='high';g.fillStyle=v.farbe;g.fillRect(0,0,B,H);
 if(foto){wellen(g,k.stadion,v.schrift,FOTO,H-FOTO);const p=ausschnitt(foto,a);g.save();g.beginPath();g.rect(0,0,B,FOTO);g.clip();g.drawImage(foto,p.x,p.y,p.b,p.h);g.restore()}
 else{wellen(g,k.stadion,v.schrift,0,H);zeichnung(g,k.bau,v,RAND,8,B-2*RAND,FOTO-13)}
 if(foto){g.fillStyle=gf;g.fillRect(0,FOTO,B,1.7)}
 g.fillStyle=v.schrift;const R=B-RAND;
 const w=k.wettbewerb?text(g,k.wettbewerb,R,91.2,3.3,{rechts:true,breite:32}):0;
 text(g,k.zeile1,RAND,91.2,3.3,{breite:R-RAND-w-4});
 // Vereine und Ergebnis
 const t=k.tore?text(g,k.tore,R,111,23,{eng:true,fett:690,rechts:true,breite:44}):0,platz=R-RAND-(t?t+5:0);
 g.font=`680 10px ${ENG}${ERSATZ}`;const gr=10*Math.min(1,platz/Math.max(g.measureText(k.heim.kurz).width,g.measureText(k.gast.kurz).width));
 text(g,k.heim.kurz,RAND,101.6,gr,{eng:true,fett:680});text(g,k.gast.kurz,RAND,111.4,gr,{eng:true,fett:680});
 // Abriss
 g.save();g.strokeStyle=v.schrift;g.globalAlpha=.6;g.lineWidth=.45;g.setLineDash([2,1.6]);g.beginPath();g.moveTo(RAND,117.5);g.lineTo(R,117.5);g.stroke();g.restore();
 // Abschnitt: Stadion und Platz
 let x=RAND;if(foto){zeichnung(g,k.bau,v,RAND-1,120,36,23.5);x=RAND+39}
 text(g,k.stadion,x,125.2,5.2,{eng:true,fett:680,breite:R-x});if(k.ort)text(g,k.ort,x,129.7,3.1,{fett:450,breite:R-x});
 const F=k.fakten.slice(0,6),sp=F.length>4||!foto&&F.length>3?3:Math.min(F.length,foto?2:3)||1,reihen=Math.ceil(F.length/sp);
 F.forEach(([n,wert],i)=>{const bx=(R-x)/sp,fx=x+(i%sp)*bx,fy=reihen>1?133.6+Math.floor(i/sp)*6.9:135.4;text(g,n,fx,fy,2.4,{fett:500,breite:bx-1.5,deck:.85});text(g,wert,fx,fy+3.8,4,{eng:true,fett:680,breite:bx-1.5})})}

// Trägt die Auflösung in die JPEG-Datei ein, damit Druckprogramme 10 × 15 cm erkennen
async function mitMass(b){const u=new Uint8Array(await b.arrayBuffer()),d=Math.round(PX*25.4);
 if(u[2]===0xFF&&u[3]===0xE0&&u[6]===0x4A&&u[7]===0x46){u[13]=1;u[14]=u[16]=d>>8;u[15]=u[17]=d&255;return new Blob([u],{type:'image/jpeg'})}
 const j=new Uint8Array([0xFF,0xD8,0xFF,0xE0,0,16,0x4A,0x46,0x49,0x46,0,1,1,1,d>>8,d&255,d>>8,d&255,0,0]);return new Blob([j,u.subarray(2)],{type:'image/jpeg'})}
async function datei(k,foto,a,name){const c=document.createElement('canvas');malen(c,B*PX,k,foto,a);const b=await new Promise(f=>c.toBlob(f,'image/jpeg',.93));c.width=c.height=0;if(!b)throw new Error('Bild');return new File([await mitMass(b)],name,{type:'image/jpeg'})}
return{laden,malen,datei,ausschnitt,B,FOTO}})();
