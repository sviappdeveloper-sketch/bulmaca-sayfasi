# App Store (iOS) — Bulmaca Sayfası

Top Potada'daki düzenin aynısı.

1. **Gizli değer:** depo Settings > Secrets and variables > Actions > `ASC_KEY_P8` (Top Potada'da kullanılan App Store Connect .p8 anahtarının tüm içeriği). Anahtar kimliği ve issuer iş akışında varsayılan olarak yazılı.
2. **App Store Connect kaydı:** Uygulamalar > + > Yeni Uygulama: iOS, ad "Bulmaca Sayfası", dil Türkçe, paket kimliği `com.sviapp.bulmacasayfasi`, SKU `bulmacasayfasi`. (Paket kimliği yoksa önce TestFlight iş akışı bir kez çalışınca oluşturur.)
3. **TestFlight:** `testflight` dalına push ya da Actions > "iOS TestFlight (Bulmaca Sayfası)" > Run workflow. Sürüm `android/app/build.gradle` içindeki versionName ile eşitlenir.
4. **İncelemeye gönder:** `ios/Config.xcconfig` MARKETING_VERSION'ı yükselt, `asc-gonder` dalına push ya da Actions > "App Store - incelemeye gönder" > Run workflow. Metinler `app-store/metadata.json`, ekran görüntüleri `app-store/ekran-goruntuleri/` (1320×2868).
5. App Privacy formu: "Veri toplanmıyor" (elle, bir kez).
