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

SAYFALAR = ["merkez", "gunluk", "bulmacalar", "yarisma", "profil", "ayarlar",
            "istatistik", "ingilizce", "lig", "duello", "online", "ko", "amiral",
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
                sayfa.evaluate("location.hash='#bulmacalar'")
                sayfa.wait_for_timeout(200)
                sayfa.evaluate(f"__BM.startGame({g!r},{{mode:'free',fresh:1}})")
                sayfa.wait_for_timeout(900)
                if not sayfa.evaluate("!!(__BM.G&&__BM.G.id)"):
                    raise RuntimeError("oyun başlamadı (G.id boş)")
            kontrol(f"Oyun açılıyor: {g}", ac)

        # 4) Günlük yarışma
        kontrol("Günlük yarışma: ilk bulmaca açılıyor", lambda: (
            sayfa.evaluate("location.hash='#gunluk'"), sayfa.wait_for_timeout(500)))

        # 5) Kelime Çarkı baştan sona çözülüyor
        def cark():
            sayfa.evaluate("location.hash='#bulmacalar'")
            sayfa.wait_for_timeout(200)
            sayfa.evaluate("__BM.startGame('cark',{mode:'free',fresh:1})")
            sayfa.wait_for_timeout(600)
            sayfa.evaluate("__BM.G.data.t.forEach(w=>__BM.wcSubmit(w))")
            sayfa.wait_for_timeout(800)
            if not sayfa.evaluate("__BM.G.done"):
                raise RuntimeError("çark çözüldü ama oyun bitmedi")
        kontrol("Kelime Çarkı çözülünce bitiyor", cark)

        # 6) Profil: giriş penceresi
        def giris():
            sayfa.evaluate("location.hash='#profil'")
            sayfa.wait_for_timeout(600)
            sayfa.click("#accin")
            sayfa.wait_for_timeout(300)
            n = sayfa.evaluate("document.querySelectorAll('[data-acc]').length")
            if n < 1:
                raise RuntimeError("giriş seçenekleri görünmüyor")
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
