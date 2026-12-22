// Yeni oyunların seviyelerini üretir ve doğrular → tool/seviyeler.json
const fs=require('fs');
const mul=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let R=mul(1);const ri=n=>Math.floor(R()*n),pick=a=>a[ri(a.length)],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const A36='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
/* şekiller: 0..1 kare içinde iç mi? */
const T2=Math.PI*2;
const SH={
 kare:(x,y)=>true,
 daire:(x,y)=>(x-.5)**2+(y-.5)**2<=.25,
 kalp:(x,y)=>{const a=(x-.5)*2.5,b=(.56-y)*2.5+.12;return (a*a+b*b-1)**3-a*a*b*b*b<=0},
 yildiz:(x,y)=>{const a=Math.atan2(x-.5,.52-y),r=Math.hypot(x-.5,y-.52);const k=Math.abs(((a/T2*5)%1+1)%1-.5)*2;return r<=.24+.29*k*k},
 altigen:(x,y)=>Math.abs(y-.5)<=.5&&Math.abs(x-.5)<=.5-Math.abs(y-.5)*.5,
 elmas:(x,y)=>Math.abs(x-.5)+Math.abs(y-.5)<=.52,
 ev:(x,y)=>y<.45?Math.abs(x-.5)<=y*1.15+.03:(x>.1&&x<.9&&!(x>.4&&x<.6&&y>.72)),
 agac:(x,y)=>y>.8?Math.abs(x-.5)<.13:Math.abs(x-.5)<=.12+((y%.27)/.27)*.2+y*.22,
 tac:(x,y)=>y>.55||(y>.05&&Math.abs(((x*3)%1)-.5)<=.5-(0.55-y)*.95),
 balik:(x,y)=>((x-.42)/.42)**2+((y-.5)/.34)**2<=1||(x>.72&&Math.abs(y-.5)<=(x-.68)*1.35),
 kedi:(x,y)=>((x-.5)/.47)**2+((y-.6)/.4)**2<=1||(y<.45&&y>.02&&(Math.abs(x-.2)<=(y)*.38||Math.abs(x-.8)<=(y)*.38)),
 mantar:(x,y)=>y<.55?((x-.5)/.5)**2+((y-.55)/.55)**2<=1:Math.abs(x-.5)<=.2,
 fincan:(x,y)=>(x<.72&&y>.15&&y<.9)||(x>=.72&&y>.28&&y<.72&&!(x<.86&&y>.42&&y<.58)),
 roket:(x,y)=>y<.35?Math.abs(x-.5)<=y*.6:(y<.75?Math.abs(x-.5)<=.22:Math.abs(x-.5)<=.22+(y-.75)*1.1),
 kelebek:(x,y)=>Math.abs(x-.5)<.06||(((Math.abs(x-.5)-.27)/.24)**2+((y-.3)/.3)**2<=1)||(((Math.abs(x-.5)-.22)/.19)**2+((y-.75)/.24)**2<=1),
 ucgen:(x,y)=>Math.abs(x-.5)<=y*.53+.02,
 ok:(x,y)=>y<.5?Math.abs(x-.5)<=y+.02:Math.abs(x-.5)<=.2,
 lale:(x,y)=>y<.55?(Math.abs(x-.5)<=.36&&y>=.18-Math.abs(((x-.14)/.72*3%1)-.5)*.36):(Math.abs(x-.5)<=.08||Math.abs(Math.abs(x-.5)-(1-y)*.6-.05)<.1),
};
const comp=(set,nb)=>{const seen=new Set();let best=[];for(const k of set){if(seen.has(k))continue;const q=[k];seen.add(k);for(let i=0;i<q.length;i++)for(const m of nb(q[i]))if(set.has(m)&&!seen.has(m)){seen.add(m);q.push(m)}if(q.length>best.length)best=q}return new Set(best)};
/* ===== 1) PARÇA: üçgen ızgara ===== */
/* zorluk eğrisi: [bölüm,değer] noktaları arasında doğrusal */
const egri=(l,...P)=>{for(let i=1;i<P.length;i++)if(l<=P[i][0]){const[a,x]=P[i-1],[b,y]=P[i];return x+(y-x)*(l-a)/(b-a)}return P[P.length-1][1]};
const key=(r,c)=>r*100+c,rc=k=>[Math.floor(k/100),k%100];
const tnb=k=>{const[r,c]=rc(k);return[key(r,c-1),key(r,c+1),(r+c)%2===0?key(r+1,c):key(r-1,c)].filter((_,i)=>i!==0||c>0).filter((m,i)=>!(i===2&&(r+c)%2&&r===0)&&m>=0)};
function parca(lv){
 const target=Math.round(egri(lv,[1,24],[10,42],[30,62],[80,86],[200,112]));
 const names=lv<=3?['altigen','ucgen','elmas'].slice(lv-1,lv):Object.keys(SH).filter(n=>lv>10||!['kelebek','kedi','ev','lale','tac','fincan','balik','roket','yildiz'].includes(n));
 for(let tr=0;tr<4000;tr++){const f=SH[pick(names)];let best=null;
  for(let H=2;H<=13;H++){const asp=.8+R()*.35,Wd=Math.max(3,Math.round(H*.866*asp*2))+1;if(Wd>22)break;const S=new Set();for(let r=0;r<H;r++)for(let c=0;c<Wd;c++){const up=(r+c)%2===0;const x=(c+1)/(Wd+1),y=(r+(up?2/3:1/3))/H;if(f(x,y))S.add(key(r,c))}
   const C=comp(S,tnb);if(C.size>=6&&(!best||Math.abs(C.size-target)<Math.abs(best.size-target)))best=C}
  if(!best||Math.abs(best.size-target)>Math.max(3,target*.15))continue;
  const mx=lv<5?5:6,mn=3;let left=new Set(best),P=[],bad=false;
  while(left.size){let k=null,ds=9;for(const q of left){const d=tnb(q).filter(m=>left.has(m)).length+R()*.5;if(d<ds){ds=d;k=q}}
   const want=mn+ri(mx-mn+1),p=[k];left.delete(k);while(p.length<want){const F=[...new Set(p.flatMap(q=>tnb(q)).filter(m=>left.has(m)))];if(!F.length)break;F.sort((a,b)=>tnb(a).filter(m=>left.has(m)).length-tnb(b).filter(m=>left.has(m)).length);const q=R()<.7?F[0]:pick(F);p.push(q);left.delete(q)}
   P.push(p)}
  for(let i=0;i<P.length;i++)if(P[i].length<2){let j=P.findIndex((q,jj)=>jj!==i&&q.length&&q.some(a=>tnb(a).includes(P[i][0])));if(j<0){bad=true;break}P[j]=P[j].concat(P[i]);P[i]=[]}
  P=P.filter(p=>p.length);if(bad||P.some(p=>p.length>7))continue;
  const miss=Math.min(P.length,Math.round(egri(lv,[1,4],[5,6],[10,8],[20,10],[45,12],[100,14])));if(P.length<miss||P.length<2)continue;
  // eksik parçalar birbirine komşu olsun
  const adj=(a,b)=>a.some(x=>b.some(y=>tnb(x).includes(y)));const M=[ri(P.length)];let g=0;while(M.length<miss&&g++<200){const c=[...P.keys()].filter(i=>!M.includes(i)&&M.some(j=>adj(P[i],P[j])));if(!c.length)break;M.push(pick(c))}
  if(M.length<miss)continue;
  let mr=99,mc=99;for(const k of best){const[r,c]=rc(k);mr=Math.min(mr,r);mc=Math.min(mc,c)}if((mr+mc)%2)mc--;if(mc<0){continue}
  const enc=p=>p.map(k=>{const[r,c]=rc(k);return A36[r-mr]+A36[c-mc]}).join('');
  return{m:M.map(i=>enc(P[i])),f:P.filter((_,i)=>!M.includes(i)).map(enc)}}
 throw 'parca '+lv}
