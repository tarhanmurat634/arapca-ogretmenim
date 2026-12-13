# Google Play Console beyanları (taslak)

Play Console > Uygulama içeriği bölümündeki her beyan için önerilen cevaplar. Son kararı uygulama sahibi verir.

## 1. Gizlilik politikası

Adres: https://github.com/tarhanmurat634/arapca-ogretmenim/blob/main/docs/gizlilik.md

## 2. Reklamlar

Uygulamada reklam var mı? **Hayır.**

## 3. Uygulama erişimi

Bütün işlevler özel erişim olmadan kullanılabilir mi? **Evet.** Giriş ya da hesap yok.

## 4. İçerik derecelendirmesi (IARC anketi)

- Kategori: Referans, Haber veya Eğitim
- Şiddet, cinsellik, küfür, uyuşturucu, kumar: **Hayır**
- Kullanıcılar birbiriyle iletişim kuruyor ya da içerik paylaşıyor mu? **Hayır** (paylaş düğmesi telefonun kendi paylaşım menüsünü açar; uygulamada sohbet ya da kullanıcı içeriği yok)
- Konum paylaşımı: **Hayır** (namaz vakitleri için şehir elle seçilir, konum izni yok)
- Dijital satın alma: **Hayır**

Beklenen sonuç: Herkes / 3+.

## 5. Hedef kitle ve içerik

Karar: **13 yaş ve üzeri** (13–15, 16–17, 18+). Uygulama sahibi onayladı.

- 13 yaş altını seçmek Google Play'in Aileler politikasını devreye sokar (ek şartlar, ek inceleme). Uygulama çocuklara da zarar vermez; ama yayın sürecini sadeleştirmek için önce 13+ ile başlamak önerilir.
- "Uygulama çocukların ilgisini çekebilir mi?" sorusu çıkarsa: önceden **Hayır** önerilmişti. 2.11–2.19'da eklenen el işi, aile yarışması ve kardeş profilleri (çocuk simgeleriyle) yüzünden bu cevap artık tartışmalı; **karar uygulama sahibinin**. "Evet" denirse Google uygulamayı Aileler politikasına göre de inceleyebilir.


## 6. Veri güvenliği (Data safety)

Uygulamanın kendi kodu veri toplamaz ve göndermez: sunucu, analitik, reklam ve kilitlenme raporlama aracı yoktur. Ancak çeviri için kullanılan **Google ML Kit** teknik veri gönderir. Google'ın açıklaması (developers.google.com/ml-kit/android-data-disclosure, son güncelleme 14 Mayıs 2025, 10 Aralık 2026'da okundu):

- ML Kit cihaz bilgisi, uygulama bilgisi, kurulum kimliği (kişiyi ya da cihazı tanımlamaya yönelik değil), performans ölçümleri, API ayarları, olay türleri ve hata kodları toplar. Çeviride ayrıca seçilen kaynak ve hedef dil.
- Amaç: hata ayıklama (diagnostics) ve kullanım analizi.
- HTTPS ile şifreli gönderilir; üçüncü kişilerle paylaşılmaz.

Önerilen cevaplar:

