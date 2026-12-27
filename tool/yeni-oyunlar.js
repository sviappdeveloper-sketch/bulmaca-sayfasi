/* ========== 1.8 YENİ OYUNLAR: Parça Yerleştirme, Sayı Zinciri, Ok Kaçışı, Renkli Bahçe, Çarklı Bulmaca ==========
   Seviyeler tool/seviyeler.json içinden gelir (tool/seviye-uretici.js üretir ve hepsinin çözülebildiğini doğrular). */
const SEV=__SEV__;
const LVG=['parca','zincir','ok','bahce','carkli'];               // bölümlü oyunlar
const A36='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';const N36=c=>A36.indexOf(c);
let LVSEL=0;
if(S.sevV!==3){(S.sevV===2?['zincir']:LVG).forEach(k=>delete S.saves[k]);S.sevV=3} // bölümler değişti: yarım kalan eski oyunlar uymaz
/* 1.9: bütün oyunlar bölümlü. SEV'de verisi olmayan oyunların bölümü o an üretilir, zorluğu G.lv belirler (zr).
   Sayısal Sudoku'da her zorluğun (Kolay..Uzman) kendi bölüm sırası var: S.lvl anahtarı s9_0..s9_3. */
const LK=id=>id==='sudoku9'?'s9_'+(S.s9lv==null?1:S.s9lv):id;
if(!S.lvX){S.lvX=1;S.lvl=S.lvl||{};PUZZ.forEach(id=>{const w=(S.stats[id]||{}).w||0;if(w&&!SEV[id]&&S.lvl[LK(id)]==null)S.lvl[LK(id)]=Math.min(200,1+w)})} // eski oyuncu çözdüğü kadar bölüm ileriden başlar
const lvMax=id=>SEV[id]?SEV[id].length:id==='cengel'?CG.length:200,lvOpen=id=>Math.min(lvMax(id),(S.lvl&&S.lvl[LK(id)])||1);
function lvTake(id,sv){S.lvl=S.lvl||{};let l=sv?(LVG.includes(id)?sv.d.lv:sv.l||lvOpen(id)):(LVSEL||lvOpen(id));LVSEL=0;G.lv=Math.max(1,Math.min(lvMax(id),l));return G.lv}
function lvNext(id,l){LVSEL=l;ctx={mode:'free'};startGame(id,{fresh:1})}
function lvWin(id){S.lvl=S.lvl||{};const l=G.lv;const k=LK(id);if(l>=(S.lvl[k]||1)&&l<lvMax(id))S.lvl[k]=l+1;if(l===lvMax(id)){S.lvAll=S.lvAll||{};S.lvAll[k]=1}save()}
function lvPick(id){const o=lvOpen(id),all=S.lvAll&&S.lvAll[LK(id)];modal('Bölümler',`<div class="lvs">${[...Array(Math.min(lvMax(id),o+60))].map((_,i)=>{const n=i+1,k=n<o||all?'ok':n===o?'on':'no';return`<button data-lv="${n}" class="${k}" ${k==='no'?'disabled':''} aria-label="Bölüm ${n}">${k==='no'?'🔒':n}</button>`}).join('')}</div>`,[['Kapat',()=>{},1]]);
 const m=$('#modal'),cur=m.querySelector('.lvs .on');if(cur)cur.scrollIntoView({block:'center'});m.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{m.hidden=true;snd('tap');lvNext(id,+b.dataset.lv)})}
/* oyun üst satırı: bölüm düğmesi + göstergeler + yardım; altında tuval */
function yShell(id,chips,body,tools){shell(id,`<div class="yrow">${G.lv?`<button class="ychip lv" id="ylv">Bölüm ${G.lv}<i>▾</i></button>`:''}${chips}</div>${body}<div class="tools ytools">${tools}</div>`);
 const p=app.querySelector('.play');p.classList.add('yg');const h=$('#howto');h.innerHTML='?';h.setAttribute('aria-label','Nasıl oynanır?');p.querySelector('.yrow').appendChild(h);const l=$('#ylv');if(l)l.onclick=()=>{snd('tap');lvPick(id)}}
/* tuval: kalan ekran yüksekliğini doldurur, kaydırma gerekmez */
function yCanvas(sel){const c=$(sel),b=c.parentNode;const top=c.getBoundingClientRect().top+app.scrollTop,tl=app.querySelector('.ytools');const H=Math.max(300,app.clientHeight-top-(tl?tl.offsetHeight:0)-34),W=b.clientWidth;const d=Math.min(2.5,window.devicePixelRatio||1);
 c.width=Math.round(W*d);c.height=Math.round(H*d);c.style.width=W+'px';c.style.height=H+'px';const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return{c,x,W,H,d}}
const yXY=(c,e)=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const yDark=()=>document.documentElement.dataset.theme==='dark',yLite=()=>document.documentElement.classList.contains('lite');
function mix(h,t,a){const p=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16));const x=p(h),y=p(t);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*a).toString(16).padStart(2,'0')).join('')}
const lit=(h,a)=>a>=0?mix(h,'#ffffff',a):mix(h,'#0a1030',-a);
function rr(x,a,b,w,h,r){r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
/* 3B blok: gölge + yan yüz + parlak üst yüz. Bir kez çizilir, sonra kopyalanır. */
const BLK=new Map();
function blk(w,h,col,dep,d,flat){const k=[w.toFixed(1),h.toFixed(1),col,dep.toFixed(1),d,flat?1:0].join();let s=BLK.get(k);if(s)return s;if(BLK.size>260)BLK.clear();
 const m=Math.ceil(dep+6);s=document.createElement('canvas');s.width=Math.ceil((w+m*2)*d);s.height=Math.ceil((h+dep+m*2)*d);s.m=m;s.w=w+m*2;s.h=h+dep+m*2;const x=s.getContext('2d');x.scale(d,d);x.translate(m,m);const r=Math.min(w,h)*.24;
 if(!flat){x.save();x.shadowColor='rgba(5,10,50,.38)';x.shadowBlur=dep*1.1*d;x.shadowOffsetY=dep*.7*d;rr(x,1,dep,w-2,h-1,r);x.fillStyle=lit(col,-.4);x.fill();x.restore()}
 let g=x.createLinearGradient(0,h*.5,0,h+dep);g.addColorStop(0,lit(col,-.18));g.addColorStop(1,lit(col,-.46));rr(x,0,dep,w,h,r);x.fillStyle=g;x.fill();
 g=x.createLinearGradient(0,0,w*.35,h);g.addColorStop(0,lit(col,.34));g.addColorStop(.45,lit(col,.06));g.addColorStop(1,lit(col,-.1));rr(x,0,0,w,h,r);x.fillStyle=g;x.fill();
 x.save();rr(x,0,0,w,h,r);x.clip();x.lineWidth=Math.max(1.6,w*.05);x.strokeStyle='rgba(255,255,255,.55)';rr(x,x.lineWidth*.35,x.lineWidth*.45,w-x.lineWidth*.7,h+dep,r);x.stroke();
 g=x.createRadialGradient(w*.3,h*.18,0,w*.3,h*.18,w*.6);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h*.7);x.restore();BLK.set(k,s);return s}
