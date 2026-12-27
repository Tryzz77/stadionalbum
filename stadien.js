// Stadionbilder: jedes Stadion wird als kleines Modell in Metern beschrieben und schräg von oben gezeichnet.
// Farben kommen aus CSS: Klassen s0 (dunkel) bis s9 (hell), z (Zweitfarbe), k/kk (dunkle Linie), w/ww (helle Linie).
const Stadionbild=(()=>{
const N=96,TAU=Math.PI*2,FX=52.5,FY=34;
function zeichner(az=-24,el=46){
 const ca=Math.cos(az*Math.PI/180),sa=Math.sin(az*Math.PI/180),se=Math.sin(el*Math.PI/180),ce=Math.cos(el*Math.PI/180);
 const L=[],b=[1e9,1e9,-1e9,-1e9];
 const P=p=>{const x=p[0]*ca-p[1]*sa,y=-((p[0]*sa+p[1]*ca)*se+(p[2]||0)*ce);if(x<b[0])b[0]=x;if(y<b[1])b[1]=y;if(x>b[2])b[2]=x;if(y>b[3])b[3]=y;return[x,y]};
 const f=n=>{const r=Math.round(n*10)/10;return Object.is(r,-0)?0:r};
 const weg=(q,zu)=>{let o='',px,py;q.forEach((p,i)=>{const x=f(p[0]),y=f(p[1]);if(i&&x===px&&y===py)return;o+=(i?' ':'M')+x+' '+y;px=x;py=y});return o+(zu?'Z':'')};
 const add=(c,d)=>{if(!d)return;const l=L[L.length-1];if(l&&l[0]===c)l[1]+=d;else L.push([c,d])};
 const tief=p=>p[0]*sa+p[1]*ca; // groß = weit weg
 const area=q=>{let s=0;for(let i=0;i<q.length;i++){const a=q[i],c=q[(i+1)%q.length];s+=a[0]*c[1]-c[0]*a[1]}return s/2};
 const LI=(()=>{const v=[-.55,-.35,.76],m=Math.hypot(...v);return v.map(x=>x/m)})();
 const licht=(a,b_,c)=>{const u=[b_[0]-a[0],b_[1]-a[1],b_[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],m=Math.hypot(...n)||1;return(n[0]*LI[0]+n[1]*LI[1]+n[2]*LI[2])/m};
 const ton=t=>'s'+Math.max(0,Math.min(9,Math.round(t)));
 const Z={L,b,P,add,weg,tief,sa0:sa,
  poly(p,c){add(c,weg(p.map(P),1))},
  linie(p,c){add(c,weg(p.map(P)))},
  stab(l,c='mm'){const d=l.map(p=>weg(p.map(P))).join('');add(c+'0',d);add(c,d)},
  // Fläche, die nur von vorn sichtbar ist; Ton nach Licht
  flaeche(p,basis,spanne=2.4,beide){const q=p.map(P);if(area(q)>=0&&!beide)return false;let l=licht(p[0],p[1],p[2]);if(beide&&l<0)l=-l;add(ton(basis+spanne*(l-.35)),weg(q,1));return true},
  sichtbar(p){return area(p.map(P))<0},
  // Band zwischen zwei Ringen, a innen/unten, b außen/oben
  band(A,B,basis,spanne=2.4,o={}){const n=A.length,m=[];const T=new Map();
   for(let i=0;i<n;i++){const j=(i+1)%n;if(o.aus&&o.aus(i)){m.push(0);continue}const q=[P(A[i]),P(A[j]),P(B[j]),P(B[i])];const v=o.beide||area(q)<0;m.push(v?1:0);if(!v)continue;let l=licht(A[i],A[j],B[j]);if(o.beide&&l<0)l=-l;const t=o.fest||ton(basis+spanne*(l-.35)+(o.zick?(i>>o.zick&1?.8:-.4):0));if(!T.has(t))T.set(t,[]);const R=T.get(t),z=R[R.length-1];if(z&&z[1]===i-1)z[1]=i;else R.push([i,i])}
   for(const[t,R]of T){let d='';for(const[a,e]of R){const u=[],w=[];for(let i=a;i<=e+1;i++){u.push(P(A[i%n]));w.push(P(B[i%n]))}d+=weg(u.concat(w.reverse()),1)}add(t,d)}return m},
  ringlinie(A,c,m){let d='',q=[];const n=A.length;for(let i=0;i<=n;i++){const j=i%n;q.push(P(A[j]));if(i===n||(m&&!m[j])){if(q.length>1)d+=weg(q);q=[]}}add(c,d)},
  speichen(A,B,s,c,m,v=0){let d='';for(let i=v;i<A.length;i+=s)if(!m||m[i]&&m[(i+A.length-1)%A.length])d+=weg([P(A[i]),P(B[i])]);add(c,d)}};
 return Z}
const lerp=(a,b,t)=>a+(b-a)*t;
// Umriss: n=2 Ellipse, groß = Rechteck, 'okt' = Achteck
function umriss(A,B,n,z,hf){const r=[];for(let i=0;i<N;i++){const f=i/N*TAU,c=Math.cos(f),s=Math.sin(f),C=Math.abs(c),S=Math.abs(s);const k=n==='okt'?1/Math.max(C,S,(C+S)/1.46):Math.pow(Math.pow(C,n)+Math.pow(S,n),-1/n);r.push([A*c*k,B*s*k,typeof z==='function'?z(i,f):z*(hf?hf(f):1)])}return r}
const schnitt=(S,C)=>{ // konvexes Vieleck S an C schneiden (Grundriss)
 let o=S;const n=C.length;let ar=0;for(let i=0;i<n;i++){const a=C[i],b=C[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]}const sg=ar>0?1:-1;
 for(let i=0;i<n&&o.length;i++){const a=C[i],b=C[(i+1)%n],d=p=>sg*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]));const q=[];o.forEach((p,k)=>{const v=o[(k+o.length-1)%o.length],e=d(p),g=d(v);if(e>=0!==g>=0){const t=g/(g-e);q.push([v[0]+(p[0]-v[0])*t,v[1]+(p[1]-v[1])*t,0])}if(e>=0)q.push(p)});o=q}return o};
