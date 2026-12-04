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
- Gazete bulmacaları uygulaması. Android'de WebView (paket `com.sviapp.bulmacasayfasi`), sürüm **1.3.2** (kod 8).
- Oyunun tamamı `public/index.html` içinde; derlemede `android/app/src/main/assets/www/` içine kopyalanır, internetsiz çalışır.
- `public/index.html` üretilir: kaynak oyun kodu + kelime bankası (~800 kelime/ipucu) + 120 hazır, **boşluksuz** çengel (10×8). Çengeller çevrimdışı bir üreticiyle yapıldı; her harf en az bir kelimede, her soru kutusunda 1–2 soru var, hepsi doğrulandı.
- GitHub Actions: `apk.yml` → `apk` dalına `BulmacaSayfasi.apk` ve imzasız AAB koyar. Derleme bozulursa kayıt `derleme-hatasi` dalına düşer.
- Deneme APK'sı `android/test-imza.keystore` ile imzalanır (şifre `bulmaca-test`). SHA-1: `AE:E2:A7:BB:4E:2F:FD:DF:E0:49:B4:6D:D0:3D:1C:47:9C:98:A7:18` (Google girişi için OAuth istemcisine bu eklenmeli).

## Oyunda neler var
- **Tasarım (1.3.1, modern 3B):** kullanıcı kalın lacivert çerçeveli 'çıkartma' görünümü eski buldu; çerçeveler kaldırıldı. Şimdi: logo (public/logo.webp) + gök mavisi degrade başlık, cam (blur) paneller ve alt sekme, yumuşak katmanlı gölgeli kil kartlar (--sh-s/--sh-m/--sh-l, --card2), parlak 3B oyun simgeleri, jel sarı ana düğmeler, koyu derin bulmaca tahtaları, açılışta havada süzülen 3B harf küpleri. Yazı tipi Nunito. Uygulama simgesi = logo, mavi ışınlı zemin. Her oyunda "Nasıl oynanır?" düğmesi; ilk açılışta kurallar kendiliğinden gösterilir.
- Petek (bal peteği) görünümlü açılış animasyonu ve başlık, ana menü, alt sekmeler (Merkez, Günlük, Serbest, Yarışma, Profil), sayfa geçiş animasyonları.
- Android geri tuşu `window.__bmBack()` ile: önce açık pencere kapanır, sonra bir önceki sayfa; ana menüde uygulamadan çıkar.
- **Günlük Yarışma:** her gün herkese aynı 10 bulmaca (serbestteki tüm Türkçe oyunlar: çengel, kare, petek, mozaik, avı, sudoku, şifre, karıştırmaca, beş harf, sayı; İngilizce yok). 5/10'da +2 jeton, 10/10'da +5 jeton ve seri. Her biri bir kez puan verir (süre ve jetona göre). Günlük / haftalık / aylık sıralama tablosu. Gerçek oyuncu yokken tablodaki rakipler "bilgisayar" etiketli; isimler sıfatsız (Nur, Kemal, Cem, Defne, Ali, Zeynep, Mert, Selin, Okan).
- **Serbest Bulmaca:** çengel, kare, petek bulmaca, mozaik, kelime avı, 5 harf sudoku, şifreli atasözü, harf karıştırmaca, beş harf (Wordle tarzı), sayı bulmaca; sınırsız, puan baskısız.
- **İngilizce Alıştırma:** English Crossword (Türkçe ipucu), Word Search (bulunca Türkçesi), Scrambled Words, Five Letters, Word Match. İngilizce klavye bu oyunlarda otomatik açılır. ~250 İngilizce kelime + Türkçe anlam (`EN_RAW`).
- Yarışmalar: Kelime Oyunu (12 soru/4 dk; kutular dolunca kendiliğinden gönderilmez, yalnızca "Cevap" ile), iki kişilik Kelime Oyunu, düello (bilgisayar rakip; seviyeler Kolay/Orta/Zor/Uzman, kişi ismi yok), haftalık XP ligi.
- Kaldığın yerden devam (her bulmaca kendiliğinden kaydedilir), jeton ipuçları, seviye/XP, kupa, seri, 9 rozet.
- Ayarlar: ses, titreşim, anında kontrol, tema (sistem/açık/koyu), ilerlemeyi sıfırla.
- Profil: ad, renk, Google ile giriş, Google Play Games (liderlik tabloları ve başarılar).

