# PART 50 — Programların tam DOCX dışa aktarımı

## Amaç

Programlarım listesindeki her saklı programın tamamı, Microsoft Word ile açılabilen .docx dosyası olarak indirilebilir. Aynı işlem program önizleme ekranındaki ProgramActions alanında da bulunur.

## Kullanıcı davranışı

- Program kartında **DOCX olarak indir** düğmesi görünür.
- Çöp kutusundaki programlar dışa aktarılamaz; silinmiş programın geri alınması gerekir.
- Aktif, duraklatılmış, tamamlanmış, arşivlenmiş ve onaya hazır/önizlenebilir programlar dışa aktarılabilir.
- İndirme hazırlanırken düğme meşgul durumunu gösterir; hata oluşursa ekranda açıklanır.
- Her program kendi adıyla .docx indirilir.

## Belge içeriği

- Program adı, sürümü, türü, süresi, başlangıç tarihi ve toplam antrenman sayısı.
- Haftalık gün, günlük süre, deneyim, yoğunluk, duruş, ekipman ve varsa tercih edilen saat.
- Programın bütün ay/hafta/antrenman günleri, trainingOrdinal sırası korunarak.
- Her günün tarihi, haftanın günü, seans rolü, aşama/odak, planlanan süre ve mevcut antrenman hedefi/efor yönlendirmesi.
- Günün bütün blokları, persisted orderIndex sırasıyla:
  - Isınma, dinlenme, mod geçişi ve soğuma süreleri.
  - Round numarası/süresi, canonical kombinasyon hareket adları ve mesafe.
  - Varsa before_combo / after_combo footwork prescription.
  - Savunma, gelen tehdit ve kontra sırası.
  - Footwork teknik adı ve süresi.
  - Kuvvet hareketi, set × tekrar/süre, taraf bilgisi, set arası dinlenme ve hareket geçişi.
- Her günün blok toplam süresi.

## Mimari ve veri güvenliği

- Export yalnızca loadProgramPreview ile IndexedDB repository katmanından okunan persisted program/version/day/block verisini kullanır.
- Preview'ın version, generation policy, block sırası ve fingerprint doğrulaması başarısızsa dosya üretilmez.
- Generator çağrılmaz; program yeniden oluşturulmaz, günler veya geçmiş kayıtları değiştirilmez.
- DOCX OOXML parçaları ve ZIP paketi tarayıcıda üretilir. Yeni runtime dependency, backend, internet erişimi veya remote API yoktur.
- ZIP STORE yöntemi kullanılır; UTF-8 XML içeriği, Word document/styles ve ilişkileri pakete eklenir.
- Export yalnızca indirme oluşturur; uygulamanın yerel program verisine yazmaz.

## Regression

tests/browser/program-docx-export.spec.js gerçek Chromium/IndexedDB akışında:
1. Program üretir ve onaylar.
2. Programlarım ekranından DOCX indirir.
3. İndirilen dosyanın ZIP imzasını ve word/document.xml girdisini okur.
4. Persisted tüm trainingOrdinal günlerinin belge içinde bulunduğunu ve antrenman içerik başlıklarının eklendiğini doğrular.

Release gate: npm run verify:independent, npm run test:regression, npm run typecheck, npm run lint, npm run build ve npm run test:browser. GitHub CI sonucu ayrıca kontrol edilir; CI tamamlanmadan PASS/LOCK ilan edilmez.

## Exact changed files

- src/features/programManagement/programDocxExport.js
- src/features/programManagement/ProgramActions.jsx
- tests/browser/program-docx-export.spec.js
- docs/00_PROJE_DURUMU.md
- docs/07_PART_YOL_HARITASI.md
- docs/10_UI_WORKOUT_HISTORY_SETTINGS.md
- docs/36_PART_50_PROGRAM_DOCX_EXPORT.md
