# Geliştirme rehberi

Bu dosya, uygulamayı ileride geliştirmek, hata düzeltmek, güncelleme çıkarmak ve yedeklemek için
izlenecek yolu anlatır. Claude ya da başka bir geliştiriciyle çalışırken önce bu dosyayı okutun.

## Temel kurallar
1. **Kullanıcı verisi kutsaldır.** `ao.v1` kayıt anahtarı, kelime/cümle `id`'leri ve kayıt alanları
   değiştirilmez. Biçim değişecekse `www/js/state.js` içinde `SCHEMA` artırılır ve `MIGRATIONS`'a
   dönüştürme eklenir, `tests/mantik.test.js`'e de testi yazılır.
2. **Çalışan şeyi gereksiz yere değiştirme.** Küçük ve tek amaçlı değişiklikler yap.
3. **Her değişiklikten sonra `npm test`.** GitHub da her gönderimde testleri çalıştırır.
4. **Test edilmemiş özellik "tamamlandı" sayılmaz.** Ses ve mikrofon gerçek telefonda denenir.
5. **Onaysız yayın yok.** Google Play'e yükleme ve ücretli hizmetler sahibinin onayıyla yapılır.

## Klasör yapısı
```
www/                    Uygulamanın kendisi (web ve Android aynı dosyaları kullanır)
  index.html            Sayfa iskeleti
  css/app.css           Görünüm (renkler en üstte: --g yeşil, --gold altın)
  js/main.js            Başlangıç, ekran geçişleri, düğme olayları
  js/views.js           Ekranlar (Ana sayfa, Öğren, Alıştırma, Çevir, Test, Ayarlar)
  js/quiz.js            Soru üretici ve yazma kontrolü (DOM'suz, testli)
  js/search.js          Çevir araması (DOM'suz, testli)
  js/course.js          Dersler, seviye sınavı, puan (DOM'suz, testli)
  js/rewards.js         Hedef, rozet, seri koruma, Çevir bakma hakkı (DOM'suz, testli)
  js/fx.js              Konfeti, ses, titreşim, sayaç
  js/reminders.js       Hatırlatma ve alarm listesi (DOM'suz, testli)
  js/ceviri.js          Konuşarak çeviri (Google ML Kit, telefonda; dil paketleri ilk kullanımda indirilir)
  js/notify.js          Bildirimleri telefona kurar (LocalNotifications eklentisi); alarmlar AoAlarm ile
  android/.../AlarmStore.java, AlarmReceiver.java, AlarmPlugin.java
                        Uygulamanın kendi Android kodu (AoAlarm): susturana kadar çalan alarm (alarm sesi,
                        en fazla 10 dakika, Sustur düğmesi), telefon açılınca yeniden kurulur
  js/prayer.js          Namaz vakitleri hesabı (js/vendor/adhan.js, MIT; DOM'suz, testli)
  js/zekat.js           Zekât hesabı (DOM'suz, testli)
  js/board.js           Yaz-boz tahtası (çizim, rehber yazı, geri alma)
  js/ezber.js           Sure ezberi: gizleme, zincir, tekrar programı (DOM'suz, testli)
  js/tur.js             Tavaf ve sa'y tur sayacı (DOM'suz, testli)
  js/share.js           Paylaşım kartı (görsel çizer, Android'de Share eklentisiyle paylaşır)
  fonts/                Yerel yazı tipleri (OFL lisansı)
  js/srs.js             Aralıklı tekrar, tekrar takvimi, haftalık rapor (DOM'suz, testli)
  data/lessons.json     Ders listesi: seviye, başlık, kelime ya da cümle id'leri (sıra = öğretim sırası)
  js/speech.js          Ses: metin okuma ve mikrofon; Android'de yerel eklenti, web'de tarayıcı
  js/state.js           Kullanıcı verisi, kayıt göçleri, yedekleme, hata kaydı
  js/util.js            Yardımcılar (puanlama, Arapça sadeleştirme, tarih)
  js/version.js         Sürüm numarası
  data/words.json       Sözlük
  data/letters.json     28 harf
  data/topics.json      Konular ve cümleler
  data/rehber/zekat.json  Zekât ve fitre bilgi metinleri (kontrol edilince "reviewed": true yapılır)
  data/rehber/umre.json   Umre ve Hac cümleleri, tabelalar, terimler (kontrol edilince "reviewed": true)
  data/rehber/sureler.json  ÜRETİLİR, elle düzenlemeyin: node scripts/sureler.mjs
  data/cities.json      Namaz vakitleri için şehirler: [id, ad, enlem, boylam, saat dilimi]
  sw.js, manifest...    Web'de telefona kurulabilme ve çevrimdışı çalışma
android/                Android projesi (Capacitor üretti; elle az dokunulur)
resources/              Logo, simge, açılış görselleri
tests/                  Otomatik testler
scripts/surum.mjs       Sürüm yükseltme
.github/workflows/      GitHub otomasyonları: test, Android derleme, web yayını
```

## İçerik ekleme (kod bilgisi gerekmez)
- **Kelime:** `www/data/words.json` dosyasına bir satır ekleyin:
  ```json
  {"id":"kitap","tr":"kitap","cat":"Okul","fasih":{"ar":"كِتَابٌ","tl":"kitâbun"},"eg":{"ar":"كتاب","tl":"kitâb"},"lev":{"ar":"كتاب","tl":"ktâb"}}
  ```
  `id` küçük harf, Türkçe karakter ve boşluk yok, **bir kez verildikten sonra değiştirilmez**
  (kullanıcının "öğrendim" kayıtları buna bağlıdır).
