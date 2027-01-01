"""Bulmaca Sayfası otomatik testleri.

GitHub Actions her derlemeden önce çalıştırır. Bir test kalırsa APK/AAB üretilmez.
Elle çalıştırmak için:  python3 tool/test_oyun.py
"""
import os
import sys
import pathlib

from playwright.sync_api import sync_playwright

KOK = pathlib.Path(__file__).resolve().parent.parent
SAYFA = (KOK / "public" / "index.html").as_uri()

SAYFALAR = ["merkez", "yarisma", "profil", "ayarlar",
            "istatistik", "lig", "duello", "online", "ko", "amiral",
            "gsayi", "cdu"]

sonuc = []          # (ad, tamam mı, not)


def kaydet(ad, ok, not_=""):
    sonuc.append((ad, ok, not_))
    print(("TAMAM " if ok else "HATA  ") + ad + (f"  -> {not_}" if not_ else ""), flush=True)


def calis():
    with sync_playwright() as p:
        tarayici = p.chromium.launch()
        sayfa = tarayici.new_page(viewport={"width": 390, "height": 844})
        hatalar = []
        sayfa.on("pageerror", lambda e: hatalar.append(str(e)))

        def kontrol(ad, is_):
            hatalar.clear()
            try:
                is_()
                sayfa.wait_for_timeout(250)
                kaydet(ad, not hatalar, "; ".join(hatalar)[:300])
            except Exception as e:  # noqa: BLE001
                kaydet(ad, False, str(e).splitlines()[0][:300])

        # 1) Açılış
        kontrol("Uygulama açılıyor", lambda: (sayfa.goto(SAYFA), sayfa.wait_for_timeout(3500)))
        kaydet("Test bağlantısı (__BM) var", sayfa.evaluate("!!window.__BM&&!!__BM.GAMES"))

        # 2) Sayfalar
        for h in SAYFALAR:
            kontrol(f"Sayfa açılıyor: {h}",
                    lambda h=h: (sayfa.evaluate(f"location.hash='#{h}'"), sayfa.wait_for_timeout(500)))

        # 3) Her oyun (serbest) açılıyor
        oyunlar = [g for g in sayfa.evaluate("Object.keys(__BM.GAMES)") if g not in SAYFALAR]  # ko gibi yarışmalar sayfa olarak denendi
        kaydet(f"Oyun listesi dolu ({len(oyunlar)} oyun)", len(oyunlar) >= 15)
        for g in oyunlar:
            def ac(g=g):
                sayfa.evaluate("location.hash='#merkez'")
                sayfa.wait_for_timeout(200)
                sayfa.evaluate(f"__BM.startGame({g!r},{{mode:'free',fresh:1}})")
                sayfa.wait_for_timeout(900)
                if not sayfa.evaluate("!!(__BM.G&&__BM.G.id)"):
                    raise RuntimeError("oyun başlamadı (G.id boş)")
            kontrol(f"Oyun açılıyor: {g}", ac)

        # 4) 1.9: günlük kalktı, eski adresler ana sayfaya düşer; bütün oyunlar listede
        def liste():
            for h in ("gunluk", "bulmacalar", "ingilizce"):
                sayfa.evaluate(f"location.hash='#{h}'"); sayfa.wait_for_timeout(250)
                if sayfa.evaluate("location.hash") != "#merkez":
                    raise RuntimeError(h + " ana sayfaya dönmedi")
            r = sayfa.evaluate("__BM.PUZZ.filter(g=>!document.querySelector(`.card[data-g=\"${g}\"]`))")
            if r or sayfa.locator("#tabsin button").count() != 3 or "Günlük" in sayfa.inner_text("body"):
                raise RuntimeError("liste/menü hatalı " + str(r))
        kontrol("Ana sayfa: bütün oyunlar listede, 3 sekme, günlük yok", liste)

        # 4b) her oyunda bölüm: kolay/orta/zor bölüm açılıyor, kazanınca sonraki açılıyor, yarım kalan aynı bölümden sürüyor
        def seviyeler():
            r = sayfa.evaluate("""async()=>{const B=__BM,bad=[],W=n=>new Promise(r=>setTimeout(r,n)),M=document.getElementById('modal');
             for(const id of B.PUZZ.filter(g=>!B.LVG.includes(g))){location.hash='#'+id;await W(120);
              for(const l of[1,2,3,5,8,13,21,30,41,46,60,100,200]){const t=performance.now();B.lvNext(id,l);const d=performance.now()-t;if(d>2500)bad.push(id+l+' yavaş '+Math.round(d));if(B.G.lv!==l||!B.G.data)bad.push(id+l);if(!document.getElementById('ylv'))bad.push(id+' bölüm düğmesi')}
              B.lvNext(id,4);B.startGame(id,{});if(B.G.lv!==4||!B.G.resumed)bad.push(id+' devam');
              B.G.done=true;M.hidden=true}
             return bad.slice(0,8)}""")
            if r:
                raise RuntimeError(", ".join(r))
        kontrol("Bölümler: her oyunda 1-200 açılıyor ve kaydediliyor", seviyeler)

        def sayi():
            r = sayfa.evaluate("""async()=>{const B=__BM,W=n=>new Promise(r=>setTimeout(r,n)),M=document.getElementById('modal');B.S.lvl={};location.hash='#sayi';await W(200);
             for(const[l,n]of[[1,3],[6,4],[15,5],[21,6]]){B.lvNext('sayi',l);if(B.G.N.length!==n)return l+' basamak '+B.G.N.length}
             B.lvNext('sayi',1);const N=B.G.N,o=[...'123456789'].filter(c=>!N.includes(c));for(const c of N[0]+o[0]+o[1])B.sayiKey(c);B.sayiKey('ENTER');
             if(B.G.known[0]!==N[0]||document.querySelectorAll('#sl .kl').length!==1)return'doğru rakam kilitlenmedi';
             B.sayiKey('⌫');if(B.G.known[0]!==N[0])return'kilit silindi';for(const c of N.slice(1))B.sayiKey(c);B.sayiKey('ENTER');await W(400);
             if(!B.G.done||B.lvOpen('sayi')!==2)return'kazanınca bölüm açılmadı';M.querySelector('[data-i="0"]').click();await W(200);if(B.G.lv!==2)return'sonraki bölüme geçmedi';
             for(let i=0;i<30&&!B.G.done;i++){const f=[...'9876543210'].filter(c=>!B.G.N.includes(c));const p=[f[0]+f[1]+f[2],f[1]+f[0]+f[2],f[2]+f[0]+f[1],f[0]+f[2]+f[1],f[1]+f[2]+f[0],f[2]+f[1]+f[0],f[3]+f[0]+f[1]][i%7];for(const c of p)B.sayiKey(c);B.sayiKey('ENTER')}
             await W(400);if(!B.G.done||M.hidden)return'hak bitince pencere yok';M.querySelector('[data-i="0"]').click();await W(200);return B.G.lv===2&&B.lvOpen('sayi')===2?'':'tekrar dene bölümü değiştirdi'}""")
            if r:
                raise RuntimeError(r)
        kontrol("Sayı Bulmaca: rakam kilitleniyor, basamak artıyor, bölüm atlanıyor", sayi)

        # 4c) 1.9.1 tekrar engeli: bir kelime/soru, hangi oyunda olursa olsun, en az 5 bölüm yeniden gelmez
        def tekrar():
            r = sayfa.evaluate("""async()=>{const B=__BM,bad=[],W=n=>new Promise(r=>setTimeout(r,n)),M=document.getElementById('modal');B.S.son={};
             const O=['cengel','kare','avi','sudoku','sifre','petek','kar','bes','adam','pir','cem','cark','encw','enws','enan','enbes','enes'];
             for(let l=1;l<=12;l++)for(const id of O){location.hash='#'+id;await W(20);const y=id==='cengel'?new Set((B.S.son.cengel||[]).flat()):B.sonSet();B.lvNext(id,l);const h=(B.S.son[id]||[]);const son=h[h.length-1]||[];
              if(!son.length&&!['cem'].includes(id))bad.push(id+l+' kayıt yok');const ayni=son.filter(w=>y.has(w));if(ayni.length)bad.push(id+l+':'+ayni.slice(0,3).join(','));B.G.done=true;M.hidden=true}
             const C=B.CG.map((x,i)=>new Set(B.parseCG(i).words.map(w=>w.w)));for(let i=1;i<C.length;i++)for(let j=Math.max(0,i-5);j<i;j++)if([...C[i]].some(w=>C[j].has(w))){bad.push('çengel sırası '+(i+1));break}
             return bad.slice(0,10)}""")
            if r:
                raise RuntimeError(", ".join(r))
        kontrol("Tekrar engeli: bir soru en az 5 bölüm hiçbir oyunda yeniden gelmiyor", tekrar)

        # 5) Kelime Çarkı baştan sona çözülüyor
        def cark():
            sayfa.evaluate("location.hash='#merkez'")
            sayfa.wait_for_timeout(200)
            sayfa.evaluate("__BM.startGame('cark',{mode:'free',fresh:1})")
            sayfa.wait_for_timeout(600)
            sayfa.evaluate("__BM.G.data.t.forEach(w=>__BM.wcSubmit(w))")
            sayfa.wait_for_timeout(800)
            if not sayfa.evaluate("__BM.G.done"):
                raise RuntimeError("çark çözüldü ama oyun bitmedi")
        kontrol("Kelime Çarkı çözülünce bitiyor", cark)

        # 5b) 1.8 yeni oyunlar: 1000 bölümün verisi ve çözülebilirliği
        def bolumler():
            r = sayfa.evaluate("""async()=>{const B=__BM,bad=[];B.S.set.lite=true;document.documentElement.classList.add('lite');
             for(const id of B.LVG){if(B.SEV[id].length!==200)bad.push(id+' sayı');location.hash='#'+id;await new Promise(r=>setTimeout(r,250));
              for(let l=1;l<=200;l++){B.lvNext(id,l);if(B.G.lv!==l)bad.push(id+l+' açılmadı');
               if(id==='ok'){const A=B.G.A;const [W,H]=B.SEV.ok[l-1].split('|')[0].split('x').map(Number);const o=new Map();A.forEach((a,i)=>a.p.forEach(([r,c])=>{if(o.has(r*99+c)||r<0||c<0||r>=H||c>=W)bad.push('ok'+l+' çakışma');o.set(r*99+c,i)}));let left=new Set(A.keys()),pr=true;while(left.size&&pr){pr=false;for(const i of[...left]){const a=A[i];let[r,c]=a.p[0],k=true;for(;;){r+=a.d[0];c+=a.d[1];if(r<0||c<0||r>=H||c>=W)break;if(o.has(r*99+c)){k=false;break}}if(k){a.p.forEach(([r,c])=>o.delete(r*99+c));left.delete(i);pr=true}}}if(left.size)bad.push('ok'+l+' çözümsüz')}
               else{B.G.solve();if(id==='parca'&&!B.G.done)bad.push(id+l);if(id==='zincir'&&!B.SEV.zincir[l-1].split(',').every(n=>+n>=0))bad.push(id+l);if(id==='carkli'&&B.G.snap().f.some(x=>!x))bad.push(id+l);if(id==='bahce'&&!B.G.st.filter(v=>v===2).length)bad.push(id+l)}
              }B.G.done=true}
             document.getElementById('modal').hidden=true;return bad.slice(0,5)}""")
            if r:
                raise RuntimeError(", ".join(r))
        kontrol("Yeni oyunlar: 1000 bölümün hepsi açılıyor ve çözülebiliyor", bolumler)

        def ok_oyna():
            sayfa.evaluate("location.hash='#ok'"); sayfa.wait_for_timeout(300)
            sayfa.evaluate("__BM.lvNext('ok',9)"); sayfa.wait_for_timeout(300)
            sayfa.evaluate("__BM.G.solve()"); sayfa.wait_for_timeout(1500)
            if not sayfa.evaluate("__BM.G.done"):
                raise RuntimeError("oklar bitti ama bölüm bitmedi")
        kontrol("Ok Kaçışı baştan sona oynanıyor", ok_oyna)

        def zincir_biter():
            r = sayfa.evaluate("""async()=>{const B=__BM,W=n=>new Promise(r=>setTimeout(r,n)),M=document.getElementById('modal');B.S.set.lite=true;document.documentElement.classList.add('lite');
             location.hash='#zincir';await W(300);B.lvNext('zincir',3);await W(150);B.G.solve();await W(900);if(!B.G.done)return'hedefe ulaşıldı ama bölüm bitmedi';M.hidden=true;
             const A=(a,b)=>a!==b&&Math.abs((a/5|0)-(b/5|0))<=1&&Math.abs(a%5-b%5)<=1;B.S.jeton=0;B.lvNext('zincir',60);await W(150);
             for(let m=0;m<600;m++){const o=B.G.zT0();if(B.G.done)return'';if(!o.has)break;let q=null;for(let i=0;i<35&&!q;i++)for(let j=i+1;j<35;j++)if(o.g[i]>0&&o.g[i]===o.g[j]&&A(i,j)){q=[i,j];break}B.G.zPath(q);await W(45)}
             await W(700);if(B.G.zT0().has)return'600 hamlede bitmedi';if(M.hidden)return'oyun bitti ama pencere çıkmadı';M.hidden=true;B.S.jeton=20;return''}""")
            if r:
                raise RuntimeError(r)
        kontrol("Sayı Zinciri: hedefte kazanılıyor, taşlar bitince oyun bitiyor", zincir_biter)

        # 5c) Çengeller: her kelimenin sorusu var, her yön kodu geçerli
        def cengeller():
            r = sayfa.evaluate("""()=>{const B=__BM,bad=[];[[B.CG,7],[B.CGK,6]].forEach(([A,C])=>A.forEach((x,i)=>{const P=B.parseCG(i,A,7,C);if(P.words.length!==x.split('|')[1].length)bad.push(C+':'+i+' sayı');P.words.forEach(w=>{if(!w.c)bad.push(C+':'+i+' sorusuz '+w.w)});for(const k in P.QC){const[r,c]=k.split(',').map(Number);if(r<0||c<0||P.L[r][c]||P.QC[k].length>2)bad.push(C+':'+i+' yön')}}));return[bad.slice(0,5),B.CG.length,B.CGK.length,B.BANK.length]}""")
            if r[0] or r[3] < 5000:
                raise RuntimeError(str(r))
        kontrol("Bütün çengeller geçerli, kelime bankası dolu", cengeller)

        # 6) Profil: giriş penceresi
        def giris():
            sayfa.evaluate("location.hash='#profil'")
            sayfa.wait_for_timeout(600)
            sayfa.click("#accin")
            sayfa.wait_for_timeout(300)
            n = sayfa.evaluate("document.querySelectorAll('[data-acc]').length")
            if n < 1 or sayfa.locator("[data-acc=g]").count() != 1 or sayfa.locator("[data-acc=pg]").count():
                raise RuntimeError("giriş seçenekleri hatalı")
            sayfa.evaluate("document.getElementById('modal').hidden=true")
        kontrol("Profil: tek Giriş yap düğmesi ve seçenekler", giris)

        # 7) Girişli hâl: yalnız Çıkış yap / Hesabı sil
        def girisli():
            sayfa.evaluate("__BM.S.acc.g={name:'Test',email:'t@t.com'};location.hash='#merkez'")
            sayfa.wait_for_timeout(300)
            sayfa.evaluate("location.hash='#profil'")
            sayfa.wait_for_timeout(600)
            if not (sayfa.locator("#accout").count() and sayfa.locator("#accdel").count()):
                raise RuntimeError("Çıkış yap / Hesabı sil düğmeleri yok")
            if sayfa.locator("#accin").count():
                raise RuntimeError("girişliyken Giriş yap düğmesi görünüyor")
        kontrol("Profil: girişli hâlde Çıkış yap + Hesabı sil", girisli)

        tarayici.close()


if __name__ == "__main__":
    os.chdir(KOK)
    calis()
    kalan = [r for r in sonuc if not r[1]]
    print(f"\n{len(sonuc) - len(kalan)}/{len(sonuc)} test geçti.")
    sys.exit(1 if kalan else 0)
