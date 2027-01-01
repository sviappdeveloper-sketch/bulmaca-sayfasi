const fs=require('fs');
const BANK=fs.readFileSync(process.argv[2],'utf8').split('|').map(x=>{const[w,c]=x.split('=');return{w:w.trim(),c:(c||'').trim()}}).filter(b=>b.w&&b.c);
const R=+process.argv[3],C=+process.argv[4],WANT=+process.argv[5],TIME=+process.argv[6],OUT=process.argv[7];
const P=+process.env.P||0.24,MAXRUN=+process.env.MR||6;
// TEMIZ=1: nota ve element simgesi gibi kolay, hep tekrar eden dolgu kelimeleri kullanma
const TEMIZ=!!process.env.TEMIZ,MAX2=process.env.MAX2==null?99:+process.env.MAX2; // MAX2: bir çengelde en çok kaç 2 harfli kelime
const dict=new Map();BANK.forEach(b=>{if(TEMIZ&&/simgesi|nota$/i.test(b.c))return;if(!dict.has(b.w))dict.set(b.w,b.c)});
const byLen={};for(const w of dict.keys()){(byLen[w.length]=byLen[w.length]||[]).push(w)}
// index: len -> pos -> letter -> Set(idx)
const IDX={};for(const L in byLen){IDX[L]=[];for(let p=0;p<L;p++){const m=new Map();byLen[L].forEach((w,k)=>{if(!m.has(w[p]))m.set(w[p],[]);m.get(w[p]).push(k)});IDX[L].push(m)}}
const rnd=Math.random;const ST={z:0,af:0};const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function runsOf(q){const runs=[];const cov=Array(R*C).fill(0);
 for(let r=0;r<R;r++){let c=0;while(c<C){if(q[r*C+c]){c++;continue}let s=c;while(c<C&&!q[r*C+c])c++;if(c-s>=2){runs.push({d:0,r,c:s,L:c-s,cells:[...Array(c-s)].map((_,k)=>r*C+s+k)});for(let k=s;k<c;k++)cov[r*C+k]++}else if(c-s===1)cov[r*C+s]+=0}}
 for(let c=0;c<C;c++){let r=0;while(r<R){if(q[r*C+c]){r++;continue}let s=r;while(r<R&&!q[r*C+c])r++;if(r-s>=2){runs.push({d:1,r:s,c,L:r-s,cells:[...Array(r-s)].map((_,k)=>(s+k)*C+c)});for(let k=s;k<r;k++)cov[k*C+c]++}}}
 return{runs,cov}}
function assignClues(q,runs){
 const isQ=(r,c)=>r>=0&&c>=0&&r<R&&c<C&&q[r*C+c];const Q=[];const qi=new Map();for(let i=1;i<R*C;i++)if(q[i]){qi.set(i,Q.length);Q.push(i)}
 for(const x of runs){x.cand=[];if(x.d===0){if(isQ(x.r,x.c-1))x.cand.push([qi.get(x.r*C+x.c-1),'r']);if(isQ(x.r-1,x.c)&&!(x.r-1===0&&x.c===0))x.cand.push([qi.get((x.r-1)*C+x.c),'dr'])}else{if(isQ(x.r-1,x.c))x.cand.push([qi.get((x.r-1)*C+x.c),'d']);if(isQ(x.r,x.c-1))x.cand.push([qi.get(x.r*C+x.c-1),'rd'])}x.cand=x.cand.filter(c=>c[0]!=null);if(!x.cand.length)return null}
 const qRuns=Q.map(()=>[]);runs.forEach((x,k)=>x.cand.forEach(([q])=>qRuns[q].push(k)));
 const owner=Array(runs.length).fill(-1);
 const aug1=(q,seen)=>{for(const k of shuf(qRuns[q].slice())){if(seen.has(k))continue;seen.add(k);if(owner[k]<0||aug1(owner[k],seen)){owner[k]=q;return true}}return false};
 for(let q=0;q<Q.length;q++)if(!aug1(q,new Set))return null;
 const load=Q.map(()=>0);owner.forEach(q=>{if(q>=0)load[q]++});
 const aug2=(k,seen)=>{for(const[q] of x2(k)){if(seen.has(q))continue;seen.add(q);if(load[q]<2){owner[k]=q;load[q]++;return true}
   for(let k2=0;k2<runs.length;k2++)if(owner[k2]===q&&k2!==k&&load[q]>=1){ if(runs[k2].cand.length<2)continue; owner[k2]=-1; if(aug2(k2,seen)){owner[k]=q;return true} owner[k2]=q}}return false};
 const x2=k=>runs[k].cand;
 for(let k=0;k<runs.length;k++)if(owner[k]<0&&!aug2(k,new Set))return null;
 const L2=Q.map(()=>0);owner.forEach(q=>L2[q]++);if(L2.some(v=>v<1||v>2))return null;
 runs.forEach((x,k)=>{x.q=Q[owner[k]];x.a=x.cand.find(c=>c[0]===owner[k])[1]});return true}
