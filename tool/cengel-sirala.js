// Çengel havuzunu bölüm sırasına dizer (1.9.1).
// Kullanım (tool/ içinden): node cengel-sirala.js ADET cikti.json havuz1.json havuz2.json ...
// Havuz dosyaları cengel-uretici.js çıktısıdır (TEMIZ=1 MAX2=2 ile üretildi).
// Kural: kolaydan zora sıralanır; art arda gelen 6 bölümde (bir bölüm ve önceki 5) aynı kelime iki kez yer almaz.
const fs=require('fs');const[ADET,OUT,...F]=process.argv.slice(2);
const KOD={r:'r',dr:'b',d:'d',rd:'k'};
const all=[],seen=new Set();
for(const f of F)for(const x of JSON.parse(fs.readFileSync(f,'utf8'))){
 const ws=x.runs.map(r=>r.w),key=ws.slice().sort().join(',');if(seen.has(key))continue;seen.add(key);
 const z=ws.reduce((t,w)=>t+(w.length>2?w.length*w.length:0),0);
 all.push({s:x.g+'|'+x.runs.map(r=>KOD[r.a]).join(''),ws:new Set(ws),z})}
all.sort((a,b)=>a.z-b.z);
const out=[],son=[];const N=+ADET;
while(out.length<N){const yasak=new Set();son.forEach(s=>s.forEach(w=>yasak.add(w)));
 const i=all.findIndex(x=>![...x.ws].some(w=>yasak.has(w)));if(i<0){console.error('tıkandı, bölüm',out.length+1);process.exit(1)}
 const x=all.splice(i,1)[0];out.push(x.s);son.push(x.ws);if(son.length>5)son.shift()}
fs.writeFileSync(OUT,JSON.stringify(out));console.error('yazıldı',out.length,'kalan havuz',all.length);
