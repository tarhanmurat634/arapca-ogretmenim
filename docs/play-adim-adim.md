# Google Play'e yükleme: tıklama tıklama

Bu belge Play Console'da sırayla ne yapılacağını anlatır. Cevaplar `play-beyanlar.md`, metinler `magaza.md`, görseller `magaza/` klasöründedir.
Hazır olanlar: imzalı AAB paketi (her sürümün GitHub sayfasında `arapca-ogretmenim-X.Y.Z.aab`), gizlilik politikası, mağaza metni ve görselleri, beyan cevapları.

## 1. Geliştirici hesabı (sizin kararınız, 25 ABD doları, tek sefer)

**Durum (13 Aralık 2026):** Kişisel geliştirici hesabı açıldı ve ücret ödendi. Geliştirici adı "Arapça Öğretmenim", herkese açık e-posta destek adresi, satıcı değil (tacir beyanı), para kazanma yok. Android cihaz doğrulaması tamam. Kimlik doğrulaması Google'da inceleniyor; onaydan sonra telefon numarası doğrulanacak. Uygulama oluşturma, doğrulamalar bitince açılıyor. Hesap sahibinin kendi Gmail'iyle açıldı (aşağıdaki 1. madde destek hesabını öneriyordu).

1. play.google.com/console adresine destek hesabıyla (arapcaogretmenim.destek@gmail.com) girin.
2. Hesap türü: **Kişisel**. Geliştirici adı (mağazada görünür): **Arapça Öğretmenim**.
3. Kimlik doğrulama (nüfus cüzdanı), telefon doğrulaması ve ödeme.
4. Doğrulama birkaç gün sürebilir. Bitince bana haber verin.

## 2. Uygulamayı oluşturma

Play Console > **Uygulama oluştur**:
- Uygulama adı: Arapça Öğretmenim
- Varsayılan dil: Türkçe – tr-TR
- Uygulama mı oyun mu: **Uygulama**
- Ücretsiz mi ücretli mi: **Ücretsiz** (sonradan ücretliye çevrilemez)
- Beyanlar: Geliştirici Programı Politikaları ve ABD ihracat yasaları kutularını işaretleyin.

## 3. Uygulama içeriği (Kontrol paneli > "Uygulamanızı ayarlayın")

`play-beyanlar.md` dosyasındaki cevaplarla, sırayla:
1. Gizlilik politikası: https://github.com/tarhanmurat634/arapca-ogretmenim/blob/main/docs/gizlilik.md
2. Uygulama erişimi: Tüm işlevler kısıtlama olmadan kullanılabilir.
3. Reklamlar: Hayır.
4. İçerik derecelendirmesi: anket (Eğitim kategorisi, her şeye Hayır). E-posta: destek adresi.
5. Hedef kitle: 13–15, 16–17, 18 ve üzeri. "Çocukların ilgisini çeker mi?" sorusu: sizin kararınız (bkz. `play-beyanlar.md` 5. madde).
6. Haber uygulaması: Hayır. Devlet uygulaması: Hayır. Finans ve sağlık özellikleri: Yok.
7. Veri güvenliği: 6. maddedeki cevaplar (ML Kit teşhis verisi ve cihaz kimlikleri, analiz amaçlı, şifreli, paylaşılmıyor). Ses kayıtları: Hayır (kendi sesini kaydetme özelliğinde ses telefondan çıkmaz).
8. Reklam kimliği: Hayır.
9. Ön plan servisi: Medya oynatma, 7. maddedeki açıklama. Video istenirse: Rehber > Hatırlatmalar ve alarmlar > "⏰ Alarmı dene" ile alarmı çalıp "Sustur" ile durdurmayı telefonun ekran kaydıyla çekin, YouTube'a "liste dışı" yükleyip bağlantıyı yapıştırın.
10. Tam saatli alarm izni sorulursa: "Kullanıcının kurduğu alarm ve hatırlatmalar".

## 4. Mağaza girişi (Büyüme > Mağaza varlığı > Ana mağaza girişi)