const putBlk=(x,s,a,b)=>x.drawImage(s,a-s.m,b-s.m,s.w,s.h);
const YIMG={};function yImg(n,cb){let i=YIMG[n];if(!i){i=YIMG[n]=new Image();i.src='img/'+n+'.webp'}if(!i.complete&&cb)i.addEventListener('load',cb,{once:true});return i}
/* kare döngüsü: yalnız hareket varken çalışır; oyun değişince durur */
function yLoop(step){const g=G;let on=false,last=0;const f=t=>{if(G!==g){on=false;return}const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(step(dt)){requestAnimationFrame(f)}else on=false};return()=>{if(!on){on=true;last=performance.now();requestAnimationFrame(f)}}}
const yFont=(x,px,w=900)=>x.font=`${w} ${px}px Nunito,system-ui,sans-serif`;
/* oyun açıkken ekran boyu değişirse yeniden ölç */
addEventListener('resize',()=>{if(G&&G.fit&&!G.done){clearTimeout(yShell.t);yShell.t=setTimeout(()=>{if(G&&G.fit)G.fit()},120)}});

/* ---------- 1) parça yerleştirme (üçgen taşlar) ---------- */
const PCOL=['#2f7bff','#ff4d4f','#22b55f','#ffb01f','#9b51f5','#ff7a1a','#12b5c9','#f2509b','#7ac12c','#5560f0','#e0633a','#1fa58a'];
const TH3=Math.sqrt(3)/2;
function triPts(r,c){const x=c*.5,y=r*TH3;return(r+c)%2===0||(r+c)%2===-0?[[x,y+TH3],[x+1,y+TH3],[x+.5,y]]:[[x,y],[x+.5,y+TH3],[x+1,y]]}
function startParca(id,sv){const lv=lvTake(id,sv);const[a,b]=SEV.parca[lv-1].split('|');const dec=s=>s?s.split(',').map(p=>{const o=[];for(let i=0;i<p.length;i+=2)o.push([N36(p[i]),N36(p[i+1])]);return o}):[];
 const mv=dec(a),fx=dec(b);G.data={lv};const K=(r,c)=>r*100+c;const holes=new Set(mv.flat().map(([r,c])=>K(r,c)));
 const off=lv*5%PCOL.length;const P=mv.map((cs,i)=>({cs,col:PCOL[(off+i)%PCOL.length],pos:null,x:0,y:0,s:1}));if(sv)P.forEach((p,i)=>{const q=sv.u.p[i];p.pos=q?q.slice():null});
 G.P=P;G.snap=()=>({p:P.map(p=>p.pos)});let V,U,ox,oy,ts,drag=null,done=0,glow=0;
 yShell(id,`<span class="ychip" id="pcn"></span>`,`<div class="ybox"><canvas id="yc"></canvas></div>`,`<button class="btn" id="yh">Yerleştir · 1 jeton</button><button class="btn" id="yr">Baştan başla</button>`);
 const all=mv.concat(fx).flat();const ext=cs=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;cs.forEach(([r,c])=>triPts(r,c).forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}));return[x0,y0,x1-x0,y1-y0]};
 const B=ext(all),E=P.map(p=>ext(p.cs));
 const boardXY=p=>[ox+(p.pos[1]*.5)*U,oy+p.pos[0]*TH3*U];
 function fit(){V=yCanvas('#yc');const n=P.length,trayH=V.H*(n<=3?.3:n<=6?.36:.4),bh=V.H-trayH-16;U=Math.min((V.W-34)/B[2],(bh-26)/B[3],n<4?74:64);ox=(V.W-B[2]*U)/2-B[0]*U;oy=12+(bh-B[3]*U)/2-B[1]*U;
  // tepsi: parçaları sığan en büyük ölçekle satırlara diz
  ts=Math.min(1,46/U+.25);for(;ts>.2;ts*=.94){const rows=[];let cur=[],w=0;E.forEach((e,i)=>{const pw=e[2]*U*ts+18;if(w+pw>V.W-16&&cur.length){rows.push([cur,w]);cur=[];w=0}cur.push(i);w+=pw});rows.push([cur,w]);const hs=rows.map(r=>Math.max(...r[0].map(i=>E[i][3]*U*ts))+16);const H=hs.reduce((a,b)=>a+b,0);if(H<=trayH-14&&rows.every(r=>r[1]<=V.W-8)){let y=V.H-trayH+(trayH-H)/2+4;rows.forEach((r,k)=>{let x=(V.W-r[1])/2+9;r[0].forEach(i=>{const e=E[i];P[i].tx=x-e[0]*U*ts;P[i].ty=y+(hs[k]-16-e[3]*U*ts)/2-e[1]*U*ts;x+=e[2]*U*ts+18});y+=hs[k]});break}}
  V.ty=V.H-trayH;P.forEach(p=>{if(p.pos){[p.x,p.y]=boardXY(p);p.s=1}else{p.x=p.tx;p.y=p.ty;p.s=ts}});draw()}
 function gem(x,cs,col,X,Y,u,dep,al){const F=[lit(col,.38),lit(col,.02),lit(col,-.2)];x.globalAlpha=al==null?1:al;
  x.fillStyle=lit(col,-.45);x.strokeStyle=lit(col,-.45);x.lineJoin='round';x.lineWidth=u*.05;for(const[r,c]of cs){const t=triPts(r,c);for(let k=dep;k>0;k-=Math.max(1.5,dep/3)){x.beginPath();t.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](X+a*u,Y+b*u+k));x.closePath();x.fill();x.stroke()}}
  for(const[r,c]of cs){const t=triPts(r,c).map(([a,b])=>[X+a*u,Y+b*u]);const gx=(t[0][0]+t[1][0]+t[2][0])/3,gy=(t[0][1]+t[1][1]+t[2][1])/3;
   x.fillStyle=col;x.strokeStyle=lit(col,-.12);x.lineWidth=u*.035;x.beginPath();t.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.closePath();x.fill();x.stroke();
   const q=t.map(p=>[gx+(p[0]-gx)*.93,gy+(p[1]-gy)*.93]),n=t.map(p=>[gx+(p[0]-gx)*.5,gy+(p[1]-gy)*.5-u*.03]);
   for(let i=0;i<3;i++){const j=(i+1)%3;const mx=(q[i][0]+q[j][0])/2-gx,my=(q[i][1]+q[j][1])/2-gy,l=Math.hypot(mx,my)||1;const b=(-mx*.45-my*.9)/l;x.fillStyle=lit(col,b>0?b*.5:b*.3);x.beginPath();x.moveTo(...q[i]);x.lineTo(...q[j]);x.lineTo(...n[j]);x.lineTo(...n[i]);x.closePath();x.fill()}
   const g=x.createLinearGradient(gx,gy-u*.3,gx,gy+u*.3);g.addColorStop(0,F[0]);g.addColorStop(1,F[1]);x.fillStyle=g;x.beginPath();n.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.closePath();x.fill()}
  x.globalAlpha=1}
 const bgc=document.createElement('canvas');let bgk='';
 function back(dk){const k=[V.W,V.H,U,dk].join();if(k===bgk)return;bgk=k;bgc.width=V.c.width;bgc.height=V.c.height;const x=bgc.getContext('2d');x.setTransform(V.d,0,0,V.d,0,0);x.fillStyle=dk?'rgba(255,255,255,.06)':'rgba(30,60,140,.08)';rr(x,4,V.ty,V.W-8,V.H-V.ty-4,22);x.fill();
  // zemin tablası
  x.save();x.lineJoin='round';x.lineWidth=20;x.strokeStyle=x.fillStyle=dk?'#0b1530':'#8da3cf';all.forEach(([r,c])=>{x.beginPath();triPts(r,c).forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](ox+a*U,oy+b*U+9));x.closePath();x.stroke()});x.strokeStyle=x.fillStyle=dk?'#25365f':'#f7faff';all.forEach(([r,c])=>{x.beginPath();triPts(r,c).forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](ox+a*U,oy+b*U));x.closePath();x.stroke();x.fill()});x.restore();
  for(const[r,c]of mv.flat()){x.beginPath();triPts(r,c).forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](ox+a*U,oy+b*U));x.closePath();x.fillStyle=dk?'#16223f':'#d5dff1';x.fill();x.strokeStyle=dk?'#31466f':'#a9b9d9';x.lineWidth=1.4;x.stroke()}
  fx.forEach((cs,i)=>gem(x,cs,mix(PCOL[(off+P.length+i)%PCOL.length],dk?'#2a3a62':'#aab6d2',.42),ox,oy,U,U*.07))}
 function draw(){const x=V.x,dk=yDark();back(dk);x.clearRect(0,0,V.W,V.H);x.drawImage(bgc,0,0,V.W,V.H);
  if(drag&&drag.t){x.globalAlpha=.55;x.fillStyle=drag.p.col;drag.p.cs.forEach(([r,c])=>{x.beginPath();triPts(r+drag.t[0],c+drag.t[1]).forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](ox+a*U,oy+b*U));x.closePath();x.fill()});x.globalAlpha=1}
  P.forEach(p=>{if(!drag||drag.p!==p)gem(x,p.cs,p.col,p.x,p.y,U*p.s,Math.max(3,U*p.s*.13)+glow*3)});
  if(drag){x.save();x.shadowColor='rgba(0,0,40,.35)';x.shadowBlur=yLite()?0:18*V.d;x.shadowOffsetY=16*V.d;gem(x,drag.p.cs,drag.p.col,drag.p.x,drag.p.y,U*drag.p.s,U*.16);x.restore()}
  const n=P.filter(p=>p.pos).length;const e=$('#pcn');if(e)e.innerHTML=`<b>${n}</b>/${P.length} parça`}
 const occ=sk=>{const o=new Map();P.forEach(p=>{if(p!==sk&&p.pos)p.cs.forEach(([r,c])=>o.set(K(r+p.pos[0],c+p.pos[1]),p))});return o};
 function target(p){const dx=(p.x-ox)/U/.5,dy=(p.y-oy)/U/TH3;let best=null,bd=1.15;for(let dr=Math.floor(dy)-1;dr<=dy+1.5;dr++)for(let dc=Math.floor(dx)-2;dc<=dx+2.5;dc++){if((dr+dc)&1)continue;const d=Math.hypot((dc-dx)*.5,(dr-dy)*TH3);if(d>=bd)continue;if(p.cs.every(([r,c])=>holes.has(K(r+dr,c+dc)))){bd=d;best=[dr,dc]}}return best}
 const run=yLoop(dt=>{let mvn=false;P.forEach(p=>{if(drag&&drag.p===p)return;const[X,Y,s]=p.pos?[...boardXY(p),1]:[p.tx,p.ty,ts];const k=yLite()?1:Math.min(1,dt*16);p.x+=(X-p.x)*k;p.y+=(Y-p.y)*k;p.s+=(s-p.s)*k;if(Math.abs(X-p.x)+Math.abs(Y-p.y)>.4||Math.abs(s-p.s)>.004)mvn=true;else{p.x=X;p.y=Y;p.s=s}});if(done){glow=Math.max(0,Math.sin((done+=dt*5)-1))*2;if(done<4.2)mvn=true}draw();return mvn});
 function place(p,t){occ(p);const o=occ(p);p.cs.forEach(([r,c])=>{const q=o.get(K(r+t[0],c+t[1]));if(q)q.pos=null});p.pos=t}
 function check(){persist();if(P.every(p=>p.pos)&&occ(null).size===holes.size){done=1;run();lvWin(id);win(id,`<p>Bütün parçalar yerinde!</p>`)}else run()}
 G.solve=()=>{P.forEach(p=>place(p,[0,0]));check()};G.dbg=()=>[U,ox,oy];
 const cv=$('#yc');
 cv.onpointerdown=e=>{if(G.done||drag)return;e.preventDefault();const[mx,my]=yXY(cv,e);let hit=null,hd=26;for(let i=P.length-1;i>=0;i--){const p=P[i],u=U*p.s;for(const[r,c]of p.cs){const t=triPts(r,c);const cx=p.x+(t[0][0]+t[1][0]+t[2][0])/3*u,cy=p.y+(t[0][1]+t[1][1]+t[2][1])/3*u;const d=Math.hypot(cx-mx,cy-my);if(d<hd){hd=d;hit=p}}}
  if(!hit)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const k=1/hit.s;drag={p:hit,ax:(hit.x-mx)*k,ay:(hit.y-my)*k-(e.pointerType==='mouse'?0:46),t:null};hit.pos=null;hit.s=1;hit.x=mx+drag.ax;hit.y=my+drag.ay;snd('tap');vib(10);draw()};
 cv.onpointermove=e=>{if(!drag)return;const[mx,my]=yXY(cv,e);const p=drag.p;p.x=mx+drag.ax;p.y=my+drag.ay;drag.t=target(p);draw()};
 const upd=()=>{if(!drag)return;const p=drag.p,t=drag.t;drag=null;if(t){place(p,t);snd('ok');vib(22)}check()};cv.onpointerup=upd;cv.onpointercancel=upd;
 $('#yh').onclick=()=>{if(G.done)return;const p=P.find(p=>!p.pos||p.pos[0]||p.pos[1]);if(!p)return;if(!useHint())return;place(p,[0,0]);check()};
 $('#yr').onclick=()=>{if(G.done)return;snd('tap');P.forEach(p=>p.pos=null);check()};
 G.fit=fit;fit()}

