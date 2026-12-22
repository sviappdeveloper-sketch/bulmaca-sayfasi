const fs=require('fs');const T=__dirname+'/';
const mul=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let R=mul(77);const ri=n=>Math.floor(R()*n),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const B=fs.readFileSync(T+'kelime-bankasi.txt','utf8').trim().split('|').map(x=>{const i=x.indexOf('=');return[x.slice(0,i),x.slice(i+1)]}).filter(([w,c])=>w.length>=3&&w.length<=7&&!/simgesi|nota$|[Aa]rgo|[Kk]aba söz/.test(c)).map(x=>x[0]);
const BAD=new Set(['EZA','KASIK','HER','OLA','DUL','KEL']);const W=B.filter(w=>!BAD.has(w));
const cnt=w=>{const m={};for(const c of w)m[c]=(m[c]||0)+1;return m};const CN=new Map(W.map(w=>[w,cnt(w)]));
const sub=b=>{const bc=CN.get(b);return W.filter(w=>w!==b&&w.length<=b.length&&Object.entries(CN.get(w)).every(([k,v])=>v<=(bc[k]||0)))};
function lay(words,C,RR){const L=new Map();const K=(r,c)=>r*50+c;const out=[];let r0,r1,c0,c1;const put=(w,r,c,d)=>{for(let i=0;i<w.length;i++)L.set(K(r+d*i,c+(1-d)*i),w[i]);out.push([w,r,c,d]);r0=Math.min(r0,r);c0=Math.min(c0,c);r1=Math.max(r1,r+d*(w.length-1));c1=Math.max(c1,c+(1-d)*(w.length-1))};
 const O=20;const g=(r,c)=>L.get(K(r,c));r0=r1=c0=c1=O;put(words[0],O,O,0);
 for(const w of words.slice(1)){let best=null;for(const[k,ch]of L){const r=Math.floor(k/50),c=k%50;for(let i=0;i<w.length;i++)if(w[i]===ch)for(const d of[0,1]){const sr=r-d*i,sc=c-(1-d)*i,er=sr+d*(w.length-1),ec=sc+(1-d)*(w.length-1);
   if(g(sr-d,sc-(1-d))||g(er+d,ec+(1-d)))continue;let x=0,ok=true;for(let j=0;j<w.length&&ok;j++){const a=sr+d*j,b=sc+(1-d)*j,q=g(a,b);if(q){if(q!==w[j])ok=false;x++}else if(g(a+(1-d),b+d)||g(a-(1-d),b-d))ok=false}
   if(!ok||x===w.length)continue;const nr=Math.max(r1,er)-Math.min(r0,sr)+1,nc=Math.max(c1,ec)-Math.min(c0,sc)+1;if(nr>RR||nc>C)continue;const s=x*3-Math.max(nr,nc)*.6-nr*nc*.03+R()*1.2;if(!best||s>best[0])best=[s,sr,sc,d]}}
  if(best)put(w,best[1],best[2],best[3])}
 return{w:out}}
const used=new Set(),out=[];const freq={};
for(let lv=1;lv<=200;lv++){const n=lv<=5?4:lv<=40?5:lv<=130?6:7,want=lv<=5?3:lv<=15?4:lv<=40?5:lv<=90?6:lv<=130?7:Math.min(10,7+Math.floor((lv-130)/24));
 let best=null;for(const b of shuf(W.filter(w=>w.length===n&&!used.has(w))).slice(0,260)){const s=sub(b);if(s.length<want-1)continue;for(let t=0;t<4;t++){const q=s.map(x=>[(freq[x]||0)-x.length*.35+(R()-.5)*1.5,x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]).slice(0,want+5);const P=lay([b,...q],8,8);P.w=P.w.slice(0,want);if(P.w.length<want)continue;
   const r1=Math.max(...P.w.map(([w,r,c,d])=>r+d*(w.length-1))),r0=Math.min(...P.w.map(x=>x[1])),c0=Math.min(...P.w.map(x=>x[2])),c1=Math.max(...P.w.map(([w,r,c,d])=>c+(1-d)*(w.length-1)));P.w=P.w.map(([w,r,c,d])=>[w,r-r0,c-c0,d]);P.R=r1-r0+1;P.C=c1-c0+1;
   const f=P.w.reduce((a,[w])=>a+(freq[w]||0),0);const sc=-f*2-P.R*P.C*.08;if(!best||sc>best.sc)best={sc,b,P}}}
 if(!best)throw'seviye '+lv;used.add(best.b);best.P.w.forEach(([w])=>freq[w]=(freq[w]||0)+1);
 const L={};for(const[w,r,c,d]of best.P.w){for(let i=0;i<w.length;i++){const k=(r+d*i)+','+(c+(1-d)*i);if(L[k]&&L[k]!==w[i])throw'cakisma';L[k]=w[i]}const m=CN.get(best.b);for(const[k,v]of Object.entries(CN.get(w)))if(v>(m[k]||0))throw'harf'}
 out.push(shuf([...best.b]).join('')+'|'+best.P.w.map(([w,r,c,d])=>w+r+c+d).join(','))}
const s=JSON.parse(fs.readFileSync('./seviyeler.json'));s.carkli=out;fs.writeFileSync('./seviyeler.json',JSON.stringify(s));
console.log(out[0],out[60],out[199]);console.log('farkli kelime',Object.keys(freq).length,'en sik',Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,8).join(' '));
