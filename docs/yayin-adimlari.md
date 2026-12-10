# Google Play'e çıkış: adım adım

Durum: 9 Aralık 2026, sürüm 1.8.1.

## A. Hazır olanlar ✅

- Uygulama: dersler, sözlük, harfler ve harf okuma, konuşma, pratik, çeviri ve konuşarak çeviri, rehber (umre ve hac, sureler, dualar, zekât, namaz vakitleri, hatırlatma ve alarm), ayarlar, yedekleme
- İnternetsiz çalışma; güncellemede veriler korunuyor (sanal telefon testi her sürümde denetliyor)
- Android 16'yı hedefliyor (targetSdk 36): Google Play'in güncel şartı karşılanıyor
- Gizlilik politikası: `docs/gizlilik.md`
- Destek e-postası: arapcaogretmenim.destek@gmail.com ✅
- Mağaza metinleri: `docs/magaza.md`
- Mağaza görselleri: `docs/magaza/` (simge, öne çıkan görsel, 8 ekran görüntüsü)
- Play Console beyan cevapları: `docs/play-beyanlar.md` (hedef kitle 13+ kararlaştırıldı)
- Uygulama içi Gizlilik bölümü (Ayarlar)
- Her sürümde otomatik olarak AAB paketi de üretiliyor

## B. Sizin yapacaklarınız

1. ~~Destek e-postası~~ ✅ arapcaogretmenim.destek@gmail.com (everyayah'a hafız sesi izin mesajı bu adresten gönderilecek)
2. **Dini içerik kontrolü:** sureler, dualar, zekât, umre ve hac bölümlerini bir din görevlisine gösterin. "Kısa sureler" kontrol belgesi hazır. Kontrol bitince uygulamadaki "kontrol aşamasındadır" notları kaldırılır.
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