/* ---------- 2) sayı zinciri (aynı sayıları bağla, birleştir) ---------- */
const ZC=5,ZR=7,ZCOL=['#8a94a8','#22b55f','#ffb01f','#2f7bff','#9b51f5','#ff4d4f','#12b5c9','#ff7a1a','#f2509b','#5560f0','#7ac12c','#c0392b','#0e8f7e','#d49b00'];
const zNum=v=>{if(v<14)return String(2**v);const u=['K','M','B','T','Q'];const k=Math.floor(v/10);return 2**(v-k*10)+(u[k-1]||'e'+k)};
const zCol=v=>ZCOL[1+(v-1)%(ZCOL.length-1)];
// her bölüm: hedef sayı, torbadaki taş sayısı, kaya sıklığı. Torba bitince yeni taş düşmez, hamle kalmayınca oyun biter.
function startZincir(id,sv){const lv=lvTake(id,sv);const[HD,BAG,KY]=SEV.zincir[lv-1].split(',').map(Number);G.data={lv};let g,score=0,lo=1,mx=0,bag=sv?sv.u.bag:BAG,ek=sv?sv.u.ek:0;
 const rv=()=>{const t=Math.random();return Math.min(HD-2,lo+(t<.21?0:t<.42?1:t<.61?2:t<.77?3:t<.89?4:t<.96?5:6))};
 const KAYA=-1;let mv=sv&&sv.u.mv||0; // kaya: birleşmez, yanında birleştirme yapınca kırılır; bölüm ilerledikçe sıklaşır
 const yeni=()=>{if(bag<=0)return 0;bag--;return mv>=3&&g.filter(v=>v===KAYA).length<14&&Math.random()*1000<KY?KAYA:rv()};
 const adj=(a,b)=>a!==b&&Math.abs((a/ZC|0)-(b/ZC|0))<=1&&Math.abs(a%ZC-b%ZC)<=1;
 const has=q=>{for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++)if(adj(i,j)&&q[i]>0&&q[i]===q[j])return true;return false};
 if(sv){g=sv.u.g.slice();score=sv.u.s;lo=sv.u.lo;mx=sv.u.mx}else{do g=[...Array(ZC*ZR)].map(rv);while(!has(g));mx=Math.max(...g)}
 G.snap=()=>({g,s:score,lo,mx,mv,bag,ek});let T=g.map((v,i)=>({v,oy:0,s:1})),path=[],V,cs,gx,gy,fly=[],hm=0,busy=false;
 yShell(id,`<span class="ychip" id="zbc"><small>Kalan taş</small><b id="zb">0</b></span>`,`<div class="zprev" id="zp"></div><div class="ybox dark"><canvas id="yc"></canvas></div>`,`<button class="btn" id="zk">Taş kır · 1 jeton</button><button class="btn" id="zx">Karıştır · 1 jeton</button>`);
 const cx=i=>gx+(i%ZC)*cs+cs/2,cy=i=>gy+(i/ZC|0)*cs+cs/2;
 const sumV=()=>{let s=0;path.forEach(i=>s+=2**T[i].v);return s};const resV=()=>Math.ceil(Math.log2(sumV())-1e-9);
 function fit(){V=yCanvas('#yc');cs=Math.min((V.W-16)/ZC,(V.H-18)/ZR);gx=(V.W-cs*ZC)/2;gy=(V.H-cs*ZR)/2-2;draw()}
 function one(x,X,Y,v,s,hot){const w=cs*.86*s,b=blk(w,w,v<0?'#5d6785':zCol(v),cs*.1*s,V.d);putBlk(x,b,X-w/2,Y-w/2-cs*.04);if(v<0){for(const[o,c]of[[1.5,'rgba(255,255,255,.35)'],[0,'#262e48']]){x.strokeStyle=c;x.lineWidth=w*.055;x.lineCap=x.lineJoin='round';x.beginPath();[[-.3,-.42],[-.08,-.16],[-.2,.06],[.06,.2],[-.02,.42]].forEach((p,i)=>x[i?'lineTo':'moveTo'](X+p[0]*w,Y+p[1]*w*.9-cs*.04+o));x.moveTo(X-.08*w,Y-.16*w+o);x.lineTo(X+.2*w,Y-.26*w+o);x.moveTo(X+.06*w,Y+.17*w+o);x.lineTo(X+.32*w,Y+.08*w+o);x.stroke()}return}const t=zNum(v);yFont(x,w*(t.length<2?.56:t.length<3?.5:t.length<4?.4:.32));x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(0,0,30,.28)';x.fillText(t,X,Y-cs*.02+w*.045);x.fillStyle='#fff';x.fillText(t,X,Y-cs*.03);if(hot){x.lineWidth=cs*.05;x.strokeStyle='#fff';rr(x,X-w/2+2,Y-w/2-cs*.04+2,w-4,w-4,w*.22);x.stroke()}}
 function draw(){const x=V.x;x.clearRect(0,0,V.W,V.H);
  if(path.length>1){const c=zCol(T[path[path.length-1]].v);x.lineCap=x.lineJoin='round';const ln=(w,col,o)=>{x.lineWidth=w;x.strokeStyle=col;x.beginPath();path.forEach((i,k)=>x[k?'lineTo':'moveTo'](cx(i),cy(i)+o));x.stroke()};ln(cs*.3,lit(c,-.4),cs*.07);ln(cs*.28,c,0);ln(cs*.08,lit(c,.5),-cs*.06)}
  T.forEach((t,i)=>{if(!t||!t.v)return;one(x,cx(i),cy(i)+t.oy,t.v,t.s*(path.includes(i)?1.07:1),path.includes(i)||hm)});
  fly.forEach(f=>one(x,f.x,f.y,f.v,f.s))}
 const hud=()=>{$('#zb').textContent=bag;$('#zbc').classList.toggle('az',bag<=10);const p=$('#zp');p.innerHTML=path.length>1?`<b style="--c:${zCol(resV())}">${zNum(resV())}</b>`:hm?'<span>Kırmak istediğin taşa dokun</span>':`<span class="zh">Hedef <b style="--c:${zCol(HD)}">${zNum(HD)}</b> En büyük taşın: <em>${zNum(mx)}</em></span>`};
 const run=yLoop(dt=>{let m=false;const L=yLite();T.forEach(t=>{if(!t)return;if(t.oy){t.vy=(t.vy||0)+cs*60*dt;t.oy=Math.min(0,t.oy+t.vy*dt);if(L)t.oy=0;if(t.oy)m=true;else t.vy=0}if(t.s!==1){t.s+=(1-t.s)*Math.min(1,dt*13);if(Math.abs(t.s-1)<.01||L)t.s=1;else m=true}});
  fly=fly.filter(f=>{f.t+=dt*(L?99:6.5);const k=Math.min(1,f.t);f.x=f.x0+(f.x1-f.x0)*k;f.y=f.y0+(f.y1-f.y0)*k;f.s=1-k*.35;return k<1});if(fly.length)m=true;else if(busy){busy();busy=false;m=true}draw();return m});
 function settle(){for(let c=0;c<ZC;c++){let w=ZR-1;for(let r=ZR-1;r>=0;r--){const t=T[r*ZC+c];if(t&&t.v){if(w!==r){T[w*ZC+c]=t;t.oy=-(w-r)*cs+t.oy;T[r*ZC+c]=null}w--}}const n=w+1;for(let r=w;r>=0;r--)T[r*ZC+c]={v:yeni(),oy:-(n)*cs-(cs*.15*(w-r)),s:1}}g=T.map(t=>t.v)}
 function after(){mx=Math.max(mx,...g);if(mx>=HD){hud();run();lvWin(id);win(id,`<p><b>${zNum(HD)}</b> taşına ulaştın!</p>`);return}
  lo=Math.max(lo,mx-9); // küçük taşlar tahtada kalır, eşleri azalır
  persist();hud();run();bitti()}
 function bitti(){if(G.done||has(g))return;setTimeout(()=>{if(G.done||!cv.isConnected||has(g)||!$('#modal').hidden)return;if(bag>0&&S.jeton>0)noMove();else kaybet()},350)}
 function noMove(){modal('Hamle kalmadı',`<p>Yan yana iki aynı sayı kalmadı. Torbada ${bag} taş var.</p>`,[['Karıştır · 1 jeton',()=>{if(useHint())mixT();else setTimeout(kaybet,50)},1],['Bitir',()=>setTimeout(kaybet,50)]],()=>setTimeout(kaybet,50))}
 function kaybet(){if(G.done)return;snd('bad');const B=[['Tekrar dene',()=>lvNext(id,lv),1]];if(!ek&&S.jeton>0)B.push(['+15 taş · 1 jeton',()=>{if(useHint()){ek=1;bag+=15;settle();if(!has(g))mixT();else{persist();hud();run()}}else setTimeout(kaybet,50)}]);
  modal(bag>0?'Hamle kalmadı':'Taşlar bitti',`<p>Hedef <b>${zNum(HD)}</b>, en büyük taşın <b>${zNum(mx)}</b>.</p>`,B,()=>lvNext(id,lv))}
 function mixT(){const at=[];g.forEach((q,i)=>{if(q)at.push(i)});let v,k=0;do{const w=shuf(at.map(i=>g[i]<0&&Math.random()<.5?rv():g[i]));v=g.map(()=>0);at.forEach((i,n)=>v[i]=w[n])}while(!has(v)&&++k<200);
  if(!has(v))for(const i of at){const j=at.find(j=>adj(i,j));if(j!=null){v[i]=v[j]=Math.min(...at.map(i=>v[i]).filter(q=>q>0).concat(lo+6));break}}
  T=v.map(q=>({v:q,oy:0,s:.4}));g=v;snd('coin');persist();hud();run();bitti()}
 function merge(){const last=path[path.length-1],nv=resV();score+=sumV();mv++;const kr=new Set();path.forEach(i=>T.forEach((t,j)=>{if(t&&t.v<0&&adj(i,j)&&((i/ZC|0)===(j/ZC|0)||i%ZC===j%ZC))kr.add(j)}));kr.forEach(j=>{score+=50;T[j].v=0});if(kr.size)snd('bad');const V0=path.slice(0,-1);V0.forEach(i=>{fly.push({x0:cx(i),y0:cy(i),x1:cx(last),y1:cy(last),x:cx(i),y:cy(i),v:T[i].v,s:1,t:0});T[i]=null});path=[];snd('ok');vib(20);
  busy=()=>{T[last].v=nv;T[last].s=1.35;settle();after()};hud();run()}
 G.zT0=()=>({g,has:has(g),bag,mx,HD});G.zPath=p=>{path=p.slice();merge()};G.zc=()=>{const r=cv.getBoundingClientRect();return[r.left,r.top,gx,gy,cs]};
 const cv=$('#yc');const at=(e,tol)=>{const[X,Y]=yXY(cv,e);const c=Math.floor((X-gx)/cs),r=Math.floor((Y-gy)/cs);if(c<0||r<0||c>=ZC||r>=ZR)return-1;const i=r*ZC+c;return Math.hypot(X-cx(i),Y-cy(i))<cs*tol?i:-1};let dn=false;
 cv.onpointerdown=e=>{if(G.done||busy)return;e.preventDefault();const i=at(e,.72);if(i<0||!T[i]||!T[i].v)return;if(hm){if(!useHint()){hm=0;hud();draw();return}hm=0;T[i]=null;snd('bad');vib(30);settle();after();return}try{cv.setPointerCapture(e.pointerId)}catch(_){}if(T[i].v<0){toast('Kayayı kırmak için yanındaki sayıları birleştir');return}dn=true;path=[i];snd('tap');hud();draw()};
 cv.onpointermove=e=>{if(!dn)return;const i=at(e,.44);if(i<0)return;if(!T[i]||!T[i].v)return;const l=path[path.length-1];if(i===l)return;if(path.length>1&&i===path[path.length-2]){path.pop();snd('tap');hud();draw();return}if(path.includes(i)||!adj(i,l))return;const a=T[l].v,b=T[i].v;if(b===a||(path.length>1&&b===a+1)){path.push(i);snd('tap');vib(8);hud();draw()}};
 const up=()=>{if(!dn)return;dn=false;if(path.length>1)merge();else{path=[];hud();draw()}};cv.onpointerup=up;cv.onpointercancel=up;
 $('#zk').onclick=()=>{if(G.done||busy)return;snd('tap');hm=hm?0:1;hud();draw()};$('#zx').onclick=()=>{if(G.done||busy)return;if(useHint())mixT()};
 G.solve=()=>{T[0]={v:HD-1,oy:0,s:1};T[1]={v:HD-1,oy:0,s:1};g=T.map(t=>t?t.v:0);path=[0,1];merge()};
 G.fit=fit;fit();hud();bitti()}