/* ===== 3) OK KAÇIŞI ===== */
const D4=[[-1,0],[0,1],[1,0],[0,-1]];
function oklar(lv){const W0=Math.round(egri(lv,[1,7],[10,11],[25,15],[40,17])),H0=Math.round(egri(lv,[1,8],[10,13],[25,18],[40,22]));const names=Object.keys(SH);let f=SH.kare;const maxL=lv<5?7:lv<30?9:lv<90?10:12;
 let best=null;
 for(let tr=0;tr<70;tr++){if(tr%8===0&&lv>2&&!best)f=R()<.2?SH.kare:SH[pick(names)];let S=new Set();for(let r=0;r<H0;r++)for(let c=0;c<W0;c++)if(f((c+.5)/W0,(r+.5)/H0))S.add(r*W0+c);
  S=comp(S,k=>{const r=k/W0|0,c=k%W0;return D4.map(([a,b])=>[r+a,c+b]).filter(([a,b])=>a>=0&&b>=0&&a<H0&&b<W0).map(([a,b])=>a*W0+b)});
  if(lv>10&&S.size<W0*H0*.55&&(tr<69||best))continue;const N=S.size,left=new Set(S),paths=[];
  const clear=(r,c,d)=>{for(;;){r+=D4[d][0];c+=D4[d][1];if(r<0||c<0||r>=H0||c>=W0)return true;if(left.has(r*W0+c))return false}};
  for(;;){const cand=[];for(const k of left){const r=k/W0|0,c=k%W0;for(let d=0;d<4;d++){const pr=r-D4[d][0],pc=c-D4[d][1];if(pr<0||pc<0||pr>=H0||pc>=W0||!left.has(pr*W0+pc))continue;if(clear(r,c,d))cand.push([r,c,d])}}
   if(!cand.length)break;const last=paths.length?paths[paths.length-1]:null;
   // bir öncekinin açtığı yerden devam et: bağımlılık zinciri uzar
   let ch=cand;if(last&&R()<.92){const q=cand.filter(([r,c,d])=>last.some(k=>Math.abs((k/W0|0)-r)+Math.abs(k%W0-c)<=1));if(q.length)ch=q}
   const[r,c,d]=pick(ch);const p=[r*W0+c,(r-D4[d][0])*W0+c-D4[d][1]];left.delete(p[0]);left.delete(p[1]);const L=2+ri(maxL-1);let dir=d;
   while(p.length<L){const k=p[p.length-1],kr=k/W0|0,kc=k%W0;const o=[];for(let e=0;e<4;e++){const a=kr+D4[e][0],b=kc+D4[e][1];if(a>=0&&b>=0&&a<H0&&b<W0&&left.has(a*W0+b)){const deg=D4.filter(([x,y])=>{const u=a+x,v=b+y;return u>=0&&v>=0&&u<H0&&v<W0&&left.has(u*W0+v)}).length;o.push([deg+R()*1.2,a*W0+b])}}
    if(!o.length)break;o.sort((x,y)=>x[0]-y[0]);p.push(o[0][1]);left.delete(o[0][1])}
   paths.push(p)}
  // kaç ok başta serbest?
  const fill=1-left.size/N;const occ=new Set(paths.flat());const own=new Map();paths.forEach((p,i)=>p.forEach(k=>own.set(k,i)));
  const free=paths.filter((p,i)=>{let r=p[0]/W0|0,c=p[0]%W0;const dr=r-(p[1]/W0|0),dc=c-p[1]%W0;for(;;){r+=dr;c+=dc;if(r<0||c<0||r>=H0||c>=W0)return true;if(own.has(r*W0+c)&&true)return false}}).length;
  const score=fill*3-free/paths.length*4+paths.length*.03;if(!best||score>best.score)best={score,fill,free,W0,H0,paths}}
 // doğrula: açgözlü çözüm
 const occ=new Map();best.paths.forEach((p,i)=>p.forEach(k=>occ.set(k,i)));const liv=new Set(best.paths.keys());let pr=true;
 while(liv.size&&pr){pr=false;for(const i of[...liv]){const p=best.paths[i];let r=p[0]/W0|0,c=p[0]%W0;const dr=r-(p[1]/W0|0),dc=c-p[1]%W0;let ok=true;for(;;){r+=dr;c+=dc;if(r<0||c<0||r>=H0||c>=W0)break;if(occ.has(r*W0+c)){ok=false;break}}if(ok){p.forEach(k=>occ.delete(k));liv.delete(i);pr=true}}}
 if(liv.size)throw'ok cozumsuz '+lv;
 shuf(best.paths);const DL='urdl';const all=best.paths.flat(),r0=Math.min(...all.map(k=>k/W0|0)),r1=Math.max(...all.map(k=>k/W0|0)),c0=Math.min(...all.map(k=>k%W0)),c1=Math.max(...all.map(k=>k%W0));const enc=p=>{let s=A36[(p[0]/W0|0)-r0]+A36[p[0]%W0-c0];for(let i=1;i<p.length;i++){const a=(p[i]/W0|0)-(p[i-1]/W0|0),b=p[i]%W0-p[i-1]%W0;s+=DL[D4.findIndex(([x,y])=>x===a&&y===b)]}return s};
 return{s:(c1-c0+1)+'x'+(r1-r0+1)+'|'+best.paths.map(enc).join('|'),free:best.free,n:best.paths.length,fill:best.fill}}