## Son işlemler (en yeni en üstte)
- 2026-12-04: 1.3.2 (kod 8) — Kullanıcı istekleri: Kelime Oyunu'nda otomatik gönderme kaldırıldı (yalnızca Cevap); harf kutuları netleşti (parlak 3B kutular, sıradaki boş kutu mavi çerçeveli); rakip/lig isimlerindeki sıfatlar silindi; düello rakip seçimi kişi ismi yerine Kolay/Orta/Zor/Uzman; ana sayfa üstündeki "Svi App Developer" yazısı kaldırıldı (alt bilgide, açılışta ve profilde duruyor); alt sekme çubuğu yeniden tasarlandı (koyu cam kapsül, seçili sekme sarı hap + yazı, diğerleri yalnız simge). Eski sert alt gölgeler (0 Npx 0 var(--line)) yumuşak gölgeye çevrildi. Kapalı test taslağında paket 8 (1.3.2), sürüm notları güncel.
- 2026-12-04: 1.3.1 (kod 7) — Kullanıcı 1.3.0 tasarımını eski tarz buldu ("modern üç boyutlu tasarım yap"). CSS'teki 1.3 bloğu yerine '1.4 modern 3B' bloğu yazıldı (src.html sonunda); özellik değişmedi. Mağaza ekran görüntüleri *-v14.jpg olarak yenilendi ve Play mağaza girişine yüklendi; kapalı test taslağında paket artık 7 (1.3.1), sürüm notları güncel.
- 2026-12-04: 1.3.0 (kod 6) — Kullanıcı kendi logosunu verdi ("oyun iconu şu, iç dizaynı da buna göre kurgula"). Simge logo oldu; iç tasarım mor temadan logo renklerine (mavi/sarı/lacivert çerçeve) geçti; açılış ve ana başlık logolu. Tüm özellikler korundu. Eski kaynak yedeği: tool yok, yerel /home/claude/bulmaca/src-1.2.2-yedek.html (git geçmişinde de var). Mağaza görselleri (simge, öne çıkan, 7 ekran görüntüsü) yenilendi ve Play mağaza girişine yüklendi (dosya adları *-v13.jpg, ikon-logo-512.png, one-cikan-logo-1024x500.png); kapalı test taslağında paket artık 6 (1.3.0).
- 2026-12-04: 1.2.2 (kod 5) — Günlük yarışma 10 bulmacaya çıktı (İngilizce hariç tüm serbest oyunlar). Uygulama simgesi yeniden çizildi: mor zemin, ortada altın petek içinde "B", çevresinde 6 beyaz petek (kaynak: magaza/gen_icon.py tarzı SVG). Mipmap, public/icons, play-store/uygulama-ikonu-512.png ve sviapp.com simgesi güncellendi. Kullanıcı apk.yml'yi kendisi düzenledi (Play AAB imzası için PLAY_KEYSTORE_B64/PASS/KEY_ALIAS/KEY_PASS gizli ayarları); apk dalında BulmacaSayfasi-play.aab çıkıyor. Play Console: mağaza metinleri, görseller, veri güvenliği, uygulama içeriği beyanları dolduruldu; kapalı test sürümü (kod 4) taslak olarak kaydedildi. Sonra: mağaza simgesi yenisiyle değiştirildi (ikon-yeni-512.png), kapalı test taslağında paket 5 (1.2.2) ile değiştirildi, sürüm notları güncellendi. Kapalı test kanalı (Alpha) hesap genelindeki "Test Hesapları" e-posta listesini (42 kişi, sviapp.developer@gmail.com dahil) kullanıyor; sitaresivi@icloud.com Google hesabı olmadığı için Play listeye kabul etmedi. Mağaza iletişim bilgilerini kullanıcı zaten girmiş (iletisim@sviapp.com, telefon, http://sviapp.com).
- 2026-12-04: 1.2.0 — Kullanıcı iç tasarımı beğenmedi: tüm tasarım ve renkler baştan değişti (modern, 3B, mor/altın). Play Console'da uygulama oluşturuldu (kullanıcı beyanları kendisi onayladı). Play Games Hizmetleri projesi açıldı (proje kimliği 88256804196, bulut projesi bulmaca-sayfasi), Android kimlik bilgisi eklendi; 6 skor tablosu (Günlük/Haftalık/Aylık Puan, Kupa, Toplam XP, Kelime Oyunu) ve 10 başarı taslak olarak oluşturuldu, kimlikleri strings.xml'de.
- 2026-12-04: 1.1.0 — Petek bulmaca, harf karıştırmaca, beş harf ve 5 İngilizce alıştırma eklendi; açılış ve başlık petek görünümüne geçti. Firebase projesi **bulmaca-sayfasi** açıldı (Analytics ve Gemini kapalı), Google girişi açıldı, Android uygulaması `com.sviapp.bulmacasayfasi` + test SHA-1 eklendi; Web client ID strings.xml'e yazıldı (Google ile giriş artık çalışmalı).
- 2026-12-04: Depo kuruldu, ilk sürüm 1.0.0 yüklendi. Uygulama adı kullanıcı isteğiyle "Bulmaca Merkezi"nden **Bulmaca Sayfası** oldu. Günlük yarışma + serbest bölüm, tam dolu çengel, giriş/menü/geçişler, kayıt, ayarlar, profil eklendi.

## Bekleyen işler / kontrol edilecekler
- **Play Console:** içerik derecelendirme anketi (IARC şartları kullanıcı onayıyla); kapalı test sürümünü incelemeye gönderme kullanıcı onayıyla. sitaresivi@icloud.com Play testine ancak bir Google hesabına bağlanırsa eklenebilir.
- **Google ile giriş:** Firebase projesi `bulmaca-sayfasi` hazır. Play'e çıkınca Play uygulama imzası SHA-1'ini de Firebase > Proje ayarları > Android uygulamasına ekle.
- **Google Play Games:** Kurulum yapıldı, kimlikler strings.xml'de. Play Games test kullanıcısı: sviapp.developer@gmail.com ekli; sitaresivi@icloud.com Google hesabı olmadığı için Play Games testine eklenemedi (Play kapalı testine ayrıca eklenmeli). Kalanlar: Özellikler (ad/açıklama/simge) doldur, projeyi yayınla. Yayınlanana kadar yalnızca test kullanıcıları bağlanabilir. Play'e yükleme anahtarıyla imzalanınca Play imza SHA-1'i için ikinci Android kimlik bilgisi gerekir.
- Gerçek oyuncuyla aylık sıralama ve cihazlar arası ilerleme için sunucu (Firebase) gerekebilir.
- Play Store kaydı: mağaza metinleri, ekran görüntüleri, gizlilik sayfası (`public/gizlilik.html`, sviapp.com'a taşınacak).
