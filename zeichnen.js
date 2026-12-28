// Stadionbild einsetzen, Muster der Tickets und Symbole
const bauMerk={};
function baudaten(s){ // s = Stadion mit id; liefert Ebenen [Klasse, Pfad] und den Bildausschnitt
 const id=s.id||'',k=id+'|'+(s.plaetze||'');if(bauMerk[k])return bauMerk[k];
 const Z=Stadionbild.zeichner(...(Modelle.blick?.[id]||[]));(Modelle[id]||Modelle.standard)(Z,s);
 const[x,y,X,Y]=Z.b,r=2;return bauMerk[k]={L:Z.L,kasten:[x-r,y-r,X-x+2*r,Y-y+2*r].map(Math.round)}}
const bau=s=>{const d=baudaten(s);return`<svg class="bau3" viewBox="${d.kasten.join(' ')}" aria-hidden="true">${d.L.map(([c,p])=>`<path class="${c}" d="${p}"/>`).join('')}</svg>`};
// Dieselbe Zeichnung für Leinwände: Farben je Klasse aus stil.css lesen, dann die Ebenen malen
const baustilMerk={};
function baustil(v,L){const stil=baustilMerk[v.farbe+v.zweit]??={},neu=[...new Set(L.map(l=>l[0]))].filter(k=>!stil[k]);if(!neu.length)return stil;
 const h=document.createElement('div');h.style.cssText='position:absolute;width:0;height:0;overflow:hidden;'+farbStil(v);h.innerHTML=`<svg class="bau3">${neu.map(k=>`<path class="${k}"/>`).join('')}</svg>`;document.body.append(h);
 for(const e of h.firstChild.children){const z=getComputedStyle(e);stil[e.getAttribute('class')]={f:z.fill,s:z.stroke,b:parseFloat(z.strokeWidth),o:+z.opacity}}h.remove();return stil}
function baumalen(g,L,stil,ton=f=>f){g.lineJoin=g.lineCap='round';for(const[k,d]of L){const z=stil[k],w=new Path2D(d);g.globalAlpha=z.o;if(z.f!=='none'){g.fillStyle=ton(z.f);g.fill(w)}if(z.s!=='none'){g.strokeStyle=ton(z.s);g.lineWidth=z.b;g.stroke(w)}}g.globalAlpha=1}
const helligkeit=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);return .3*v[0]+.59*v[1]+.11*v[2]};
const mischen=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const hTon=v=>{const h=helligkeit(v.farbe)>.82?v.zweit:v.farbe,l=helligkeit(h);return l<.2?mischen(h,'#8b98a5',.42*(1-l/.2)+.08):h};
// Farbwerte für ein Ticket: c Fläche, s Schrift, h Farbton der Zeichnung, z Zweitfarbe
const farbStil=v=>`--c:${v.farbe};--s:${v.schrift};--h:${hTon(v)};--z:${v.zweit}`;
const musterMerk={};
function muster(name,farbe='currentColor'){ // feine Wellenlinien, je Stadion verschieden
 const k=name+farbe;if(musterMerk[k])return musterMerk[k];
 let s=7;for(const c of name)s=(s*31+c.charCodeAt(0))%9973;
 const a=2+s%3,b=3+(s>>3)%4,p=s%7;let d='';
 for(let n=0;n<17;n++){d+='M';for(let x=0;x<=60;x++){const t=x/60*Math.PI*2,q=n/16*Math.PI;
  d+=`${x?'L':''}${(x/60*400).toFixed(0)} ${(150+Math.sin(t*a/2+p)*62*Math.cos(q)+Math.sin(t*b/2+q+p)*64).toFixed(1)}`}}
 return musterMerk[k]=`<svg class="muster" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="${farbe}" stroke-width="1"><path vector-effect="non-scaling-stroke" d="${d}"/></svg>`}
const IC={ticket:'M4 7h16v3.500a1.800 1.800 0 0 0 0 3.500v3H4v-3a1.800 1.800 0 0 0 0-3.500zM14 7v10',stadion:'M3 18V9c0-2 4-3 9-3s9 1 9 3v9zM3 9c0 2 4 3 9 3s9-1 9-3',karte:'M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',zahlen:'M6 19v-7M12 19V5M18 19v-10',plus:'M12 5v14M5 12h14',zurueck:'M15 5l-7 7 7 7',karte10:'M6 3h12v18H6zM6 14h12M9 17.500h6',foto:'M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600z'};
const ic=(n,s=24)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