/* ===== 4) BAHÇE ===== */
function sols(N,reg,lim){const out=[],cu=new Array(N).fill(0),ru=new Set(),p=[];const go=r=>{if(out.length>=lim)return;if(r===N){out.push(p.slice());return}for(let c=0;c<N;c++){if(cu[c]||ru.has(reg[r*N+c]))continue;if(r&&Math.abs(p[r-1]-c)<2)continue;cu[c]=1;ru.add(reg[r*N+c]);p[r]=c;go(r+1);cu[c]=0;ru.delete(reg[r*N+c]);if(out.length>=lim)return}};go(0);return out}
function bahce(N){for(;;){let p=null;for(let t=0;t<500&&!p;t++){const q=shuf([...Array(N).keys()]);if(q.every((c,i)=>!i||Math.abs(q[i-1]-c)>1))p=q}if(!p)continue;
  const reg=Array(N*N).fill(-1);p.forEach((c,r)=>reg[r*N+c]=r);const wt=p.map(()=>.45+R()*1.1);
  const nb=i=>{const r=i/N|0,c=i%N,o=[];if(r)o.push(i-N);if(r<N-1)o.push(i+N);if(c)o.push(i-1);if(c<N-1)o.push(i+1);return o};
  let un=N*N-N;while(un){const F=[];for(let i=0;i<N*N;i++)if(reg[i]<0){const g=nb(i).filter(j=>reg[j]>=0);for(const j of g)F.push([i,reg[j],wt[reg[j]]])}let s=0;F.forEach(f=>s+=f[2]);let x=R()*s,k=0;while((x-=F[k][2])>0&&k<F.length-1)k++;reg[F[k][0]]=F[k][1];un--}
  const con=(g,skip)=>{const cs=[];for(let i=0;i<N*N;i++)if(reg[i]===g&&i!==skip)cs.push(i);if(!cs.length)return false;const S=new Set(cs),q=[cs[0]];S.delete(cs[0]);while(q.length)for(const j of nb(q.pop()))if(S.delete(j))q.push(j);return!S.size};
  for(let it=0;it<400;it++){const s=sols(N,reg,2);if(s.length===1)return{reg:reg.map(v=>A36[v]).join(''),p:p.join('')};
   const alt=s.find(q=>q.some((c,i)=>c!==p[i]));const opt=[];alt.forEach((c,r)=>{if(c===p[r])return;const i=r*N+c,g=reg[i];const ng=[...new Set(nb(i).map(j=>reg[j]))].filter(x=>x!==g);if(ng.length&&con(g,i))ng.forEach(x=>opt.push([i,x]))});if(!opt.length)break;const[i,x]=pick(opt);reg[i]=x}}}