/* ---------- 3) ok kaçışı ---------- */
const DV={u:[-1,0],r:[0,1],d:[1,0],l:[0,-1]};
function startOk(id,sv){const lv=lvTake(id,sv);const Q=SEV.ok[lv-1].split('|');const[W,H]=Q[0].split('x').map(Number);G.data={lv};
 const A=Q.slice(1).map((s,i)=>{let r=N36(s[0]),c=N36(s[1]);const p=[[r,c]];for(const ch of s.slice(2)){r+=DV[ch][0];c+=DV[ch][1];p.push([r,c])}return{p,d:[p[0][0]-p[1][0],p[0][1]-p[1][1]],col:PCOL[(i*5+lv)%PCOL.length],on:1,a:0,m:0,red:0}});
 if(sv)A.forEach((a,i)=>a.on=sv.u.a[i]==='1'?1:0);G.A=A;const HP=lv>40?2:3;let hp=sv?sv.u.h:HP;G.snap=()=>({a:A.map(a=>a.on?1:0).join(''),h:hp});let V,cs,gx,gy,hint=null,ht=0,stk='';const st=document.createElement('canvas');
 yShell(id,`<span class="ychip hp" id="ohp"></span><span class="ychip pr"><i id="opr"></i><b id="opt"></b></span>`,`<div class="ybox"><canvas id="yc"></canvas></div>`,`<button class="btn" id="yh">Göster · 1 jeton</button><button class="btn" id="yr">Baştan başla</button>`);
 const own=()=>{const o=new Map();A.forEach(a=>{if(a.on)a.p.forEach(([r,c])=>o.set(r*W+c,a))});return o};
 const freeN=(a,o)=>{let[r,c]=a.p[0],n=0;for(;;){r+=a.d[0];c+=a.d[1];if(r<0||c<0||r>=H||c>=W)return[true,n];if(o.has(r*W+c))return[false,n,o.get(r*W+c)];n++}};
 function fit(){V=yCanvas('#yc');cs=Math.min((V.W-20)/W,(V.H-24)/H,46);gx=(V.W-cs*W)/2;gy=(V.H-cs*H)/2-2;draw()}
 const X=c=>gx+(c+.5)*cs,Y=r=>gy+(r+.5)*cs;
 // okun üstünde, uçtan geriye s birim uzaktaki nokta (s<0: ileride)
 const pt=(a,s)=>{if(s<=0)return[a.p[0][0]-a.d[0]*s,a.p[0][1]-a.d[1]*s];const i=Math.min(a.p.length-1,Math.floor(s));if(i>=a.p.length-1)return a.p[a.p.length-1];const f=s-i,p=a.p[i],q=a.p[i+1];return[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]};
 function arrow(x,a){const L=a.p.length-1,o=a.a,pts=[];const end=L-o;pts.push(pt(a,-o));for(let s=Math.ceil(-o+.001);s<end;s++)if(s>=0)pts.push(pt(a,s));if(-o<0&&end>0&&!pts.some(p=>p[0]===a.p[0][0]&&p[1]===a.p[0][1]))pts.splice(1,0,a.p[0]);pts.push(pt(a,end));
  const col=a.red>0?'#e11d2e':a===hint?(Math.sin(ht*9)>0?'#ffd21f':a.col):a.col,w=cs*.4;x.lineCap=x.lineJoin='round';
  const ln=(lw,c,dy)=>{x.lineWidth=lw;x.strokeStyle=c;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](X(p[1]),Y(p[0])+dy));x.stroke()};
  const hd=(c,dy,k)=>{const[r,q]=pts[0],hx=X(q),hy=Y(r)+dy,dx=a.d[1],dyy=a.d[0];x.fillStyle=x.strokeStyle=c;x.lineWidth=cs*.1*k;x.beginPath();x.moveTo(hx+dx*cs*.42*k,hy+dyy*cs*.42*k);x.lineTo(hx-dx*cs*.14-dyy*cs*.36*k,hy-dyy*cs*.14+dx*cs*.36*k);x.lineTo(hx-dx*cs*.14+dyy*cs*.36*k,hy-dyy*cs*.14-dx*cs*.36*k);x.closePath();x.fill();x.stroke()};
  x.globalAlpha=.16;ln(w,'#001040',cs*.2);x.globalAlpha=1;ln(w,lit(col,-.42),cs*.1);hd(lit(col,-.42),cs*.1,1);ln(w,col,0);hd(col,0,1);ln(w*.26,lit(col,.55),-cs*.085);hd(lit(col,.28),-cs*.03,.55)}
 function draw(){const x=V.x;x.clearRect(0,0,V.W,V.H);x.fillStyle=yDark()?'#0c1734':'#9fb3da';rr(x,gx-8,gy-3,cs*W+16,cs*H+16,18);x.fill();x.fillStyle=yDark()?'#1b2a4e':'#fbfdff';rr(x,gx-8,gy-8,cs*W+16,cs*H+16,18);x.fill();x.fillStyle=yDark()?'rgba(255,255,255,.12)':'rgba(20,50,120,.13)';A.forEach(a=>a.p.forEach(([r,c])=>{x.beginPath();x.arc(X(c),Y(r),Math.max(1.4,cs*.07),0,7);x.fill()}));const mv=a=>a.m||a.red>0||a===hint;const k=A.map(a=>a.on&&!mv(a)?1:0).join('')+cs+V.W+yDark();if(k!==stk){stk=k;st.width=V.c.width;st.height=V.c.height;const y=st.getContext('2d');y.setTransform(V.d,0,0,V.d,0,0);A.forEach(a=>{if(a.on&&!mv(a))arrow(y,a)})}x.drawImage(st,0,0,V.W,V.H);A.forEach(a=>{if((a.on||a.m)&&mv(a))arrow(x,a)})}
 const hud=()=>{$('#ohp').innerHTML=[0,1,2].slice(0,HP).map(i=>`<i class="${i<hp?'':'x'}">❤</i>`).join('');const k=A.filter(a=>!a.on).length/A.length*100;$('#opr').style.width=k+'%';$('#opt').textContent='%'+Math.round(k)};
 const run=yLoop(dt=>{let m=false;if(yLite())dt*=2;A.forEach(a=>{if(a.red>0){a.red-=dt;m=true}if(a.m===1){a.v=(a.v||9)+dt*70;a.a+=a.v*dt;if(a.a>a.p.length+Math.max(W,H)+2)a.m=0;else m=true}else if(a.m===2){a.a+=dt*22;if(a.a>=a.lim){a.a=a.lim;a.m=3;snd('bad');vib(130);a.red=.7;if(a.hit)a.hit.red=.35}m=true}else if(a.m===3){a.a-=dt*16;if(a.a<=0){a.a=0;a.m=0}m=true}});if(hint){ht+=dt;m=true;if(ht>4)hint=null}draw();return m});
 function tap(a){if(!a||!a.on||a.m||G.done)return;const[ok,n,hit]=freeN(a,own());if(hint===a)hint=null;if(ok){a.on=0;a.m=1;a.v=9;snd('tap');vib(12);hud();persist();if(A.every(q=>!q.on)){lvWin(id);setTimeout(()=>win(id,`<p>${A.length} okun hepsini kaçırdın.</p>`),yLite()?100:520)}}
  else{a.m=2;a.a=0;a.lim=n+.35;a.hit=hit;hp--;hud();persist();if(hp<=0){G.lock=1;setTimeout(dead,750)}}run()}
 function dead(){modal('Canın bitti','<p>Önü kapalı oklara dokundun.</p>',[['Tekrar dene',()=>lvNext(id,lv),1],['+'+HP+' can · 1 jeton',()=>{if(useHint()){hp=HP;G.lock=0;hud();persist()}else setTimeout(()=>{const m=$('#modal');if(!m.hidden){const b=m.querySelector('.mbtns');if(b)b.addEventListener('click',()=>setTimeout(()=>{if(hp<=0&&!G.done&&$('#modal').hidden)dead()},150),{once:true})}},0)}]],()=>lvNext(id,lv))}
 G.solve=()=>{const s=()=>{if(G.done||!A.some(a=>a.on))return;const o=own();const a=A.find(a=>a.on&&freeN(a,o)[0]);tap(a);setTimeout(s,4)};s()};G.tapBad=()=>{const o=own();tap(A.find(a=>a.on&&!a.m&&!freeN(a,o)[0]))};
 const cv=$('#yc');cv.onpointerdown=e=>{if(G.done||G.lock)return;e.preventDefault();const[mx,my]=yXY(cv,e);let b=null,bd=Math.max(cs*.75,17);A.forEach(a=>{if(a.on)a.p.forEach(([r,c],i)=>{const d=Math.hypot(X(c)-mx,Y(r)-my)-(i?0:cs*.12);if(d<bd){bd=d;b=a}})});tap(b)};
 $('#yh').onclick=()=>{if(G.done||G.lock)return;const o=own();const a=A.find(a=>a.on&&!a.m&&freeN(a,o)[0]);if(!a||!useHint())return;hint=a;ht=0;run()};
 $('#yr').onclick=()=>{if(G.done)return;snd('tap');lvNext(id,lv)};
 G.fit=fit;fit();hud();if(hp<=0){G.lock=1;setTimeout(dead,300)}}

