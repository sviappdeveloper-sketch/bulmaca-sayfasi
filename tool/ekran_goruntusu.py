"""Mağaza ekran görüntülerini çeker: python3 tool/ekran_goruntusu.py (Play 1080x1920, App Store 1320x2868)."""
import pathlib
from playwright.sync_api import sync_playwright
K = pathlib.Path(__file__).resolve().parent.parent
U = (K / "public/index.html").as_uri()
OYUN = [("ana", None, 0), ("parca", "parca", 24), ("zincir", "zincir", 12), ("ok", "ok", 14), ("bahce", "bahce", 40), ("cengel", "cengel", 0), ("carkli", "carkli", 30), ("serbest", "bulmacalar", 0)]
with sync_playwright() as p:
    b = p.chromium.launch()
    for ad, w, h in (("play", 360, 640), ("app", 440, 956)):
        c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=3, has_touch=True)
        g = c.new_page()
        g.goto(U); g.wait_for_timeout(500)
        g.evaluate("()=>{const S=__BM.S;S.set.lite=false;S.set.theme='light';S.set.snd=false;S.seen={};Object.keys(__BM.GAMES).forEach(k=>S.seen[k]=1);S.jeton=24;S.xp=840;S.lvl={parca:24,zincir:12,ok:14,bahce:40,carkli:30};localStorage.setItem('bulmacaSayfasi',JSON.stringify(S))}")
        g.reload(); g.wait_for_timeout(4200)
        for i, (n, r, l) in enumerate(OYUN, 1):
            if r:
                g.evaluate(f"location.hash='#{r}'"); g.wait_for_timeout(900)
            if l:
                g.evaluate(f"__BM.lvNext('{r}',{l})"); g.wait_for_timeout(1200)
            if n == "parca":  # yarısı yerine oturmuş
                g.evaluate("(()=>{const G=__BM.G;G.P.forEach((p,i)=>{if(i%2)p.pos=[0,0]});G.fit()})()")
            if n == "cengel":
                g.evaluate("window.scrollTo(0,0)")
            g.wait_for_timeout(500)
            d = K / ("play-store" if ad == "play" else "app-store") / "ekran-goruntuleri" / (f"v18-{i}-{n}.png" if ad == "play" else f"{i}.png")
            g.screenshot(path=str(d))
    b.close()
