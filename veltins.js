// Veltins-Arena: eigenes, besonders ausführliches Modell nach Fotos. Maße in Metern, Grundriss gegen den Uhrzeigersinn.
// Blick von Südwesten: vorn die lange Seite mit dem Eingangsbau, rechts die Südseite mit Schriftzug und herausgefahrenem Rasen.
Modelle.blick={...Modelle.blick,gelsenkirchen:[-40,37]};
Modelle.gelsenkirchen=(()=>{
const{quader,baeume,umriss,lerp,FX,FY}=Stadionbild;
const A=99,B=83,LX=68,LY=53,TR=31,OX=49,OY=29,ZD=48; // Außenmaß, Ecken, Traufe, Dachöffnung, First
const ECK=[[-LX,-B],[LX,-B],[A,-LY],[A,LY],[LX,B],[-LX,B],[-A,LY],[-A,-LY]];
// Buchstaben als Striche in einem Feld von 0,6 mal 1
const ABC={V:[[[0,1],[.3,0],[.6,1]]],E:[[[.52,1],[0,1],[0,0],[.52,0]],[[0,.52],[.44,.52]]],L:[[[0,1],[0,0],[.5,0]]],T:[[[0,1],[.6,1]],[[.3,1],[.3,0]]],I:[[[.1,1],[.1,0]]],N:[[[0,0],[0,1],[.55,0],[.55,1]]],S:[[[.54,.86],[.4,1],[.14,1],[0,.86],[0,.66],[.14,.54],[.42,.46],[.55,.34],[.55,.14],[.4,0],[.13,0],[0,.14]]],A:[[[0,0],[.3,1],[.6,0]],[[.11,.34],[.49,.34]]],R:[[[0,0],[0,1],[.4,1],[.54,.87],[.54,.64],[.4,.5],[0,.5]],[[.28,.5],[.56,0]]],'-':[[[.05,.45],[.35,.45]]]};
const BR={I:.2,L:.52,E:.54,'-':.4};
const breite=(t,sp)=>[...t].reduce((s,c)=>s+(BR[c]||.6)+sp,-sp)-(t.includes('LT')?.3:0);
function schrift(Z,t,ort,c,sp=.26){let u=0,vor='';for(const b of t){if(vor+b==='LT')u-=.3;vor=b;for(const l of ABC[b])Z.linie(l.map(([x,y])=>ort(u+x,y)),c);u+=(BR[b]||.6)+sp}return u}
// Kasten an einer Wand: e = Richtung der Wand, m = Punkt auf der Wand, aus = Abstand nach außen
const wand=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),e=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[e[1],-e[0]];return{l,e,n,X:(u,z,a=0)=>[p[0]+e[0]*u+n[0]*a,p[1]+e[1]*u+n[1]*a,z]}};
const prisma=(Z,f,z0,z1,ton,dach)=>{const n=f.length;for(let i=0;i<n;i++){const a=f[i],b=f[(i+1)%n];Z.flaeche([[...a,z0],[...b,z0],[...b,z1],[...a,z1]],ton,3.4)}if(dach)Z.poly(f.map(p=>[...p,z1]),dach)};
const rechteck=(W,u,b,a0,a1)=>[[u-b/2,a1],[u+b/2,a1],[u+b/2,a0],[u-b/2,a0]].map(([s,a])=>W.X(s,0,a).slice(0,2));
// Treppenturm: offene weiße Podeste mit schrägen Läufen
function treppe(Z,W,u,b=9,t=7,z0=0,h=24){prisma(Z,rechteck(W,u,b,0,t),z0,h,1.6,'s2');const n=Math.round((h-z0)/5.6);
 for(let k=0;k<=n;k++){const z=lerp(z0+1,h,k/n);prisma(Z,rechteck(W,u,b+1.4,0,t+.8),z-1.5,z,7.8,k===n?'s9':'s7')}
 for(let k=0;k<n;k++){const z=lerp(z0+1,h,k/n),y=lerp(z0+1,h,(k+1)/n)-1.5,s=k%2?-1:1;Z.linie([W.X(u-s*b*.42,z,t+.1),W.X(u+s*b*.42,y,t+.1)],'ww')}
 for(const s of[-1,1])Z.linie([W.X(u+s*b/2,z0,t+.1),W.X(u+s*b/2,h,t+.1)],'w')}