- Ad, kısa açıklama, tam açıklama: `magaza.md`'den kopyalayın.
- Uygulama simgesi: `magaza/simge-512.png`. Öne çıkan görsel: `magaza/one-cikan-1024x500.png`.
- Telefon ekran görüntüleri: `magaza.md`'deki önerilen sırayla 8 görüntü.
- Kategori: Eğitim. E-posta: arapcaogretmenim.destek@gmail.com.

## 5. Kapalı test (yeni kişisel hesaplarda zorunlu)

Google, herkese açık yayından önce **en az 12 kişinin, 14 gün boyunca kesintisiz** kapalı testte kayıtlı olmasını ister.

1. Test ve yayınlama > Test > **Kapalı test** > Kanal oluştur (ad: "Kapalı test").
2. Ülkeler: Türkiye (istenirse Suudi Arabistan da).
3. Test kullanıcıları: **E-posta listesi oluştur**, 12'den fazla Gmail adresi ekleyin (bir-iki yedek iyi olur; biri ayrılırsa sayı 12'nin altına düşmesin).
4. Geri bildirim adresi: destek e-postası.
5. **Yeni sürüm oluştur** > "Play Uygulama İmzalama" önerisini kabul edin (Google'ın önerdiği seçenek) > GitHub'daki son sürümün `.aab` dosyasını yükleyin > Sürüm notu: CHANGELOG'dan kısa bir özet > İncelemeye gönderin.
6. İnceleme bitince (birkaç saat – birkaç gün) **katılım bağlantısı** çıkar. Bağlantıyı testçilere gönderin (aşağıdaki mesaj).
7. Testçiler bağlantıdan "Test kullanıcısı ol"a basıp uygulamayı **Play Store'dan** kurmalı. Önceden GitHub'dan APK kuranlar: Play sürümü farklı imzalı olduğu için üstüne kurulmaz; önce Ayarlar > Yedekleme > "Dosya olarak kaydet" ile ilerlemelerini kaydetmeleri, APK'yı kaldırmaları, Play'den kurup aynı yerden "Geri yükle" ile yedeği yüklemeleri gerekir. (İndirilmiş hafız sesi yedeğe girmez, yeniden indirilir.)
8. 14 gün dolunca: Kontrol paneli > **Üretim erişimi için başvur**. Google birkaç soru sorar (testçi sayısı, geri bildirimler, ne değişti). Cevapları birlikte hazırlarız.

### Testçilere gönderilecek mesaj

> Selam! Arapça öğrenme uygulamam "Arapça Öğretmenim" Google Play'de kapalı testte. 14 gün boyunca test kullanıcısı olarak kalman gerekiyor, birkaç kez açıp kullanman yeter. 1) Bu bağlantıya Gmail hesabınla gir ve "Test kullanıcısı ol"a bas: [BAĞLANTI] 2) Aynı sayfadaki Play Store bağlantısından uygulamayı kur. 3) Bir hata ya da önerin olursa arapcaogretmenim.destek@gmail.com adresine yazabilirsin. Teşekkürler!

## 6. Benim yapacaklarım

- Hesap açılınca: 2.0.0 sürümü (kapalı test paketi). Hafız sesi izne göre açık/kapalı; dini kontrol sonucuna göre "kontrol aşamasındadır" notları.
- Testçilerden gelen hataları düzeltmek, her düzeltmeyi yeni bir AAB ile kapalı teste yüklemeniz için hazırlamak.
- Üretim erişimi başvurusundaki cevapları hazırlamak.

## Önemli

- **Yükleme anahtarı** (YUKLEME, 10 Aralık'ta oluşturuldu) kaybolursa Google'dan sıfırlama istenebilir ama zahmetlidir: anahtar dosyasını ve şifresini iki ayrı yerde saklayın.
- Play'deki sürüm, GitHub test APK'sının üzerine kurulmaz (imzaları farklı). Kendi telefonunuzda da geçişte yedekleme kullanın.