const eck=(x,y,z=0)=>[[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]];
function platz(Z,o){ // Boden, Laufbahn, Spielfeld
 const r=o.rand||7;
 if(o.bahn){Z.poly(umriss(FX+r+o.bahn+7,FY+r+o.bahn,2.7,0),'s4');for(const e of[2,4,6])Z.ringlinie(umriss(FX+r+7+e*o.bahn/8,FY+r+e*o.bahn/8,2.9,0),'w');Z.poly(umriss(FX+r+6,FY+r,3.2,0),'s3')}
 else Z.poly(eck(FX+r,FY+r),'s3');
 const hell=o.sonne?schnitt(eck(FX+2,FY+2),o.sonne.map(p=>[p[0]+p[2]*.55,p[1]+p[2]*.32,0])):null;
 const streif=(u,h1,h2)=>{for(let i=0;i<10;i++){const a=-FX-2+i*(2*FX+4)/10,b=a+(2*FX+4)/10;let q=[[a,-FY-2,0],[b,-FY-2,0],[b,FY+2,0],[a,FY+2,0]];if(u)q=schnitt(q,u);if(q.length>2)Z.poly(q,i%2?h1:h2)}};
 streif(null,hell?'r1':'r3',hell?'r2':'r4');if(hell&&hell.length>2)streif(hell,'r3','r4');
 const kreis=(x,y,R,a=0,e=TAU)=>{const q=[];for(let i=0;i<=20;i++){const f=a+(e-a)*i/20;q.push([x+R*Math.cos(f),y+R*Math.sin(f),0])}return q};
 Z.linie([...eck(FX,FY),[-FX,-FY,0]],'ww');Z.linie([[0,-FY,0],[0,FY,0]],'ww');Z.linie(kreis(0,0,9.15),'ww');
 for(const s of[-1,1]){Z.linie([[s*FX,-20.2,0],[s*(FX-16.5),-20.2,0],[s*(FX-16.5),20.2,0],[s*FX,20.2,0]],'ww');Z.linie([[s*FX,-9.2,0],[s*(FX-5.5),-9.2,0],[s*(FX-5.5),9.2,0],[s*FX,9.2,0]],'ww');
  Z.linie([[s*FX,-3.7,0],[s*FX,-3.7,2.6],[s*FX,3.7,2.6],[s*FX,3.7,0]],'ww')}}
function lampen(Z,x,y,z,b=9,h=6,sp=4,ze=3){ // Flutlichtfeld, zur Kamera gedreht
 const c=Z.P([x,y,z]);const q=[[-b/2,-h],[b/2,-h],[b/2,0],[-b/2,0]].map(([u,v])=>[c[0]+u,c[1]+v]);Z.P([x,y,z+h*1.5]);Z.add('s1',Z.weg(q,1));let d='';for(let i=0;i<sp;i++)for(let j=0;j<ze;j++){const a=c[0]-b/2+(i+.5)*b/sp,e=c[1]-h+(j+.5)*h/ze,r=Math.min(b/sp,h/ze)*.33;d+=`M${(a-r).toFixed(1)} ${e.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2*r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2*r).toFixed(1)} 0`}Z.add('li',d)}
