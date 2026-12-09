# Arapça Öğretmenim

Konuşarak Arapça öğren. Aynı kod hem web uygulaması (PWA) hem de Google Play'e çıkacak Android uygulamasıdır (Capacitor).

## Klasörler
- `www/` uygulamanın kendisi (index.html, simgeler, PWA dosyaları). Web yayını bu klasörden yapılır.
- `android/` Capacitor'ın ürettiği Android projesi. Paket adı: `com.arapcaogretmenim.app` (ilk yüklemeden önce değiştirilebilir, sonra değiştirilemez).
- `resources/` logo, simge ve açılış görselleri; `play-icon-512.png` Play Console için.
- `.github/workflows/android.yml` GitHub'da otomatik derleme: test APK'sı ve Google Play AAB paketi.

## Android derleme
GitHub'a gönderilince Actions sekmesinde derleme kendiliğinden çalışır; sonunda
`arapca-ogretmenim-test-apk` (telefona kurulur) ve `arapca-ogretmenim-aab` (Play Console'a yüklenir) dosyaları indirilir.
AAB'nin imzalı olması için şu GitHub Secrets eklenmeli: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
Anahtar dosyası (.jks) asla depoya konmaz; kaybedilmemesi için güvenli bir yerde yedeklenir.

Bilgisayarda: `npm install`, `npx cap sync android`, ardından `android` klasörü Android Studio ile açılır.

## Sürüm 1 (bu sürüm)
- Açılış ekranı ve logo
- 28 harf: adı, sesi, 4 yazılış biçimi, örnek kelime
- Sözlük: 38 kelime; Fasih, Mısır ve Şam karşılıkları; arama ve kategori
- Günün 10 kelimesi, "öğrendim" işareti, günlük seri
- Günlük test (10 soru: anlam, dinleme, yazılış) ve yanlışları tekrar
- 5 konuda 30 cümle; dinle, yavaş dinle, söyle (kelime kelime değerlendirme)
- Ayarlar: konuşma tarzı, kadın/erkek ses, ses seçimi, okuma hızı
- Cihaz testi: ses ve mikrofon testi, ayrıntılı tanı metni
- İlerleme bu cihazın tarayıcısında saklanır (hesap sistemi yok)

## Ses sistemi
- Cihazın kendi metin okuma motoru kullanılır (`speechSynthesis`); sunucu maliyeti yoktur.
- Android **Chrome** tarayıcıda çalışır.
- Android **WebView** içinde (mağaza uygulaması paketi) tarayıcı sesli okuma çoğunlukla çalışmaz.
  Bu yüzden Android uygulamasında kendiliğinden yerel eklentiler kullanılır:
  `@capacitor-community/text-to-speech` ve `@capacitor-community/speech-recognition`.
  Bu eklentiler de telefonun Google ses motorunu kullanır, yani yine ücretsizdir.

## Sonraki adımlar
1. Telefonda Chrome ile ses ve mikrofon testi
2. İçeriği büyütmek (10 konu, daha çok kelime ve cümle), seviye sınavı, dersler
3. Ücretsiz web yayını (ör. GitHub Pages veya Netlify)
4. Hesap ve bulut ilerleme kaydı
5. Yapay zekâ öğretmeni (API anahtarını gizleyen küçük bir sunucu fonksiyonu gerekir)
6. Capacitor ile Android paketi, yerel ses eklentileri, AAB dosyası
7. Premium (Google Play'de abonelik Google Play Billing ile yapılmalı)