// Glasturm mit Aufzug
function glasturm(Z,W,u,b,t,h){const f=rechteck(W,u,b,0,t);prisma(Z,f,0,h,2.6,'s7');for(let i=1;i<5;i++)Z.linie([W.X(u-b/2+i*b/5,0,t),W.X(u-b/2+i*b/5,h,t)],'w');for(let z=3;z<h;z+=3)Z.linie([W.X(u-b/2,z,t),W.X(u+b/2,z,t)],'w');Z.linie([...f,f[0]].map(p=>[...p,h]),'ww')}
function fassade(Z,W,sued){
 const F=(u0,u1,z0,z1,c,a=0)=>Z.poly([W.X(u0,z0,a),W.X(u1,z0,a),W.X(u1,z1,a),W.X(u0,z1,a)],c),L=W.l;
 if(!Z.sichtbar([W.X(0,0),W.X(L,0),W.X(L,9),W.X(0,9)]))return false;
 F(0,L,0,TR,'s2');F(0,L,TR-4.5,TR,'s0');
 // Geschosse: Glasbänder mit Spiegelung, dazwischen helle Brüstungen
 for(const[z0,z1]of[[1,6.6],[9,14.2],[16.6,21.4]]){F(0,L,z0,z1,'s1');for(let u=1.2,i=0;u<L-4;u+=4.6,i++)if((i*7+Math.round(z0))%5<2)F(u,Math.min(L,u+3.8),z0+.5,z1-.5,'s3')}
 for(const[z0,z1]of[[7,8.6],[14.6,16.1],[21.9,23.6]]){F(0,L,z0,z1,'s7');Z.linie([W.X(0,z0,.1),W.X(L,z0,.1)],'k2')}
 for(let u=0;u<=L+.1;u+=L/Math.round(L/4.6))Z.linie([W.X(u,0),W.X(u,TR-4.5)],'w');
 for(let u=0;u<=L+.1;u+=L/Math.round(L/13.8))Z.linie([W.X(u,0,.2),W.X(u,TR-1,.2)],'ww');
 if(sued){ // Durchfahrt für den Rasen
  const m=L/2;F(m-44,m+44,0,8.6,'s0');for(let u=m-44;u<=m+44.1;u+=11)Z.linie([W.X(u,0),W.X(u,8.6)],'mm');F(m-47,m+47,8.6,10.4,'s8',1.5)}
 return true}