/* mantık çözücü: insanın hangi teknikleri kaç kez kullanması gerektiğini puanlar */
function zorluk(N,reg){const ca=new Uint8Array(N*N).fill(1),done=new Set();let puan=0;const U=[];for(let k=0;k<N;k++){U.push([...Array(N).keys()].map(c=>k*N+c));U.push([...Array(N).keys()].map(r=>r*N+k));U.push([...reg.keys()].filter(i=>reg[i]===k))}
 const vur=(i,j)=>i!==j&&((i/N|0)===(j/N|0)||i%N===j%N||reg[i]===reg[j]||(Math.abs((i/N|0)-(j/N|0))<2&&Math.abs(i%N-j%N)<2));
 const koy=(a,i)=>{for(let j=0;j<N*N;j++)if(vur(i,j))a[j]=0};
 const yay=(a,d)=>{for(let g=true;g;){g=false;for(let u=0;u<U.length;u++){const q=U[u].filter(i=>a[i]);if(!q.length)return false;if(q.length===1&&!d.has(q[0])){d.add(q[0]);koy(a,q[0]);g=true}}}return true};
 for(let tur=0;tur<400;tur++){if(!yay(ca,done))return-1;if(done.size===N)return puan;let del=false;
  for(let u=0;u<U.length&&!del;u++){const q=U[u].filter(i=>ca[i]);if(q.length<2)continue;for(let j=0;j<N*N;j++)if(ca[j]&&!q.includes(j)&&q.every(i=>vur(i,j))){ca[j]=0;del=true}}if(del){puan+=1;continue}
  for(let ax=0;ax<2&&!del;ax++)for(let a=0;a<N&&!del;a++)for(let b=a+1;b<N&&!del;b++){const L=i=>ax?i%N:i/N|0;const ga=[],s=new Set();for(let i=0;i<N*N;i++)if(ca[i]&&(reg[i]===a||reg[i]===b)){ga.push(i);s.add(L(i))}if(s.size===2)for(let i=0;i<N*N;i++)if(ca[i]&&s.has(L(i))&&reg[i]!==a&&reg[i]!==b){ca[i]=0;del=true}
   const h=new Set();for(let i=0;i<N*N;i++)if(ca[i]&&(L(i)===a||L(i)===b))h.add(reg[i]);if(!del&&h.size===2)for(let i=0;i<N*N;i++)if(ca[i]&&h.has(reg[i])&&L(i)!==a&&L(i)!==b){ca[i]=0;del=true}}if(del){puan+=3;continue}
  for(let i=0;i<N*N&&!del;i++)if(ca[i]&&!done.has(i)){const a=ca.slice(),d=new Set(done);d.add(i);koy(a,i);if(!yay(a,d)){ca[i]=0;del=true}}if(del){puan+=7;continue}return puan+40}return puan+40}
