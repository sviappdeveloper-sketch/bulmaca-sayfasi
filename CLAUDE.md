# Bulmaca Sayfası — Claude devir notu

Bu dosya, uygulamada hangi Claude hesabı veya oturumu çalışırsa çalışsın kaldığı yerden devam edebilmesi için tutulur.
GitHub: `sviappdeveloper-sketch/bulmaca-sayfasi`

## Çalışma kuralları (her oturumda uy)
- Kullanıcı kodlama bilmiyor ve Türkçe yazıyor. Türkçe ve sade cevap ver.
- Kullanıcı açıkça istemedikçe son kayıtlı sürümdeki hiçbir özelliği silme veya kaybetme. Değiştirmeden önce mevcut olanı diğer dallar dahil kontrol et.
- Uygulamaları birbirine karıştırma. Bu uygulamanın Firebase, giriş veya mağaza ayarı değişirken diğer uygulamaların (Top Potada, Hatim Kardeşim vb.) ayarına dokunma.
- Geliştirici adını her yerde tam olarak **Svi App Developer** diye yaz. Site sviapp.com, iletişim adresi iletisim@sviapp.com.
- Derlemeyi teslim ederken yalnızca APK dosyasının kendisini gönder. Zip, rar veya yanında başka dosya olmasın.
- Tüm testlerde (TestFlight ve Play) sitaresivi@icloud.com test kullanıcısı olarak ekli olsun.
- Mağaza ve konsol adımlarını (AdMob, Play Console, App Store Connect, Firebase) mümkün olduğunca kendin yap.
- Derlemeler ücretsiz yoldan, GitHub Actions ile yapılıyor (depo herkese açık).
- **Bu dosyayı güncel tut:** Her oturumun sonunda yaptığın işi tarihiyle "Son işlemler" bölümünün en üstüne ekle, "Bekleyen işler" bölümünü güncelle, sonra commit'leyip push'la.

## Uygulama durumu
- Gazete bulmacaları uygulaması. Android'de WebView (paket `com.sviapp.bulmacasayfasi`), sürüm **1.1.0** (kod 2).
- Oyunun tamamı `public/index.html` içinde; derlemede `android/app/src/main/assets/www/` içine kopyalanır, internetsiz çalışır.
- `public/index.html` üretilir: kaynak oyun kodu + kelime bankası (~800 kelime/ipucu) + 120 hazır, **boşluksuz** çengel (10×8). Çengeller çevrimdışı bir üreticiyle yapıldı; her harf en az bir kelimede, her soru kutusunda 1–2 soru var, hepsi doğrulandı.
- GitHub Actions: `apk.yml` → `apk` dalına `BulmacaSayfasi.apk` ve imzasız AAB koyar. Derleme bozulursa kayıt `derleme-hatasi` dalına düşer.
- Deneme APK'sı `android/test-imza.keystore` ile imzalanır (şifre `bulmaca-test`). SHA-1: `AE:E2:A7:BB:4E:2F:FD:DF:E0:49:B4:6D:D0:3D:1C:47:9C:98:A7:18` (Google girişi için OAuth istemcisine bu eklenmeli).

## Oyunda neler var
- Petek (bal peteği) görünümlü açılış animasyonu ve başlık, ana menü, alt sekmeler (Merkez, Günlük, Serbest, Yarışma, Profil), sayfa geçiş animasyonları.
- Android geri tuşu `window.__bmBack()` ile: önce açık pencere kapanır, sonra bir önceki sayfa; ana menüde uygulamadan çıkar.
- **Günlük Yarışma:** her gün herkese aynı 4 bulmaca (çengel, kare + mozaik/sudoku/şifre/avı/petek/karıştırmaca/beş harften dönüşümlü 2). Her biri bir kez puan verir (süre ve jetona göre). Günlük / haftalık / aylık sıralama tablosu. Gerçek oyuncu yokken tablodaki rakipler "bilgisayar" etiketli.
- **Serbest Bulmaca:** çengel, kare, petek bulmaca, mozaik, kelime avı, 5 harf sudoku, şifreli atasözü, harf karıştırmaca, beş harf (Wordle tarzı), sayı bulmaca; sınırsız, puan baskısız.
- **İngilizce Alıştırma:** English Crossword (Türkçe ipucu), Word Search (bulunca Türkçesi), Scrambled Words, Five Letters, Word Match. İngilizce klavye bu oyunlarda otomatik açılır. ~250 İngilizce kelime + Türkçe anlam (`EN_RAW`).
- Yarışmalar: Kelime Oyunu (12 soru/4 dk), iki kişilik Kelime Oyunu, düello (bilgisayar rakip), haftalık XP ligi.
- Kaldığın yerden devam (her bulmaca kendiliğinden kaydedilir), jeton ipuçları, seviye/XP, kupa, seri, 9 rozet.
- Ayarlar: ses, titreşim, anında kontrol, tema (sistem/açık/koyu), ilerlemeyi sıfırla.
- Profil: ad, renk, Google ile giriş, Google Play Games (liderlik tabloları ve başarılar).

## Son işlemler (en yeni en üstte)
- 2026-12-04: 1.1.0 — Petek bulmaca, harf karıştırmaca, beş harf ve 5 İngilizce alıştırma eklendi; açılış ve başlık petek görünümüne geçti. Firebase projesi **bulmaca-sayfasi** açıldı (Analytics ve Gemini kapalı), Google girişi açıldı, Android uygulaması `com.sviapp.bulmacasayfasi` + test SHA-1 eklendi; Web client ID strings.xml'e yazıldı (Google ile giriş artık çalışmalı).
- 2026-12-04: Depo kuruldu, ilk sürüm 1.0.0 yüklendi. Uygulama adı kullanıcı isteğiyle "Bulmaca Merkezi"nden **Bulmaca Sayfası** oldu. Günlük yarışma + serbest bölüm, tam dolu çengel, giriş/menü/geçişler, kayıt, ayarlar, profil eklendi.

## Bekleyen işler / kontrol edilecekler
- **Google ile giriş:** Firebase projesi `bulmaca-sayfasi` hazır. Play'e çıkınca Play uygulama imzası SHA-1'ini de Firebase > Proje ayarları > Android uygulamasına ekle.
- **Google Play Games:** Play Console'da uygulamayı oluştur, Play Games Hizmetleri'ni aç; proje kimliğini `game_services_project_id`'ye, liderlik tablolarını (`lb_gunluk`, `lb_haftalik`, `lb_aylik`, `lb_kupa`, `lb_xp`, `lb_ko`) ve başarıları (`ach_*`) aynı dosyaya yaz. Aylık tablo için ayrı liderlik tablosu kullanılır (Play'de yalnızca günlük/haftalık/tüm zamanlar görünümü var).
- Gerçek oyuncuyla aylık sıralama ve cihazlar arası ilerleme için sunucu (Firebase) gerekebilir.
- Play Store kaydı: mağaza metinleri, ekran görüntüleri, gizlilik sayfası (`public/gizlilik.html`, sviapp.com'a taşınacak).
