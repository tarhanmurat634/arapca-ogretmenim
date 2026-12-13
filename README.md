# Arapça Öğretmenim

Konuşarak Arapça öğren. Türkçe konuşanlar için Arapça öğrenme uygulaması.
Aynı kod hem web uygulaması (telefona kurulabilir PWA) hem de Google Play'e çıkacak Android uygulamasıdır (Capacitor).

- Geliştirme, hata düzeltme, sürüm çıkarma ve yedekleme: **[GELISTIRME.md](GELISTIRME.md)**
- Sürüm geçmişi: **[CHANGELOG.md](CHANGELOG.md)**

## Özellikler (sürüm 1.1)
- 28 harf: adı, sesi, 4 yazılış biçimi, örnek kelime
- Sözlük: Fasih, Mısır ve Şam karşılıklarıyla; arama ve kategori
- Günün 10 kelimesi, "öğrendim" işareti, günlük seri
- Günlük test (anlam, dinleme, yazılış) ve yanlışları tekrar
- Konulara göre cümleler; dinle, yavaş dinle, söyle (kelime kelime telaffuz değerlendirmesi)
- Kadın/erkek ses, ses seçimi, okuma hızı
- Cihaz testi ve tanı ekranı, yedekleme, hata bildirimi

## Hızlı başlangıç
```
npm install
npm test
npm run serve
```

## Android derleme (GitHub Actions)
Depoya gönderilince **Actions** sekmesinde derleme kendiliğinden çalışır. Sonunda iki dosya indirilir:
- `arapca-ogretmenim-test-apk`: telefona doğrudan kurulur
- `arapca-ogretmenim-aab`: Play Console'a yüklenir

İmzalı AAB için GitHub Secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.

Paket adı: `com.arapcaogretmenim.app` (Google Play'e ilk yüklemeden sonra değiştirilemez).

## Yol haritası
1. Gerçek telefonda ses ve mikrofon testi (liste: [docs/telefon-deneme.md](docs/telefon-deneme.md))
2. İçeriği büyütmek (10 konu, daha çok kelime ve cümle), seviye sınavı, dersler
3. Ücretsiz web yayını
4. Hesap ve bulut ilerleme kaydı
5. Yapay zekâ öğretmeni (API anahtarını gizleyen küçük bir sunucu fonksiyonu gerekir)
6. Google Play: imza anahtarı, mağaza kaydı, gizlilik politikası, iç test
7. Premium (Google Play'de abonelik Google Play Billing ile yapılmalı)