const zD=u=>ZD+.5-(ZD-TR-2.5)*Math.pow(u,1.7);
function dach(Z){
 // Ring aus Feldern: gerade Seiten in Bahnen, die Ecken fächern vom Eck der Öffnung aus
 const T=[9,5,6,5,9,5,6,5],INN=[[-OX,-OY],[OX,-OY],[OX,-OY],[OX,OY],[OX,OY],[-OX,OY],[-OX,OY],[-OX,-OY]],f=[],st=6;
 const ex=ECK.map((p,i)=>{const s=1+3.4/Math.hypot(p[0],p[1]);return[p[0]*s,p[1]*s]});
 for(let k=0;k<8;k++){const a=ex[k],b=ex[(k+1)%8],ia=INN[k],ib=INN[(k+1)%8];for(let j=0;j<T[k];j++){const g=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)],h=t=>[lerp(ia[0],ib[0],t),lerp(ia[1],ib[1],t)];const t0=j/T[k],t1=(j+1)/T[k];
  const pt=(t,u)=>{const p=h(t),q=g(t);return[lerp(p[0],q[0],u),lerp(p[1],q[1],u),zD(u)]};f.push({ecke:k%2,j,p:pt,t0,t1,tief:Z.tief(pt((t0+t1)/2,.6)),k})}}
 f.sort((x,y)=>y.tief-x.tief);
 for(const q of f){const m=(q.t0+q.t1)/2;for(let s=0;s<st;s++){const a=s/st,b=(s+1)/st;
   if(q.ecke)for(const[x,y,d]of[[q.t0,m,9],[m,q.t1,q.k===1||q.k===3?8:9]])Z.poly([q.p(x,a),q.p(y,a),q.p(y,b),q.p(x,b)],'s'+d); // gefaltete Membran
   else Z.poly([q.p(q.t0,a),q.p(q.t1,a),q.p(q.t1,b),q.p(q.t0,b)],q.k===2?'s8':'s9')}
  const naht=(t,c)=>Z.linie(Array.from({length:st+1},(_,s)=>q.p(t,s/st)),c);naht(q.t0,q.j?'k':'k2');if(q.ecke)naht(m,'k');
  for(const u of q.ecke?[.62]:[.34,.67])Z.linie([q.p(q.t0,u),q.p(q.t1,u)],'k')}
 return ex}
function kuppel(Z){ // Schiebedach: geparkte Flügel, Rahmen und Fachwerk der offenen Mitte
 const y0=OY+1.5,zy=y=>zD((Math.abs(y)-OY)/(B+3-OY))+1.5;
 const fluegel=(s,t)=>{const n=5,X=OX+1,q=[];for(let i=0;i<n;i++){const a=s*lerp(y0,t,i/n),b=s*lerp(y0,t,(i+1)/n);Z.flaeche([[-X,a,zy(a)],[X,a,zy(a)],[X,b,zy(b)],[-X,b,zy(b)]],9,1.6,1)}
  for(let k=0;k<=10;k++){const x=lerp(-X,X,k/10);Z.linie([y0,(y0+t)/2,t].map(y=>[x,s*y,zy(y)]),k%5?'k':'k2')}
  if(s<0){const z=zy(t);Z.poly([[-X,-t,z-1.7],[X,-t,z-1.7],[X,-t,z],[-X,-t,z]],'s2');Z.poly([[X,-t,zy(t)-1.7],[X,-y0,zy(y0)-1.7],[X,-y0,zy(y0)],[X,-t,zy(t)]],'s5')}else Z.linie([[-X,t,zy(t)],[X,t,zy(t)]],'kk')};
 fluegel(1,OY+20);fluegel(-1,OY+24);
 const zb=y=>ZD+1.2+3.2*(1-(y/OY)**2),n=8;
 // Querbinder als Fachwerk
 for(let k=n-1;k>0;k--){const x=lerp(OX,-OX,k/n)*1,o=[],u=[],d=[];for(let i=0;i<=8;i++){const y=lerp(OY,-OY,i/8);o.push([x,y,zb(y)]);u.push([x,y,zb(y)-4.4]);d.push([x,y,zb(y)-(i%2?4.4:0)])}Z.linie(u,'se');Z.linie(d,'w');Z.linie(o,'m')}
 for(const y of[12,0,-12]){const o=[],d=[];for(let i=0;i<=16;i++){const x=lerp(-OX,OX,i/16);o.push([x,y,zb(y)]);d.push([x,y,zb(y)-(i%2?3.6:0)])}Z.linie(d,'w');Z.linie(o,'m')}
 // Rahmen
 for(const s of[-1,1]){const x=s*(OX+1.6),w=1.8;Z.poly([[x-w,OY+20,zy(OY+20)+.4],[x-w,OY,ZD+2.2],[x-w,0,ZD+5],[x-w,-OY,ZD+2.2],[x-w,-OY-24,zy(OY+24)+.4],[x+w,-OY-24,zy(OY+24)+.4],[x+w,-OY,ZD+2.2],[x+w,0,ZD+5],[x+w,OY,ZD+2.2],[x+w,OY+20,zy(OY+20)+.4]],'s9');Z.linie([[x+w,-OY-24,zy(OY+24)],[x+w,-OY,ZD+2.2],[x+w,0,ZD+5],[x+w,OY,ZD+2.2],[x+w,OY+20,zy(OY+20)]],'k2')}
 for(const s of[1,-1])Z.linie([[-OX,s*OY,ZD+2],[OX,s*OY,ZD+2]],'mm')}