module.exports={parca,oklar,bahce,sols,SH};
/* tek çözümü bozmadan sınır karelerini oynatıp zorluğu hedefe yaklaştırır */
function tirman(N,reg,hed,ms){const nb=i=>{const r=i/N|0,c=i%N,o=[];if(r)o.push(i-N);if(r<N-1)o.push(i+N);if(c)o.push(i-1);if(c<N-1)o.push(i+1);return o};
 const puan=g=>{const z=Array(N).fill(0);g.forEach(v=>z[v]++);return zorluk(N,g)-z.filter(x=>x<2).length*6-z.filter(x=>x===2).length*2};
 const con=(g,v,sk)=>{const cs=[];for(let i=0;i<N*N;i++)if(g[i]===v&&i!==sk)cs.push(i);if(!cs.length)return false;const S=new Set(cs),q=[cs[0]];S.delete(cs[0]);while(q.length)for(const j of nb(q.pop()))if(S.delete(j))q.push(j);return!S.size};
 let g=reg.slice(),p=puan(g),b=g,bp=p;const t0=Date.now();while(Date.now()-t0<ms&&bp<hed-2){const h=g.slice();for(let k=0,m=1+ri(3);k<m;k++){const i=ri(N*N),o=[...new Set(nb(i).map(j=>h[j]))].filter(v=>v!==h[i]);if(o.length&&con(h,h[i],i))h[i]=pick(o)}
  if(sols(N,h,2).length!==1)continue;const q=puan(h);if(q>=p-1||R()<.03){g=h;p=q;if(p>bp&&p<=hed+25){bp=p;b=g}}}return{reg:b.map(v=>A36[v]).join(''),p:bp}}
