// Sayı Zinciri bölümleri: "hedef üssü,torba,kaya binde" → seviyeler.json. Torba, botun hedefe ulaşmak için harcadığı taş sayısından seçilir.
const fs=require('fs');const F=__dirname+'/seviyeler.json';
const mul=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};let R=mul(9);
const C=5,H=7,NB=[...Array(35).keys()].map(a=>[...Array(35).keys()].filter(b=>a!==b&&Math.abs((a/5|0)-(b/5|0))<=1&&Math.abs(a%5-b%5)<=1)),N4=NB.map((L,a)=>L.filter(b=>(a/5|0)===(b/5|0)||a%5===b%5));
const rv=lo=>{const t=R();return lo+(t<.21?0:t<.42?1:t<.61?2:t<.77?3:t<.89?4:t<.96?5:6)};
function oyna(k,ky,lim){let g,lo=1,mx,mv=0,bag=0;const has=()=>g.some((v,i)=>v>0&&NB[i].some(j=>g[j]===v));do g=[...Array(35)].map(()=>Math.min(rv(1),k-2));while(!has());mx=Math.max(...g);
 while(has()){if(bag>lim)return Infinity;let best=null,bs=-1,say=0;const go=(p,s)=>{if(say++>9000)return;if(p.length>1){const nv=Math.ceil(Math.log2(s)-1e-9);const z=nv>=k?1e6:p.length+nv*.15+p.reduce((a,i)=>a+N4[i].filter(j=>g[j]<0).length,0)*.6+R()*.4;if(z>bs){bs=z;best=[p.slice(),nv]}}if(p.length>6)return;const l=p[p.length-1];for(const i of NB[l])if(g[i]>0&&!p.includes(i)&&(g[i]===g[l]||(p.length>1&&g[i]===g[l]+1))){p.push(i);go(p,s+2**g[i]);p.pop()}};
  for(let i=0;i<35;i++)if(g[i]>0)go([i],2**g[i]);const[p,nv]=best;mv++;const l=p[p.length-1];p.forEach(i=>N4[i].forEach(j=>{if(g[j]<0)g[j]=0}));p.forEach(i=>g[i]=0);g[l]=nv;if(nv>=k)return bag;mx=Math.max(mx,nv);
  for(let c=0;c<C;c++){let w=H-1;for(let r=H-1;r>=0;r--)if(g[r*C+c]){const v=g[r*C+c];g[r*C+c]=0;g[w*C+c]=v;w--}for(;w>=0;w--){bag++;g[w*C+c]=mv>=3&&g.filter(v=>v<0).length<14&&R()*1000<ky?-1:Math.min(rv(lo),k-2)}}lo=Math.max(lo,mx-9)}
 return Infinity}
const out=[],son=[];for(let l=1;l<=200;l++){const e=(a)=>{for(let i=1;i<a.length;i++)if(l<=a[i][0])return a[i-1][1]+(a[i][1]-a[i-1][1])*(l-a[i-1][0])/(a[i][0]-a[i-1][0])};
 const k=Math.round(e([[1,8],[5,9],[15,10],[35,11],[70,12],[120,13],[200,14]])+(l>5?(l%5===0?.45:l%5===1?-.45:0):0)),ky=Math.round(e([[1,0],[3,0],[10,50],[30,95],[80,140],[200,185]])),q=e([[1,.8],[5,.6],[15,.45],[50,.33],[200,.2]]);
 const A=[];for(let t=0;t<70;t++)A.push(oyna(k,ky,1500));A.sort((a,b)=>a-b);let b=A[Math.floor(70*q)];if(!isFinite(b))b=A.filter(isFinite).pop();b=Math.max(8,Math.ceil(b/2)*2);out.push(k+','+b+','+ky);son.push(A.filter(x=>x<=b).length/70);
 if(l<8||l%20===0)console.log(l,'hedef',2**k,'torba',b,'kaya',ky,'bot kazanır %'+Math.round(son[l-1]*100),'taşlar biter/sıkışır',A.filter(x=>!isFinite(x)).length)}
const O=JSON.parse(fs.readFileSync(F));O.zincir=out;fs.writeFileSync(F,JSON.stringify(O));