function innen(Z){
 const R=(u,z)=>umriss(FX+8+36*u,FY+7+36*u,lerp(9,5,u),z),H=33;Z.poly(R(0,0),'s6');for(let x=-48;x<=48;x+=12)Z.linie([[x,-38,0],[x,38,0]],'k');
 let u0=0,z0=2;for(const[u1,z1,t]of[[.44,11,4.4],[1,H,4.1]]){const a=R(u0,z0),b=R(u1,z1);Z.band(a,R(u0,z0-2),2,1);const m=Z.band(b,a,t,2.4);for(let r=1;r<7;r++)Z.ringlinie(a.map((p,i)=>[0,1,2].map(q=>lerp(p[q],b[i][q],r/7))),'k',m);Z.speichen(a,b,3,'w',m);Z.ringlinie(b,'ww',m);u0=u1+.02;z0=z1+4}
 // Videowürfel mit Seilen
 for(const x of[-OX,-16,16,OX])for(const y of[-OY,OY])Z.linie([[x,y,ZD],[x*.12,y*.17,37]],'se');
 quader(Z,0,0,27,13,11,9,2.4);const l=[[[-5.7,-5.6],[5.7,-5.6]],[[6.6,-4.7],[6.6,4.7]]];for(const[a,b]of l)Z.poly([[...a,28.6],[...b,28.6],[...b,34.6],[...a,34.6]],'li');Z.linie([[-6.5,-5.6,35.6],[6.5,-5.6,35.6],[6.5,5.6,35.6]],'bk')}
function rasen(Z){ // Rasenwanne vor der Südseite, 105 mal 68
 const x0=A+5,m=x0+FX,E=(a,b,z=0)=>[[m-a,-b,z],[m+a,-b,z],[m+a,b,z],[m-a,b,z]];
 Z.poly([[A-4,-46,0],[m+FX+8,-46,0],[m+FX+8,46,0],[A-4,46,0]],'s2');for(const y of[-43,-40.5,40.5,43])Z.linie([[A,y,.1],[m+FX+7,y,.1]],'w');
 Z.poly(E(FX+3,FY+4,.3),'g1');for(let i=0;i<12;i++){const a=m-FX-2+i*(2*FX+4)/12,b=a+(2*FX+4)/12;Z.poly([[a,-FY-2.5,.4],[b,-FY-2.5,.4],[b,FY+2.5,.4],[a,FY+2.5,.4]],i%2?'r3':'r4')}
 const K=(x,R,a=0,e=Math.PI*2)=>Array.from({length:25},(_,i)=>{const f=a+(e-a)*i/24;return[x+R*Math.cos(f),R*Math.sin(f),.4]});
 Z.linie([...E(FX,FY,.4),E(FX,FY,.4)[0]],'ww');Z.linie([[m,-FY,.4],[m,FY,.4]],'ww');Z.linie(K(m,9.15),'ww');
 for(const s of[-1,1]){const x=m+s*FX;for(const[t,b]of[[16.5,20.2],[5.5,9.2]])Z.linie([[x,-b,.4],[x-s*t,-b,.4],[x-s*t,b,.4],[x,b,.4]],'ww');Z.linie(K(x-s*11,9.15,s>0?Math.PI-.93:-.93,s>0?Math.PI+.93:.93),'ww');Z.linie([[x,-3.7,.4],[x,-3.7,3],[x,3.7,3],[x,3.7,.4]],'ww')}}