/* ---------- 4) renkli bahçe (uğur böcekleri) ---------- */
const BCOL=['#ffd257','#6fc3ff','#7bd98a','#ff9d8a','#c9a2ff','#ffb3da','#7fe0d2','#f2b27a','#b7c3dd','#cfe26a','#4f9d69'];
function bhSolve(N,reg){let sol=null;const cu=[],ru=new Set(),p=[];const go=r=>{if(r===N){sol=p.slice();return true}for(let c=0;c<N;c++){const g=reg[r*N+c];if(cu[c]||ru.has(g)||(r&&Math.abs(p[r-1]-c)<2))continue;cu[c]=1;ru.add(g);p[r]=c;if(go(r+1))return true;cu[c]=0;ru.delete(g)}return false};go(0);return sol}
function startBahce(id,sv){const lv=lvTake(id,sv);const reg=[...SEV.bahce[lv-1]].map(N36),N=Math.round(Math.sqrt(reg.length)),sol=bhSolve(N,reg);G.data={lv};const st=sv?[...sv.u.s].map(Number):Array(N*N).fill(0);G.st=st;G.snap=()=>({s:st.join('')});
 const an=Array(N*N).fill(1);let V,cs,gx,gy,jump=0,bad=new Set(),auto=new Uint8Array(N*N);
 yShell(id,`<span class="ychip"><img src="img/b_mutlu.webp" alt="" width="26" height="24"><b id="bcn"></b></span>`,`<div class="brule"><span>Her renkte <b>1</b></span><span>Her satır ve sütunda <b>1</b></span><span>Birbirine <b>değmez</b></span></div><div class="ybox"><canvas id="yc"></canvas></div>`,`<button class="btn" id="yh">İpucu · 1 jeton</button><button class="btn" id="yr">Temizle</button>`);
 function calc(){bad=new Set();auto.fill(0);const q=[];st.forEach((v,i)=>{if(v===2)q.push(i)});for(const i of q){const r=i/N|0,c=i%N;for(let j=0;j<N*N;j++){if(j===i)continue;const a=j/N|0,b=j%N;if(a===r||b===c||reg[j]===reg[i]||(Math.abs(a-r)<2&&Math.abs(b-c)<2)){if(lv<=5)auto[j]=1;if(st[j]===2){bad.add(i);bad.add(j)}}}}$('#bcn').textContent=q.length+'/'+N;return q.length}
 function fit(){V=yCanvas('#yc');cs=Math.min((V.W-14)/N,(V.H-20)/N,74);gx=(V.W-cs*N)/2;gy=Math.max(6,(V.H-cs*N)/2-8);draw()}
 function draw(){const x=V.x;x.clearRect(0,0,V.W,V.H);const dep=Math.max(4,cs*.11);
  x.save();x.shadowColor='rgba(10,30,90,.35)';x.shadowBlur=yLite()?0:16*V.d;x.shadowOffsetY=10*V.d;rr(x,gx-7,gy-7,cs*N+14,cs*N+14+dep,16);x.fillStyle=yDark()?'#0c1734':'#33508f';x.fill();x.restore();
  for(let i=0;i<N*N;i++){const r=i/N|0,c=i%N,g=reg[i];const L=c&&reg[i-1]===g?0:1.6,T=r&&reg[i-N]===g?0:1.6,Rr=c<N-1&&reg[i+1]===g?0:1.6,Bt=r<N-1&&reg[i+N]===g?0:1.6;const a=gx+c*cs+.8+L,b=gy+r*cs+.8+T;const s=blk(cs-1.6-L-Rr,cs-1.6-T-Bt-dep*.55,BCOL[g],dep*.55,V.d,1);putBlk(x,s,a,b)}
  for(let i=0;i<N*N;i++){const X=gx+(i%N+.5)*cs,Y=gy+((i/N|0)+.5)*cs-dep*.25;
   if(st[i]===2){const im=yImg(bad.has(i)?'b_uzgun':'b_mutlu',draw);const k=an[i]*cs*1.02,j=jump?Math.abs(Math.sin(jump*6+i))*cs*.22*Math.max(0,1-jump/1.6):0;x.fillStyle='rgba(0,0,30,.22)';x.beginPath();x.ellipse(X,Y+cs*.32,cs*.33,cs*.09,0,0,7);x.fill();if(im.complete&&im.naturalWidth){const h=k*im.naturalHeight/im.naturalWidth;x.drawImage(im,X-k/2,Y-h/2-j-cs*.02,k,h)}if(bad.has(i)){x.lineWidth=3;x.strokeStyle='#e11d2e';rr(x,X-cs/2+3,Y-cs/2+4,cs-6,cs-6,cs*.2);x.stroke()}}
   else if(st[i]===1||auto[i]){const z=cs*(st[i]?.17:.1);x.lineCap='round';for(const[o,c,w]of[[1.6,'rgba(0,0,40,.25)',cs*.09],[0,'#fff',cs*.09]]){x.globalAlpha=st[i]?1:.75;x.lineWidth=w*(st[i]?1:.7);x.strokeStyle=c;x.beginPath();x.moveTo(X-z,Y-z+o);x.lineTo(X+z,Y+z+o);x.moveTo(X+z,Y-z+o);x.lineTo(X-z,Y+z+o);x.stroke()}x.globalAlpha=1}}}
 const run=yLoop(dt=>{let m=false;for(let i=0;i<N*N;i++)if(an[i]!==1){an[i]+=(1-an[i])*Math.min(1,dt*14);if(Math.abs(an[i]-1)<.01||yLite())an[i]=1;else m=true}if(jump){jump+=dt;if(jump<1.6)m=true;else jump=0}draw();return m});
 function upd(){const n=calc();persist();if(n===N&&!bad.size){jump=.01;run();lvWin(id);setTimeout(()=>win(id,`<p>${N} uğur böceğinin hepsi yerinde!</p>`),yLite()?60:700)}else run()}
 function put(i,v){st[i]=v;if(v===2){an[i]=.3;snd('ok');vib(22)}else snd('tap')}
 G.solve=()=>{st.fill(0);sol.forEach((c,r)=>st[r*N+c]=2);upd()};
 const cv=$('#yc');let pd=null;const at=e=>{const[a,b]=yXY(cv,e);const c=Math.floor((a-gx)/cs),r=Math.floor((b-gy)/cs);return c<0||r<0||c>=N||r>=N?-1:r*N+c};
 cv.onpointerdown=e=>{if(G.done||jump)return;e.preventDefault();const i=at(e);if(i<0)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}pd={i,mv:0,er:st[i]===1}};
 cv.onpointermove=e=>{if(!pd)return;const i=at(e);if(i<0||i===pd.i&&!pd.mv)return;const set=j=>{if(pd.er){if(st[j]===1){st[j]=0;pd.ch=1}}else if(!st[j]&&!auto[j]){st[j]=1;pd.ch=1;vib(6)}};if(!pd.mv){pd.mv=1;if(st[pd.i]!==2)set(pd.i)}set(i);draw()};
 cv.onpointerup=()=>{if(!pd)return;const p=pd;pd=null;if(p.mv){if(p.ch)upd();return}const i=p.i;if(!st[i]&&auto[i]){snd('bad');vib(25);toast('Bu kutu kurallara göre dolu');return}put(i,(st[i]+1)%3);upd()};cv.onpointercancel=()=>{pd=null};
 $('#yh').onclick=()=>{if(G.done||jump)return;const w=st.findIndex((v,i)=>v===2&&sol[i/N|0]!==i%N);if(w>=0){if(!useHint())return;st[w]=0;toast('Bu uğur böceği yanlış yerdeydi');upd();return}const r=sol.map((c,r)=>r).filter(r=>st[r*N+sol[r]]!==2);if(!r.length||!useHint())return;const sz=k=>reg.filter(v=>v===k).length;r.sort((a,b)=>sz(reg[a*N+sol[a]])-sz(reg[b*N+sol[b]]));put(r[0]*N+sol[r[0]],2);upd()};
 $('#yr').onclick=()=>{if(G.done||jump)return;snd('tap');st.fill(0);upd()};
 G.fit=fit;calc();fit()}