function mast(Z,x,y,h,o={}){ // Gittermast
 const w=o.w||2.6,t=o.t||1,dx=o.nx||0,dy=o.ny||0,K=(z,u)=>{const k=lerp(w,t,z/h),c=Z.P([x+dx*z/h,y+dy*z/h,z]);return[c[0]+u*k/2,c[1]]};
 if(o.rohr){Z.add('s7',Z.weg([K(0,-1),K(0,1),K(h,1),K(h,-1)],1));Z.add('s4',Z.weg([K(0,.1),K(0,1),K(h,1),K(h,.1)],1))}
 else{let d=Z.weg([K(0,-1),K(h,-1)])+Z.weg([K(0,1),K(h,1)]);const n=Math.round(h/5);for(let i=0;i<n;i++){d+=Z.weg([K(i*h/n,-1),K((i+1)*h/n,1)])+Z.weg([K(i*h/n,1),K((i+1)*h/n,-1)])}Z.add('m0',d);Z.add('m',d)}
 if(o.lampe!==0)lampen(Z,x+dx,y+dy,h,o.b||9,o.lh||6,o.sp||4,o.ze||3)}
function baeume(Z,l){for(const[x,y,g=1]of l){const c=Z.P([x,y,0]),r=3.6*g;Z.P([x,y,r*2.6]);const K=(a,b,q)=>`M${(a-q).toFixed(1)} ${b.toFixed(1)}a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(2*q).toFixed(1)} 0a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(-2*q).toFixed(1)} 0`;Z.add('sh',K(c[0]+1.6*g,c[1]+.6,r*.9));Z.add('b1',K(c[0],c[1]-r,r)+K(c[0]+r*.6,c[1]-r*.6,r*.7));Z.add('b2',K(c[0]-r*.28,c[1]-r*1.35,r*.62))}}
// ---------- Rundbau ----------
function rund(Z,o){
 const g=(o.rand||7)+(o.bahn||0),gx=g+(o.bahn?7:0),n1=o.n||6,n0=o.ni||(o.bahn?3:12),nn=u=>n1==='okt'?(u>.25?'okt':14):Math.exp(lerp(Math.log(n0),Math.log(n1),Math.min(1,u*1.15)));
 const hf=o.hoch?f=>{const c=Math.cos(f),s=Math.sin(f),q=x=>Math.max(0,x)**2;return 1+(o.hoch.o||0)*q(c)+(o.hoch.w||0)*q(-c)+(o.hoch.n||0)*q(s)+(o.hoch.s||0)*q(-s)}:()=>1;
 const R=(u,z,ex=0)=>umriss(FX+gx+o.a*u+ex,FY+g+o.b*u+ex,nn(u),z,hf);
 const aus=o.luecke?i=>{let d=Math.abs(i/N*360-o.luecke[0])%360;if(d>180)d=360-d;return d<o.luecke[1]}:null;
 const H=o.h,D=o.dach,F=o.fas||{},ueb=o.ueber||0;
 const dz=(u,basis)=>(i,f)=>{let z=basis*hf(f);if(D.wellen){const k=i/N*D.wellen%1;z+=D.amp*(D.spitz?1-2*Math.abs(k-.5)*(1+.35*Math.sin(Math.PI*k)):Math.sin(Math.PI*k))*lerp(D.w0??1,D.w1??1,u)}return z};
 // Schatten und Vorplatz
 const au=R(1,0,ueb);Z.poly(umriss(FX+gx+o.a+ueb+9,FY+g+o.b+ueb+9,Math.min(5,nn(1)==='okt'?4:nn(1)),0),'pl');
 Z.poly(au.map(p=>[p[0]+H*.5,p[1]+H*.3,0]),'sh');
 if(o.huegel){const h=o.huegel,a=umriss(FX+gx+o.a+h[0],FY+g+o.b+h[0],2.3,0),b=umriss(FX+gx+o.a+h[0]*.45,FY+g+o.b+h[0]*.45,2.4,h[1]);Z.band(a,b,3.4,2,{fest:'g1'});Z.poly(b,'g2');Z.speichen(a,b,3,'k');const z=[];b.forEach((p,i)=>{if(i%4===0&&Z.tief(p)>-10)z.push([p[0]*1.02,p[1]*1.02,.9])});baeume(Z,z)}
 (o.vorn0||[]).forEach(f=>f(Z,o,R));
 const Di=D?umriss(FX+(D.i??1)+(o.bahn?gx*.75:0),FY+(D.i??1)+(o.bahn?g*.75:0),D.n||(o.bahn?3:7),D.zi??H+4,hf):null;
 // ferne Fassadenkante
 platz(Z,{rand:o.rand,bahn:o.bahn,sonne:Di});
 // Ränge
 const T=o.t||[1];let u0=0,z0=1;const sitz=o.sitz??4.6;
 T.forEach((t,k)=>{const letzt=k===T.length-1,u1=t*(o.tief||.92),z1=H*(o.th?.[k]??Math.pow(t,1.18));const a=R(u0,z0),b=R(u1,z1);const s=D&&letzt?-1.1:k*.25;
  const w=R(u0,Math.max(0,z0-2.6));Z.band(a,w,2.4,1.2,{aus});
  const m=Z.band(b,a,sitz+s,2.6,{aus});
  const rows=Math.max(3,Math.round((u1-u0)*o.a/4.2));for(let r=1;r<rows;r++){const e=r/rows;Z.ringlinie(a.map((p,i)=>[0,1,2].map(q=>lerp(p[q],b[i][q],e))),'k',m)}
  Z.speichen(a,b,o.gang||4,'w',m,k?2:0);if(o.muster)o.muster(Z,a,b,m,k);
  Z.ringlinie(b,'w',m);u0=u1+.012;z0=z1+(letzt?0:2.8)});
 const oben=R(1,H);const m0=Z.band(oben,R(u0,z0),3,1.5,{aus});
 (o.innen||[]).forEach(f=>f(Z,o,R,Di));
 // Fassade
 const pr=F.profil||[[0,0],[0,1]],zF=D?(D.zo??H+3):H+1.2;const ri=pr.map(([e,z])=>R(1,z*zF*(F.hoch||1),e+(F.aus||0)));let M=[];
 for(let k=0;k<ri.length-1;k++){M=Z.band(ri[k],ri[k+1],F.ton??5,F.sp??4.2,{aus,zick:F.zick});
  const A=ri[k],B=ri[k+1],mi=(e)=>A.map((p,i)=>[0,1,2].map(q=>lerp(p[q],B[i][q],e))),feld=(z1,z2,von,bis,sch,c)=>{const a=mi(z1),b=mi(z2);let d='';for(let i=0;i<N;i++){if(!M[i]||i%sch)continue;const j=(i+1)%N,X=(r,e)=>[0,1,2].map(q=>lerp(r[i][q],r[j][q],e));d+=Z.weg([X(a,von),X(a,bis),X(b,bis),X(b,von)].map(Z.P),1)}Z.add(c,d)};
  if(F.typ==='saeulen'){feld(.06,.47,.2,.82,1,'s1');feld(.54,.9,.2,.82,1,'s1');Z.ringlinie(mi(.5),'w',M)}
  else if(F.typ==='glas'){feld(.08,.92,.06,.94,1,'s2');Z.ringlinie(mi(.36),'w',M);Z.ringlinie(mi(.64),'w',M);Z.speichen(A,B,2,'w',M)}
  else if(F.typ==='fenster'){for(const[a,b]of F.reihen||[[.12,.3],[.42,.58],[.7,.84]])feld(a,b,.15,.85,1,'s1');Z.speichen(A,B,4,'k',M)}
  else if(F.typ==='lamellen'){Z.speichen(A,B,1,'k',M);const h=mi(.5);let d='';for(let i=0;i<N;i++)if(M[i])for(const e of[.33,.66]){const j=(i+1)%N,X=r=>[0,1,2].map(q=>lerp(r[i][q],r[j][q],e));d+=Z.weg([X(A),X(B)].map(Z.P))}Z.add('k',d);if(k===0)feld(.02,.2,.1,.9,2,'s1')}
  else if(F.typ==='streben'){feld(.02,.95,0,1,1,'s2');let d='',e='';for(let i=0;i<N;i+=2)if(M[i]&&M[(i+1)%N]){d+=Z.weg([Z.P(A[i]),Z.P(B[(i+1)%N]),Z.P(A[(i+2)%N])]);}Z.add('ww',d);Z.ringlinie(mi(.45),'w',M)}
  else if(F.typ==='offen'){feld(.02,.3,.08,.92,1,'s1');feld(.36,.62,.08,.92,1,'s1');feld(.68,.97,.08,.92,1,'s2');Z.ringlinie(mi(.33),'ww',M);Z.ringlinie(mi(.65),'ww',M);Z.speichen(A,B,2,'w',M)}
  else if(F.typ==='quer'){for(let e=1;e<(F.zahl||7);e++)Z.ringlinie(mi(e/(F.zahl||7)),e%2?'k':'w',M);if(k===0)feld(.03,.16,.1,.9,1,'s1')}
  else if(F.typ==='paneel'){for(const e of[.25,.5,.75])Z.ringlinie(mi(e),'k',M);Z.speichen(A,B,2,'k',M);if(k===0)feld(.02,.2,.1,.9,2,'s1')}
  else if(F.typ==='raute'){const q=F.schritt||3;let d='';const J=ri.length-1;for(let i=0;i<N;i++)if(M[i]){const j=(i+q)%N;if(i%q===k%2*Math.floor(q/2)&&M[j]){d+=Z.weg([Z.P(A[i]),Z.P(B[(i+Math.round(q/2))%N]),Z.P(A[j])])+Z.weg([Z.P(B[i]),Z.P(A[(i+Math.round(q/2))%N]),Z.P(B[j])])}}Z.add('k2',d)}}
 (o.vordach||[]).forEach(f=>f(Z,o,R,Di));
 // Dach
 if(D){const st=D.stufen||3,Do=umriss(FX+gx+o.a+ueb,FY+g+o.b+ueb,nn(1),1),zi=D.zi??H+4,zo=D.zo??H+3,rg=[];
  for(let k=0;k<=st;k++){const u=k/st,z=lerp(zi,zo,u)+(D.bauch||0)*Math.sin(Math.PI*u),f=dz(u,z);rg.push(Do.map((p,i)=>[lerp(Di[i][0],p[0],u),lerp(Di[i][1],p[1],u),f(i,i/N*TAU)]))}
  const dick=D.dick??1.8;let m;
  // Innenkante (fern) und Außenkante (nah)
  Z.band(rg[0].map(p=>[p[0],p[1],p[2]-dick]),rg[0],3,2,{aus,beide:1});
  // Reihenfolge fern nach nah: zuerst Fernhälfte, dann Nahhälfte
  const halb=v=>i=>(aus&&aus(i))||(Z.tief(Do[i])>0)!==v;
  for(const v of[true,false]){for(let k=0;k<st;k++){const gl=D.glas&&k<D.glas;m=Z.band(rg[k],rg[k+1],gl?(D.gton??6.6):(D.ton??7.4),D.sp??3.2,{aus:halb(v),beide:1,zick:D.zick});
    if(gl)Z.speichen(rg[k],rg[k+1],1,'w',m);else if(D.rippen!==0)Z.speichen(rg[k],rg[k+1],D.rippen||2,D.rl||'k',m)}
   const mm=[];for(let i=0;i<N;i++)mm.push(halb(v)(i)?0:1);for(let k=1;k<st;k++)Z.ringlinie(rg[k],'k',mm);
   if(!v){const u=rg[st];Z.band(u.map(p=>[p[0],p[1],p[2]-dick*(D.blende||1)]),u,D.bt??6,2.6,{aus})}
   Z.ringlinie(rg[st],'kk',mm);Z.ringlinie(rg[0],'kk',mm)}
  o.rg=rg}
 (o.nach||[]).forEach(f=>f(Z,o,R,Di))}
