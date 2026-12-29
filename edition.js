/* Sondereditionen der Sammelkarten: sieben Designs zusätzlich zu druck.js, dessen Helfer sie nutzen. Maße in Millimetern.
   Zusätzlich in k: nr (wievielter Besuch), siegNr (wievielter Schalke-Sieg), auswaerts */
(()=>{
const{NORMAL,ENG,ERSATZ,feld,wellen,streif,vereine,bild}=Druck.helfer;
const BREIT="'Archivo Breit'",RUND='Caprasimo',TAU=Math.PI*2;
const zufall=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,h|1);h^=h+Math.imul(h^h>>>7,h|61);return((h^h>>>14)>>>0)/4294967296}};
const mass=g=>g.getTransform().a;
// Text mit freier Schrift, Füllung und Kontur, passt sich der Breite an
function T(g,t,x,y,gr,{f=NORMAL,w=600,breite=999,lage='left',fuell,rand,dicke=1,deck=1}={}){
 g.save();const s=n=>g.font=`${w} ${n}px ${f}${ERSATZ}`;s(gr);let b=g.measureText(t).width;if(b>breite){s(gr*breite/b);b=breite}
 g.textAlign=lage;g.textBaseline='alphabetic';g.globalAlpha*=deck;g.lineJoin='round';if(rand){g.strokeStyle=rand;g.lineWidth=dicke*2;g.strokeText(t,x,y)}if(fuell)g.fillStyle=fuell;if(fuell!=='')g.fillText(t,x,y);g.restore();return b}