/* ---------- 5) çarklı bulmaca (harfleri bağla, kesişen kutuları doldur) ---------- */
function startCarkli(id,sv){const lv=lvTake(id,sv);const[wl,ws]=SEV.carkli[lv-1].split('|');const Wd=ws.split(',').map(s=>({w:s.slice(0,-3),r:+s[s.length-3],c:+s[s.length-2],d:+s[s.length-1]}));
 const wh0=sv?sv.d.w:[...wl];G.data={lv,w:wh0};const n=wh0.length;const f=sv?sv.u.f.slice():Wd.map(()=>0),op=new Set(sv?sv.u.o:[]),bn=sv?sv.u.b.slice():[];G.snap=()=>({f,o:[...op],b:bn});let path=[];
 const cell=(w,i)=>(w.r+w.d*i)+','+(w.c+(1-w.d)*i);const L={};let R=0,C=0;Wd.forEach(w=>[...w.w].forEach((ch,i)=>{const k=cell(w,i);L[k]=ch;const[a,b]=k.split(',').map(Number);R=Math.max(R,a+1);C=Math.max(C,b+1)}));
 const cnt=w=>{const m={};for(const ch of w)m[ch]=(m[ch]||0)+1;return m},bc=cnt(wl);const pool=new Set(BANK.filter(b=>b.w.length>=3&&b.w.length<=n&&Object.entries(cnt(b.w)).every(([k,v])=>v<=(bc[k]||0))).map(b=>b.w));
 const mz=Math.floor((lv-1)/5)%8;
 yShell(id,`<span class="ychip" id="cbn"></span>`,`<div class="cmz" style="background-image:url(img/m${mz+1}.webp)"><div class="cgr" id="cgr"></div><div class="cpr" id="cpr"></div><div class="wh cwh" id="wh"><svg viewBox="0 0 100 100" aria-hidden="true"><polyline id="wpl" points=""/></svg>${wh0.map((l,i)=>{const[x,y]=wcPos(i,n);return`<b data-i="${i}" style="left:${x}%;top:${y}%">${l}</b>`}).join('')}</div><p class="cms" id="cms"></p></div>`,`<button class="btn" id="yr">Karıştır</button><button class="btn" id="yh">Harf aç · 1 jeton</button>`);
 function fit(){const box=app.querySelector('.cmz'),tl=app.querySelector('.ytools');const H=Math.max(400,app.clientHeight-(box.getBoundingClientRect().top+app.scrollTop)-tl.offsetHeight-34),W=box.clientWidth;box.style.height=H+'px';const w=Math.min(W*.64,H*.42,270);const wh=$('#wh');wh.style.setProperty('--w',w+'px');const gh=H-w-92;const s=Math.min((W-24)/C,gh/R,46);const g=$('#cgr');g.style.setProperty('--s',s+'px');g.style.gridTemplate=`repeat(${R},${s}px)/repeat(${C},${s}px)`;g.style.height=gh+'px'}
 let fresh=new Map();
 function grid(){const on=new Set(op);Wd.forEach((w,i)=>{if(f[i])[...w.w].forEach((_,j)=>on.add(cell(w,j)))});$('#cgr').innerHTML=Object.keys(L).map(k=>{const[r,c]=k.split(',').map(Number);const o=on.has(k);return`<b class="${o?(op.has(k)&&!Wd.some((w,i)=>f[i]&&[...w.w].some((_,j)=>cell(w,j)===k))?'h':'on'):''} ${fresh.has(k)?'pp':''}" style="grid-area:${r+1}/${c+1};${fresh.has(k)?`animation-delay:${fresh.get(k)*70}ms`:''}">${o?L[k]:''}</b>`}).join('');fresh=new Map();$('#cbn').innerHTML=`<b>${f.filter(Boolean).length}</b>/${Wd.length} kelime${bn.length?` · +${bn.length}`:''}`}
 function wheel(){document.querySelectorAll('#wh b').forEach(b=>b.classList.toggle('s',path.includes(+b.dataset.i)));$('#wpl').setAttribute('points',path.map(i=>wcPos(i,n).join(',')).join(' '));$('#cpr').innerHTML=path.length?`<span>${path.map(i=>G.data.w[i]).join('')}</span>`:''}
 const msg=(w,b)=>{$('#cms').textContent=(b?'Bonus · ':'')+w+' — '+(CLUE.get(w)||'')};
 const full=()=>{let ch=true;while(ch){ch=false;Wd.forEach((w,i)=>{if(!f[i]&&[...w.w].every((_,j)=>op.has(cell(w,j))||Wd.some((q,k)=>f[k]&&[...q.w].some((_,m)=>cell(q,m)===cell(w,j))))){f[i]=1;ch=true}})}};
 const end=()=>{persist();if(f.every(Boolean)){lvWin(id);setTimeout(()=>win(id,`<div class="cwl">${Wd.map(w=>`<p><b>${w.w}</b> ${esc(CLUE.get(w.w)||'')}</p>`).join('')}</div>`),650)}};
 function sub(w){if(G.done||w.length<2)return;const i=Wd.findIndex(q=>q.w===w);if(i>=0){if(f[i]){toast('Bunu zaten buldun');return}f[i]=1;[...w].forEach((_,j)=>fresh.set(cell(Wd[i],j),j));full();snd('ok');vib(25);msg(w);grid();end();return}
  if(w.length>=3&&pool.has(w)){if(bn.includes(w)){toast('Bu bonus kelimeyi buldun');return}bn.push(w);snd('coin');vib(20);msg(w,1);if(bn.length%5===0){S.jeton++;updJ();toast('5 bonus kelime: +1 jeton')}grid();persist();return}
  snd('bad');vib(60);const e=$('#wh');e.classList.remove('shk');void e.offsetWidth;e.classList.add('shk')}
 G.sub=sub;G.solve=()=>Wd.forEach(w=>sub(w.w));
 const wh=$('#wh');const at=e=>{const r=wh.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;let b=-1,bd=n>6?13:15;for(let i=0;i<n;i++){const[a,c]=wcPos(i,n),d=Math.hypot(a-x,c-y);if(d<bd){bd=d;b=i}}return b};
 wh.onpointerdown=e=>{if(G.done)return;e.preventDefault();try{wh.setPointerCapture(e.pointerId)}catch(_){}const i=at(e);if(i>=0){path=[i];snd('tap');wheel()}};
 wh.onpointermove=e=>{if(!path.length||G.done)return;const i=at(e);if(i<0||i===path[path.length-1])return;if(path.length>1&&i===path[path.length-2])path.pop();else if(!path.includes(i))path.push(i);else return;snd('tap');vib(6);wheel()};
 wh.onpointerup=()=>{if(!path.length)return;const w=path.map(i=>G.data.w[i]).join('');path=[];wheel();sub(w)};wh.onpointercancel=()=>{path=[];wheel()};
 $('#yr').onclick=()=>{if(G.done)return;snd('tap');shuf(G.data.w);persist();wh.querySelectorAll('b').forEach((b,i)=>b.textContent=G.data.w[i])};
 $('#yh').onclick=()=>{if(G.done)return;const on=new Set(op);Wd.forEach((w,i)=>{if(f[i])[...w.w].forEach((_,j)=>on.add(cell(w,j)))});const k=Object.keys(L).filter(k=>!on.has(k));if(!k.length||!useHint())return;const q=pick(k);op.add(q);fresh.set(q,0);full();grid();end()};
 G.fit=fit;fit();grid()}
