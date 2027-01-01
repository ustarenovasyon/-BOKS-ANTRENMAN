# PART 48 — RingPulse marka adı ve uygulama simgesi

## Kapsam

Yalnız kullanıcıya görünen marka adı ve launcher/PWA simgesi değiştirildi. Mevcut uygulama akışları, sayfa düzeni, program üretimi, IndexedDB verisi, Android applicationId ve native köprü davranışı değiştirilmedi.

## Kilitli karar

- Ürün adı: **RingPulse**
- Android launcher adı: RingPulse
- Web/PWA document title ve manifest adı: RingPulse
- Simge: koyu lacivert zemin, parlak mavi/camgöbeği halka ve beyaz vurgulu mavi boks eldiveni.
- Android applicationId geriye uyumluluk için `com.ustarenovasyon.boxantrenman` olarak kalır.
- Android paket sürümü 1.0.0 olarak kalır; bu PART bir marka/ikon güncellemesidir.
- APK workflow artifact ve dosya adı RingPulse olarak adlandırılır.

## Değişen dosyalar

- `index.html`
- `public/manifest.json`
- `public/icons/ringpulse-icon.svg`
- `public/icons/ringpulse-icon-192.svg`
- `android/app/src/main/AndroidManifest.xml`
- `android/app/src/main/res/mipmap/ic_launcher.xml`
- `android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml`
- `android/app/src/main/res/drawable/ringpulse_launcher_foreground.xml`
- `android/app/src/main/res/values/ringpulse.xml`
- `.github/workflows/android-apk.yml`
- `README.md`
- `docs/00_PROJE_DURUMU.md`

## Doğrulama kapısı

GitHub Actions üzerinde CI/regression/lint/build, Pages deploy ve Android APK/emulator testleri tamamlanmadan PART 48 PASS/LOCK sayılmaz. APK imzası mevcut workflow davranışı gibi tek seferlik geçici anahtardır; gelecekteki güncelleme imzası için aynı anahtar garantisi vermez.