// ---------- Einzeltribünen ----------
// Seite: n (fern), s (nah), o (rechts), w (links)
function tribuene(Z,s,o){
 const lang=s==='n'||s==='s',v0=(o.g??6),L=o.l??(lang?2*FX+4:2*FY+4),T=o.t??22,h=o.h??14,ver=o.v||0,sg=s==='n'||s==='o'?1:-1;
 const Q=(u,v,z)=>lang?[u+ver,sg*(FY+v),z]:[sg*(FX+v),u+ver,z];const l=L/2,D=o.dach===undefined?{}:o.dach,sch=o.schraeg||0;
 const fl=(p,b,sp)=>{if(!Z.flaeche(p,b,sp))return Z.flaeche([...p].reverse(),b,sp);return true};
 // Schatten
 Z.poly([Q(-l,v0,0),Q(l,v0,0),Q(l,v0+T+2,0),Q(-l,v0+T+2,0)].map(p=>[p[0]+h*.55,p[1]+h*.3,0]),'sh');
 const rang=(a,b,z0,z1,la)=>{const e=[Q(-la,a,z0),Q(la,a,z0),Q(la,b,z1),Q(-la,b,z1)];fl([Q(-la,a,Math.max(0,z0-2.2)),Q(la,a,Math.max(0,z0-2.2)),Q(la,a,z0),Q(-la,a,z0)],2.4,1.2);
  const nor=Z.P(e[0]);Z.flaeche(e,o.sitz??4.4,1.8,1);const n=Math.max(3,Math.round((b-a)/2.6));for(let i=1;i<n;i++){const t=i/n;Z.linie([Q(-la,lerp(a,b,t),lerp(z0,z1,t)),Q(la,lerp(a,b,t),lerp(z0,z1,t))],'k')}
  const g=Math.max(2,Math.round(2*la/12));for(let i=1;i<g;i++){const u=lerp(-la,la,i/g);Z.linie([Q(u,a,z0),Q(u,b,z1)],'w')}
  if(o.steh){for(let i=1;i<g*1.5;i++){const u=lerp(-la,la,i/(g*1.5));for(const t of[.25,.55,.8])Z.linie([Q(u,lerp(a,b,t),lerp(z0,z1,t)+1),Q(u+2.4,lerp(a,b,t),lerp(z0,z1,t)+1)],'w')}}};
 const wand=()=>{const c=[Q(-l,v0+T,0),Q(l,v0+T,0),Q(l,v0+T,h),Q(-l,v0+T,h)];const sicht=s==='s'||s===(Z.sa0>0?'w':'o');if(!sicht)return;fl(c,o.wt??5.4,2.4);
  const X=(u,z)=>Q(lerp(-l,l,u),v0+T,z*h),W=o.wand||'paneel',n=Math.round(L/6);
  if(W==='bogen')for(let i=0;i<n;i++){const a=(i+.2)/n,b=(i+.8)/n,p=[X(a,.03),X(b,.03)];for(let k=0;k<=6;k++){const f=Math.PI*k/6;p.push(X((a+b)/2+Math.cos(f)*(b-a)/2,.52+Math.sin(f)*.16))}Z.poly(p,'s1')}
  else if(W==='backstein'){for(let i=1;i<7;i++)Z.linie([X(0,i/7),X(1,i/7)],'k');for(let i=0;i<n;i++)Z.poly([X((i+.25)/n,.35),X((i+.75)/n,.35),X((i+.75)/n,.72),X((i+.25)/n,.72)],'s1')}
  else if(W==='glas'){Z.poly([X(.02,.1),X(.98,.1),X(.98,.92),X(.02,.92)],'s2');for(let i=1;i<n*1.5;i++)Z.linie([X(i/n/1.5,.1),X(i/n/1.5,.92)],'w');for(const z of[.37,.65])Z.linie([X(.02,z),X(.98,z)],'w')}
  else if(W==='offen'){Z.poly([X(.01,.02),X(.99,.02),X(.99,.95),X(.01,.95)],'s2');for(let i=0;i<=n;i++)Z.linie([X(i/n,0),X(i/n,1)],'ww');for(let i=0;i<n;i++)Z.linie([X(i/n,.02),X((i+1)/n,.95)],'w');Z.linie([X(0,.5),X(1,.5)],'ww')}
  else{for(let i=1;i<n;i++)Z.linie([X(i/n,0),X(i/n,1)],'k');for(const z of[.33,.66])Z.linie([X(0,z),X(1,z)],'k');for(let i=0;i<n;i+=2)Z.poly([X((i+.2)/n,.03),X((i+.8)/n,.03),X((i+.8)/n,.24),X((i+.2)/n,.24)],'s1')}
  if(o.band)Z.poly([X(0,o.band[0]),X(1,o.band[0]),X(1,o.band[1]),X(0,o.band[1])],'z')};
 const seiten=()=>{for(const e of[-1,1]){const p=[Q(e*l,v0,0),Q(e*l,v0+T,0),Q(e*l,v0+T,h),Q(e*l,v0,1)];const nach=lang?(Z.sa0>0?e<0:e>0):e<0;if(nach){Z.flaeche(p,3.6,2.4,1);const D2=D&&!o.kahl;if(D2)Z.flaeche([Q(e*l,v0+T*.45,h*.47),Q(e*l,v0+T,h),Q(e*l,v0+T,h+(D.zo??3)),Q(e*l,v0+T*.45,h+(D.zi??5)*.7)],2.6,1.4,1)}}};
 const fern=s==='n'||s===(Z.sa0>0?'o':'w');
 rangAlle();
 function rangAlle(){if(o.zwei){rang(v0,v0+T*.45,1,h*.36,l);if(o.loge)fl([Q(-l,v0+T*.45,h*.36),Q(l,v0+T*.45,h*.36),Q(l,v0+T*.45,h*.52),Q(-l,v0+T*.45,h*.52)],1.6,1);rang(v0+T*.42,v0+T,h*.55,h,l)}else rang(v0,v0+T,1.2,h,l)}
 if(D&&fern){const A=[Q(-l,v0+T,h),Q(l,v0+T,h),Q(l,v0+T,h+(D.zo??3)),Q(-l,v0+T,h+(D.zo??3))];Z.flaeche(A,2.2,1,1)}
 seiten();wand();
 if(D){const i=v0+(D.vor??1),a=v0+T+(D.hin??2),zi=h+(D.zi??5),zo=h+(D.zo??3),d=D.dick??1.4,la=l+(D.ue??1);
  // Stützen
  const ns=Math.max(2,Math.round(L/16));if(D.stuetzen)for(let k=0;k<=ns;k++){const u=lerp(-l,l,k/ns);Z.linie([Q(u,v0+T*.35,h*.35),Q(u,v0+T*.35,lerp(zi,zo,.4))],'kk')}
  const top=[Q(-la,i,zi),Q(la,i,zi),Q(la,a,zo),Q(-la,a,zo)],st=D.bogen?6:1;
  const y=(t)=>lerp(zi,zo,t)+(D.bogen||0)*Math.sin(Math.PI*t);
  for(let k=st-1;k>=0;k--){const t=s==='s'?st-1-k:k,p=t/st,q=(t+1)/st;Z.flaeche([Q(-la,lerp(i,a,p),y(p)),Q(la,lerp(i,a,p),y(p)),Q(la,lerp(i,a,q),y(q)),Q(-la,lerp(i,a,q),y(q))],D.ton??7.4,3,1)}
  if(D.glas){const g=D.glas;Z.flaeche([Q(-la,i,y(0)),Q(la,i,y(0)),Q(la,lerp(i,a,g),y(g)),Q(-la,lerp(i,a,g),y(g))],5.6,2,1)}
  if(D.solar){const c=Math.round(L/7);for(let k=0;k<c;k++)for(const[p,q]of[[.12,.46],[.54,.9]])Z.poly([Q(lerp(-l,l,(k+.1)/c),lerp(i,a,p),y(p)+.1),Q(lerp(-l,l,(k+.9)/c),lerp(i,a,p),y(p)+.1),Q(lerp(-l,l,(k+.9)/c),lerp(i,a,q),y(q)+.1),Q(lerp(-l,l,(k+.1)/c),lerp(i,a,q),y(q)+.1)],'s2')}
  const c=Math.round(L/(D.rip||6));for(let k=1;k<c;k++){const u=lerp(-la,la,k/c),q=[];for(let j=0;j<=st;j++)q.push(Q(u,lerp(i,a,j/st),y(j/st)));Z.linie(q,'k')}
  if(D.traeger){const q=D.traeger;for(let k=0;k<=ns;k++){const u=lerp(-l,l,k/ns);Z.linie([Q(u,i,zi),Q(u,lerp(i,a,.75),zi+q),Q(u,a,zo)],'m');Z.linie([Q(u,lerp(i,a,.38),y(.38)),Q(u,lerp(i,a,.38),zi+q*.5)],'m')}Z.linie([Q(-l,lerp(i,a,.75),zi+q),Q(l,lerp(i,a,.75),zi+q)],'m')}
  if(D.balken){const z=zi+D.balken,q=Math.round(L/6);let u0=-l;Z.linie([Q(-l,i+1,z),Q(l,i+1,z)],'mm');Z.linie([Q(-l,i+1,zi),Q(l,i+1,zi)],'mm');for(let k=0;k<q;k++){const a1=lerp(-l,l,k/q),b1=lerp(-l,l,(k+1)/q);Z.linie([Q(a1,i+1,zi),Q((a1+b1)/2,i+1,z),Q(b1,i+1,zi)],'m')}}
  // Blenden
  for(const[v,z]of[[i,zi],[a,zo]]){const p=[Q(-la,v,z-d),Q(la,v,z-d),Q(la,v,z),Q(-la,v,z)],zeigt=v===i?fern:!fern;if(zeigt)Z.flaeche(p,D.blende==='z'?6:6.2,2,1),D.blende==='z'&&Z.poly(p,'z')}
  for(const e of[-1,1]){const nach=lang?(Z.sa0>0?e<0:e>0):e<0;if(nach){const q=[];for(let j=0;j<=st;j++)q.push(Q(e*la,lerp(i,a,j/st),y(j/st)));Z.flaeche([...q,...q.map(p=>[p[0],p[1],p[2]-d]).reverse()],5,2,1)}}
  Z.linie([...top,top[0]].filter((_,k)=>!D.bogen||k<2),'kk')}
}
function vier(Z,o){
 Z.poly(umriss(FX+(o.pl||40),FY+(o.pl||38),4,0),'pl');(o.vorn0||[]).forEach(f=>f(Z,o));
 platz(Z,{rand:o.rand||6,bahn:o.bahn,sonne:null});
 const m=o.masten,mm=(m?.pos||[[-1,-1],[1,-1],[-1,1],[1,1]]).map(([x,y])=>[x*(FX+(m?.dx??17)),y*(FY+(m?.dy??17))]);
 const D=[];if(m)for(const[x,y]of mm)D.push([Z.tief([x,y])+(y>0?14:-14),()=>mast(Z,x,y,m.h||42,m)]);
 for(const s of['n','o','w','s']){const c=o[s];if(!c)continue;for(const t of Array.isArray(c)?c:[c]){const v=(t.g??6)+(t.t??22)/2,p={n:[t.v||0,FY+v],s:[t.v||0,-FY-v],o:[FX+v,t.v||0],w:[-FX-v,t.v||0]}[s];D.push([Z.tief(p),()=>tribuene(Z,s,t)])}}
 for(const e of o.eck||[]){D.push([Z.tief([e[0],e[1]])+(e[3]||0),()=>e[2](Z)])}
 D.sort((a,b)=>b[0]-a[0]).forEach(d=>d[1]());(o.nach||[]).forEach(f=>f(Z,o))}
