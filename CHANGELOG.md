# Değişiklik günlüğü

Her sürümde neyin değiştiği buraya yazılır. Yeni değişiklikler önce "Yayınlanmamış" başlığının altına eklenir;
`npm run surum -- X.Y.Z` bunları yeni sürüm başlığının altına alır.

## Yayınlanmamış

## 1.2.0 (2026-12-09)
- İçerik: 10 konu (yeni: Aile, Ev, Ulaşım, Otel, Sağlık), 80 cümle; sözlük 80 kelime (sayılar, renkler, yemek, ev, fiiller).
- Konu ve kategori şeridinde seçili düğme görünür alana kayar.

## 1.1.3 (2026-12-09)
- DÜZELTME: Test APK'ları artık hep aynı anahtarla imzalanıyor; yeni sürüm eskisinin üzerine kurulabiliyor (önceden "uygulama yüklenmedi" hatası olabiliyordu).
- Uygulama güncellenince WebView önbelleği temizlenir; eski JavaScript yüklenmez.
- Test APK'sının sürüm kodu her derlemede artar.
- Android'de aynı adla ("Arabic") gelen sesler ayrı adlarla gösterilir (Arapça ses ARC, ARD...).

## 1.1.2 (2026-12-09)
- DÜZELTME: Android uygulaması açılış ekranında takılıyordu (registerPlugin yok). Capacitor çekirdeği uygulamaya eklendi.
- Uygulama 10 sn içinde başlamazsa donmak yerine hata ekranı gösterir.
- Sanal telefon testi: uygulama kodunun gerçekten başladığını ve JavaScript hatası olmadığını denetler.
- Yeni sürüm numarası main dalına gelince GitHub, Releases sayfasına APK ve AAB ile yayın ekler.

## 1.1.1 (2026-12-09)
- GitHub Android derlemesi: sürüm kodu satırı düzeltildi (Value is null), Actions adımları güncellendi; kurulum adımı yalnızca gerekli paketi kuruyor (eski "tools" paketi kaldırılmış).

## 1.1.0 (2026-12-09)
- Proje bakımı kolay bir yapıya geçirildi: içerik `www/data/*.json`, kod `www/js/` modülleri.
- Kayıt biçimi sürümlendi (şema 2); 1.0 kayıtları otomatik ve kayıpsız dönüştürülür, eski hâli yedeklenir.
- Ayarlar > Yedekleme: yedeği kopyala, dosyaya kaydet, geri yükle; son 3 günün otomatik yedeği.
- Ayarlar > Hata bildirimi: uygulama hataları kaydedilir, rapor tek dokunuşla kopyalanır.
- Otomatik testler (`npm test`) ve GitHub'da her gönderimde test.
- Tarayıcıda mikrofon için 12 sn zaman aşımı.

## 1.0.0 (2026-12-09)
- İlk sürüm: harfler, sözlük, günün kelimeleri, günlük test, cümle ve telaffuz pratiği, ayarlar ve ses tanı ekranı.
- Android (Capacitor) projesi; yerel ses ve konuşma tanıma eklentileri.
