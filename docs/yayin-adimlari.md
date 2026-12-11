# Google Play'e çıkış: adım adım

Durum: 11 Aralık 2026, sürüm 1.13.0.

## A. Hazır olanlar ✅

- Uygulama: dersler, sözlük, harfler ve harf okuma, dilbilgisi, konuşma (cümleler, diyaloglar, kısa hikâyeler), pratik ve oyunlar (eşleştirme, hızlı tur, kulak turu, Doğru mu?), çeviri ve konuşarak çeviri, defter, ana sayfada arama, rehber (umre ve hac, sureler, dualar, tesbihat, zekât, namaz vakitleri, hatırlatma ve alarm), ayarlar, yedekleme
- İnternetsiz çalışma; güncellemede veriler korunuyor (sanal telefon testi her sürümde denetliyor)
- Android 16'yı hedefliyor (targetSdk 36): Google Play'in güncel şartı karşılanıyor
- Gizlilik politikası: `docs/gizlilik.md`
- Destek e-postası: arapcaogretmenim.destek@gmail.com ✅
- Mağaza metinleri: `docs/magaza.md` (1.13.0'a göre güncellendi)
- Mağaza görselleri: `docs/magaza/` (simge, öne çıkan görsel, 11 ekran görüntüsü; önerilen 8'i `magaza.md`'de)
- Play Console beyan cevapları: `docs/play-beyanlar.md` (hedef kitle 13+ kararlaştırıldı)
- Uygulama içi Gizlilik bölümü (Ayarlar)
- Her sürümde otomatik olarak AAB paketi de üretiliyor

## B. Sizin yapacaklarınız

1. ~~Destek e-postası~~ ✅ arapcaogretmenim.destek@gmail.com (everyayah'a hafız sesi izin mesajı bu adresten gönderilecek)
2. **İçerik kontrolü:** sureler, dualar (kunut, tesbihat, hatim duası dahil), zekât, umre ve hac bölümlerini bir din görevlisine; diyalog ve hikâyelerdeki yeni Arapça cümleleri bir Arapça öğretmenine gösterin. Kontrol belgeleri size gönderildi (Amme, Mülk, Yâsîn, kunut-tesbihat-hatim, diyaloglar, hikâyeler). Kontrol bitince uygulamadaki "kontrol aşamasındadır" notları kaldırılır.
   - **Hafız sesi:** everyayah izni gelmeden Play sürümünde kapalı kalır (test APK'sında açık). İzin gelince açılır.
   - **Dua ses kayıtları:** isterseniz insan sesiyle okunmuş dua kayıtları gönderin; uygulamaya gömülür (`GELISTIRME.md`).
3. **Google Play geliştirici hesabı:** play.google.com/console adresinden açılır. Tek seferlik ücretlidir (25 ABD doları). Kimlik ve telefon doğrulaması ister. Hesap türü: Kişisel.
4. **Yükleme anahtarı:** Google Play'e yüklenen paket bu anahtarla imzalanır. Şu an AAB paketi imzasız; anahtar kurulmadan Play'e yüklenemez. Kurulum (C bölümü) sizin onayınızla yapılır.
5. **Kapalı test:** Yeni kişisel hesaplarda Google, herkese açık yayından önce **en az 12 kişinin 14 gün boyunca** uygulamayı kapalı testte denemesini şart koşuyor. 12 kişilik bir liste hazırlayın (Gmail adresleri).
6. **Play Console formları:** `docs/play-beyanlar.md` dosyasındaki cevaplarla doldurulur. Alarm servisi için kısa bir ekran videosu istenebilir; Rehber > Hatırlatmalar ve alarmlar > "⏰ Alarmı dene" düğmesiyle çekilebilir.

## C. Benim yapacaklarım (onayınızla)

1. **Yükleme anahtarını oluşturmak:** Anahtar dosyası (.jks) ve şifresi oluşturulur, dosya size gönderilir. Siz en az iki ayrı yerde saklarsınız (ör. Google Drive ve e-posta). Anahtar **depoya konmaz**.
2. **GitHub'a dört gizli değer eklemek:** Bu adımı ben yapamıyorum; GitHub'da Settings > Secrets and variables > Actions sayfasından siz eklersiniz: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Değerleri ben hazırlarım.
3. **İmzalı paketi doğrulamak:** Sonraki sürümde AAB'nin imzalı çıktığını denetlerim.
4. **Sürüm 2.0.0:** Kapalı test için ilk paket. İletişim e-postası ve dini kontrol notları güncellenir.

## D. Kapalı testten sonra

- Testçilerin geri bildirimleri düzeltilir.
- Play Console'da "Üretim" erişimi istenir (Google birkaç soru sorar: test nasıl geçti, ne değişti).
- Onaydan sonra uygulama herkese açılır. Güncellemeler bundan sonra Play üzerinden otomatik gelir.

## Notlar

- Umre rehberindeki Suudi Arabistan acil numaraları (911, 997, 998, 999) bilinen genel numaralardır; yola çıkmadan önce resmî kaynaktan kontrol edilmesi önerilir.
- Google ML Kit'in Veri güvenliği formundaki karşılığı form doldurulurken Google'ın kendi sayfasından kontrol edilecek (`docs/play-beyanlar.md`, madde 6).