- Uygulama gerekli kullanıcı verisi türlerinden herhangi birini topluyor ya da paylaşıyor mu? **Evet**
- Toplanan veriler aktarım sırasında şifreleniyor mu? **Evet**
- Kullanıcılar verilerin silinmesini isteyebilir mi? **Hayır** (uygulamanın sunucusu yok; ML Kit verisi Google'da)
- Veri türleri (hepsi: **Toplanır, Paylaşılmaz, İsteğe bağlı değil**, işlenme: geçici değil):
  - **Uygulama etkinliği ve performansı > Teşhis (Diagnostics):** Amaç: Analiz
  - **Cihaz veya diğer kimlikler:** Amaç: Analiz
- Diğer tüm veri türleri (konum, kişisel bilgi, mesajlar, ses, dosyalar, takvim, kişiler, finans, sağlık, web geçmişi): **Hayır**

Notlar:

- **Konuşma tanıma:** Telefonun kendi konuşma tanıma hizmeti (Google uygulaması) tarafından yapılır. Ses bu hizmete gider; uygulama sesi almaz, saklamaz, göndermez. Bu nedenle "Ses kayıtları" işaretlenmez.
- **Kendi sesini kaydet (2.17.0):** Kayıt yalnızca uygulama açıkken telefonun belleğinde durur; dosyaya yazılmaz, telefondan çıkmaz. Google'ın tanımına göre telefondan çıkmayan veri "toplanmış" sayılmaz; "Ses kayıtları" yine **Hayır**.
- **Ana ekran kutucuğu ve kardeş profilleri:** Veriler yalnızca telefonda; beyan değişmez.
- **Android yedeği:** `allowBackup="true"`. Bu, kullanıcının kendi Google yedeğidir; beyan gerektirmez.
- **Hafız sesi eklenirse:** ses dosyaları everyayah.com'dan indirilir; kullanıcıdan veri gönderilmez, beyan değişmez. Gizlilik politikasına bir satır eklenir.

## 6b. Reklam kimliği (Advertising ID)

Uygulama reklam kimliği kullanıyor mu? **Hayır.** (1.13.1 paketinin izin listesi kontrol edildi: `AD_ID` izni yok.)

## 7. İzin beyanları

Paketteki izinler (1.13.1 APK'sından okundu, 12 Aralık 2026; 2.17.0'da MODIFY_AUDIO_SETTINGS eklendi): INTERNET, ACCESS_NETWORK_STATE, RECORD_AUDIO, MODIFY_AUDIO_SETTINGS, POST_NOTIFICATIONS, SCHEDULE_EXACT_ALARM, RECEIVE_BOOT_COMPLETED, FOREGROUND_SERVICE, FOREGROUND_SERVICE_MEDIA_PLAYBACK, VIBRATE, WAKE_LOCK. Hassas izinlerden yalnızca aşağıdakiler beyan ister.

### Tam saatli alarm (SCHEDULE_EXACT_ALARM)

Kullanıcının kendi kurduğu alarmların ve çalışma hatırlatmalarının tam saatinde çalması için. İzin varsayılan olarak verilmez; kullanıcı telefon ayarlarından kendisi açar. Uygulama, izin yoksa alarmları yaklaşık saatte kurmaya devam eder.

Not: Google Play, USE_EXACT_ALARM iznini yalnızca alarm ve takvim uygulamalarına veriyor; biz onu **kullanmıyoruz**. SCHEDULE_EXACT_ALARM için Play Console beyanı istenirse: "Kullanıcının kurduğu alarm ve hatırlatmalar".

### Ön plan servisi: medya oynatma (FOREGROUND_SERVICE_MEDIA_PLAYBACK)

Play Console > Uygulama içeriği > Ön plan servisi izinleri bölümünde:

- Tür: **Medya oynatma**
- Açıklama (önerilen metin): "Kullanıcının uygulama içinde kurduğu alarm çaldığında, alarm sesi kullanıcı bildirimdeki 'Sustur' düğmesine basana kadar (en çok 10 dakika) telefonun alarm ses kanalından çalınır. Servis yalnızca alarm çalarken çalışır ve kullanıcı susturunca hemen durur."
- Kullanıcıya görünür mü? Evet, çalan alarm bildirimi ve 'Sustur' düğmesi görünür.
- Google bir **video** isteyebilir: uygulamada alarm kurup çalmasını ve 'Sustur' ile durmasını gösteren kısa bir ekran kaydı (YouTube'a liste dışı yüklenmiş bağlantı). Rehber > Hatırlatmalar ve alarmlar ekranındaki "⏰ Alarmı dene" düğmesi bunu kolaylaştırır.

### Mikrofon (RECORD_AUDIO)

Ayrı beyan istenmez. Gizlilik politikasında açıklandı (konuşma tanıma ve "Kendi sesini kaydet"). MODIFY_AUDIO_SETTINGS sıradan bir izindir, kullanıcıya sorulmaz.

### Bildirim (POST_NOTIFICATIONS), açılışta başlatma (RECEIVE_BOOT_COMPLETED)

Ayrı beyan istenmez.

## 8. Finans özellikleri, sağlık, devlet uygulaması, haber

Hepsi: **Hayır / Yok.** (Zekât hesaplayıcı yalnızca hesaplama yapar; finansal hizmet değildir.)

## 9. Dini içerik notu

Kur'an metni güvenilir kaynaktan birebir alınmıştır, metin okuma (TTS) ile okunmaz. Dini içeriğin (sureler, dualar, zekât, umre ve hac) bir din görevlisi tarafından gözden geçirilmesi yayından önce önerilir.