// ---------- Bauteile ----------
function quader(Z,x,y,z,b,t,h,ton=6,win,wc='s1'){const c=(u,v,w)=>[x+u*b/2,y+v*t/2,z+w*h],F=[[c(-1,-1,0),c(1,-1,0),c(1,-1,1),c(-1,-1,1)],[c(1,-1,0),c(1,1,0),c(1,1,1),c(1,-1,1)],[c(-1,1,0),c(-1,-1,0),c(-1,-1,1),c(-1,1,1)],[c(1,1,0),c(-1,1,0),c(-1,1,1),c(1,1,1)],[c(-1,-1,1),c(1,-1,1),c(1,1,1),c(-1,1,1)]];for(const f of F)Z.flaeche(f,ton,3.6);
 if(win){const[nu,nv,nz]=win,m=(f,n)=>{if(!n||!Z.sichtbar(f))return;for(let i=0;i<n;i++)for(let j=0;j<nz;j++){const X=(a,e)=>{const q=[0,1,2].map(k=>lerp(f[0][k],f[1][k],(i+a)/n));return[q[0],q[1],z+h*(j+e)/nz]};Z.poly([X(.2,.25),X(.8,.25),X(.8,.8),X(.2,.8)],wc)}};m(F[0],nu);m(F[1],nv);m(F[2],nv)}return F}