function portal(Z,x){ // weißer Gitterträger am Ende des Rasens
 const n=14,g=[];for(const[dx,z]of[[0,5],[0,11],[5,5],[5,11]])g.push([[x+dx,-52,z],[x+dx,52,z]]);for(const y of[-50,50])for(const dx of[0,5])g.push([[x+dx,y,0],[x+dx,y,11]]);
 const d=[];for(let i=0;i<n;i++){const a=lerp(-52,52,i/n),b=lerp(-52,52,(i+1)/n);d.push([[x+5,a,i%2?5:11],[x+5,b,i%2?11:5]],[[x,a,11],[x+5,b,11]])}
 Z.poly([[x+4,-50,0],[x+13,-50,0],[x+13,54,0],[x+4,54,0]],'sh');for(const l of g)Z.linie(l,'gz');for(const l of d)Z.linie(l,'m')}
return Z=>{
 // Umgebung
 const au=f=>ECK.map(p=>[p[0]*f,p[1]*f,0]);Z.poly(au(1.24),'pl');
 Z.poly(ECK.map(p=>[p[0]*1.03+17,p[1]*1.03+7,0]),'sh');
 for(let k=0;k<5;k++)Z.linie([[-58+k*2.5,-B-30+k*2.4,.2],[34-k*2.5,-B-30+k*2.4,.2]],'w');
 baeume(Z,[[-88,64],[-104,44,.9],[-112,18,1.1],[-114,-8,.8],[-108,-34,1]].map(p=>[p[0]*1.05,p[1]*1.08,p[2]||1]));
 rasen(Z);baeume(Z,Array.from({length:11},(_,i)=>[A+14+i*9.4,50.5,.62+(i*7%4)/14]));
 innen(Z);
 // Fassade und Anbauten, von fern nach nah
 const W=ECK.map((p,i)=>wand(p,ECK[(i+1)%8]));
 for(const i of[7,2,1,0])fassade(Z,W[i],i===2);
 const ex=dach(Z);kuppel(Z);
 // Blaue Traufe
 for(const i of[7,2,1,0]){const a=ex[i],b=ex[(i+1)%8],f=[[...a,TR-2.6],[...b,TR-2.6],[...b,TR+3],[...a,TR+3]];if(!Z.sichtbar(f))continue;Z.poly(f,i===2?'bd':i===1?'bm':'bk');Z.linie([f[3],f[2]],'ww');Z.linie([f[0],f[1]],'kk');const n=Math.round(W[i].l/9);for(let k=1;k<n;k++)Z.linie([0,3].map(q=>f[q].map((v,j)=>lerp(v,f[q?2:1][j],k/n))),'k')}
 // Schriftzug auf der Südseite, aufrecht über der blauen Kante
 {const h=9.4,x=A+1.2,z=TR+4.6,sp=.24,l1=breite('VELTINS',sp)*h,l2=breite('ARENA',sp)*h,lu=9.5,ges=l1+l2+lu;let y=-ges/2;const ort=y=>(u,v)=>[x,y+u*h,z+v*h];
  schrift(Z,'VELTINS',ort(y),'vt',sp);y+=l1+1.8;Z.poly([[x,y,z],[x,y+6,z],[x,y+6,z+5.4],[x,y+3,z+8],[x,y,z+5.4]],'bk');Z.poly([[x,y,z],[x,y+6,z],[x,y+6,z+1.8],[x,y,z+1.8]],'r4');Z.linie([[x,y+1.2,z+4],[x,y+3,z+5.6],[x,y+4.8,z+4]],'ww');y+=lu-1.8;schrift(Z,'ARENA',ort(y),'vl',sp)}
 // Treppentürme
 treppe(Z,W[7],W[7].l*.55);
 for(const[u,z]of[[.95,0],[.5,10.4],[.05,0]])treppe(Z,W[2],W[2].l*u,9,7,z,24);
 treppe(Z,W[1],W[1].l*.86,8);glasturm(Z,W[1],W[1].l*.5,11,11,26);treppe(Z,W[1],W[1].l*.14,8);
 for(const u of[.97,.83,.68])treppe(Z,W[0],W[0].l*u,8.5);
 // Eingangsbau: verglaster Vorbau mit überstehendem hellem Dach und Schriftzug
 {const w=W[0],m=w.l*.40,G=l=>l.map(([u,a])=>w.X(m+u,0,a).slice(0,2)),k=G([[-21,0],[-19,23],[13,27],[21,16],[21,0]]).slice(),d=G([[-24,0],[-22,26.5],[14.500,31],[24.5,18],[24.5,0]]);
  Z.poly(d.map(p=>[p[0]+7,p[1]+1,0]),'sh');prisma(Z,k,0,17,2.4,null);
  const seiten=[[k[0],k[1]],[k[1],k[2]],[k[2],k[3]],[k[3],k[4]]];for(const[a,b]of seiten){const V=wand(a,b);if(!Z.sichtbar([V.X(0,0),V.X(V.l,0),V.X(V.l,9),V.X(0,9)]))continue;const n=Math.max(3,Math.round(V.l/3.4));
   for(let i=0;i<n;i++)for(let j=0;j<3;j++)Z.poly([[i+.1,j],[i+.9,j],[i+.9,j+1],[i+.1,j+1]].map(([p,q],r)=>V.X(p*V.l/n,.8+q*4+(r<2?.25:-.25),.05)),(i*5+j*3)%7<2?'s4':j?'s1':'s2');
   for(const z of[4.8,8.8,12.8])Z.linie([V.X(0,z,.1),V.X(V.l,z,.1)],'ww');for(let i=0;i<=n;i++)Z.linie([V.X(i*V.l/n,0,.1),V.X(i*V.l/n,13,.1)],'w')}
  prisma(Z,d,14.6,18.4,8,'s8');Z.poly(G([[-20,3],[-18.5,23],[13,27],[20.5,16.5],[20.5,3]]).map(p=>[...p,18.45]),'s7');
  for(const[u,a]of[[-9,10],[2,12],[11,9]])prisma(Z,G([[u-2.4,a+1.8],[u+2.4,a+1.8],[u+2.4,a-1.8],[u-2.4,a-1.8]]),18.4,20.2,6,'s9');
  const V=wand(d[1],d[2]),h=2.7,t='VELTINS-ARENA',l=breite(t,.3)*h;schrift(Z,t,(u,v)=>V.X((V.l-l)/2+u*h,15.2+v*h,.2),'vk',.3);
  Z.poly([V.X(V.l*.36,0,-3.9),V.X(V.l*.64,0,-3.9),V.X(V.l*.64,4.3,-3.9),V.X(V.l*.36,4.3,-3.9)],'li')}
 // Fahnen und Bus auf dem Vorplatz
 for(let i=0;i<6;i++){const x=22+i*8,y=-B-19;Z.linie([[x,y,0],[x,y,11]],'m');Z.poly([[x,y,11],[x+3,y,11],[x+3,y,4.5],[x,y,4.5]],'bk');Z.linie([[x+.7,y,8],[x+2.3,y,8]],'ww')}
 for(const x of[40,57])quader(Z,x,-B-30,0,13,3.4,3.8,7.6,[7,1,1],'s1');
 baeume(Z,[[-80,-92,1.1],[-94,-80,.9],[-70,-102,.85],[84,-92,1],[96,-80,.85]]);
 baeume(Z,Array.from({length:11},(_,i)=>[A+16+i*9.4,-51,.62+(i*5%4)/14]));portal(Z,A+5+2*FX+9)}})();