/* kullanım: node seviye-uretici.js parca | ok | bahce [kaçıncı] [kaç parça]  — bahçe uzun sürer, birkaç süreçle bölünebilir (bahce-0.json, bahce-1.json ...), sonra: birlestir */
if(require.main===module){const[,,is='',k='0',n='1']=process.argv,F='./seviyeler.json',O=JSON.parse(fs.readFileSync(F));const L=[...Array(200).keys()].map(i=>i+1);
 if(is==='parca')O.parca=L.map(l=>{R=mul(l*7919+11);const p=parca(l);return p.m.join(',')+'|'+p.f.join(',')});
 if(is==='ok')O.ok=L.map(l=>{R=mul(l*104729+5);const o=oklar(l);if(l<6||l%15===0)console.log(`${l}: ${o.n} ok, serbest ${o.free}, doluluk ${o.fill.toFixed(2)}`);return o.s});
 if(is==='bahce'){const out={},T=[];for(const l of L)if(l%+n===+k){R=mul(l*15485863+3);const N=l<=2?6:l<=6?7:l<=15?8:l<=35?9:l<=110?10:11,hed=egri(l,[1,6],[6,14],[15,26],[40,45],[100,70],[200,95]);let b=null;
   const q=bahce(N);b=tirman(N,[...q.reg].map(c=>A36.indexOf(c)),hed,N<9?1500:4200);
   if(sols(N,[...b.reg].map(c=>A36.indexOf(c)),3).length!==1)throw'bahce '+l;out[l]=b.reg;T.push(l+':'+b.p)}fs.writeFileSync(`./bahce-${k}.json`,JSON.stringify(out));console.log(T.filter((_,i)=>i<8||i%8===0).join(' '));return}
 if(is==='birlestir'){const a={};fs.readdirSync('.').filter(f=>/^bahce-\d+\.json$/.test(f)).forEach(f=>{Object.assign(a,JSON.parse(fs.readFileSync(f)));fs.unlinkSync(f)});const pu=q=>zorluk(Math.round(Math.sqrt(q.length)),[...q].map(c=>A36.indexOf(c)));let B=L.map(l=>{if(!a[l])throw'eksik '+l;return[a[l],pu(a[l])]});R=mul(4242);
  // hafif kalanları yeniden dene, sonra aynı boydakileri kolaydan zora sırala
  const hd=l=>egri(l,[1,6],[6,14],[15,26],[40,45],[100,70],[200,95]);const t0=Date.now();for(let g=0;g<4;g++)for(let i=8;i<200;i++)if(B[i][1]<hd(i+1)*.72&&Date.now()-t0<520000){const N=Math.round(Math.sqrt(B[i][0].length)),q=tirman(N,[...bahce(N).reg].map(c=>A36.indexOf(c)),hd(i+1),5000),z=pu(q.reg);if(z>B[i][1])B[i]=[q.reg,z]}
  B.sort((x,y)=>x[0].length-y[0].length||x[1]-y[1]);if(new Set(B.map(x=>x[0])).size!==200)throw'ayni';console.log(B.map((x,i)=>i+1+':'+x[1]).filter((_,i)=>i<12||i%10===0).join(' '));O.bahce=B.map(x=>x[0])}
 fs.writeFileSync(F,JSON.stringify(O))}