const linie=(g,...p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))};
const lin=(g,x1,y1,x2,y2,F)=>{const v=g.createLinearGradient(x1,y1,x2,y2);F.forEach((c,i)=>Array.isArray(c)?v.addColorStop(c[0],c[1]):v.addColorStop(i/(F.length-1),c));return v};
const rad=(g,x,y,r1,r2,F)=>{const v=g.createRadialGradient(x,y,r1,x,y,r2);F.forEach(([o,c])=>v.addColorStop(o,c));return v};
const schatten=(g,farbe,weich,x=0,y=0)=>{const q=mass(g);g.shadowColor=farbe;g.shadowBlur=weich*q;g.shadowOffsetX=x*q;g.shadowOffsetY=y*q};
// Helligkeit einer beliebigen Farbangabe, danach Einfärben über eine Farbreihe
const hell=f=>{let m=/^#(..)(..)(..)/.exec(f);if(m)return(.3*parseInt(m[1],16)+.59*parseInt(m[2],16)+.11*parseInt(m[3],16))/255;m=/^oklab\(([\d.]+)/.exec(f);if(m)return m[1]**2.4>1?1:(+m[1])**1.25;m=/^(rgba?|color)\((?:srgb )?([^)]*)\)/.exec(f);if(!m)return .5;const[r,h,b]=m[2].split(/[\s,/]+/).map(Number);return(.3*r+.59*h+.11*b)/(m[1]==='color'?1:255)};
const reihe=(R,t)=>{t=Math.min(.9999,Math.max(0,t))*(R.length-1);return mischen(R[t|0],R[(t|0)+1],t%1)};
const ton=(...R)=>f=>reihe(R,hell(f));
// Stadion als freigestelltes Bild, danach auf Wunsch mit Kontur wie ein ausgeschnittener Spieler
function bau(g,k,v,breite,farbton){const d=baudaten(k.bau),[x,y,b,h]=d.kasten,q=mass(g)*breite/b,c=document.createElement('canvas');c.width=Math.ceil(b*q);c.height=Math.ceil(h*q);const z=c.getContext('2d');z.scale(q,q);z.translate(-x,-y);baumalen(z,d.L,baustil(v,d.L),farbton);return{c,b:breite,h:breite*h/b}}
function held(g,B,x,y,kontur,dicke=.8,sch){const s=document.createElement('canvas');s.width=B.c.width;s.height=B.c.height;const z=s.getContext('2d');z.drawImage(B.c,0,0);z.drawImage(B.c,0,0);z.drawImage(B.c,0,0);z.globalCompositeOperation='source-in';z.fillStyle=kontur||'#000';z.fillRect(0,0,s.width,s.height);
 if(sch){g.save();schatten(g,sch,5,0,1.5);g.drawImage(s,x,y,B.b,B.h);g.restore()}
 if(kontur)for(let i=0;i<28;i++)g.drawImage(s,x+Math.cos(i/28*TAU)*dicke,y+Math.sin(i/28*TAU)*dicke,B.b,B.h);g.drawImage(B.c,x,y,B.b,B.h);s.width=B.c.width=0}
const passt=(k,b,hMax)=>{const[,,B,H]=baudaten(k.bau).kasten;return Math.min(b,hMax*B/H)};
const spiel=k=>`${k.heim.kurz} – ${k.gast.kurz}`;
const unterz=k=>[k.datum,k.zeit&&k.zeit+' Uhr',k.wettbewerb].filter(Boolean).join(', ');
// Angaben mittig in gleich breiten Feldern
function fakten(g,F,x,y,b,{farbe,leise=farbe,gr=4.6,f=ENG,trenn,max=6}={}){F=F.slice(0,max);if(!F.length)return;if(F.length>4)gr*=.9;
 const br=F.map(([n,w])=>{g.font=`680 ${gr}px ${f}${ERSATZ}`;const a=g.measureText(w).width;g.font=`500 ${gr*.55}px ${NORMAL}${ERSATZ}`;return Math.max(a,g.measureText(n).width)}),frei=(b-br.reduce((a,c)=>a+c,0))/F.length,q=frei<2.2?(b-2.2*F.length)/(b-frei*F.length):1,gl=b/F.length,passen=br.every(w=>w<gl-2);let X0=x;
 F.forEach(([n,w],i)=>{const s=passen?gl:br[i]*q+Math.max(2.2,frei),X=X0+s/2;T(g,n,X,y,gr*.55,{fuell:leise,w:500,lage:'center',breite:s-1.4});T(g,w,X,y+gr*1.04,gr*q,{f,w:680,fuell:farbe,lage:'center',breite:s-1.4});if(trenn&&i){g.strokeStyle=trenn;g.lineWidth=.25;linie(g,[X0,y-2.2],[X0,y+gr*1.04+.4]);g.stroke()}X0+=s})}
const ecken=(g,x,y,b,h,e)=>{linie(g,[x+e,y],[x+b-e,y],[x+b,y+e],[x+b,y+h-e],[x+b-e,y+h],[x+e,y+h],[x,y+h-e],[x,y+e]);g.closePath()};

/* ---------- Holo ---------- */
const HOLO=['#d9f3ff','#a9c8ff','#d7b4ff','#ffb8dd','#ffe0b0','#f6ffbf','#b4ffd8','#a6ecff','#c4c0ff','#ffc4ea','#fff0c2','#c9ffe6'];
const SPEKTRUM=['#28d7ff','#4d7dff','#a94dff','#ff4db8','#ff9a3d','#ffe94d','#5dffa0'];
const holo={name:'Holo',b:100,h:150,foto:[5,5,90,99],malen(g,k,foto,a){
 const v=k.heim,z=zufall(k.stadion+k.datum),dunkel=mischen(v.farbe,'#060a14',helligkeit(v.farbe)>.7?.86:.5),tief=mischen(dunkel,'#03060c',.6);
 g.fillStyle=lin(g,0,0,100,150,HOLO);g.fillRect(0,0,100,150);
 g.save();g.globalCompositeOperation='soft-light';for(let i=0;i<64;i++){g.fillStyle=i%2?'#ffffffaa':'#00000040';linie(g,[i*4-150,150],[i*4-148.4,150],[i*4+1.6-60,0],[i*4-60,0]);g.fill()}g.restore();
 g.save();ecken(g,5,5,90,140,6);g.clip();g.fillStyle=dunkel;g.fillRect(0,0,100,150);
 if(foto)bild(g,foto,a,this.foto);else{g.fillStyle=rad(g,50,50,4,80,[[0,mischen(v.farbe,'#ffffff',.25)],[.5,v.farbe],[1,tief]]);g.fillRect(0,0,100,110)}
 // Prismenstrahlen, die Mitte des Fotos bleibt frei
 const X=50,Y=48;let w=0;g.save();g.beginPath();g.rect(0,0,100,112);g.clip();while(w<TAU){const d=.05+z()*.13,i=(foto?27:14)+z()*13,F=reihe([...SPEKTRUM,SPEKTRUM[0]],(w/TAU*2+z()*.12)%1);
  g.globalCompositeOperation=z()<.55?'screen':'overlay';g.globalAlpha=.42+z()*.5;const r=rad(g,X,Y,i,95,[[0,F+'00'],[.12,F+'ff'],[1,F+'66']]);g.fillStyle=r;linie(g,[X+Math.cos(w+d/2)*i,Y+Math.sin(w+d/2)*i],[X+Math.cos(w)*110,Y+Math.sin(w)*110],[X+Math.cos(w+d)*110,Y+Math.sin(w+d)*110]);g.fill();
  g.globalCompositeOperation='screen';g.globalAlpha=.55;g.strokeStyle='#ffffff';g.lineWidth=.14;linie(g,[X+Math.cos(w)*(i+4),Y+Math.sin(w)*(i+4)],[X+Math.cos(w)*110,Y+Math.sin(w)*110]);g.stroke();w+=d*(.8+z()*.5)}
 g.globalCompositeOperation='screen';for(let i=0;i<46;i++){const x=6+z()*88,y=6+z()*92,s=.25+z()*1.2,D=Math.hypot(x-X,y-Y);if(D<30)continue;g.globalAlpha=.5+z()*.5;g.fillStyle='#fff';linie(g,[x,y-s*2],[x+s*.3,y-s*.3],[x+s*2,y],[x+s*.3,y+s*.3],[x,y+s*2],[x-s*.3,y+s*.3],[x-s*2,y],[x-s*.3,y-s*.3]);g.fill()}g.restore();
 // Untere Platte mit Facetten
 const P=[[0,103],[42,96],[100,88],[100,150],[0,150]];g.save();linie(g,...P);g.closePath();g.fillStyle=lin(g,0,90,60,150,[dunkel,tief]);g.fill();g.clip();
 for(let i=0;i<26;i++){const x=z()*100,y=92+z()*56;g.globalAlpha=.05+z()*.12;g.fillStyle=z()<.5?'#ffffff':v.farbe;linie(g,[x,y],[x+(z()-.5)*46,y+(z()-.5)*30],[x+(z()-.5)*46,y+(z()-.5)*30]);g.fill()}g.restore();
 g.save();schatten(g,'#ffffffaa',1.4);g.strokeStyle=lin(g,0,100,100,90,HOLO.slice(1,9));g.lineWidth=1.1;linie(g,...P.slice(0,3));g.stroke();g.restore();
 g.restore();
 g.strokeStyle='#ffffffcc';g.lineWidth=.35;ecken(g,5,5,90,140,6);g.stroke();g.strokeStyle='#00000055';g.lineWidth=.25;ecken(g,4.4,4.4,91.2,141.2,6.3);g.stroke();
 // Kopf
 const wB=T(g,k.saison,0,-50,4,{f:BREIT,w:750});g.save();linie(g,[11,5],[11+wB+9,5],[11+wB+5.5,13.4],[14.5,13.4]);g.closePath();g.fillStyle=tief;g.fill();g.strokeStyle=lin(g,10,0,50,0,HOLO);g.lineWidth=.5;g.stroke();g.restore();T(g,k.saison,16,11,4,{f:BREIT,w:750,fuell:'#fff'});
 const b=passt(k,foto?47:80,foto?36:62),B=bau(g,k,v,b);held(g,B,foto?7.5:50-B.b/2,foto?115-B.h:84-B.h,'#ffffff',foto?.75:.9,'#000000aa');
 if(k.tore){g.save();schatten(g,'#000000cc',2,0,.8);T(g,k.tore,91,117,24,{f:BREIT,w:850,lage:'right',breite:41,fuell:tief,rand:tief,dicke:1.1});g.restore();T(g,k.tore,91,117,24,{f:BREIT,w:850,lage:'right',breite:41,fuell:lin(g,50,96,92,119,HOLO.slice(0,8)),rand:'#ffffff30',dicke:.1})}
 T(g,k.heim.kurz+' – '+k.gast.kurz,10,126.2,7.6,{f:BREIT,w:800,breite:81,fuell:'#fff'});
 T(g,k.stadion,10,131.2,3.4,{breite:36,fuell:'#fff'});T(g,unterz(k),91,131.2,3.1,{w:500,lage:'right',breite:42,fuell:'#ffffffd8'});
 g.strokeStyle=lin(g,10,0,91,0,HOLO.slice(1,9));g.lineWidth=.35;linie(g,[10,133.4],[91,133.4]);g.stroke();fakten(g,k.fakten,8,136.8,84,{farbe:'#fff',leise:'#ffffffcc',gr:4.2})}};

/* ---------- Gold ---------- */
const GOLDH=['#c08a2c','#fff2bd','#e2b34c','#fffbe0','#d9a93c','#fff2bd','#b57a1e'],GOLD=['#8a5a14','#d9a93c','#fff2bd','#c98f2a','#7d4d10','#e6bd55','#fffbe0','#b57a1e','#8a5a14'],goldton=ton('#1a0f03','#5a3a0c','#b27c22','#ecc866','#fff6d2');
function rosette(g,x,y,r,n,m,farbe,deck,dicke=.14){g.save();g.globalAlpha=deck;g.strokeStyle=farbe;g.lineWidth=dicke;for(let j=0;j<m;j++){g.beginPath();for(let i=0;i<=360;i++){const t=i/360*TAU,R=r*(.62+.3*Math.cos(n*t+j/m*TAU));g.lineTo(x+Math.cos(t)*R,y+Math.sin(t)*R)}g.stroke()}g.restore()}
const gold={name:'Gold',b:100,h:150,foto:[14,23,72,64],malen(g,k,foto,a){
 const v=k.heim,grund=mischen(v.farbe,'#07080b',.84),G=(x1=0,y1=0,x2=100,y2=150)=>lin(g,x1,y1,x2,y2,GOLD),nr=String(k.nr||1).padStart(3,'0');
 g.fillStyle=grund;g.fillRect(0,0,100,150);g.fillStyle=rad(g,50,55,5,95,[[0,mischen(v.farbe,'#07080b',.45)],[1,grund+'00']]);g.fillRect(0,0,100,150);
 rosette(g,50,55,74,18,16,'#e6bd55',.26);rosette(g,50,55,46,30,12,'#e6bd55',.3);
 // Fächer in den Ecken und Rahmen
 g.fillStyle=G();g.beginPath();g.rect(0,0,100,150);g.roundRect(4,4,92,142,1);g.fill('evenodd');g.strokeStyle=grund;g.lineWidth=.3;for(const o of[1.3,2.2]){g.strokeRect(o,o,100-2*o,150-2*o)}
 g.strokeStyle=G(0,150,100,0);g.lineWidth=.5;g.strokeRect(6,6,88,138);
 for(const[x,y,w]of[[6,6,0],[94,6,1],[94,144,2],[6,144,3]]){g.save();g.translate(x,y);g.rotate(w*Math.PI/2);for(let i=0;i<=8;i++){const t=i/8*Math.PI/2;g.lineWidth=.3;linie(g,[Math.cos(t)*3,Math.sin(t)*3],[Math.cos(t)*12,Math.sin(t)*12]);g.stroke()}for(const r of[3,9,12,13]){g.lineWidth=r===12?.7:.3;g.beginPath();g.arc(0,0,r,0,Math.PI/2);g.stroke()}g.restore()}
 const tor=(o=0)=>{const x=14-o,b=72+2*o,y=23-o,u=87+o;g.beginPath();g.moveTo(x,u);g.lineTo(x,y+26);g.bezierCurveTo(x,y+9,x+17,y,50,y);g.bezierCurveTo(x+b-17,y,x+b,y+9,x+b,y+26);g.lineTo(x+b,u);g.closePath()};
 // Strahlen hinter dem Fenster
 g.save();g.strokeStyle=G();for(let i=0;i<=44;i++){const t=Math.PI+i/44*Math.PI;g.lineWidth=i%2?.22:.5;linie(g,[50+Math.cos(t)*38,50+Math.sin(t)*30],[50+Math.cos(t)*(i%2?42:43.5),50+Math.sin(t)*(i%2?33:35)]);g.stroke()}g.restore();
 g.save();schatten(g,'#000000cc',4,0,1);g.fillStyle=G(0,20,100,90);tor(1.7);g.fill();g.restore();g.fillStyle=grund;tor(.9);g.fill();g.fillStyle=G(100,20,0,90);tor(.45);g.fill();
 g.save();tor();g.clip();if(foto){bild(g,foto,a,this.foto);g.fillStyle=lin(g,0,60,0,87,[grund+'00',grund+'d8']);g.fillRect(0,60,100,30)}else{g.fillStyle=rad(g,50,58,2,50,[[0,mischen(v.farbe,'#ffffff',.12)],[1,mischen(v.farbe,'#07080b',.6)]]);g.fillRect(0,0,100,90);rosette(g,50,60,44,24,14,'#fff2bd',.35)}g.restore();
 T(g,k.stadion,50,14.4,5,{f:BREIT,w:700,lage:'center',breite:58,fuell:lin(g,20,8,80,16,GOLDH)});
 const b=passt(k,foto?48:66,foto?33:48),B=bau(g,k,v,b,goldton);held(g,B,50-B.b/2,(foto?97:88)-B.h,grund,.7,'#000000');
 // Nummer des Besuchs im Siegel
 const S=[82,87];g.save();schatten(g,'#000000aa',2,0,.6);g.fillStyle=G(70,76,94,98);g.beginPath();for(let i=0;i<72;i++){const t=i/72*TAU,r=i%2?9.6:10.3;g.lineTo(S[0]+Math.cos(t)*r,S[1]+Math.sin(t)*r)}g.closePath();g.fill();g.restore();
 g.fillStyle=grund;g.beginPath();g.arc(...S,8.3,0,TAU);g.fill();g.strokeStyle=G(70,76,94,98);g.lineWidth=.3;g.beginPath();g.arc(...S,7.6,0,TAU);g.stroke();T(g,'Besuch',S[0],S[1]-2.4,2.5,{lage:'center',fuell:'#f3d88a',w:600});T(g,nr,S[0],S[1]+3.6,6.4,{f:ENG,w:720,lage:'center',breite:12,fuell:G(74,84,92,92)});
 if(k.tore){g.save();schatten(g,'#000000',2,0,.7);T(g,k.tore,50,117.5,23,{f:BREIT,w:800,lage:'center',breite:60,fuell:'#5a3a0c'});g.restore();T(g,k.tore,50,117.5,23,{f:BREIT,w:800,lage:'center',breite:60,fuell:lin(g,24,98,78,120,GOLDH),rand:'#fff2bd55',dicke:.12});
  T(g,'',0,0,1)}
 const yN=k.tore?125.6:114;T(g,spiel(k),50,yN,7,{f:ENG,w:680,lage:'center',breite:80,fuell:'#fff8e4'});T(g,unterz(k),50,yN+5,3,{w:500,lage:'center',breite:78,fuell:'#f0dcae'});
 if(k.fakten.length){g.strokeStyle=G();g.lineWidth=.3;linie(g,[22,yN+7],[78,yN+7]);g.stroke();fakten(g,k.fakten,20,yN+10.4,60,{farbe:'#fff8e4',leise:'#e9cf8f',gr:4.1,trenn:'#d9a93c88'})}}};

/* ---------- Trikot ---------- */
function stoff(g,x,y,b,h,v,zahl,z){
 g.save();feld(g,x,y,b,h,3);g.clip();g.fillStyle=v.farbe;g.fillRect(x,y,b,h);
 // Falten
 for(let i=0;i<5;i++){const X=x+z()*b,w=5+z()*9,d=z()<.5;g.globalAlpha=.24;g.fillStyle=lin(g,X-w,y,X+w,y,[d?'#00000000':'#ffffff00',d?'#000000':'#ffffff',d?'#00000000':'#ffffff00']);linie(g,[X-w,y],[X+w,y],[X+w,y+h],[X-w,y+h]);g.fill()}
 g.globalAlpha=1;const masche=(deck1,deck2)=>{const m=.92,hh=.8;g.lineWidth=.24;g.lineCap='round';for(const[f,o,d]of[['#000000',.12,deck1],['#ffffff',0,deck2]]){g.strokeStyle=f;g.globalAlpha=d;g.beginPath();for(let Y=y-1;Y<y+h+1;Y+=hh)for(let X=x;X<x+b+1;X+=m){g.moveTo(X+o,Y+o);g.lineTo(X+m/2+o,Y+hh*.62+o);g.lineTo(X+m+o,Y+o)}g.stroke()}g.globalAlpha=1};
 const l=helligkeit(v.farbe);masche(l<.2?.5:.2,l>.8?.6:.17);
 if(zahl){const kontur=Math.abs(helligkeit(v.zweit)-helligkeit(v.farbe))>.12&&v.zweit!==v.schrift?v.zweit:'';const gr=zahl.length>1?32:40,Y=y+h/2+gr*.345;
  g.save();schatten(g,'#00000088',.9,.2,.5);T(g,zahl,x+b/2,Y,gr,{f:ENG,w:800,lage:'center',breite:b-6,fuell:v.schrift,rand:kontur||v.schrift,dicke:kontur?1.1:.12});g.restore();if(kontur)T(g,zahl,x+b/2,Y,gr,{f:ENG,w:800,lage:'center',breite:b-6,fuell:v.schrift});
  // Steppnaht auf der Zahl
  g.save();g.setLineDash([.95,.55]);g.lineWidth=.2;g.strokeStyle=helligkeit(v.schrift)>.5?'#00000055':'#ffffff70';g.font=`800 ${gr}px ${ENG}${ERSATZ}`;g.textAlign='center';const w=Math.min(1,(b-6)/g.measureText(zahl).width);g.translate(x+b/2,Y-gr*.35);g.scale(w*.955,w*.965);g.strokeText(zahl,0,gr*.35);g.restore();
  g.save();g.globalAlpha=.55;masche(.1,.05);g.restore()}
 g.restore();
 // Fenster liegt vertieft in der Karte
 g.save();feld(g,x,y,b,h,3);g.clip();schatten(g,'#000000cc',2.4,.3,1);g.strokeStyle='#000';g.lineWidth=1;feld(g,x-.6,y-.6,b+1.2,h+1.2,3.5);g.stroke();g.restore();g.strokeStyle='#ffffff';g.lineWidth=.45;feld(g,x-.4,y-.4,b+.8,h+.8,3.4);g.stroke()}
const trikot={name:'Trikot',b:100,h:150,foto:[0,0,100,72],malen(g,k,foto,a){
 const v=k.heim,q=k.gast,z=zufall(k.stadion+k.tore),papier='#eceff1',tinte='#14191f',[t1,t2]=k.tore?k.tore.split(':'):['',''];
 g.fillStyle=lin(g,0,60,0,150,['#ffffff',papier,'#dfe4e8']);g.fillRect(0,0,100,150);
 // Karbonmuster im Karton
 g.save();g.globalAlpha=.5;g.lineWidth=.22;g.strokeStyle='#cdd4da';g.beginPath();for(let i=-150;i<100;i+=1.5){g.moveTo(i,150);g.lineTo(i+90,60)}g.stroke();g.restore();
 g.save();linie(g,[0,0],[100,0],[100,60],[50,72],[0,60]);g.closePath();g.clip();if(foto)bild(g,foto,a,this.foto);else{g.fillStyle=lin(g,0,0,0,72,[mischen(v.farbe,'#ffffff',.12),v.farbe]);g.fillRect(0,0,100,72);wellen(g,k.stadion,v.schrift,0,0,100,72);const B=bau(g,k,v,passt(k,74,52));held(g,B,50-B.b/2,62-B.h,'',0,'#00000088')}
 g.fillStyle=lin(g,0,0,0,20,['#05080fb8','#05080f00']);if(foto)g.fillRect(0,0,100,20);g.restore();
 const oben=foto?'#fff':v.schrift;const s=T(g,k.saison,93,11.6,4.2,{f:BREIT,w:750,lage:'right',fuell:oben});T(g,k.stadion,7,11.8,6,{f:ENG,w:680,breite:80-s,fuell:oben});
 // Winkelbänder in beiden Vereinsfarben
 const band=(y,h,l,r)=>{for(const[x,X,f]of[[0,50,l],[50,100,r]]){g.fillStyle=f;const A=x?72:60,B=x?60:72;linie(g,[x,A+y],[X,B+y],[X,B+y+h],[x,A+y+h]);g.closePath();g.fill()}};band(0,2.6,v.farbe,q.farbe);band(2.6,.9,streif(v,'#ffffff')===v.farbe?mischen(v.farbe,'#ffffff',.5):v.zweit,mischen(q.farbe,'#ffffff',.45));
 stoff(g,7,79,41,41,v,t1,z);stoff(g,52,79,41,41,q,t2,z);
 if(k.tore){g.save();schatten(g,'#00000066',1.2,0,.5);g.fillStyle='#fff';g.beginPath();g.arc(50,99.5,4.6,0,TAU);g.fill();g.restore();T(g,':',50,102.4,9,{f:ENG,w:800,lage:'center',fuell:tinte})}
 T(g,v.kurz,27.5,127.4,6.2,{f:ENG,w:700,lage:'center',breite:41,fuell:tinte});T(g,q.kurz,72.5,127.4,6.2,{f:ENG,w:700,lage:'center',breite:41,fuell:tinte});
 T(g,unterz(k),50,132.4,3.1,{w:500,lage:'center',breite:86,fuell:'#39424b'});g.strokeStyle='#b7c0c7';g.lineWidth=.3;linie(g,[7,134.6],[93,134.6]);g.stroke();fakten(g,k.fakten,7,138.2,86,{farbe:tinte,leise:'#4c5660',gr:4.3})}};

/* ---------- Flutlicht ---------- */
const flutlicht={name:'Flutlicht',b:100,h:150,foto:[0,0,100,88],malen(g,k,foto,a){
 const v=k.heim,z=zufall(k.stadion+'f'),nacht='#04070f',L=helligkeit(v.farbe),neon=[v.farbe,v.zweit].map(f=>mischen(f,'#ffffff',helligkeit(f)<.12?.1:.28)).find(f=>helligkeit(f)>.24)||'#dfe9f5',tief=mischen(v.farbe,nacht,L>.6?.88:.72);
 g.fillStyle=nacht;g.fillRect(0,0,100,150);
 if(foto){bild(g,foto,a,this.foto);g.globalCompositeOperation='multiply';g.fillStyle=lin(g,0,0,0,88,[mischen(neon,nacht,.3),mischen(neon,'#ffffff',.25),mischen(neon,nacht,.5)]);g.fillRect(0,0,100,88);g.globalCompositeOperation='source-over';g.fillStyle=lin(g,0,0,0,89,[[0,nacht+'a0'],[.3,nacht+'20'],[.62,nacht+'90'],[1,nacht]]);g.fillRect(0,0,100,89)}
 else{g.fillStyle=rad(g,50,62,4,86,[[0,mischen(v.farbe,neon,.4)],[.45,tief],[1,nacht]]);g.fillRect(0,0,100,150)}
 g.fillStyle=lin(g,0,86,0,150,[nacht,tief]);g.fillRect(0,88,100,62);
 // Lichtkegel der Masten
 g.save();g.globalCompositeOperation='screen';for(const[x,s]of[[9,1],[91,-1]])for(let i=0;i<6;i++){const w=(i-1.2)*.17+.42,lx=x+s*Math.sin(w)*150,ly=20+Math.cos(w)*120;g.globalAlpha=.2;const r=g.createLinearGradient(x,20,lx,ly);r.addColorStop(0,'#ffffff');r.addColorStop(.35,neon+'88');r.addColorStop(.8,neon+'00');g.fillStyle=r;linie(g,[x-1.2,20],[x+1.2,20],[lx+9,ly],[lx-9,ly]);g.fill()}g.restore();
 for(const[x,s]of[[9,1],[91,-1]]){g.strokeStyle='#0a0f1b';g.lineWidth=.9;linie(g,[x-.4*s,24],[x-2.4*s,92]);g.stroke();g.lineWidth=.35;g.strokeStyle='#26324a';for(let y=26;y<88;y+=3){linie(g,[x-.9*s,y],[x-1.6*s,y+3]);g.stroke()}
  g.save();g.translate(x,19);g.rotate(s*.12);g.fillStyle='#0a0f1b';feld(g,-6,-5,12,10,.6);g.fill();for(let r=0;r<4;r++)for(let c=0;c<5;c++){g.save();schatten(g,'#ffffff',1.7);g.fillStyle='#fdfeff';g.beginPath();g.arc(-4.6+c*2.3,-3.5+r*2.35,.82,0,TAU);g.fill();g.restore()}g.restore();
  g.save();g.globalCompositeOperation='screen';g.fillStyle=rad(g,x,19,0,30,[[0,'#ffffffb0'],[.18,neon+'70'],[1,neon+'00']]);g.fillRect(x-32,-12,64,64);g.restore()}
 // Riesiges Ergebnis, das Stadion steht davor
 if(k.tore){g.save();schatten(g,neon,5);T(g,k.tore,50,60.5,47,{f:ENG,w:800,lage:'center',breite:70,fuell:'',rand:neon,dicke:.45});g.restore();T(g,k.tore,50,60.5,47,{f:ENG,w:800,lage:'center',breite:70,fuell:lin(g,0,25,0,63,['#ffffff','#ffffff',mischen(neon,'#ffffff',.35)])})}
 // Spielfeld als Lichtraster
 g.save();g.beginPath();g.rect(0,97,100,53);g.clip();g.strokeStyle=neon;for(let i=-16;i<=16;i++){g.globalAlpha=.22;g.lineWidth=.18;linie(g,[50+i*5,97],[50+i*19,150]);g.stroke()}for(let i=0;i<11;i++){g.globalAlpha=.1+i*.02;const y=97+(i/10)**1.8*53;linie(g,[0,y],[100,y]);g.stroke()}g.restore();
 g.save();g.globalCompositeOperation='screen';g.fillStyle=rad(g,50,88,2,52,[[0,neon+'a0'],[1,neon+'00']]);g.setTransform(g.getTransform().multiply(new DOMMatrix([1,0,0,.42,0,51])));g.fillRect(-10,20,120,130);g.restore();
 const b=passt(k,90,62),B=bau(g,k,v,b);held(g,B,50-B.b/2,112-B.h,neon,.38,'#000000');
 for(let i=0;i<90;i++){const x=z()*100,y=24+z()*90,r=.1+z()*.28;g.globalAlpha=.2+z()*.6;g.fillStyle=z()<.6?'#fff':neon;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}g.globalAlpha=1;
 g.fillStyle=lin(g,0,104,0,122,[nacht+'00',nacht+'d8']);g.fillRect(0,104,100,46);
 T(g,k.stadion,7,10.8,5,{f:BREIT,w:750,breite:60,fuell:'#fff'});T(g,k.saison,93,10.8,4,{f:BREIT,w:700,lage:'right',breite:24,fuell:'#fff'});
 vereineBreit(g,k,neon);
 T(g,unterz(k),50,134.4,3.1,{w:500,lage:'center',breite:86,fuell:'#e6edf7'});fakten(g,k.fakten,7,139,86,{farbe:'#fff',leise:'#c3cee0',gr:4.2})}};
function vereineBreit(g,k,neon){const n=[k.heim.kurz,k.gast.kurz],m=()=>n.map(t=>g.measureText(t).width),setz=q=>g.font=`820 ${q}px ${BREIT}${ERSATZ}`;setz(8);let[a,b]=m(),q=8*Math.min(1,81/(a+b));setz(q);[a,b]=m();const x=50-(a+b+5)/2,o={f:BREIT,w:820,fuell:'#fff'};T(g,n[0],x,126.6,q,o);T(g,n[1],x+a+5,126.6,q,o);g.save();schatten(g,neon,1.6);g.strokeStyle=neon;g.lineWidth=.7;linie(g,[x+a+3.6,119.8],[x+a+1.3,127.6]);g.stroke();g.restore()}

/* ---------- Bauplan ---------- */
const bauplan={name:'Bauplan',b:100,h:150,foto:[57,75,34,26],malen(g,k,foto,a){
 const v=k.heim,L=helligkeit(v.farbe),grund=L>.6||L<.13?'#123c5e':mischen(v.farbe,'#0a2038',.42),tief=mischen(grund,'#040b16',.45),x0=6,x1=94,strichf='#e8f3ff',m=k.bau;
 g.fillStyle=lin(g,0,0,100,150,[mischen(grund,'#ffffff',.07),grund,tief]);g.fillRect(0,0,100,150);
 const z=zufall(k.stadion+'p');for(const[s,w,d]of[[1.25,.08,.13],[5,.12,.2],[25,.2,.25]]){g.strokeStyle=strichf;g.globalAlpha=d;g.lineWidth=w;g.beginPath();for(let i=0;i<=150;i+=s){if(i<=100){g.moveTo(i,0);g.lineTo(i,150)}g.moveTo(0,i);g.lineTo(100,i)}g.stroke()}g.globalAlpha=1;
 // Faltkanten des Plans
 for(const[a1,b1,c1,d1]of[[50,0,50,150],[0,75,100,75]]){g.fillStyle=a1===50?lin(g,48,0,52,0,['#00000000','#00000030','#ffffff22','#ffffff00']):lin(g,0,73,0,77,['#00000000','#00000030','#ffffff22','#ffffff00']);a1===50?g.fillRect(48,0,4,150):g.fillRect(0,73,100,4)}
 g.strokeStyle=strichf;g.lineWidth=.6;g.strokeRect(5,5,90,140);g.lineWidth=.2;g.strokeRect(6.6,6.6,86.8,136.8);
 T(g,k.stadion,10,17.4,9,{f:ENG,w:680,breite:80,fuell:'#fff'});T(g,[k.ort,m.lat&&`${m.lat.toFixed(4).replace('.',',')}° N, ${Math.abs(m.lon).toFixed(4).replace('.',',')}° ${m.lon<0?'W':'O'}`].filter(Boolean).join('   '),10,22.4,3.1,{w:500,breite:80,fuell:strichf});
 const b=passt(k,82,foto?50:66),B=bau(g,k,v,b,ton(tief,mischen(grund,'#ffffff',.12),mischen(grund,'#ffffff',.42),'#d5e6f8','#ffffff')),X=50-B.b/2,Y=(foto?31:33);
 g.save();g.strokeStyle=strichf;g.lineWidth=.2;g.globalAlpha=.75;g.setLineDash([2.4,.7,.5,.7]);linie(g,[50,26],[50,Y+B.h+3]);g.stroke();linie(g,[7,Y+B.h*.5],[93,Y+B.h*.5]);g.stroke();g.beginPath();g.ellipse(50,Y+B.h*.52,B.b*.56>43?43:B.b*.56,B.h*.55,0,0,TAU);g.stroke();g.restore();
 held(g,B,X,Y,strichf,.22);
 // Maßkette unter der Zeichnung
 const y=Y+B.h+5;g.strokeStyle=strichf;g.lineWidth=.25;linie(g,[X,y],[X+B.b,y]);g.stroke();for(const p of[X,X+B.b]){linie(g,[p,y-3.4],[p,y+1.4]);g.stroke();linie(g,[p-1,y+1],[p+1,y-1]);g.stroke()}
 if(m.plaetze){const t=`${Number(m.plaetze).toLocaleString('de-DE')} Plätze`,w=T(g,t,0,-50,3.4);g.fillStyle=grund;g.fillRect((foto?30:50)-w/2-1.5,y-2,w+3,4);T(g,t,foto?30:50,y+1.2,3.4,{lage:'center',fuell:'#fff'})}
 const yT=foto?107:112;
 // Rasen als Grundriss
 const P=(x,y,b)=>{const h=b*68/105;g.save();g.translate(x,y);g.strokeStyle=strichf;g.lineWidth=.28;g.fillStyle='#ffffff14';g.fillRect(0,0,b,h);g.strokeRect(0,0,b,h);linie(g,[b/2,0],[b/2,h]);g.stroke();g.beginPath();g.arc(b/2,h/2,b*.087,0,TAU);g.stroke();for(const s of[0,1]){g.save();if(s){g.translate(b,0);g.scale(-1,1)}g.strokeRect(0,h*.204,b*.157,h*.592);g.strokeRect(0,h*.365,b*.052,h*.27);g.beginPath();g.arc(b*.105,h/2,b*.087,-.93,.93);g.stroke();g.restore()}g.lineWidth=.18;linie(g,[0,h+2.4],[b,h+2.4]);g.stroke();for(const p of[0,b]){linie(g,[p-.7,h+3.1],[p+.7,h+1.7]);g.stroke()}g.restore();T(g,'Spielfeld',x+b/2,y+h+5.6,2.5,{lage:'center',fuell:strichf,w:500})};
 if(foto){const pb=Math.min(36,(yT-y-12)*105/68);if(pb>13)P(12,y+4.5,pb);g.save();const[fx,fy,fb,fh]=this.foto;g.translate(fx+fb/2,fy+fh/2);g.rotate(.045);g.translate(-fx-fb/2,-fy-fh/2);g.save();schatten(g,'#00000090',2.4,.3,1);g.fillStyle='#fbfaf6';g.fillRect(fx-1.8,fy-1.8,fb+3.6,fh+3.6);g.restore();bild(g,foto,a,this.foto);g.fillStyle='#f3e9b8b8';g.save();g.translate(fx+fb/2,fy-2);g.rotate(-.06);g.fillRect(-7,-1.8,14,3.8);g.restore();g.restore()}
 // Schriftfeld wie auf einer technischen Zeichnung
 g.fillStyle=tief+'d8';g.fillRect(6.6,yT,86.8,143.4-yT);g.strokeStyle=strichf;g.lineWidth=.4;linie(g,[6.6,yT],[93.4,yT]);g.stroke();g.lineWidth=.2;const yM=yT+19;linie(g,[6.6,yM],[93.4,yM]);g.stroke();linie(g,[64,yT],[64,yM]);g.stroke();
 T(g,'Spiel',9.5,yT+4,2.4,{w:500,fuell:strichf});vereineIn(g,k,9.5,yT+10.4,yT+17,6.6,52);T(g,'Ergebnis',66.5,yT+4,2.4,{w:500,fuell:strichf});if(k.tore)T(g,k.tore,79,yT+16.6,15,{f:ENG,w:750,lage:'center',breite:26,fuell:'#fff'});
 const F=[['Datum',k.datum],['Anstoß',k.zeit],['Wettbewerb',k.wettbewerb],['Blatt',String(k.nr||1)],...k.fakten].filter(f=>f[1]),n=F.length>8?5:Math.min(4,F.length),zl=Math.ceil(F.length/n),hz=(143.4-yM)/zl,sb=86.8/n;F.forEach(([n1,w],i)=>{const X=6.6+(i%n)*sb,Y=yM+Math.floor(i/n)*hz;g.lineWidth=.2;if(i%n){linie(g,[X,Y],[X,Y+hz]);g.stroke()}if(i>=n&&i%n===0){linie(g,[6.6,Y],[93.4,Y]);g.stroke()}const u=Math.min(1,hz/9);T(g,n1,X+2,Y+3.2*u,2.3*u,{w:500,fuell:strichf,breite:sb-3});T(g,w,X+2,Y+7.3*u,3.9*u,{f:ENG,w:680,fuell:'#fff',breite:sb-3.4})})}};
const vereineIn=(g,k,x,y1,y2,gr,breite)=>{g.save();g.fillStyle='#fff';vereine(g,k,x,y1,y2,gr,breite,'links');g.restore()};

/* ---------- Retro ---------- */
const retro={name:'Retro',b:100,h:150,foto:[13,31,74,59],malen(g,k,foto,a){
 const v=k.heim,q=k.gast,z=zufall(k.stadion+'r'),papier='#f1e4c6',braun='#3d2616',alt=f=>mischen(mischen(f,'#d9a45a',.16),'#f1e4c6',.06),f1=alt(helligkeit(v.farbe)>.85?v.zweit:v.farbe),f2=alt(streif(q,v.farbe)),senf='#e0a02e',rot='#cf5128',rund=(x,y,b,h,r)=>feld(g,x,y,b,h,r);
 g.fillStyle='#fbf5e6';g.fillRect(0,0,100,150);rund(5,5,90,140,7);g.fillStyle=papier;g.fill();g.save();rund(5,5,90,140,7);g.clip();
 // Streifen, die wie in den Siebzigern um das Bild schwingen
 const bogen=(o,f)=>{g.strokeStyle=f;g.lineWidth=5.1;g.beginPath();g.moveTo(-4,112+o);g.lineTo(58,112+o);g.arc(58,112+o-(24+o)-0,24+o,Math.PI/2,0,true);g.lineTo(82+o,-6);g.stroke()};
 [braun,rot,senf,f1].forEach((f,i)=>bogen(-12.5+i*5,f));
 g.restore();
 // Sonne hinter dem Titel
 T(g,k.stadion,13,19.4,8.6,{f:RUND,w:400,breite:51,fuell:helligkeit(f1)>.55?mischen(f1,braun,.45):f1});T(g,[k.ort,'Saison '+k.saison].filter(Boolean).join(', '),13.2,25.6,3.5,{w:600,breite:51,fuell:braun});
 // Fotofenster
 const F=this.foto;g.save();g.fillStyle=braun;rund(F[0]-.2,F[1]+1.2,F[2]+1.6,F[3]+1.2,8);g.fill();g.fillStyle='#fbf5e6';rund(F[0]-1.6,F[1]-1.6,F[2]+3.2,F[3]+3.2,8.6);g.fill();g.restore();
 g.save();rund(...F,7);g.clip();if(foto){bild(g,foto,a,F);g.globalCompositeOperation='saturation';g.fillStyle='#8a7560';g.globalAlpha=.35;g.fillRect(...F);g.globalAlpha=1;g.globalCompositeOperation='multiply';g.fillStyle='#ffe3ae';g.fillRect(...F);g.globalCompositeOperation='screen';g.fillStyle='#4a2410';g.fillRect(...F);g.globalCompositeOperation='source-over'}
 else{g.fillStyle='#f6cf7c';g.fillRect(...F);g.fillStyle='#ee9f3f';for(let i=0;i<24;i+=2){const t=i/24*TAU;linie(g,[50,64],[50+Math.cos(t)*90,64+Math.sin(t)*90],[50+Math.cos(t+TAU/24)*90,64+Math.sin(t+TAU/24)*90]);g.fill()}const B=bau(g,k,v,passt(k,66,50),ton(braun,mischen(f1,braun,.2),mischen(f1,senf,.55),'#f6e6c0','#fffaf0'));held(g,B,50-B.b/2,61-B.h/2,'#fbf5e6',.7)}
 // Druckraster
 g.globalCompositeOperation='multiply';g.fillStyle='#b98a5a';g.globalAlpha=.2;g.beginPath();for(let y=F[1],r=0;y<F[1]+F[3];y+=.62,r++)for(let x=F[0]+(r%2)*.31;x<F[0]+F[2];x+=.62){g.moveTo(x+.17,y);g.arc(x,y,.17,0,TAU)}g.fill();g.restore();
 // Ergebnis im Stern
 const S=[75,95.5];if(k.tore){g.save();g.translate(...S);g.rotate(-.12);const stern=(r1,r2)=>{g.beginPath();for(let i=0;i<40;i++){const t=i/40*TAU,r=i%2?r1:r2;g.lineTo(Math.cos(t)*r,Math.sin(t)*r)}g.closePath()};g.fillStyle=braun;g.translate(.6,.9);stern(14.2,16.6);g.fill();g.translate(-.6,-.9);g.fillStyle='#fbf5e6';stern(14.2,16.6);g.fill();g.fillStyle=rot;stern(12.9,15.1);g.fill();T(g,k.tore,.5,5,14,{f:RUND,w:400,lage:'center',breite:22,fuell:braun,deck:.55});T(g,k.tore,0,4.4,14,{f:RUND,w:400,lage:'center',breite:22,fuell:'#fff6dd'});g.restore()}
 // Kleine Zeichnung als aufgeklebtes Bildchen
 if(foto){const B=bau(g,k,v,passt(k,36,25),ton(braun,mischen(f1,braun,.25),mischen(f1,'#e6c98e',.55),'#f6e6c0','#fffaf0'));held(g,B,10,107-B.h,'#fbf5e6',.75)}
 // Unteres Feld
 g.save();rund(9,113.4,82,27.6,5);g.fillStyle='#fbf5e6';g.fill();g.strokeStyle=braun;g.lineWidth=.55;g.stroke();g.restore();
 {g.save();const gr=8.2,n=`${v.kurz} – ${q.kurz}`;const o=k.fakten.length?0:4.5;T(g,n,50.35,123.4+o,gr,{f:RUND,w:400,lage:'center',breite:74,fuell:senf});T(g,n,50,123+o,gr,{f:RUND,w:400,lage:'center',breite:74,fuell:braun});g.restore()}
 T(g,unterz(k),50,k.fakten.length?128:133,3.1,{w:600,lage:'center',breite:74,fuell:rot});if(k.fakten.length){g.strokeStyle=braun;g.lineWidth=.25;linie(g,[14,130.1],[86,130.1]);g.stroke();fakten(g,k.fakten,11,133.6,78,{farbe:braun,leise:'#6a4a33',gr:4.2})}
 // Bildnummer
 {const p=[85,17];g.fillStyle='#fbf5e6';g.beginPath();g.arc(...p,6.4,0,TAU);g.fill();g.strokeStyle=braun;g.lineWidth=.6;g.stroke();T(g,String(k.nr||1),p[0],p[1]+2.3,6.4,{f:RUND,w:400,lage:'center',breite:9.4,fuell:braun})}
 // Papierkorn und leichte Gebrauchsspuren
 g.save();g.globalCompositeOperation='multiply';for(let i=0;i<2600;i++){g.globalAlpha=.05+z()*.09;g.fillStyle='#8a6236';const s=.1+z()*.28;g.fillRect(z()*100,z()*150,s,s)}g.globalCompositeOperation='source-over';g.fillStyle='#fffaf0';for(let i=0;i<520;i++){g.globalAlpha=.18+z()*.3;const s=.08+z()*.2;g.fillRect(z()*100,z()*150,s,s*(1+z()*2))}
 g.globalCompositeOperation='multiply';g.globalAlpha=1;g.fillStyle=rad(g,50,72,58,104,[[0,'#c9964a00'],[1,'#b9803a66']]);g.fillRect(0,0,100,150);g.restore()}};

/* ---------- Königsblau: nur für einen Schalker Sieg ---------- */
function foerderturm(g,x,y,h,farbe,s=1){g.save();g.translate(x,y);g.scale(h/60*s,h/60);g.strokeStyle=g.fillStyle=farbe;g.lineCap='round';g.lineJoin='round';const l=(w,...p)=>{g.lineWidth=w;linie(g,...p);g.stroke()};
 // Gerüst
 l(1.1,[-4,0],[-4,-47]);l(1.1,[4,0],[4,-47]);for(let i=0;i<8;i++){const y=-i*5.8;l(.45,[-4,y],[4,y-5.8]);l(.45,[4,y],[-4,y-5.8]);l(.55,[-4,y-5.8],[4,y-5.8])}
 // Strebe
 l(1.5,[5,-45],[27,0]);l(1.1,[5,-38],[21,0]);for(let i=0;i<8;i++){const t=i/8,u=(i+1)/8,A=t=>[5+22*t,-45+45*t],B=t=>[5+16*t,-38+38*t];l(.4,A(t),B(u));l(.4,B(t),A(u))}
 l(1.3,[-9,-47],[13,-47]);l(.5,[-9,-50],[13,-50]);for(let i=-9;i<=13;i+=2.75)l(.35,[i,-47],[i,-50]);
 // Seilscheiben
 for(const c of[-1.5,7]){g.lineWidth=1.1;g.beginPath();g.arc(c,-53.4,5,0,TAU);g.stroke();for(let i=0;i<8;i++){const t=i/8*TAU;l(.32,[c,-53.4],[c+Math.cos(t)*5,-53.4+Math.sin(t)*5])}g.beginPath();g.arc(c,-53.4,.9,0,TAU);g.fill()}
 l(.9,[-8,-59.6],[13.5,-59.6]);l(.6,[-8,-59.6],[-6.6,-47]);l(.6,[13.5,-59.6],[12,-47]);l(.35,[-6.4,-53],[-34,0]);l(.35,[2,-55],[-30,0]);g.restore()}
function schlaegel(g,x,y,s,farbe){for(const d of[-1,1]){g.save();g.translate(x,y);g.scale(s*d,s);g.rotate(Math.PI/4);g.fillStyle=farbe;g.fillRect(-.42,-5,.84,11);if(d>0){g.beginPath();g.roundRect(-2.7,-6.3,5.4,2.7,.35);g.fill()}else{linie(g,[-3.7,-4.7],[-1,-6.1],[2.2,-6.1],[2.2,-3.6],[-1,-3.6]);g.closePath();g.fill()}g.restore()}}
const SILBER=['#8fa9cf','#ffffff','#c7d8f2','#7f9ccb','#f4f9ff','#b9cdee','#ffffff','#86a3d0'];
const koenigsblau={name:'Königsblau',nur:k=>k.siegNr>0,b:100,h:150,foto:[8,17,84,58],malen(g,k,foto,a){
 const B0='#004b9c',nacht='#020b1f',tief='#04245a',z=zufall(k.datum+k.tore),S=(x1=0,y1=0,x2=100,y2=150)=>lin(g,x1,y1,x2,y2,SILBER),X=50,Y=70,s04=VEREINE.s04;
 g.fillStyle=rad(g,X,Y,6,96,[[0,'#2f8cf0'],[.35,B0],[.72,tief],[1,nacht]]);g.fillRect(0,0,100,150);
 // Strahlenkranz
 g.save();g.globalCompositeOperation='screen';for(let i=0;i<44;i++){const t=i/44*TAU,d=TAU/44*(i%2?.5:.28);g.globalAlpha=i%2?.32:.7;g.fillStyle=rad(g,X,Y,22,100,[[0,'#bfe0ff'],[.5,'#2f7fe0'],[1,'#0a3a8000']]);linie(g,[X,Y],[X+Math.cos(t)*140,Y+Math.sin(t)*140],[X+Math.cos(t+d)*140,Y+Math.sin(t+d)*140]);g.fill()}g.restore();
 // Foto im gesprengten Fenster
 const fenster=(o=0)=>{linie(g,[8-o,23-o],[14-o*.4,17-o],[86+o*.4,17-o],[92+o,23-o],[92+o,75+o],[8-o,75+o]);g.closePath()};
 g.save();schatten(g,'#000b24',5,0,1.5);fenster(1.3);g.fillStyle=S(0,15,100,78);g.fill();g.restore();fenster(.55);g.fillStyle=tief;g.fill();
 g.save();fenster();g.clip();if(foto){bild(g,foto,a,this.foto);g.globalCompositeOperation='soft-light';g.fillStyle='#0a56c0';g.globalAlpha=.5;g.fillRect(0,0,100,80);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle=lin(g,0,46,0,75,['#04245a00','#04245ae6']);g.fillRect(0,46,100,30)}
 else{g.fillStyle=lin(g,0,17,0,75,['#0a2f73','#1f6fd0','#8cc4ff']);g.fillRect(0,0,100,80);for(let i=0;i<30;i++){g.globalAlpha=.5;g.fillStyle='#ffffff2a';const t=Math.PI+i/30*Math.PI;linie(g,[50,74],[50+Math.cos(t)*90,74+Math.sin(t)*90],[50+Math.cos(t+.05)*90,74+Math.sin(t+.05)*90]);g.fill()}g.globalAlpha=1;foerderturm(g,22,76,50,'#052a66',-1);foerderturm(g,78,76,50,'#052a66')}g.restore();
 if(foto)foerderturm(g,17,103,42,'#dceaff',-1);if(foto)foerderturm(g,83,103,42,'#dceaff');
 // Kohle: Kristalle am Boden
 {const n=9,m=6,P=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)P.push([i*100/n+(i%n?(z()-.5)*9:0),j?88+j*10.4+(j<m?(z()-.5)*7:0):88+Math.abs(i-n/2)*-1.9+(z()-.5)*8]);
  const f=(a,b,c)=>{const t=z(),F=t>.93?'#2c74d8':mischen(nacht,t>.6?'#0d3a86':'#07152f',z());g.fillStyle=lin(g,...a,...c,[mischen(F,'#ffffff',.07+z()*.08),F]);g.strokeStyle=t>.8?'#6fb0ff66':'#2b5fae44';g.lineWidth=.15;linie(g,a,b,c);g.closePath();g.fill();g.stroke()};
  g.save();schatten(g,'#0a54b8',4);linie(g,...P.slice(0,n+1),[100,150],[0,150]);g.closePath();g.fillStyle=nacht;g.fill();g.restore();
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=P[j*(n+1)+i],b=P[j*(n+1)+i+1],c=P[(j+1)*(n+1)+i],d=P[(j+1)*(n+1)+i+1];if(z()<.5){f(a,b,c);f(b,d,c)}else{f(a,b,d);f(a,d,c)}}
  g.strokeStyle='#cfe6ff';g.lineWidth=.25;linie(g,...P.slice(0,n+1));g.stroke()}
 // Stadion
 g.save();g.globalCompositeOperation='screen';g.fillStyle=rad(g,50,82,2,46,[[0,'#7fbcffcc'],[1,'#2f7fe000']]);g.fillRect(0,36,100,92);g.restore();
 const b=passt(k,foto?72:84,foto?50:56),B=bau(g,k,k.bau.verein==='s04'?s04:k.heim,b);held(g,B,50-B.b/2,101-B.h,'#ffffff',.6,'#00081c');
 // Konfetti
 for(let i=0;i<120;i++){const x=z()*100,y=z()*112;if(foto&&x>16&&x<84&&y>24&&y<104)continue;g.save();g.translate(x,y);g.rotate(z()*TAU);g.globalAlpha=.75+z()*.25;g.fillStyle=['#ffffff','#3f93f5','#0a55b8','#cfe2ff'][z()*4|0];const s=.5+z()*1.1;g.fillRect(-s,-s*.35,s*2,s*(.35+z()*.6));g.restore()}
 g.fillStyle=lin(g,0,118,0,150,['#020b1f00','#020b1fd0','#020b1fe8']);g.fillRect(0,118,100,32);
 // Ergebnis in Silber
 {const y=123.4,o={f:BREIT,w:880,lage:'center',breite:78};g.save();schatten(g,'#00050f',3,0,1.2);T(g,k.tore,50,y,31,{...o,fuell:nacht,rand:nacht,dicke:1.7});g.restore();T(g,k.tore,50,y,31,{...o,fuell:'#0b5fd0',rand:'#0b5fd0',dicke:1});T(g,k.tore,50,y,31,{...o,fuell:lin(g,16,99,86,126,SILBER)})}
 // Band mit dem Sieg
 g.save();schatten(g,'#00081c',2,0,.6);linie(g,[22,8.2],[78,8.2],[81.5,13],[78,17.8],[22,17.8],[18.5,13]);g.closePath();g.fillStyle=S(18,8,82,18);g.fill();g.restore();T(g,k.auswaerts?'Auswärtssieg':'Heimsieg',50,15.6,7,{f:BREIT,w:880,lage:'center',breite:52,fuell:B0});
 T(g,spiel(k),50,130.9,6.2,{f:BREIT,w:800,lage:'center',breite:80,fuell:'#fff'});T(g,[k.stadion,unterz(k)].join(', '),50,134.8,2.8,{w:550,lage:'center',breite:82,fuell:'#e2eeff'});
 fakten(g,k.fakten,12,138.6,76,{farbe:'#fff',leise:'#c4dbff',gr:3.6});
 // Rahmen aus Silber mit den Werkzeugen der Knappen
 g.beginPath();g.rect(0,0,100,150);g.roundRect(4,4,92,142,3);g.fillStyle=S(0,0,100,150);g.fill('evenodd');g.strokeStyle='#ffffffcc';g.lineWidth=.2;g.strokeRect(1.4,1.4,97.2,147.2);g.strokeStyle='#0a3a80';g.lineWidth=.35;g.beginPath();g.roundRect(4,4,92,142,3);g.stroke();
 for(const[x,s]of[[11.5,1],[88.5,-1]]){g.save();schatten(g,'#00081c',1.4,0,.4);g.beginPath();g.arc(x,12.6,5.4,0,TAU);g.fillStyle=S(x-6,7,x+6,18);g.fill();g.restore();g.beginPath();g.arc(x,12.6,4.6,0,TAU);g.fillStyle=B0;g.fill();if(s>0)schlaegel(g,x,12.9,.5,'#fff');else{T(g,'Sieg',x,11.5,2,{lage:'center',fuell:'#dbe9ff',w:600});T(g,String(k.siegNr||1),x,15.6,4.6,{f:ENG,w:750,lage:'center',breite:7,fuell:'#fff'})}}}};
const alt={...Druck.DESIGNS};for(const n in alt)delete Druck.DESIGNS[n];
Object.assign(Druck.DESIGNS,{koenigsblau,holo,gold,trikot,flutlicht,bauplan,retro},alt);
})();