- **Cümle / konu:** `www/data/topics.json`; cümle `id`'si `konu-numara` biçimindedir.
- Ardından `npm test` çalıştırın; eksik alan veya tekrarlanan id varsa test söyler.

## Hata düzeltme akışı
1. Kullanıcıdan **Ayarlar > Hata bildirimi > Hata raporunu kopyala** metnini isteyin.
   Ses sorunlarında **Ayarlar > Cihaz testi > Tanıyı kopyala** metni de istenir.
2. Hatayı yeniden oluşturan bir test yazın (mümkünse), sonra düzeltin.
3. `CHANGELOG.md` > "Yayınlanmamış" altına bir satır ekleyin.
4. `npm test`, ardından commit.

## Güncelleme (yeni sürüm) çıkarma
```
npm run surum -- 1.2.0        # sürüm numaralarını ve CHANGELOG başlığını günceller
npm test
git add -A && git commit -m "Sürüm 1.2.0"
git push
```
`main`'e gönderilince GitHub, yeni sürüm numarası için APK ve AAB dosyalarını derleyip
`v1.2.0` etiketiyle **Releases** sayfasına koyar (etiketi kendisi oluşturur).
Google Play'e yalnızca AAB yüklenir. Android'in istediği artan sürüm kodu (`versionCode`)
GitHub derleme numarasından otomatik alınır.

Sürüm numarası: `büyük.orta.küçük`. Hata düzeltme 1.1.**1**, yeni özellik 1.**2**.0,
büyük değişiklik **2**.0.0.

## Yedekleme
- **Kod:** GitHub deposu kodun yedeğidir. Her sürüm etiketi ve Releases sayfası kalıcı arşivdir.
  Bir sürüme dönmek için: `git checkout v1.1.0`.
- **İmza anahtarı (.jks):** Google Play'e yükleme anahtarı. **Depoya konmaz.** En az iki ayrı yerde
  (ör. şifreli bulut + USB) yedeklenir; şifreleri ayrıca saklanır. Play App Signing açık olduğunda
  kaybolursa Play Console'dan sıfırlama istenebilir ama bu günler sürer.
- **Kullanıcı ilerlemesi:** Telefonda saklanır. Kullanıcı Ayarlar > Yedekleme ile kopyalayabilir;
  uygulama ayrıca son 3 günün otomatik yedeğini tutar. Kayıt biçimi değişmeden önce eski hâl
  `ao.yedek.semaN` anahtarına kopyalanır.

## Ses sistemi notları
- Android uygulamasında `@capacitor-community/text-to-speech` ve `@capacitor-community/speech-recognition`
  kullanılır; tarayıcıda Web Speech API. Seçim `www/js/speech.js` içinde otomatik yapılır.
- Android WebView tarayıcı sesli okumayı desteklemez; Base44 sürümündeki ses sorununun olası nedeni buydu.
- Kadın/erkek ses eşleştirmesi ses adlarından tahmin edilir (`FEM` / `MAL`). Gerçek telefonda
  doğrulanıp gerekirse düzeltilmelidir.

## Bilgisayarda çalıştırma
```
npm install
npm run serve          # tarayıcıda http://localhost:8080
npx cap sync android   # www değişikliklerini Android projesine kopyalar
npx cap open android   # Android Studio ile açar (bilgisayarda Android Studio gerekir)
```

## Kısa sureler ve dualar
- Dualar `content/dualar.json` dosyasındadır; düzenledikten sonra `node scripts/sureler.mjs` çalıştırın (www/data/rehber/dualar.json üretilir). Ayet içeren parçalar `{"q": [sure, ayet], "from": kelime sırası}` biçiminde kaynaktan alınır; bu dualara anlam yazılmaz.
- Arapça metin `quran-json` paketinden (Kral Fahd Kompleksi, Osmanlı hattı) **değiştirilmeden** alınır. Test, metnin kaynakla birebir aynı olduğunu denetler.
- Okunuş ve kelime kelime anlam `content/sureler-tr.json` dosyasındadır (meal yoktur). Her ayette anlam sayısı kelime sayısına eşit olmalıdır.
- Yeni sure eklemek ya da düzeltmek: `content/sureler-tr.json` dosyasını düzenleyin, sonra `node scripts/sureler.mjs` ve `npm test`.
- Hafız sesi `www/js/hafiz.js` içinde hazır; Play sürümünde **kapalı** (`ACIK = false`): everyayah.com'dan izin bekleniyor. Test APK'sında açıktır, çünkü `android/app/src/debug/assets/public/deneme.json` yalnızca debug derlemesine girer (AAB'ye girmez; testi var). Okuyucular `RECITERS` listesindedir; her birinin izni ayrıdır (Mahir için `ACIK`, diğerleri için `izin`). Play sürümünde yalnızca izni olan okuyucu görünür. Hangi okuyucunun izni gelirse yalnızca onun bayrağı `true` yapılır, gizlilik politikasına ses dosyalarının indirildiği yer eklenir. Deneme için: `localStorage['ao.hafizdeneme'] = '1'` (sanal telefon testi böyle dener). Kur'an için telefonun yapay sesi kullanılmaz.
- **Dua ses kayıtları (insan sesi):** Dualar telefonun yapay sesiyle okunmaz. Kayıtlar `www/ses/dua/<dua-id>.mp3` (veya `.m4a`) olarak konur, sonra `node scripts/dua-kayit.mjs` çalıştırılır; `www/data/dua-kayit.json` yeniden yazılır ve o duada "▶ Dinle" düğmesi çıkar. Dua kimlikleri `www/data/rehber/dualar.json` içindedir. Kayıtlar APK'ya girer (internetsiz); boyutu küçük tutmak için 48–64 kbps mono önerilir.