function zylinder(Z,x,y,r,h,ton=5.6,o={}){const n=24,a=[],b=[];for(let i=0;i<n;i++){const f=i/n*TAU;a.push([x+r*Math.cos(f),y+r*Math.sin(f),o.z||0]);b.push([x+r*Math.cos(f),y+r*Math.sin(f),h])}const m=Z.band(a,b,ton,4.4);const w=o.win||0;if(w)for(let k=0;k<h/w;k++){const q=[];for(let i=0;i<=n;i++)if(m[i%n]||m[(i+n-1)%n])q.push([...a[i%n].slice(0,2),Math.min(h,(k+(((i+n-15)%n)/n))*w)]);q.sort((p,s)=>p[2]-s[2]);Z.linie(q.filter(p=>p[2]<h),'k2')}Z.poly(b,o.top||'s7');Z.linie([...b,b[0]],'kk')}
const seile=(Z,von,zu,c='se')=>{for(const p of zu)Z.linie([von,p],c)};
// Masten rings um das Dach, mit Abspannung
const kranz=(k,h,o={})=>(Z,q)=>{const r=q.rg,a=r[r.length-1],i0=r[0],l=[];for(let j=0;j<k;j++){const i=Math.round((j+(o.v??.5))*N/k)%N;l.push(i)}
 l.sort((x,y)=>Z.tief(a[y])-Z.tief(a[x])).forEach(i=>{const p=a[i],aus=o.aus??3,m=Math.hypot(p[0],p[1]),t=[p[0]*(1+aus/m),p[1]*(1+aus/m),p[2]+h],f=[p[0]*(1+(o.fuss??1)/m),p[1]*(1+(o.fuss??1)/m),Z.tief(p)<0?(o.boden??0):p[2]-2];seile(Z,t,[i0[i],r[1][i],...(o.quer?[r[1][(i+o.quer)%N],r[1][(i+N-o.quer)%N]]:[])]);Z.stab([[f,t]],o.c||'mm');if(o.kopf)Z.linie([t,[t[0],t[1],t[2]+.1]],'kp')})};