function viol(q){const{runs,cov}=runsOf(q);let v=0;
 const QQ=(r,c)=>r>=0&&c>=0&&r<R&&c<C&&q[r*C+c]&&!(r===0&&c===0);
 for(const x of runs){if(x.L>MAXRUN)v+=x.L-MAXRUN;if(!byLen[x.L])v+=2;
  const has=x.d===0?(QQ(x.r,x.c-1)||QQ(x.r-1,x.c)):(QQ(x.r-1,x.c)||QQ(x.r,x.c-1));if(!has)v+=2}
 for(let i=0;i<R*C;i++)if(!q[i]&&!cov[i])v+=2;
 {const n2=runs.filter(x=>x.L===2).length;if(n2>MAX2)v+=n2-MAX2}
 const isL=(r,c)=>r>=0&&c>=0&&r<R&&c<C&&!q[r*C+c];const isQ=(r,c)=>!(r>=0&&c>=0&&r<R&&c<C)||q[r*C+c];
 for(let i=1;i<R*C;i++)if(q[i]){const r=Math.floor(i/C),c=i%C;
  const a=isL(r,c+1)&&isL(r,c+2),b=isL(r+1,c)&&isL(r+2,c),d=c>0&&isL(r+1,c)&&isL(r+1,c+1)&&isQ(r+1,c-1),e=isL(r,c+1)&&isL(r+1,c+1)&&(r===0||isQ(r-1,c+1));
  if(!(a||b||d||e))v+=2}
 // Q density limit
 return{v,runs}}
function genPattern(){
 const q=Array(R*C).fill(false);for(let i=0;i<R*C;i++){const r=Math.floor(i/C),c=i%C;q[i]=(i===0)||(process.env.BORD&&(r===0||c===0))||rnd()<P}
 let cur=viol(q);
 for(let s=0;s<8000;s++){if(cur.v===0){ST.z++;if(assignClues(q,cur.runs))return{q,runs:cur.runs};ST.af++}
  let i=1+Math.floor(rnd()*(R*C-1));const r=Math.floor(i/C),c=i%C;q[i]=!q[i];const n=viol(q);
  if(n.v<=cur.v||rnd()<(+process.env.AC||0.1))cur=n;else q[i]=!q[i]}
 return null}
function fill(pat){
 const{q,runs}=pat;const g=Array(R*C).fill(null);const slotOf=Array(R*C).fill(null).map(()=>[]);runs.forEach((x,k)=>x.cells.forEach(i=>slotOf[i].push(k)));
 const used=new Set();const val=Array(runs.length).fill(null);let nodes=0;
 const cands=k=>{const x=runs[k];let set=null;for(let p=0;p<x.L;p++){const ch=g[x.cells[p]];if(ch){const l=IDX[x.L][p].get(ch)||[];if(!set)set=l;else{const s=new Set(l);set=set.filter(v=>s.has(v))}if(!set.length)return[]}}
  const all=set||byLen[x.L].map((_,i)=>i);return all.filter(i=>!used.has(byLen[x.L][i]))};
 function rec(){if(++nodes>20000)return false;
  let best=-1,bc=null;for(let k=0;k<runs.length;k++){if(val[k])continue;const c=cands(k);if(!c.length)return false;if(!bc||c.length<bc.length){best=k;bc=c;if(c.length===1)break}}
  if(best<0)return true;const x=runs[best];
  for(const ci of shuf(bc.slice()).slice(0,12)){const w=byLen[x.L][ci];const prev=x.cells.map(i=>g[i]);x.cells.forEach((i,p)=>g[i]=w[p]);val[best]=w;used.add(w);
   if(rec())return true;val[best]=null;used.delete(w);x.cells.forEach((i,p)=>g[i]=prev[p]);if(nodes>20000)return false}
  return false}
 if(!rec())return null;
 return{R,C,g:g.map((v,i)=>q[i]?'#':v).join(''),runs:runs.map((x,k)=>({w:val[k],c:dict.get(val[k]),d:x.d,r:x.r,c0:x.c,q:x.q,a:x.a}))}}
const out=[];const t0=Date.now();let pt=0,ft=0;
while(out.length<WANT&&Date.now()-t0<TIME*1000){const pat=genPattern();if(!pat)continue;pt++;const f=fill(pat);ft++;if(f){out.push(f);process.stderr.write('.')}}
console.error(JSON.stringify(ST));console.error('\npatterns',pt,'found',out.length,'secs',(Date.now()-t0)/1000);
if(OUT)fs.writeFileSync(OUT,JSON.stringify(out));
if(out[0]){const g=out[0].g;for(let r=0;r<R;r++)console.error(g.slice(r*C,r*C+C).split('').join(' '))}
