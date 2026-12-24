window.CAST=(()=>{
// Shared kit for deterministic paper videos. A project's scenes.js fills S, H and PICS; see README.md.
const KIT=(()=>{try{return new URL(".",document.currentScript.src).href}catch{return""}})(),FONTS=KIT&&new URL("../../../social-content/assets/fonts/",KIT).href; // full addresses, so a scenes.js also works in a post card; empty when the kit is pasted inline (posters)
const Q=new URLSearchParams(location.search),P=Q.get("p"),$=i=>document.getElementById(i);
const [VW,VH]=(Q.get("size")??"1920x1080").split("x").map(Number); // "size": "9:16" in script.json gives 1080x1920
if(VH>VW){document.body.classList.add("tall");$("bg").setAttribute("viewBox",`0 0 ${VW} ${VH}`)}
const S={},H={},PICS={},C={ac:"#ff8a3d",as:"#ffb482",a2:"#2f7fd0",ok:"#3ddc84",bad:"#ff5d5d",gr:"#98a6b5",ink:"#eef3f8",mu:"#a9b7c6",line:"#26394e",panel:"#152435",on:"#fff",off:"#62758a"};
let TL,F={},BG=null,IN=null,CAP=null; // a theme may replace BG(T) (background), IN(x,i,o,oo) (scene change) and any drawing helper; CAP(cue,t) the caption
const css=s=>{const m=document.createElement("style");m.textContent=s;document.head.append(m)};
// time curves: every value is a pure function of t, so each render is identical
const cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,p)=>a+(b-a)*p;
let OPEN=0; // on the first scene, entrances that start before this second are already finished, so frame 0 is a usable thumbnail
const e=(t,a,d=.7)=>a<OPEN?1:1-Math.pow(1-cl((t-a)/d),4);                                             // ease out
const io=(t,a,d=1)=>{const x=cl((t-a)/d);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};       // ease in and out
const bk=(t,a,d=.6)=>{if(a<OPEN)return 1;const x=cl((t-a)/d);return x===0?0:1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2)}; // pop with overshoot
const rnd=s=>{let a=s;return()=>{a=(a*1664525+1013904223)%4294967296;return a/4294967296}};
// SVG strings
let tx=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.f??36}" text-anchor="${o.a??"middle"}" fill="${o.c??C.mu}" font-weight="${o.w??500}" opacity="${o.o??1}" letter-spacing="${o.l??0}">${s}</text>`;
const G=(o,s,tr="")=>o<=0?"":`<g opacity="${o}" ${tr?`transform="${tr}"`:""}>${s}</g>`;
const at=(x,y,k,s,o=1)=>G(o*cl(k*2),s,`translate(${x} ${y}) scale(${Math.max(k,.001)})`);           // draw s (around 0,0) at x,y with scale k
let ci=(x,y,r,c,o={})=>`<circle cx="${x}" cy="${y}" r="${Math.max(0,r)}" fill="${o.fill??c}" fill-opacity="${o.f??1}" stroke="${o.s??c}" stroke-width="${o.sw??0}" opacity="${o.o??1}"/>`;
let re=(x,y,w,h,c,o={})=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${o.r??10}" fill="${c}" fill-opacity="${o.f??1}" stroke="${o.s??"none"}" stroke-width="${o.sw??3}" opacity="${o.o??1}" ${o.dash?`stroke-dasharray="${o.dash}"`:""}/>`;
let ln=(x1,y1,x2,y2,c,w=3,o={})=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o.o??1}" ${o.dash?`stroke-dasharray="${o.dash}" stroke-dashoffset="${o.off??0}"`:""}/>`;
let pa=(d,c,w,p=1,o={})=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100*(1-p)}" opacity="${p<=0?0:o.o??1}"/>`; // path that draws itself
let glow=(x,y,r,o=1,c="go")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${c})" opacity="${o}"/>`;
let pill=(x,y,s,c,k,o={})=>{const f=o.f??33,w=o.w??s.length*f*.55+56,h=f*1.88;return at(x+(o.a==="start"?w/2:0),y,k,re(-w/2,-h/2,w,h,c,{r:h/2})+tx(0,f*.36,s,{f,w:700,c:o.c??"#0b1622"}))};
const defs=()=>`<defs>${[["go",C.ac,.75],["gb",C.a2,.5],["gk",C.ok,.7],["gx",C.bad,.7]].map(([i,c,o])=>`<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join("")}</defs>`;
// photos live in persistent elements: rebuilding <image> tags every frame would flicker
const put=(k,o)=>{const m=$("pic_"+k);m.style.cssText=`left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h??o.w}px;border-radius:${o.r??18}px;opacity:${o.o??1};border:${o.b??"none"};clip-path:${o.clip??"none"};filter:${o.fl??"none"};transform:rotate(${o.rot??0}deg) scale(${o.z??1})`;return""};
const wipe=p=>`inset(0 ${100*(1-p)}% 0 0)`;
function build(){for(const k in S){const d=document.createElement("div");d.className="s";d.id="s_"+k;
  d.innerHTML=(H[k]?`<h2>${H[k].split(" ").map(w=>`<span>${w}</span>`).join("")}</h2>`:"")+(PICS[k]||[]).map(([i,f])=>`<div class="im" id="pic_${i}" style="opacity:0"><img src="file://${P}/img/${f}"></div>`).join("")+`<svg id="v_${k}" viewBox="0 0 ${VW} ${VH}"></svg>`;$("root").append(d)}}
window.init=(tl,f)=>{TL=tl;F=f};
const night=T=>{let b="";for(let i=0;i<25;i++)for(let j=0;j<(VH>VW?26:15);j++)b+=`<circle cx="${(i*80+T*7)%2000-20}" cy="${(j*80+T*3)%(VH+120)-40}" r="1.7" fill="#6d87a3" opacity=".3"/>`;
  return b+glow(960+700*Math.sin(T*.11),300+200*Math.cos(T*.13),760,.5,"gb")+glow(960+800*Math.cos(T*.09),1000,620,.1);};
window.show=(k,t)=>{OPEN=k?0:2.4;const sc=TL[k],d=sc.d,T=sc.t0+t,last=k===TL.length-1;
  $("bg").innerHTML=defs()+(BG??night)(T,sc.id,t,d);
  TL.forEach((s,i)=>$("s_"+s.id).style.visibility=i===k?"visible":"hidden");
  const x=$("s_"+sc.id),i=k?e(t,0,.55):1,o=last?0:cl((t-(d-.32))/.32),oo=o*o;$("v_"+sc.id).innerHTML=S[sc.id](t,d,sc.cues);
  if(IN)IN(x,k?t:9,last?-9:t-d);else{x.style.opacity=i*(1-oo);x.style.transform=`translateX(${70*(1-i)-110*oo}px) scale(${1+.03*oo})`}
  x.querySelectorAll("h2 span").forEach((w,j)=>{const p=e(t,.1+j*.07,.7);w.style.opacity=p;w.style.transform=`translateY(${44*(1-p)}px)`});
  const c=sc.cues.find(c=>t>=c[0]-.08&&t<=c[1]+.3);
  $("cap").innerHTML=c?CAP?CAP(c,t):(()=>{const w=c[2].replace(/-(?=\d)/g,"\u2011").split(" "),p=(t-c[0])/(c[1]-c[0])*c[2].length;let n=0;return w.map(x=>{const on=n<=p+1;n+=x.length+1;return`<span style="color:${on?C.on:C.off}">${x}</span>`}).join(" ")})():"";
  document.body.style.opacity=last?1-cl((t-(d-1.1))/1):1};

// RoadFury (ICST 2026 tool competition). Numbers come from facts.json through F.
// Style: Dong Ho folk woodblock prints on shell paper. Every road is a dragon seen from above; the red car rides on its back.
const K="#211a17",PA="#f3e2c0",RD="#c43a22",OC="#e8a92c",GN="#3e7b52",IN2="#2b4c70",PK="#e9a58c",MU="#5a463a",WH="#fff6e2";
Object.assign(C,{ac:RD,as:OC,a2:IN2,ok:GN,bad:RD,gr:MU,ink:K,mu:MU,line:"#cdb48a",panel:WH,on:K,off:"#a58c6c"});
const FC="Herculanum,'Caesar Dressing',fantasy",FB="'Be Vietnam Pro',BVP,sans-serif";
const X=(x,y,s,f,c=K,o={})=>`<g class="x">${tx(x,y,s,{f,c,w:400,...o})}</g>`,T1=(x,y,s,f,c=K,o={})=>tx(x,y,s,{f,c,w:500,...o}),TB=(x,y,s,f,c=K,o={})=>tx(x,y,s,{f,c,w:800,...o});
const poly=(d,c,sw=0,o="")=>`<path d="${d}" fill="${c}" ${sw?`stroke="${K}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`:""} ${o}/>`,n1=v=>v.toFixed(1);
const blob=(x,y,w,h,c,sw=6)=>poly(`M${x+9} ${y+3}Q${x+w/2} ${y-5} ${x+w-8} ${y+4}Q${x+w+5} ${y+h/2} ${x+w-5} ${y+h-7}Q${x+w/2} ${y+h+6} ${x+7} ${y+h-4}Q${x-5} ${y+h/2} ${x+9} ${y+3}Z`,c,sw);
let PAPER="";{const r=rnd(5);for(let i=0;i<420;i++){const x=r()*1920,y=r()*1080,l=5+r()*13,a=r()*3.14;PAPER+=`<path d="M${n1(x)} ${n1(y)}l${n1(l*Math.cos(a))} ${n1(l*Math.sin(a))}" stroke="${i%3?"#fff8e6":"#dcc18e"}" stroke-width="${i%4?2:4}"/>`}}
BG=()=>re(0,0,1920,1080,PA,{r:0})+PAPER+re(18,18,1884,1044,"none",{r:3,s:RD,sw:7,f:0})+re(32,32,1856,1016,"none",{r:2,s:RD,sw:2,f:0});
// the printer's hand: the new sheet is unrolled from the left
IN=(x,i,o)=>{const a=io(i,0,.65),b=io(o,-.28,.28);x.style.opacity=1-b;x.style.transform="none";x.style.clipPath=a<1?`inset(0 ${100*(1-a)}% 0 0)`:"none"};
// ---------- roads: a list of turns, walked step by step
const walk=(ks,h=0)=>{let x=0,y=0,p=[[0,0]];for(const k of ks){h+=k;x+=Math.cos(h);y+=Math.sin(h);p.push([x,y])}return p};
const fit=(p,x,y,w,h)=>{const a=p.map(q=>q[0]),b=p.map(q=>q[1]),x0=Math.min(...a),y0=Math.min(...b),W=Math.max(...a)-x0,Z=Math.max(...b)-y0,k=Math.min(w/W,h/Math.max(Z,1e-6));return p.map(q=>[x+w/2+(q[0]-x0-W/2)*k,y+h/2+(q[1]-y0-Z/2)*k])};
const bends=(L,n=12)=>L.flatMap(([d,m=n])=>Array.from({length:m},(_,i)=>d/m*(1-Math.cos((i+.5)/m*6.283))));
const WILD=bends([[.3],[-1.9],[2.7],[-2.9],[2.6],[-2.2],[1.2]]),CALM=bends([[.25,20],[-.5,20],[.45,20],[-.2,20]]);
// ---------- the dragon. o: w width, c skin, t time, wr wriggle, m wild 0..1, lit 0..1 part already read, hd head size
const drag=(P0,o={})=>{const n=P0.length,w=o.w??46,c=o.c||GN,t=o.t??0,wr=o.wr??0,N=[];let P=P0.map((p,i)=>{const a=P0[Math.max(0,i-1)],b=P0[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;N.push([-dy/l,dx/l]);const u=wr*Math.sin(t*3.2-i*.28)*cl(i/6);return[p[0]-dy/l*u,p[1]+dx/l*u]});
 const wd=i=>w*(i<n*.12?.78+.22*i/(n*.12):i>n*.6?mix(1,.16,(i-n*.6)/(n*.4)):1)/2,side=s=>P.map((p,i)=>[p[0]+N[i][0]*wd(i)*s,p[1]+N[i][1]*wd(i)*s]);
 const A=side(1),B=side(-1),sw=Math.max(2,w*.1),line=q=>q.map(z=>n1(z[0])+" "+n1(z[1])).join("L");let s="";
 const step=Math.max(2,Math.round(n/(o.sc??26)));
 for(let i=2;i<n-1;i+=step){const p=B[i],q=B[Math.min(n-1,i+step)],m=[P[i][0]-N[i][0]*wd(i)*1.75,P[i][1]-N[i][1]*wd(i)*1.75];s+=poly(`M${n1(p[0])} ${n1(p[1])}L${n1(m[0])} ${n1(m[1])}L${n1(q[0])} ${n1(q[1])}Z`,RD,sw*.6)}
 if(!o.nolegs)[.24,.62].forEach((f,j)=>{const i=Math.floor(n*f);[1,-1].forEach(z=>{const p=P[i],g=wd(i)*z,a=Math.atan2(N[i][1]*z,N[i][0]*z)+.5*z+.2*Math.sin(t*4+j*2);s+=`<g transform="translate(${n1(p[0]+N[i][0]*g)} ${n1(p[1]+N[i][1]*g)}) rotate(${n1(a*57.3)}) scale(${(w/46).toFixed(2)})">${poly("M-8 -11Q16 -14 26 -4L46 -16L38 -1L52 4L37 9L42 22L24 10Q8 14 -8 11Z",c,4)}</g>`})});
 const e1=P[n-1],e0=P[n-3],ta=Math.atan2(e1[1]-e0[1],e1[0]-e0[0])*57.3;s+=`<g transform="translate(${n1(e1[0])} ${n1(e1[1])}) rotate(${n1(ta)}) scale(${(w/46).toFixed(2)})">${poly("M-6 -6Q20 -40 66 -30Q44 -20 48 -10Q70 -12 84 2Q58 0 50 10Q58 22 52 34Q20 32 -6 6Z",RD,4)}</g>`;
 s+=poly("M"+line(A)+"L"+line(B.slice().reverse())+"Z",c,sw);
 for(let i=1;i<n-1;i+=Math.max(1,Math.round(step/2))){const a=A[i],b=[P[i][0]+N[i][0]*wd(i)*.3,P[i][1]+N[i][1]*wd(i)*.3],q=P[Math.min(n-1,i+1)];s+=`<path d="M${n1(a[0])} ${n1(a[1])}Q${n1(q[0]+N[i][0]*wd(i)*.7)} ${n1(q[1]+N[i][1]*wd(i)*.7)} ${n1(b[0])} ${n1(b[1])}" fill="none" stroke="${o.lit!==undefined&&i/n<=o.lit?OC:K}" stroke-width="${sw*.62}" stroke-linecap="round"/>`}
 s+=`<path d="M${line(P.slice(1,Math.floor(n*.94)))}" fill="none" stroke="${WH}" stroke-width="${w*.13}" stroke-dasharray="${w*.42} ${w*.34}"/>`;
 const h0=P[0],h1=P[2],ha=Math.atan2(h0[1]-h1[1],h0[0]-h1[0]),fl=Math.cos(ha)<0?-1:1,hk=(o.hd??1)*w/46;
 return s+`<g transform="translate(${n1(h0[0])} ${n1(h0[1])}) rotate(${n1(ha*57.3)}) scale(${hk.toFixed(2)} ${(hk*fl).toFixed(2)})">${head(c,o.m??0,t)}</g>`};
// head looks to +x, about 130 long
const head=(c,m,t)=>{const j=m*(10+4*Math.sin(t*7));let s="";[[-52,-44],[-66,-18],[-64,12],[-46,38]].forEach(([x,y],i)=>s+=poly(`M6 ${y*.45-8}Q${x*.4} ${y*1.25-10} ${x+5*Math.sin(t*4+i)} ${y}Q${x*.35} ${y*.7+6} 8 ${y*.45+10}Z`,i%2?OC:RD,4));
 s+=poly("M14 -26Q2 -64 -26 -70Q0 -78 18 -62Q32 -48 32 -26Z",OC,4);
 s+=`<g transform="rotate(${j} 20 14)">${poly("M4 10Q50 14 92 16Q98 30 76 34Q36 42 6 28Z",c,4.5)}${m>.4?poly("M40 18Q78 14 118 26Q92 34 62 28Z",RD,3):""}${poly("M20 36Q22 58 6 66Q34 64 40 38Z",WH,3.5)}</g>`;
 s+=poly("M-8 -22Q8 -42 40 -34Q58 -32 66 -18Q84 -26 100 -20Q114 -10 104 6Q96 14 70 13L4 18Q-12 6 -8 -22Z",c,4.5)+(m>.4?poly("M58 13l5 12l6 -12M78 13l5 11l6 -11Z",WH,2.6):"");
 s+=ci(97,-12,4.5,K)+ci(38,-17,13,WH,{s:K,sw:4})+ci(42+2*Math.sin(t*1.7),-16,5.5,K)+(m>.4?`<path d="M20 -38L52 -28" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`:"")+`<path d="M98 0Q132 -4 138 ${-30+6*Math.sin(t*3)}M92 8Q124 18 138 ${40+6*Math.sin(t*3+1)}" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`+ci(10,-4,8,PK);return s};
const car=(x,y,a,k,o={})=>`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a)}) scale(${k})">${[[-24,-21],[14,-21],[-24,14],[14,14]].map(([u,v])=>re(u,v,14,8,K,{r:3})).join("")}${re(-34,-17,68,34,o.c||RD,{r:12,s:K,sw:4})}${re(2,-12,14,24,"#bfe0e4",{r:4,s:K,sw:3})}${re(-26,-11,8,22,"#bfe0e4",{r:3,s:K,sw:3})}${ci(-7,0,6,OC,{s:K,sw:3})}${ci(33,-10,3.5,OC)}${ci(33,10,3.5,OC)}</g>`;
const onroad=(P,f)=>{const u=cl(f)*(P.length-1.01),i=Math.floor(u),a=P[i],b=P[i+1],g=u-i;return[mix(a[0],b[0],g),mix(a[1],b[1],g),Math.atan2(b[1]-a[1],b[0]-a[0])*57.3]};
const star=(x,y,r,c,n=9)=>{let d="";for(let i=0;i<n*2;i++){const u=i*Math.PI/n,q=i%2?r*.55:r;d+=(i?"L":"M")+n1(x+q*Math.cos(u))+" "+n1(y+q*Math.sin(u))}return poly(d+"Z",c,5)};
const cloud=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})">${poly("M-90 20Q-104 -12 -66 -18Q-60 -52 -24 -40Q4 -66 30 -38Q66 -46 68 -14Q104 -6 88 20Z",c,5)}<path d="M-50 4q-6 -20 14 -20t10 18M8 2q-4 -24 18 -22t8 20" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/></g>`;
const seal=(x,y,k,a,b)=>at(x,y,k,blob(-62,-62,124,124,RD,0)+X(0,-6,a,36,WH)+X(0,38,b,36,WH));
const MK=(i,wild)=>{const r=rnd(i*77+5);return walk(bends(wild?[[r()-.5],[2.2+r()],[-2.4-r()],[2.3+r()],[-1.5]]:[[.5*r(),16],[-.7*r()-.2,16],[.6*r(),16]],10),r()*.5-.25)};
const Q12=[0,0,1,0,0,1,0,1,0,0,1,0].map((w,i)=>({w,p:fit(MK(i+1,w),-62,-56,142,118)})),ORD=[2,5,7,10,0,1,3,4,6,8,9,11];
const lc=(a,b,p)=>{const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),u=h(a),v=h(b);return"#"+u.map((q,i)=>Math.round(q+(v[i]-q)*cl(p)).toString(16).padStart(2,"0")).join("")};
F={"ours": 0.804, "oursSd": 0.012, "itep": 0.781, "cnn": 0.572, "gnn": 0.533, "rand": 0.493, "llm": 0.487, "tests": 956, "trials": 30, "points": 197, "channels": 10, "old": 3, "train": 28804, "epochs": [50, 75], "base": 0.788, "abl": [0.767, 0.768, 0.768, 0.77, 0.773, 0.782], "llmSd": 0.019, "gnnSd": 0.025, "cnnSd": 0.013};
return{drag,walk,fit,bends,car,onroad,WILD,CALM,Q12,ORD}})();