// Netz aus Seilen zur Mitte mit Videowürfel
const wuerfel=(z,o={})=>(Z,q)=>{const r=q.rg[0];for(let i=0;i<N;i+=o.s||4)Z.linie([r[i],[r[i][0]*.13,r[i][1]*.13,z+5]],'se');if(o.ring)for(const e of o.ring)Z.ringlinie(r.map(p=>[p[0]*e,p[1]*e,lerp(z+5,p[2],e)]),'se');quader(Z,0,0,z-4,11,9,8,3);const c=[[-5.5,-4.5,z-2.6],[5.5,-4.5,z-2.6],[5.5,-4.5,z+2.6],[-5.500,-4.5,z+2.6]];Z.poly(c.map(p=>[p[0]*.86,p[1],p[2]]),'li')};
const flutlicht=(l,h,m={})=>[Z=>{for(const[x,y]of l)if(Z.tief([x,y])>=0)mast(Z,x,y,h,m)},Z=>{for(const[x,y]of[...l].sort((a,b)=>Z.tief(b)-Z.tief(a)))if(Z.tief([x,y])<0)mast(Z,x,y,h,m)}];
const bogenbinder=(p,q,h,o={})=>Z=>{const a=[],b=[],n=26;for(let i=0;i<=n;i++){const t=i/n,s=Math.sin(Math.PI*t),w=o.w||0;const c=[lerp(p[0],q[0],t)+(o.dx||0)*s,lerp(p[1],q[1],t)+(o.dy||0)*s,lerp(p[2]||0,q[2]||0,t)+h*(o.flach?s:4*t*(1-t))];a.push(c);b.push([c[0],c[1],c[2]-(o.d??3)*Math.min(1,s*3)])}if(o.seil)for(let i=3;i<n-2;i+=2)Z.linie([a[i],o.seil(a[i])],'se');if(o.gitter!==0){const d=[];for(let i=0;i<n;i++)d.push(i%2?a[i]:b[i]);Z.linie(d,'m')}Z.stab([b,a],o.c||'mm')};
return{zeichner,rund,vier,tribuene,quader,zylinder,mast,lampen,baeume,kranz,wuerfel,flutlicht,bogenbinder,seile,umriss,lerp,FX,FY,N}})();
