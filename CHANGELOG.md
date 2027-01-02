# Değişiklik günlüğü

Her sürümde neyin değiştiği buraya yazılır. Yeni değişiklikler önce "Yayınlanmamış" başlığının altına eklenir;
`npm run surum -- X.Y.Z` bunları yeni sürüm başlığının altına alır.

## Yayınlanmamış
- **Sürekli vakit bildirimi yeni görünüm**: Bildirimin üstünde uygulamanın adı (Arapça Öğretmenim) ve şehir; altında “İkindi vaktine”, büyük geri sayım ve altın renkli vakit saati. Açınca günün kelimesi ve bugünün vakitleri. Zikir düğmesi aynen duruyor.

## 2.46.4 (2027-01-02)
- **Uygulama içinden güncelleme**: Yeni sürüm çıkınca ana sayfada “🆕 Yeni sürüm var · Güncelle” kartı çıkar. Play'den kurulanlarda güncelleme Google Play'in uygulama içi ekranıyla yapılır; test APK'sında Güncelle yeni APK'yı indirir (kurulum notlarıyla). “Sonra” denen sürüm bir daha gösterilmez. Günde en çok bir kez kontrol edilir. Gizlilik politikası güncellendi.

## 2.46.3 (2027-01-01)
- **Hafız sesi dikişsiz çalar**: Sure dinlerken ayetler önceden çözülüp art arda yerleştiriliyor (Web Audio); bağlı okunan yerlerde (ör. Kadir 4-5, “min külli emrin selâm”) geçişte duraklama duyulmuyor. Web Audio olmayan telefonda eski yol kullanılır.

## 2.46.2 (2027-01-01)
- **Hafız sesinde düzeltmeler kendiliğinden gelir**: Bir ayetin sesi düzeltildiğinde sure sayfasında “🔄 Bu okuyuşta N ayetin sesi düzeltildi · Güncelle” çıkar; yalnız değişen ayetler yeniden iner, sesi silmek gerekmez. İlk düzeltme: Abdullah Çalışkan okuyuşunda 480 dosya (Duhâ 11'in son kelimesi, bağlı okunan yerlerde duraklama).
- **Hizb işareti (۞)**: Âdiyât 9, Yâsîn 28 ve 60'taki işaret altın renkte ve küçük; dokununca “Hizb işareti, okunmaz” açıklaması çıkar. Kur'an metni değişmedi.
- **Sure dinlerken Duraklat / Devam et**: Durdur düğmesinin yanında ⏸ Duraklat; basınca aynı yerde bekler, ▶ Devam et ile kaldığı yerden sürer.
- **Hafız sesinde ayet geçişi**: Sure dinlerken sıradaki ayet önceden hazırlanıyor (iki ses çalar); ayetten ayete geçerken bekleme/takılma azalır. Tekrarlı dinlemede aynı ayet baştan sarılır.
- **Beyaz ekran düzeltmesi**: Uygulamadan tamamen çıkıp tekrar girince ara sıra ekran bembeyaz kalıyordu. Artık uygulama öne geldiğinde sayfanın çalıştığı kontrol ediliyor; çalışmıyorsa sayfa kendiliğinden yeniden yükleniyor (kayıtlar silinmez). Android sayfa çizicisini kapatırsa uygulama çökmeden baştan kuruluyor.

## 2.46.1 (2027-01-01)
- **Göster düğmeleri**: Gizle düğmelerinin yanındaki 👁 yerine 📖 (👳 Gizle / 📖 Göster).

## 2.46.0 (2027-01-01)
- **Maymun ve iskambil emojileri kaldırıldı**: Ezber/gizle düğmelerindeki 🙈 ve hafıza oyunu ile Esmâ kartlarındaki 🃏 yerine 👳 kullanılıyor.
- **Hafız Abdullah Çalışkan okuyuşu (yalnızca test APK'sı)**: Hocanın 20 cüzlük kaydı ayet ayet ayrıldı (3.930 ayet) ve her dosya Kur'an metniyle iki ayrı ses tanıma modeliyle karşılaştırıldı. Dosyalar ayrı bir depodan (arapca-ogretmenim-ses, raw.githubusercontent.com) indirilir. Uygulamadaki 40 surenin 39'u var (Mülk, 29. cüz gelince eklenecek); kaydı olmayan surede “henüz kayıt yok” yazar, dualarda yalnızca kaydı olan ayetler iner. Hoca onayına kadar Play sürümünde kapalı. Gizlilik politikası ve lisans notu güncellendi.

## 2.45.1 (2026-12-31)
- **Alarm ön plan hizmetsiz**: Google Play'in istediği “ön plan hizmeti” beyanı (video) gerekmesin diye alarm servisi (AlarmService) ve FOREGROUND_SERVICE izinleri kaldırıldı. Sahur, iftar ve vakit alarmları artık her zaman alarm bildirimiyle çalar: alarm ses kanalından, “Sustur”a basılana kadar tekrar ederek, en fazla 10 dakika.

## 2.45.0 (2026-12-31)
- **Deneme yenilikleri Play sürümüne geçti (herkese açık)**: Kur'an · Dersler · logo · Çevir · Rehber alt menüsü; saat ve namaz vakitleri en üstte, kısa sureler şeridi, hava durumu çizimi; düzenlenebilir ana sayfa; yeni Rehber düzeni; yeni ilk giriş; kısa kılavuz; Şâfiî dualar; hoca sesiyle dualar, namaz ve müezzinlik (kontrol kodu kaldırıldı, “Sesli okuyan: Hafız Mehmet Aşık Tarhan”). Hafız sesi (everyayah) Play'de yine kapalı. Gizlilik politikası güncellendi (Open-Meteo hava durumu, hoca kayıtları).

## 2.44.1 (2026-12-31)
- **Kamet satırı (Deneme, kodla)**: Kamette “Eşhedü en lâ ilâhe illallâh” satırının hoca kaydı eklendi; kametin bütün satırlarında artık ▶ var.

## 2.44.0 (2026-12-31)
- **Eksik hoca kayıtları eklendi (Deneme, kodla)**: Âyete'l-Kürsî; Şâfiî kunut duasının tamamı; öğle-ikindi-akşam-yatsı ezanı (sabah ezanı ayrı düğme: “Sabah ezanı”); kametin tamamı; kamette “Eşhedü enne…”, “Hayye ale's-salâh”, “Hayye ale'l-felâh” satırları; ezanda “Es-salâtü hayrun mine'n-nevm” satırı.
- **Şâfiîler için yeni dualar (yalnızca Deneme)**: Namaz duaları bölümüne “Ettehiyyâtü (Şâfiî)” ve “Salavât-ı İbrâhîmiyye (Şâfiî)” eklendi, hoca sesiyle. Şâfiî kunut metni, sonundaki hamd, istiğfar ve salavat ile tamamlandı (hocanın okuyuşuna göre).

## 2.43.2 (2026-12-31)
- **Okuyanın adı (Deneme)**: Okuyan hoca adının yazılmasını istedi; kayıtlı sayfaların altında artık “🎙️ Sesli okuyan: Hafız Mehmet Aşık Tarhan” yazar.

## 2.43.1 (2026-12-31)
- **Hoca kayıtları kontrol koduyla kilitli (Deneme)**: Kayıtlar kontrol aşamasında olduğu için yalnızca Ayarlar → “🔐 Hoca kontrol kodu” bölümüne kod girilen telefonda açılır; “Kayıtları kapat” ile kapatılır. Kodun kendisi depoda yok.

## 2.43.0 (2026-12-31)
- **Hoca sesiyle dualar, namaz ve müezzinlik (yalnızca Deneme uygulaması)**: İzni alınmış 60 insan sesi kaydı (www/ses/dua/h2, 7 MB) bağlandı: namaz duaları, kunut 1–2, tesbihat, günlük dualar, Umre ve Hac duaları, hatim duaları, sabah ezanının tamamı, ezan duası; ezan ve kamet satır satır; namazda tekbir, rükû, kavme, secde ve selam sözleri (her satırın yanında ▶). Sayfaların altında “🎙️ Sesli okuyan: bir hocamız” yazar (okuyan adının yazılmasını istemedi). Kayıtlarda yalnızca baştaki ve sondaki sessizlik kırpıldı ve ses seviyesi dengelendi. Play sürümünde kapalı (`dua-kayit.json` → `deneme`). Henüz kaydı olmayanlar: Âyete'l-Kürsî, Şâfiî kunutu, kametin tamamı.

## 2.42.0 (2026-12-31)
- **Düzenlenebilir ana sayfa (yalnızca Deneme uygulaması)**: Ana sayfanın en altında gizlenemeyen “⚙️ Ana sayfayı düzenle” düğmesi. Bölümler ve kısayollar kaldırılıp geri eklenebilir; ☰ tutamağından sürükleyerek ya da ▲ ▼ ile sıralanır. Başka sayfalardaki düğmelere basılı tutunca “Ana ekrana ekle” çıkar. Kaydet, Vazgeç ve onay isteyen Varsayılana dön var; en az bir kısayol kalır, uyarılar bölümü kaldırılamaz. Her bölümün değişmeyen bir kimliği var; telefonda ana sayfadakiler (sırasıyla) ve kaldırılanlar saklanır. Güncellemede sıra korunur, kaldırılanlar geri gelmez, yeni özellik sona “Yeni” etiketiyle eklenir, uygulamadan çıkan özellik listeden sessizce silinir. İlk açılışta ana sayfa bugünkü haliyle kalır. Yeni dosya: `www/js/anasayfa.js`, testler `tests/anasayfa.test.js`.

## 2.41.7 (2026-12-31)
- **Rehber sadeleşti (yalnızca Deneme uygulaması)**: Kur'an'ın kendi alt sekmesi olduğu için Rehber'deki Kur'an grubu ve Sık kullandıklarım'daki Sureler/Hatim kısayolları kaldırıldı. Kalan dört grup (Namaz · Dua ve zikir · Ramazan ve Hac · Aile) “📂 Bölümler” başlığı altında 2+2 kutu düğme; hepsi ekrana sığıyor, kaydırmak gerekmiyor.

## 2.41.6 (2026-12-31)
- **Son düğmeler menünün altında kalmıyor (yalnızca Deneme uygulaması)**: Ortadaki yükseltilmiş logo düğmesi sayfanın en altındaki düğmeyi (ör. Rehber’de “Hatırlatmalar ve alarmlar”) örtüyordu; sayfaların altına yeterli boşluk eklendi, en sona kaydırınca son düğme menünün üstünde tam görünür.

## 2.41.5 (2026-12-31)
- **Alt menüde Kur'an başta (yalnızca Deneme uygulaması)**: Sıra artık Kur'an · Dersler · [Arapça Öğretmenim] · Çevir · Rehber; kaydırma sırası da aynı.

## 2.41.4 (2026-12-31)
- **Dersler üst sekmeleri ayrı düğmeler (yalnızca Deneme uygulaması)**: Altı sekme artık kutu kutu ayrı düğmeler (yuvarlak köşe, hafif gölge); seçili olan yeşil.

## 2.41.3 (2026-12-31)
- **Dersler üst sekmeleri düzgün (yalnızca Deneme uygulaması)**: Pratik eklenince alt satırda tek başına kalıyordu; altı sekme artık 3+3 eşit ızgara (Dersler · Sözlük · Harfler / Konuşma · Dilbilgisi · Pratik).

## 2.41.2 (2026-12-31)
- **Kısa sureler şeridinin kaydırılabildiği belli (yalnızca Deneme uygulaması)**: Başlığın yanında “12 sure · kaydırın ⟶” yazar; şeridin sağ kenarı soluklaşır ve üstünde hafifçe sallanan yeşil › düğmesi durur (basınca şerit kayar; sona gelince kaybolur). İlk 3 açılışta, kullanıcı şeridi hiç kaydırmadıysa şerit kendiliğinden biraz kayıp geri gelir.

## 2.41.1 (2026-12-31)
- **Ana sayfada saat ve namaz vakitleri en üstte (yalnızca Deneme uygulaması)**: Ezan kartı (sayaç, vakitler, tarih, hava) ve hemen altındaki Kısa sureler şeridi ana sayfanın en başına alındı; karşılama, “Merhaba” ve diğer kartlar altında.

## 2.41.0 (2026-12-31)
- **Yeni alt menü ve Kur'an sekmesi (yalnızca Deneme uygulaması)**: Alt menü artık Dersler · Kur'an · [Arapça Öğretmenim] · Çevir · Rehber. Ortada logolu büyük yuvarlak düğme ana sayfayı açar. Yeni Kur'an sekmesinde Hatim planı, Kur'an okumaya başlangıç yolu ve sureler listesi bir arada; sure sayfalarında Kur'an sekmesi işaretli kalır. Pratik, Dersler'in üstündeki sekmelere eklendi (Dersler · Sözlük · Harfler · Konuşma · Dilbilgisi · Pratik). Kaydırma sırası da aynı. Play sürümünde menü değişmedi.

## 2.40.2 (2026-12-31)
- **Düzeltme: kaydırınca alt menü kayboluyordu (Deneme)**: Sekmeler arası kaydırma animasyonu sırasında sayfa bir an ekrandan taşıyor, telefon da sayfayı küçültüp alt menüyü ekranın altına itiyordu. Artık kaydırarak geçilen her sekmede (Dersler, Pratik, Çevir, Rehber) alt menü yerinde durur; hem kaydırarak hem dokunarak geçilir.
- **Daha akıcı kaydırma (Deneme)**: Sayfa artık parmakla birlikte kayar, bırakınca yumuşakça yerine oturur; yeterince kaydırılmazsa geri döner. Sayfanın tamamı tek parça hareket eder (öğe öğe animasyon kaldırıldı). İlk ve son sekmede hafif direnç vardır. Kaydırma sırasında saniyelik yenileme ekranı yeniden çizmez.

## 2.40.1 (2026-12-31)
- **Alt menüde bulunulan sekme belirgin (yalnızca Deneme uygulaması)**: Hangi bölümdeyseniz alt menüde o sekme yeşil kutu içinde, beyaz, büyük ve kalın yazıyla, üstünde altın çizgiyle görünür. İç sayfalarda da bağlı olduğu sekme işaretli kalır (örneğin Namaz vakitleri'nde Rehber). Karanlık temada da çalışır.

## 2.40.0 (2026-12-30)
- **Ana sayfada Son 7 gün özeti (yalnızca Deneme uygulaması)**: Kaç gün çalışıldı, kaç yeni kelime öğrenildi, kaç zikir çekildi, kaç cüz okundu; dokununca Rapor açılır. Adım sayacı yerine, ek izin gerektirmeden.
- **Camiye yürümeyi hatırlat (yalnızca Deneme uygulaması)**: Vakit bildirimi ayarında açılınca bildirime kısa bir hadis eklenir (“Camiye giden her adım bir günahı siler, bir derece yükseltir”); ekranda hadislerin tamamı kaynaklarıyla (Müslim, Mesâcid 282; Buhârî, Ezân 37). Hoca kontrolü bekliyor.
- **Tavaf ve sa'y mesafesi (yalnızca Deneme uygulaması)**: Sayaçta yaklaşık yürüme mesafesi: sa'y yaklaşık 3,2 km, tavaf Kâbe'ye yakın 1–2 km, üst katlarda 5–6 km.

## 2.39.1 (2026-12-30)
- **Düzeltme: sekmeler arası kaydırma telefonda çalışmıyordu (Deneme)**: Ezan kartı, düğme satırları ve konu sekmelerinin üstünden kaydırınca sayfa geçmiyordu; artık yalnızca gerçekten yana kayan şeritlerde (kısa sureler gibi) ve yazı alanlarında devre dışı. Saniyelik sayaç ekranı yenilerken parmak kalkınca hareketin kaybolması da düzeltildi; biraz daha yavaş kaydırmalar da sayılır.
- **Düzeltme: hicri ay adı (Deneme)**: Bazı Android telefonlarda hicri tarih miladi ay adıyla yazılıyordu (“22 Temmuz 1448”). Ay adları artık uygulamanın kendi listesinden yazılır (“22 Recep 1448”).

## 2.39.0 (2026-12-30)
- **Ayarlar > Destek (yalnızca Deneme uygulaması)**: Ayarlar'ın altında tek kart: 💬 Sorun bildir (e-posta açılır; sürüm, cihaz ve son 5 hata kaydı kendiliğinden eklenir, kullanıcı sadece sorununu yazar), ✉️ İletişim, 🧭 Kısa kılavuz, 📤 Uygulamayı paylaş (Play linki; test süresince yalnızca testçiler açabilir), ℹ️ Hakkında.
- **Kısa kılavuz (yalnızca Deneme uygulaması)**: Ana sayfada 8 adımlık tanıtım turu: ezan kartı, kısa sureler, arama, alt sekmeler ve Ayarlar sırayla çerçevelenir, kısa açıklama çıkar; “Geç” ile istenince kapanır.
- **Namaz vakitleri ekranında hicri tarih (yalnızca Deneme uygulaması)**: Miladi tarihin yanında hicri tarih de yazar (Umm al-Qura).

## 2.38.1 (2026-12-30)
- **Şâfiî ve Hanbelî kunut duası**: Dualar bölümüne “Allâhümme'hdinî fîmen hedeyt…” kunut duası eklendi (Arapçası, okunuşu, anlamı; Hz. Hasan rivayeti). Namaz nasıl kılınır? bölümünde sabah namazının ikinci rekâtında Şâfiî mezhebi seçiliyken bu dua, Mâlikî seçiliyken “Allâhümme innâ nesteînüke” kunut duaları açılır olarak gösterilir. Hoca kontrolü bekliyor.

## 2.38.0 (2026-12-30)
- **Rehber konu sekmeleri ve Sık kullandıklarım (yalnızca Deneme uygulaması)**: Rehber'deki 18 bölüm 5 konuya ayrıldı (Namaz, Kur'an, Dua ve zikir, Ramazan ve Hac, Aile). En üstte en çok açılan 4 bölüm büyük düğmelerle durur (en az 2 kez açılanlar; bilgi yalnızca telefonda tutulur). Hatırlatmalar ve alarmlar alttaki düğmede.
- **Ana sayfada Kısa sureler şeridi (yalnızca Deneme uygulaması)**: Ezan kartının altında yana kaydırılan tek satır: Fâtiha, Asr, Fîl, Kureyş, Mâûn, Kevser, Kâfirûn, Nasr, Tebbet, İhlâs, Felak, Nâs ve “Tüm sureler”. Ezberlenen surelerde ✓ görünür.

## 2.37.0 (2026-12-30)
- **Sekmeler arasında kaydırma (yalnızca Deneme uygulaması)**: Alttaki ana sekmeler (Ana sayfa, Dersler, Pratik, Çevir, Rehber) arasında ekranı parmakla sola/sağa kaydırarak geçilir; yeni sayfa kaydırılan yönden gelir. Yalnızca sekmelerin kendi sayfalarında çalışır; ders, test ve diğer iç sayfalarda, yazı alanlarında, yaz-boz tahtasında ve yatay kayan şeritlerde devre dışıdır. Telefonun kenardan geri hareketiyle çakışmasın diye ekran kenarından başlayan kaydırmalar sayılmaz. Kolay modda kapalıdır.

## 2.36.1 (2026-12-30)
- **Ezan kartında tarih (yalnızca Deneme uygulaması)**: Kartın üstünde küçük bir satırla miladi ve hicri tarih: “📅 31 Aralık 2026 Perşembe · 🌙 22 Recep 1448”. Hicri tarih telefonun Umm al-Qura takviminden hesaplanır; Diyanet takvimiyle 1 gün fark olabilir. Aynı tarih “Merhaba” altında tekrar yazılmaz.

## 2.36.0 (2026-12-30)
- **Kerahat vakitleri (yalnızca Deneme uygulaması)**: Namaz vakitleri ekranında günün üç kerahat aralığı saatleriyle gösterilir: güneş doğarken, güneş tepedeyken (istiva) ve güneş batarken (sararma). Şu an içindeyse vurgulanır; ana sayfadaki ezan kartında da “⚠️ Kerahat vakti (namaz kılınmaz) · bitiş 08:30” yazar. Süreler yaklaşık 45 dakika alınmıştır ve hoca kontrolü bekliyor (veri: data/rehber/kerahat.json, reviewed:false).
- **Vakit bildirimi (yalnızca Deneme uygulaması)**: Namaz vakitleri ekranından her vakit ayrı açılır (İmsak, Güneş, Öğle, İkindi, Akşam, Yatsı); “Vakit girince” ya da 10, 15, 30 dakika önce. Telefonun normal bildirim sesi çalar (ezan sesi yok). Bildirimler telefonda hesaplanır, internet gerekmez; uygulama açıldıkça önümüzdeki 4 günün bildirimleri yeniden kurulur.

## 2.35.1 (2026-12-30)
- **Günün saatine göre kart rengi (yalnızca Deneme uygulaması)**: Ana sayfadaki ezan kartı imsak ile güneş arasında şafak renginde (lacivertten pembeye), akşam ile yatsı arasında gün batımı renginde (mor-turuncu), yatsıdan imsaka kadar yıldızlı gece lacivertinde olur; gündüz her zamanki yeşil kalır. Renk, seçili şehrin namaz vakitlerine göre telefonda hesaplanır, internet gerekmez. Hava durumu çizimiyle birlikte Ayarlar'dan kapatılır.

## 2.35.0 (2026-12-30)
- **Hava durumu çizimi (yalnızca Deneme uygulaması)**: Ana sayfadaki ezan vakti kartının arka planında seçili şehrin havası canlandırılır: yağmurda damlalar, karda kar taneleri, güneşte parıltı, bulutlu havada kayan bulutlar, fırtınada şimşek. Kartın altında derece ve havanın Arapçası yazar (ör. “🌧️ 12° · Arapçası: مَطَرٌ (matar) = yağmur”). Bilgi Open-Meteo.com'dan, yalnızca şehrin merkez koordinatıyla ve en fazla saatte bir alınır; konum izni istenmez. İnternet yoksa çizim görünmez. Ayarlar'dan kapatılabilir; telefonda “hareketi azalt” açıksa canlandırma durur. Kolay modda gösterilmez. Play sürümünde kapalıdır.

## 2.34.0 (2026-12-30)
- **Yeni ilk giriş (yalnızca Deneme uygulaması)**: Abdullah Hoca'nın tavsiyesiyle “önce içeri al, sonra tanıt”. İlk açılışta tek soru: “Arapçaya nereden başlamak istersiniz?” Üç düğme: Kur'an okumak ve anlamak (Fâtiha suresi açılır), Günlük konuşma (1. ders Selamlaşma), Sıfırdan, harflerden (Harfler). Küçük “Biraz biliyorum, seviyemi ölç” bağlantısı seviye sınavını açar. Ad ve günlük hedef ilk dersten sonra ana sayfadaki isteğe bağlı kartla sorulur (“Sonra” denebilir). İlk açılışta hiçbir izin istenmez. Denemek için Ayarlar'da “İlk girişi yeniden göster” düğmesi var; ilerleme silinmez. Play sürümünde eski giriş ekranı aynen kalır.

## 2.33.4 (2026-12-26)
- **Tesbihatta “Sübhâne Rabbiye'l-aliyyi'l-a'le'l-vehhâb”**: Müezzinlik'te “Lâ ilâhe illallâhü vahdehû” adımına, duadan önce müezzinin söylediği bu söz eklendi; Dualar > Namaz tesbihatı listesinde de yer alıyor. (Hoca kontrolü bekleniyor.)

## 2.33.3 (2026-12-26)
- **Tesbihatta salavat**: Müezzinlik'te “Allâhümme ente's-selâm”dan sonra yeni “Salavat” adımı eklendi: müezzin “Alâ Rasûlinâ salavât” der, cemaat “Allâhümme salli alâ seyyidinâ Muhammedin ve alâ âli seyyidinâ Muhammed” der; ardından son sünnet kılınır. Dualar > Namaz tesbihatı listesine de eklendi. (Hoca kontrolü bekleniyor.)

## 2.33.2 (2026-12-21)
- **Ses motoru değişince yeniden başlatma**: Uygulamanın okuma eklentisi ses motoruna yalnızca açılışta bağlanır; motor ayarlardan Google yapıldıktan sonra uygulama arka planda açık kaldığı için ses gelmiyordu. Artık uygulamaya dönünce motorun değiştiği fark edilir ve ana sayfada “✅ Ses motoru Google oldu” kartıyla **“🔄 Uygulamayı yeniden başlat”** düğmesi çıkar (ilerleme silinmez). Adım kartına da “yeniden başlat” bağlantısı eklendi. “This language is not supported” hatası Türkçe açıklamayla gösterilir.

## 2.33.1 (2026-12-20)
- Ses motoru ayarı telefonda hiç değiştirilmemişse de seçili motor doğru okunur (Samsung uyarısı her durumda çıksın).

## 2.33.0 (2026-12-20)
- **Samsung telefonlarda Arapça ses**: Samsung'un kendi ses motoru Arapça okumuyor. Uygulama artık telefonun hangi ses motorunu kullandığına bakar. Samsung'unki seçiliyse ana sayfadaki kart “Arapça ses için 2 adım” gösterir: 1) “Ses ayarlarını aç” düğmesi telefonun Metin okuma ayarını açar, “Tercih edilen motor”dan Google seçilir; 2) “Arapça sesi yükle” düğmesi doğrudan Google'ın Arapça ses indirme sayfasını açar (artık “Google mı Samsung mu” seçme ekranı çıkmaz). Google'ın ses uygulaması yoksa Play Store sayfasını açan düğme çıkar (reklamlı uygulamalara karşı uyarıyla). Ayarlardan dönünce ses listesi kendiliğinden yeniden okunur. Ayarlar > Cihaz testi'ne “Ses motoru ayarları” düğmesi eklendi.
- **İlk seste hata**: Bazı telefonlarda ses motoru ilk okumada hazır olmadığı için “Failed to read text” hatası çıkıyordu. Artık ilk hatada bir kez daha denenir; yine olmazsa İngilizce değil Türkçe açıklama çıkar.
- **Mikrofon mesajları Türkçe**: “No match” yerine “Söylediğinizi anlayamadım… tekrar deneyin”; ses duyulmadı, internet yok, mikrofon meşgul, izin yok gibi durumlar için de Türkçe açıklama. “Anlaşılamadı” gibi olağan durumlar artık hata kaydına yazılmıyor.

## 2.32.2 (2026-12-17)
- **Kur'an okuma yolunda hafız sesi (yalnızca deneme sürümü)**: konu sayfalarındaki örnek ayetler “▶ Ayeti hafızdan dinle” düğmesiyle gerçek hafız kaydından dinlenir (seçili hafız; telefonun yapay sesi kullanılmaz). İlk kullanımda örnek ayetlerin küçük dosyaları bir kez indirilir, sonra internetsiz çalar. Hafız sesi, kullanım izni gelene kadar Play sürümünde ve web'de kapalıdır; izin gelince orada da açılacak. Konu değişince ya da sayfadan çıkınca ses durur.

## 2.32.1 (2026-12-16)
- **Deneme uygulaması ayrı kurulur**: GitHub'daki deneme APK'sı artık telefonda “Arapça Ö. Deneme” adıyla ikinci bir uygulama olarak kurulur. Play Store'dan kurulan uygulamayla çakışmaz (“paket çakışıyor” uyarısı çıkmaz), ona dokunmaz. Kayıtları ayrıdır: deneme uygulamasındaki ilerleme Play'deki uygulamaya geçmez (istenirse Ayarlar > Yedekleme ile dosya aktarılabilir). Play'e giden paket (AAB) değişmedi. Not: daha önce GitHub'dan deneme APK'sı kuranlarda eski deneme uygulaması yerinde kalır; yeni deneme ayrıca kurulur.

## 2.32.0 (2026-12-16)
- **Ana sayfada ezan vakti**: şehir seçiliyse ana sayfanın en üstünde sıradaki vakte geri sayım (saat:dakika:saniye, her saniye ilerler), önceki vakitten bu yana geçen süre çubuğu ve günün 6 vakti; sıradaki vakit altın renkle işaretlenir. Karta dokununca Namaz vakitleri açılır. Şehir seçilmemişse “şehrinizi seçin” düğmesi çıkar. Dar ekranda ve büyük yazıda vakitler 3+3 dizilir. İnternet gerekmez (vakitler telefonda hesaplanır). Kolay mod ana sayfası değişmedi.

## 2.31.0 (2026-12-16)
- **Kur'an okuma yolu** (Rehber > Sureler'in başında): Kur'an okumayı bilmeyenler için başlangıç zemini. Önce “Kur'an okumayı ne kadar biliyorsunuz?” sorusu (Hiç okuyamıyorum / Harfleri biliyorum, zorlanıyorum / Okuyorum, ezber yapacağım). Yol 5 adımdır: 1) Harfler ve harekeler (uygulamanın Harfler bölümüne yönlendirir, ayrıca harf öğretmez), 2) Mushaf'taki işaretler: küçük elif, med, küçük vav ve küçük ye, vasıl elifi, durak işaretleri, secde işareti. Her konuda açıklama ve Kur'an metninden birebir alınmış örnek ayet vardır; işaretin olduğu yer kırmızıyla gösterilir. 3) Temel tecvid ve 4) Kelime kelime okuma: hoca kontrolünden sonra eklenecek. 5) Sure sırası: Fâtiha'dan başlayarak 12 kısa sure. Telefonun yapay sesi Kur'an'da kullanılmaz; konuların sesi hoca kaydıyla gelecek (şimdilik “Hoca kaydı bekleniyor” yazar). Açıklamalar kontrol aşamasındadır. İlerleme yalnızca bu telefonda saklanır. Hoca için kayıt listesi: `docs/hoca-kayit-listesi.md`.

## 2.30.2 (2026-12-16)
- **Kadın / erkek ses seçimi düzeltildi** (Ayarlar > Ses): listeden belirli bir ses seçilmişse Kadın/Erkek düğmeleri hiçbir şey değiştirmiyordu. Artık düğmeye basınca belirli ses seçimi kalkar, o cinsiyetteki ses kullanılır ve örnek cümle hemen okunur. “Belirli bir ses seç” listesinde sesler “Kadın · …” ya da “Erkek · …” diye işaretlenir; listeden ses seçince Kadın/Erkek düğmesi de ona göre değişir ve ses hemen dinletilir.

## 2.30.1 (2026-12-15)
- **iPhone/iPad (web sürümü) kıble pusulası**: iPhone'da pusula, izin istenmeden hiç çalışmıyordu. Kıble ekranında şehrin altında “🧭 Pusulayı başlat” düğmesi çıkar; basınca iPhone izin sorar, “İzin ver” denince pusula döner. İzin verilmezse ne yapılacağı yazılır; kıble açısı her durumda görünür. Android'de değişiklik yok: düğme çıkmaz, pusula eskisi gibi kendiliğinden başlar (yeni Chrome'da da bulunan izin işlevi Android'de kullanılmaz).
- **iPhone/iPad (web sürümü) “ilerlemeniz silinmesin” kartı**: Safari sekmesinde açıldığında ana sayfada, Paylaş > Ana Ekrana Ekle adımları ve ara ara yedek alma hatırlatması. iPhone, ana ekrana eklenmemiş sitelerin kayıtlarını bir süre açılmazsa silebilir. “Anladım” deyince 30 gün görünmez. Ana ekrandaki simgeden açıldığında ve Android'de hiç görünmez.

## 2.30.0 (2026-12-15)
- Şeytan taşlama sayacı (Umre ve Hac > Tur ve taş sayacı): bayramın 1. günü Akabe'ye 7 taş; 2., 3. ve 4. günler küçük, orta, büyük cemreye yedişer taş (21). Hangi cemrede ve kaçıncı taşta olduğunuz, cemreler arasında dua hatırlatması, gün sonunda sıradaki iş (kurban ve tıraş, Mina'dan ayrılma vakti). Hac ve Umre rehberindeki ilgili adımlarda “Sayacı aç” düğmesi. Yarım kalan sayımı silmeden önce sorar.

## 2.29.0 (2026-12-13)
- **👵 Kolay mod** (Ayarlar > Kolay mod): Büyükler için sade ana sayfa. “Selamün aleyküm” ve tarih, büyük yeşil kartta sıradaki vakit ve kalan süre (dokununca Namaz vakitleri), altında 8 büyük düğme: Namaz vakitleri, Zikirmatik, Dualar, Sureler, Kıble, İmsakiye, Kırk Hadis, Arapça dersleri. Yazılar biraz büyür (Büyük yazı açıksa ayrıca büyütülmez). Geri tuşu kolay ana sayfaya döner. Ana sayfanın altındaki “Kolay moddan çık” düğmesi ya da Ayarlar ile kapatılır. Profil başına ayardır: dede/nine profilinde açık, çocuğun profilinde kapalı olabilir. İlerleme ve ayarlar silinmez.

## 2.28.0 (2026-12-13)
- **🧩 Kırk Hadis: sıralayarak ezberle** (her hadisin sayfasında): Hadis 3-6 kelimelik parçalara bölünür; karışık kelimelere doğru sırayla (sağdan) dokunarak her parçayı dizersiniz. Doğru kelime yukarıdaki satıra eklenir, yanlışta kelime sallanır ve sayılır; önceki parçalar soluk olarak görünür. İpucu düğmesi sıradaki kelimeyi gösterir. Sonunda yanlış ve ipucu sayısı söylenir, hatasız bitirene “Maşallah!” denir; “Ezberledim” olarak işaretlenebilir. “Hadis metni” (sondaki kaynak notu olmadan) ya da “Kaynak notuyla” seçilebilir. Metin değiştirilmez: kelimeler kaynaktaki gibi, harekeli gösterilir (yalnızca tek başına duran tırnak ve nokta işaretleri düğme yapılmaz). Telefon sesi yok. Geri tuşu sıralamadan hadis sayfasına döner.

## 2.27.2 (2026-12-13)
- **Zekât hesabında her altın cinsinin kendi fiyatı**: 24 ayar (has), 22 ayar (bilezik vb.), 18 ayar, 14 ayar, çeyrek, yarım, tam ve yeni eklenen Ata (Cumhuriyet) altını için miktar ve “1 gram / 1 adet fiyatı” ayrı ayrı yazılır; altınların değeri her cinsin kendi fiyatıyla hesaplanır. Has altın fiyatı nisap için gereklidir. Fiyatı boş bırakılan cins has altın fiyatından ayarına ve ağırlığına göre tahmin edilir; kutuda tahmini fiyat (≈) görünür ve sonuçta hangi cinslerin tahmin edildiği yazılır. Daha önce yazdığınız değerler korunur.
- Sanal telefon testinde bildirimdeki zikir düğmesinin gönderdiği komut gerçekten çalıştırılıp sayının arttığı ve uygulamaya aktarıldığı denetleniyor.

## 2.27.1 (2026-12-13)
- Bildirimden zikir: sayı artık düğmenin üstünde yazıyor (“📿 +1 Sübhânallah · 28/33”); dar telefonlarda başlık satırında kesiliyordu. Sanal telefon testinde düğmeye ekranda gerçekten basılıyor.
- **Yaz-boz tahtası yazıyı denetliyor** (Harf ve Kelime): “Bitti”ye basınca yazınız soluk örnekle karşılaştırılır. Ufak kaymalar, eğrilik, büyük ya da küçük yazmak sorun değildir: güzel yazıya “Maşallah! / Aferin!” denir; biraz özensizse yine sayılır ve “Aferin! Biraz daha özenle daha iyisini de yapabilirsin” denir. Ters, bambaşka bir harf, karalama ya da yarım bırakılmış yazı sayılmaz: “Olmadı, tekrar deneyin” denir, sonraki harfe geçilmez; üç denemeden sonra nasıl yazılacağı söylenir. “Ezberden yaz”da pay biraz daha geniştir. Serbest çizimde denetim yoktur. Denetim telefonda yapılır, internet kullanmaz. 28 harf ve örnek kelimelerle denendi: iz sürülen, kaydırılan, titrek ve küçük yazılar geçti; karalama ve tek çizgi hiç geçmedi; ters ya da baş aşağı yazılar çoğunlukla reddedildi (elif gibi iki yanı aynı harfler hariç).

## 2.27.0 (2026-12-13)
- **📿 Bildirimden zikir** (Android): Sürekli vakit bildiriminde “📿 +1 Sübhânallah” düğmesi. Uygulamayı açmadan, bildirim panelinden zikir çekilir; sayı bildirimin üstünde görünür (ör. “📿 Sübhânallah 28/33 · 1 tur”). Her basışta kısa, hedef dolunca uzun titrer (Ayarlar'da titreşim kapalıysa titremez). Zikirmatik'te seçili zikir ve hedef kullanılır; bildirimde çekilenler uygulamayı açınca Zikirmatik'e eklenir (“Bildirimden 12 zikir eklendi”). Ayarlar > Sürekli vakit bildirimi > Bildirimden zikir ile kapatılabilir (varsayılan açık; yalnızca vakit bildirimi açıksa görünür). İnternet ve yeni izin yok. Sanal telefon testinde düğmeye gerçekten basılıp sayının arttığı ve uygulamaya aktarıldığı denetlenir.

## 2.26.1 (2026-12-13)
- **Yaz-boz tahtası ekrana sığıyor** (Pratik > Yaz-boz tahtası): Tahta, renkler, kalınlık ve düğmeler artık kaydırmadan tek ekranda görünüyor; tahtanın altı alt menünün arkasında kalmıyor. Tahta, telefonun boyuna göre kendiliğinden uzar (büyük telefonda daha büyük). Düğmeler simgeli ve tek sırada: Silgi, Geri al, Temizle, Ezberden, Paylaş, Bitti. Büyük yazı ayarında bu ekran büyütülmez ki tahtaya yer kalsın.

## 2.26.0 (2026-12-13)
- **⏰ Sahur alarmı ve iftar bildirimi** (Rehber > İmsakiye, varsayılan kapalı; Android): Tek dokunuşla Ramazan'ın her günü için imsaktan 15, 30, 45, 60 ya da 90 dakika önce sahur alarmı kurulur; siz susturana kadar (en fazla 10 dakika) çalar. İsteğe bağlı olarak akşam ezanı vaktinde iftar bildirimi gelir. Şehir, başlangıç günü ya da dakika değişince alarmlar kendiliğinden yeniden kurulur; telefon yeniden başlayınca da geri gelir. Diğer alarmlar etkilenmez. Ayar telefon geneli (profiller ortak). İnternet kullanmaz, yeni izin yok. Android tarafında alarm listesine tek seferlik (tarihli) alarm desteği eklendi.
- **🌙 Oruç takvimim** (İmsakiye): Ramazan'ın her gününü "tuttum / tutamadım" olarak işaretleyin (henüz gelmemiş günler kapalı). Kaza takibindeki Ramazan takvimiyle aynı kayıttır; tutamadığınız günler tek dokunuşla kaza orucu borcuna eklenir (aynı gün iki kez eklenmez).
- Sanal telefon testine sahur alarmının çalıp susturulduğu ve iftar bildiriminin geldiği denetimi eklendi.

## 2.25.0 (2026-12-13)
- **📿 Zikirmatik** (Rehber > Zikirmatik): Dijital tesbih. Büyük daireye her dokunuşta bir sayılır; hedef 33, 99, 100, 500, 1000 ya da serbest (∞). Daire hedefe doğru dolar, hedef dolunca telefon uzun titrer ve tur sayılır. Sübhânallah, Elhamdülillah, Allâhu ekber, Lâ ilâhe illallah, Estağfirullah, Salavât ve serbest sayım; her zikrin sayısı ayrı tutulur. Geri al, sıfırla (toplamlar silinmez), bugünkü ve toplam sayılar. Sayılar telefonda kalır, uygulama kapansa da kaybolmaz; her profilde ayrı. Telefon sesi yok.
- **🌙 İmsakiye** (Rehber > İmsakiye): Seçili şehir için Ramazan'ın gün gün çizelgesi: imsak, güneş, öğle, ikindi, akşam (iftar), yatsı; bugünün satırı işaretli. Üstte Ramazan'a kalan gün, Ramazan'da iftara ya da sahura (imsak) kalan süre. Önceki/sonraki Ramazan (2034'e kadar). Resim olarak paylaş ve metni kopyala. Ramazan'ın 1. günü hicri takvim hesabıdır (Umm al-Qura); Diyanet'in ilan ettiği gün farklıysa bir gün öne ya da sonraya kaydırılabilir. Vakitler internetsiz, Diyanet yöntemiyle hesaplanır.

## 2.24.1 (2026-12-13)
- Sürekli vakit bildirimi artık bildirim panelinin üst kısmında duruyor (önceden "Sessiz" bölümünde, altta görünüyordu). Yine sessiz: ses ve titreşim yok.

## 2.24.0 (2026-12-13)
- **📌 Sürekli vakit bildirimi** (Ayarlar > Sürekli vakit bildirimi, varsayılan kapalı; Android): Bildirim panelinin üstünde seçtiğiniz şehrin sıradaki namaz vakti ve geri sayım sürekli durur (ör. "İkindi 15:09 · Seyhan"), altında günün Arapça kelimesi; açınca günün bütün vakitleri görünür. Dokununca uygulama açılır. Sessizdir (ses ve titreşim yok), internet kullanmaz; geri sayımı telefon işletir, uygulama yalnızca vakit girince ve gece yarısı bildirimi yeniler. Telefon yeniden başlayınca ve uygulama güncellenince kendiliğinden geri gelir. Açarken şehir seçili olmalı ve bildirim izni istenir. Yeni izin eklenmedi. Sanal telefon testine vakit bildiriminin görünüp kapandığı denetimi eklendi.

## 2.23.0 (2026-12-13)
- **📜 Kırk Hadis** (Rehber > Kırk Hadis): İmam Nevevî'nin Kırk Hadis'i (42 hadis), harekeli Arapça metni ve Türkçe çevirisiyle. Metinler açık bir kaynaktan (hadith-api, kamu malı) birebir alındı; `scripts/hadis.mjs` ile yeniden üretilebilir. Her hadiste kaynak (Buhârî, Müslim…), "Okudum" ve "Ezberledim" işaretleri, ezber için Arapçayı gizleme (dokununca açılır), büyük gösterim ve kopyalama. Listede ilerleme ve "Günün hadisi". Telefon sesi yok, yalnızca yazılı. Çeviri hoca kontrolü aşamasındadır; Lisanslar sayfasına kaynak eklendi.

## 2.22.0 (2026-12-13)
- **🌴 Peygamberler soy ağacı** (Rehber > Dini eğitim): Kur'an'da adı geçen 25 peygamber, aralarındaki bağlarla birlikte bir ağaçta: Âdem'den Nûh'a, İbrâhim'e; İsmâil kolundan Hz. Muhammed'e ﷺ, İshâk ve Ya'kûb kolundan İsrâiloğulları peygamberlerine. Düz çizgi baba-oğul, kesik çizgi aradan nesiller geçtiğini, noktalı çizgi kardeş, yeğen ya da aynı dönemi gösterir. Bir isme dokununca kısaca kim olduğu, soyu (Kur'an'da geçer / rivayetlere göre / kesin bilgi yok etiketiyle), gönderildiği yer ve verilen kitap görünür. Soy bağı kesin bilinmeyen 6 peygamber ayrı kutuda. Resim yok, yalnızca isimler; telefon sesi yok. Bilgiler hoca kontrolü aşamasındadır.

## 2.21.0 (2026-12-13)
- **🌳 Kök ağacı** (Sözlük sayfasının üstünden): Türkçede bildiğimiz Arapça kökenli kelimeler ve kökleri. 30 kök, Türkçede 123 kelime (ör. k-t-b "yazmak": kitap, kâtip, mektup, mektep, kütüphane). Her kökte Arapça kelimeler kök harfleri altın renkle işaretli olarak, Türkçedeki kelimeler de kısa açıklamalarıyla ağaç biçiminde görünür. Türkçe bir kelime yazınca kökü bulunur. "Kendini dene: hangi kökten?" ile 8 soruluk tur. Açılan kökler ve "zaten bildiğiniz" kelime sayısı tutulur. Bilgiler kontrol aşamasındadır notu var.
- **🕌 Namazda ne kadar anlıyorsunuz?** (ana sayfa ve Namazda ne diyorum? sayfası): Namazda söylenen sözlerin (tekbir, Sübhâneke, rükû ve secde tesbihleri, Ettehiyyâtü, salli-bârik, selam) yüzde kaçını anladığınızı gösteren gösterge. "Kendini dene"de doğru bildiğiniz kelimeler yeşil olur ve oran yükselir; yanlış bildiğiniz kelime düşer. Her kelime namazda kaç kez geçiyorsa o kadar sayılır. Her sözün yanında da yüzdesi görünür. Sureler (ayet olduğu için) hesaba katılmaz; yeni dini metin eklenmedi.

## 2.20.0 (2026-12-13)
- **📊 Haftalık aile raporu** (Rapor sayfasının üstünden ve Kardeş profilleri sayfasından): Telefondaki her profilin son 7 günü yan yana: kaç gün çalıştığı, puanı, yeni kelimeleri, bitirdiği dersler, doğruluk oranı, serisi ve hatimde okunan cüzler. En çok puanı toplayan "haftanın yıldızı" olur; ailece toplam da gösterilir. Rapor resim olarak paylaşılabilir ya da metni kopyalanıp (ör. WhatsApp'a) yapıştırılabilir. Veriler yalnızca telefonda okunur, siz paylaşmadıkça hiçbir yere gönderilmez; rapor hiçbir profilin kaydını değiştirmez. Tek profil varsa yalnızca sizin haftanız görünür.

## 2.19.1 (2026-12-13)
- Umre ve Hac > Adım adım ve Hac bölümlerindeki dualardan telefonun yapay sesiyle okuyan 🔊 düğmesi kaldırıldı (dualar yalnızca insan sesi kaydıyla dinlenir). Dualar yazılı olarak ve "Göster" ile büyük yazıyla görünmeye devam ediyor. Günlük konuşma cümlelerindeki dinleme düğmeleri değişmedi.

## 2.19.0 (2026-12-12)
- **👨‍👩‍👧 Kardeş profilleri** (Ayarlar > Kardeş profilleri): Aynı telefonu kullanan en fazla 6 kişi için ayrı profil: ad ve simge seçilir. Dersler, kelimeler, puanlar, seri, rozetler, oyun rekorları, hatim ve kaza takibi her profilde ayrıdır; şehir, alarmlar, hatırlatmalar, ses ve görünüm ayarları ortaktır. Ana sayfanın üstündeki düğmeyle profil değiştirilir. Mevcut ilerlemeniz ilk profil olarak aynen kalır. Geçişten önce açık profilin kaydı yazılıp doğrulanır; doğrulanamazsa geçiş yapılmaz. Geçiş yarıda kalırsa (ör. telefon kapanırsa) uygulama açılışta düzeltir. Otomatik yedekler profil başına ayrı tutulur. Silinen profilin verisi telefonda yedek olarak kalır; ilk profil ve açık profil silinemez. Elle yedek alırken yalnızca açık profil yedeklenir.

## 2.18.0 (2026-12-12)
- **📱 Ana ekran kutucuğu** (Android): Telefonun ana ekranına eklenebilen kutucuk. Seçtiğiniz şehrin sıradaki namaz vaktini (ör. "İkindi 15:24") ve günün Arapça kelimesini (Arapçası, okunuşu, anlamı) gösterir; dokununca uygulama açılır. Kutucuk internet kullanmaz: uygulama her açıldığında önümüzdeki 7 günün vakitleri ve kelimeleri hazırlanır, kutucuk vakit girince ve gece yarısı kendini yeniler. 7 günden uzun süre uygulama açılmazsa "uygulamayı açın" yazar. Eklemek için: ana ekranda boş yere basılı tutun > Widget'lar (Araçlar) > Arapça Öğretmenim.

## 2.17.0 (2026-12-12)
- **🎙 Kendi sesini kaydet ve dinle** (Harfler ve Konuşma pratiği): Harf kartında ve her cümle kartında **🎙 Kaydet** düğmesi. Basınca kayıt başlar (düğme kırmızı yanıp söner), **⏹ Bitir** ile ya da 8 saniye sonra kendiliğinden durur. **▶ Sesim** ile kendi sesinizi dinleyip örnekle (Harfi dinle / 🔊) karşılaştırırsınız. Kayıt yalnızca uygulama açıkken telefonun belleğinde durur: dosyaya yazılmaz, hiçbir yere gönderilmez; başka sayfaya geçince kayıt durur. İlk kullanımda telefon mikrofon izni sorar. Gizlilik politikası ve Ayarlar'daki gizlilik notu buna göre güncellendi.

## 2.16.0 (2026-12-12)
- **👨‍👩‍👧 Aile yarışması** (Rehber > Dini eğitim): Aynı telefonda 2-6 kişi sırayla soru cevaplar. Oyuncuların adları yazılır, kişi başı 3, 5 veya 10 soru seçilir; ekranda sıranın kimde olduğu ve herkesin puanı görünür, her doğru cevap 1 puan. Sorular dini eğitim bölümündeki bilgi, yarışma ve doğru-yanlış sorularından gelir; daha önce sorulmayanlar önce sorulur. Sonda sıralama (🥇🥈🥉) gösterilir, beraberlik de olur. "Aynı kişilerle yeniden" ile tekrar oynanır, adlar bir sonraki sefere hatırlanır. Oyun sırasında geri tuşuna basılırsa önce sorulur.

## 2.15.0 (2026-12-12)
- **📗 Hatim planı** (Rehber): Kur'an-ı Kerim'i 7, 10, 15, 30, 60 veya 120 günde bitirmek için plan. 30 cüz tek tek işaretlenir; uygulama günde kaç cüz okunacağını, plana göre ileride mi geride mi olduğunuzu ve sıradaki cüzü gösterir, bugüne kadar okunmuş olması gereken cüzler sarı çerçeveyle belirir. Süre değiştirilince işaretler korunur. "Her gün hatırlat" ile saat 20:00'ye bir hatırlatma kurulur (Hatırlatmalar sayfasından değiştirilebilir). Hatim bitince tebrik edilir, hatim duaları açılır ve kaç hatim yapıldığı saklanır. Uygulama Kur'an metni göstermez; okuma kendi mushafınızdan yapılır. Bilgiler yalnızca telefonda saklanır.

## 2.14.0 (2026-12-12)
- **🎭 Umre konuşma pratiği** (Rehber > Umre ve Hac > Konuşma pratiği): Umrede sık karşılaşılan 5 durum için kısa diyaloglar: Harem'e taksiyle (pazarlık), otele giriş, Harem'de yol sormak (zemzem, abdest yeri, tavaf alanı), hediyelik alışveriş (tesbih, hurma) ve "Kafilemi kaybettim". Konuşma pratiğindeki gibi dinlenir ve **Rol yap** ile bir taraf söylenir. Bu diyaloglar derslerde ilerlemeyi beklemeden açıktır; telefonun geri tuşu Umre sayfasına döner.

## 2.13.0 (2026-12-12)
- **📋 Kaza takibi** (Rehber): **Kaza namazı** sayacı: sabah, öğle, ikindi, akşam, yatsı ve vitir (Hanefî) için ayrı borç; "✓ Kıldım" ile düşer, yanlışlıkla basılırsa geri alınır, "bugün kaç kaza kıldınız" görünür. Kılınmayan gün, ay veya yıllar "Toplu ekle" ile, onay sorularak eklenir. **Oruç** bölümünde kaza orucu borcu ve 30 günlük Ramazan takvimi (✓ tuttum / ✗ tutamadım; yıllar ayrı); tutulamayan günler tek dokunuşla borca eklenir, aynı gün iki kez eklenmez. Bilgiler yalnızca telefonda saklanır; Rehber düğmesinde kalan borç görünür.

## 2.12.0 (2026-12-12)
- **💬 Namazda ne diyorum?** (Rehber ve Namaz sayfası): Namazda ve tesbihatta söylenen 13 söz kelime kelime: tekbir, Sübhâneke, rükû ve secde tesbihleri, rükûdan doğrulurken söylenenler, Ettehiyyâtü, Allâhümme salli/bârik, selam, Allâhümme ente's-selâm, tesbihat sözleri ve ezan. Her kelimenin Arapçası, okunuşu ve anlamı yan yana. **📖 Anlamıyla** okunur, **🙈 Gizli** modunda anlam tahmin edilip kelimeye dokunularak açılır, **🎯 Kendini dene** ile her kelimenin anlamı üç şıktan bulunur; tam bilinen sözlere ✓ konur. Ayet olan dualar, meal verilmemesi için bu bölüme alınmadı. İçerik hoca kontrolü bitene kadar "kontrol aşamasındadır" notuyla gösterilir.

## 2.11.0 (2026-12-12)
- **🎨 El işi ve etkinlik** (Rehber ve Dini eğitim): Evde ailece yapılacak 10 el işi: Ramazan feneri, hilal ve yıldız süsü, Kâbe maketi, kendi tesbihini yap, cami maketi, iyilik kavanozu, Ramazan zinciri, seccade tasarla, bayram kartı ve evinde kıbleyi işaretle. Her birinde malzemeler, tek tek işaretlenen adımlar, bir Arapça kelime (🔊 ile dinlenir), kısa bilgi ve "🎉 Yaptım!" düğmesi var; yapılanlar listede ✓ ile görünür. Küçüklerin makas ve boncuğu bir büyükle kullanması hatırlatılır.

## 2.10.0 (2026-12-12)
- **✨ Esmâ-ül Hüsnâ** (Rehber): Allah'ın 99 güzel ismi; her birinin Arapçası, okunuşu ve anlamı. **📋 Liste** ile hepsi görülür, bir isme dokununca **🃏 Tek tek** görünümünde büyük olarak açılır; ‹ Önceki / Sonraki › ile gezilir. İsimler telefonun yapay sesiyle okunmaz: bir hocanın sesiyle kaydı eklenince (her isim için `esma-1.mp3` … `esma-99.mp3`, hepsi için `esma.mp3`) dinleme düğmeleri kendiliğinden çıkar. İçerik hoca kontrolü bitene kadar "kontrol aşamasındadır" notuyla gösterilir.

## 2.9.0 (2026-12-12)
- **🎤 Yarışma** (Rehber > Dini eğitim): 10 soruluk yarışma; ilk 4 soru kolay, sonraki 3 orta, son 3 zor. Her doğru cevap bir puan basamağı çıkarır (1'den 50 puana). 5. ve 8. sorular barajdır: oraya ulaşınca yanlış cevapta bile o puan kalır. İki joker var: **½ Yarı yarıya** (bir yanlış şık kalkar) ve **⏭ Pas** (aynı zorlukta başka soru gelir). İstenince **🏳️ Çekil** ile kazanılan puanla bitirilir. 46 soru; rekor saklanır. İçerik hoca kontrolü bitene kadar "kontrol aşamasındadır" notuyla gösterilir.

## 2.8.1 (2026-12-12)
- **Müezzinlik** bölümündeki 🔊 sesli okuma düğmesi kaldırıldı (telefonun yapay sesiyle açıklama okuması istenmedi).

## 2.8.0 (2026-12-12)
- **🔗 Eşleştirme** (Rehber > Dini eğitim): Soldaki kavram seçilip sağdaki eşine dokunulur (ör. Hz. Nuh – Gemi, Hac – Arafat vakfesi, Kudüs – Mescid-i Aksâ). Her turda 5 çift; doğru eşler yeşil kalır, yanlış eşleştirme kısa süre kırmızı yanar. Yanlış sayısı azaldıkça puan artar, rekor saklanır. 26 çift var; içerik hoca kontrolü bitene kadar "kontrol aşamasındadır" notuyla gösterilir.

## 2.7.1 (2026-12-12)
- **Namaz nasıl kılınır?** bölümündeki 🔊 sesli okuma düğmesi kaldırıldı (telefonun yapay sesiyle açıklama okuması istenmedi).

## 2.7.0 (2026-12-12)
- **📢 Müezzinlik** (Rehber): 9 adımda ezan, kamet ve namaz sonrası tesbihat. Ezan ve kametin her cümlesi Arapçası, okunuşu, anlamı ve kaç kez söylendiğiyle gösterilir (sabah ezanına özel cümle ve ezan duası dahil; kametin diğer mezheplerdeki farkı notta). Ardından Allâhümme ente's-selâm, Âyete'l-Kürsî, 33'er tesbih (sayaçlı), tevhid, dua ve Fâtiha'ya geçiş gelir. 🔊 düğmesi adımın Türkçe açıklamasını okur; ezan, kamet ve dualar telefonun yapay sesiyle okunmaz, müezzin kaydı eklenince dinlenebilecek. Ayetler test sürümünde hafız sesiyle dinlenebilir. İçerik hoca kontrolü bitene kadar "kontrol aşamasındadır" notuyla gösterilir.

## 2.6.0 (2026-12-12)
- **🧭 Kıble yönü** (Rehber): Seçilen şehre göre kıble açısı ve Kâbe'ye uzaklık hesaplanır; pusula, telefonun yön algılayıcısıyla kıbleyi gösterir ("45° sağa dönün", "Kıbleye dönüksünüz"). İnternet ve konum izni gerekmez. Pusulası olmayan telefonda kıble açısı yazıyla gösterilir; Mekke seçiliyse pusula yerine Kâbe'yi görerek yönelme notu çıkar.

## 2.5.0 (2026-12-12)
- **🧎 Namaz nasıl kılınır?** (Rehber): Dört mezhebe göre (Hanefî, Şâfiî, Mâlikî, Hanbelî) adım adım namaz rehberi: sabah (2 rekât), akşam (3 rekât) ve dört rekâtlı namazlar. Her adımda mezhebin farkları (ellerin bağlanışı, el kaldırma, secdeye iniş, oturuş, kunut, selam), söylenen sözlerin Arapçası ve okunuşu, okunacak dualar (Ettehiyyâtü, salli-bârik, Rabbenâ) ve Fâtiha'ya geçiş düğmesi var. 🔊 düğmesi adımın Türkçe açıklamasını sesli okur. Seçilen mezhep saklanır. İçerik hoca kontrolü bitene kadar "kontrol aşamasındadır" notuyla gösterilir.

## 2.4.0 (2026-12-12)
- **🕌 Yakındaki camiler** (Rehber > Namaz vakitleri): Düğmeye basınca telefonun harita uygulamasında yakındaki camiler açılır; uzaklık ve yol tarifi orada görünür. Uygulama konum izni istemez, konumu almaz.

## 2.3.0 (2026-12-12)
- **🃏 Hafıza oyunu** (Rehber > Dini eğitim): 12 kapalı kart ikişer çevrilir, eşleri bulunur. Kartlarda dini kavramın resmi, Türkçesi ve Arapçası var (cami, Kâbe, Kur'an, dua, tesbih, sadaka, ezan, hilal, zemzem, hurma, iftar, kandil, selam, bayram). Az hamleyle bitiren daha çok puan alır; rekor saklanır.

## 2.2.0 (2026-12-12)
- **Dini eğitim** (Rehber > Dini eğitim): kısa turlarla temel dini bilgiler. **🏆 Bilgi yarışması** (üç şıktan doğrusu, 10 soru), **✅ Doğru mu, yanlış mı?** (10 cümle, her cevaptan sonra kısa açıklama), **🧩 Bulmaca** (soruyu okuyup cevabın harflerine sırayla dokunmak; Sil, İpucu, Geç; doğru cevabın Arapçası da gösterilir), **🔢 Sıralama** (İslam'ın ve imanın şartları, abdest, namazda bir rekât, umre, peygamberler, sureler, hicrî aylar; 5 etkinlik). Az sorulan sorular önce gelir, rekorlar saklanır, günlük puana en çok 10 eklenir. İçerik hoca kontrolü bitene kadar "kontrol aşamasındadır" notuyla gösterilir.

## 2.1.0 (2026-12-12)
- **Hafız seçimi** (yalnızca test sürümünde): Sure sayfasındaki hafız sesi kutusundan okuyucu seçilir: **Mahir el-Muaykılî**, **Muhammed Sıddîk el-Minşâvî (mürettel)** ve **Minşâvî (muallim)**, yani her ayetten sonra çocukların tekrar ettiği öğretim kaydı. Her okuyucu ayrı indirilir (yaklaşık 26, 78 ve 143 MB) ve ayrı silinir; inmiş olanın yanında ✓ görünür. Seçim saklanır, dualardaki ayetler de seçili hafızla okunur. Daha önce indirilen Mahir sesi yeniden inmez. Play sürümünde her okuyucu kendi kullanım izni gelene kadar kapalıdır.

## 2.0.0 (2026-12-12)
- **2.0.0: Google Play kapalı test için ilk paket.** 1.13.2 ile aynı içerik. Hafız sesi Play sürümünde kayıt izni gelene kadar kapalıdır; dini içerikteki "kontrol aşamasındadır" notları kontrol bitene kadar durur.

## 1.13.2 (2026-12-12)
- **Sure dinlerken tekrar sayısı değiştirilebilir:** "Her ayeti kaç kez okusun?" seçimi okuma sırasında da hemen geçerli olur (azaltınca kalan tekrarlar atlanır, artırınca o ayetten itibaren uygulanır). Sure başındaki besmele bir kez okunur.
- Düzeltme: Sure sayfasında ayetin yanındaki 🔊 (tek ayet dinle) düğmesi 1.13.0'dan beri çalışmıyordu (hızlı tur oyunuyla aynı düğme adı). Düzeltildi.
- Düzeltme: Hikâyeler, Harfler > Okuma'daki "Hece oku / Kelime oku" düğmeleriyle aynı adı kullanıyordu; bir hikâye açıldıktan sonra okuma alıştırması karışabiliyordu. Ayrıldı. Aynı ad çakışmasını artık otomatik bir test engelliyor.

## 1.13.1 (2026-12-11)
- **Lisanslar ve kaynaklar** (Ayarlar > Lisanslar ve kaynaklar): kullanılan açık kaynak kütüphaneler (Capacitor, ML Kit eklentisi, adhan…), yazı tipleri (Figtree, Noto Naskh Arabic, Amiri Quran), Kur'an metninin kaynağı (quran-json, CC BY 4.0) ve lisans metinleri. Ayarlar'ın altına telif satırı eklendi. Paket listesi ile lisans sayfasının uyumu testle denetlenir.

## 1.13.0 (2026-12-11)
- **Hızlı tur oyunları** (Pratik > Oyunlar): 60 saniyede olabildiğince çok doğru. Ödül olarak sırayla açılır: **⚡ Hızlı tur** (Arapça kelimenin Türkçesi, 10 ders), **👂 Kulak turu** (duyduğunuz kelimenin resmi, 15 ders), **✅ Doğru mu?** (kelime ile anlamı eşleşiyor mu, 20 ders). Sorular yalnızca açılmış kelimelerden gelir; üst üste her 5 doğruda artı puan, rekor saklanır, günlük puana en çok 10 eklenir.

## 1.12.0 (2026-12-11)
- **Kısa hikâyeler** (Dersler > Konuşma > 📖 Hikâyeler): 9 kolay hikâye (Günaydın, Ahmed ve Ömer, Fatıma'nın ailesi, Yeni ev, Zeyneb çarşıda, Yusuf lokantada, Kaybolan turist, Ali umrede, Halid hastalandı). Cümle cümle dinlenir (okunan cümle ekranın ortasına gelir), Türkçesi istenince gösterilir. Sonunda 3 anlama sorusu; 2 doğru ile hikâye geçilir ve ilk geçişte ders puanı verilir. Hikâyeler ilgili konuşma konusu açılınca açılır. Fasih Arapça, kontrol aşamasında.
- **Dualarda telefon sesi kaldırıldı** (kullanıcı kararı): dualar telefonun yapay sesiyle okunmaz. Ayetler hafız sesiyle dinlenmeye devam eder (test sürümünde).
- **Dua ses kayıtları için altyapı:** insan sesiyle okunmuş kayıtlar `www/ses/dua/<dua-id>.mp3` olarak eklenince o duada "▶ Dinle" düğmesi çıkar; kayıt uygulamanın içindedir, internetsiz çalar. Henüz kayıt yok.
- Konuşma bölümünde telefonun geri tuşu diyalogdan ve hikâyeden listeye döner.

## 1.11.0 (2026-12-11)
- **Diyaloglar** (Dersler > Konuşma > 🎭 Diyaloglar): 8 kısa günlük konuşma (sabah selamı, tanışma, çarşıda, lokantada, yol sorma, taksi, otel, eczane). **Dinle:** konuşma baloncuklar halinde sırayla okunur (normal ya da yavaş). **Rol yap:** bir tarafı siz seçersiniz; uygulama öbür tarafı okur, sıra size gelince Türkçesi gösterilir, siz Arapçasını söylersiniz ve telaffuzunuz puanlanır (ipucu ve geç düğmesiyle). Diyaloglar ilgili konuşma konusu açılınca açılır. Fasih Arapça.

## 1.10.12 (2026-12-11)
- **Dualarda ses:** Ayetsiz dualar ve duaların ayetsiz kısımları telefonun Arapça sesiyle dinlenir (🔊 Dinle, 🐢 Yavaş). Kur'an ayetleri yapay sesle okunmaz; yalnızca hafız sesiyle (Mahir el-Muaykılî) çalınır: tam ayetlerde "Ayeti hafızdan dinle", ayetin bir kısmı olan dualarda "Ayetin tamamını hafızdan dinle" (kayıt ayetin tamamını okur). Ayetlerin 12 küçük ses dosyası Dualar sayfasından bir kez indirilir. Hafız sesi şimdilik yalnızca test sürümünde açıktır.
- Bu kural (ayet hiçbir zaman telefon sesine gitmez) otomatik testle her derlemede denetlenir.

## 1.10.11 (2026-12-11)
- **Dualar:** Namaz dualarına kunut duaları (1 ve 2) eklendi.
- **Yeni bölüm: Namaz tesbihatı.** Türkiye'de yaygın sırayla: Allâhümme ente's-selâm, Sübhânallâhi ve'l-hamdü lillâhi, Eûzü besmele, Âyete'l-Kürsî, 33'er Sübhânallâh / Elhamdülillâh / Allâhü ekber (dokundukça sayan sayaçla), tehlil, dua ve Sâffât'ın son üç ayeti.
- **Yeni bölüm: Hatim duası** (Hatim Deryası'ndaki metinle aynı).
- Ayetler Kral Fahd Mushafı metninden birebir alınır, ayet içeren dualarda anlam yazılmaz. Metinler kontrol aşamasındadır.
- Aramada dua bölümleri de çıkıyor ("tesbihat", "hatim duası").

## 1.10.10 (2026-12-11)
- **Ana sayfada arama:** "Uygulamada ara" kutusuna yazınca sureler, dualar, dilbilgisi konuları, harfler, açtığınız dersler ve konuşma konuları, sayfalar (namaz vakitleri, zekât, umre, ayarlar…) ve kelimeler listelenir; dokununca oraya gidilir. Kelime ve cümleler Çevir'de açılır (bakma hakkı kuralı geçerli). Kilitli derslerin adları aramada da gizli kalır.

## 1.10.9 (2026-12-11)
- Hafız sesi: sure dinlerken okunan ayet kendiliğinden ekranın ortasına kayıyor (takip).

## 1.10.8 (2026-12-11)
- Hafız sesi: indirilen sureler, bütün indirme bitmeden dinlenebiliyor (önce hepsinin inmesi gerekiyordu).
- Hafız sesi: bağlantı asılı kalırsa indirme artık sonsuza dek beklemiyor; her dosya 30 saniyede inmezse 3 kez yeniden deneniyor, olmazsa "İndirmeye devam et" düğmesi çıkıyor ve kaldığı yerden sürüyor.

## 1.10.7 (2026-12-11)
- **Hafız sesi test sürümünde açıldı (deneme):** Sureler bölümünde Mahir el-Muaykılî'nin ayet ayet okuyuşu bir kez indirilip internetsiz dinlenebilir. Yalnızca test APK'sında açıktır; Play Store'a giden sürümde kayıt kullanım izni (everyayah.com) gelene kadar kapalıdır. Bunu bir test denetler.
- Ses kaydı 64 kbps'e geçti: bütün surelerin indirmesi yaklaşık 45 MB yerine 26 MB.
- Gizlilik politikasına hafız sesi indirmesi eklendi.

## 1.10.6 (2026-12-11)
- **Dilbilgisi: fiiller.** 3 yeni konu: geçmiş zaman (كَتَبَ çekimi), şimdiki zaman (يَكْتُبُ çekimi, geçmiş-şimdiki eşleri), gelecek, olumsuz ve emir (سَـ/سَوْفَ, لَا/مَا/لَمْ/لَنْ, اُكْتُبْ, لَا تَكْتُبْ). Her birinde 5 soruluk alıştırma. Dilbilgisinde toplam 11 konu.

## 1.10.5 (2026-12-10)
- **Dilbilgisi** (Dersler > Dilbilgisi): 8 temel konu: şahıs zamirleri, isim cümlesi, belirlilik (el-, güneş ve ay harfleri), eril ve dişil, işaret zamirleri, iyelik ekleri, soru kelimeleri, ikil ve çoğul. Her konuda kısa anlatım, harekeli ve sesli örnekler, sonunda 5 soruluk alıştırma (doğru cevaplar günlük puana sayılır; 4/5 ile konu tamamlanır).
- Dersler alt sekmeleri dar ekranda ve büyük yazıda taşmıyor, gerekirse ikinci satıra iniyor.
- Telefonun geri tuşu dilbilgisi alıştırmasından konuya, konudan listeye döner.
- Web sürümünün çevrimdışı önbellek dosyasında kalan yarım birleştirme düzeltildi (Android uygulamasını etkilemiyordu). Bunun bir daha olmaması için test eklendi.

## 1.10.4 (2026-12-10)
- Çocuk köşesi (Bas konuş, Macera) uygulamadan çıkarıldı. Ayrı bir dalda geliştiriliyor; ana uygulamanın verisine ve koduna karışmaz.

## 1.10.3 (2026-12-10)
- **Defterim** (Çevir sekmesi): Konuşarak çevir'de her çevirinin altında "📒 Defterime ekle" düğmesi (tek çeviri ve karşılıklı konuşma). Kaydedilenler Çevir > Defterim'de listelenir, dinlenir, silinebilir. "Tekrar et" ile Türkçesi (ya da İngilizcesi) gösterilir, Arapçası hatırlanır; bildikçe tekrar aralığı uzar (1, 3, 7, 14, 30, 60 gün). Defter yalnızca telefonda saklanır ve yedeğe dahildir.

## 1.10.2 (2026-12-10)
- Harfler > **Birleşik**: harflerin kelimede nasıl birleştiği adım adım. 28 örnek kelime harf harf kurulur; her adımda harfin biçimi (tek, başta, ortada, sonda) ve nedeni yazar. Sola bağlanmayan 6 harf (ا د ذ ر ز و) ayrıca anlatılır. Bölüm düğmelerinin adları kısaldı (Hareke, Hece) ki ekrana sığsın.

## 1.10.1 (2026-12-10)
- Kısa sureler: iki grup artık alt alta değil, düğmeyle açılıyor ("Fâtiha ve Fil'den aşağı" / "Duhâ – Hümeze"); uzun kaydırma gerekmez. Bir sureden geri dönünce o surenin grubu açık kalır.

## 1.10.0 (2026-12-10)
- Çocuk köşesi (Bas konuş, Macera) eklendi. Sonraki sürümde uygulamadan çıkarıldı; ayrı dalda geliştiriliyor.

## 1.9.7 (2026-12-10)
- Sureler > Kısa sureler: iki başlık altında: önce "Fâtiha ve Fil'den aşağı" (11 sure), sonra "Duhâ – Hümeze" (12 sure).

## 1.9.6 (2026-12-10)
- Sureler: her surenin Mekkî mi Medenî mi olduğu sure listesinde ve sure sayfasının başlığı altında yazıyor (Kral Fahd Mushafı'na göre; bazı sureler için farklı görüşler olduğu notu eklendi).

## 1.9.5 (2026-12-10)
- Dualar: yeni "Umre ve Hac" sekmesi. Niyetler, telbiye, mescide giriş, Kâbe'yi görünce, tavafta istilâm ve Rabbenâ âtinâ, zemzem, sa'y (Safa ve Merve), Arafat ve şeytan taşlama duaları yapılış sırasıyla bir arada; ezber ve tekrar özellikleriyle. Metinler Umre ve Hac rehberindekilerin aynısıdır.
- Hac rehberi: şeytan taşlama adımındaki duanın açıklaması yanlışlıkla "İstilâm, her turun başında" yazıyordu; "Her taşı atarken" olarak düzeltildi.

## 1.9.4 (2026-12-10)
- Sureler: ikinci sekmenin adı "Diğer sureler" oldu.

## 1.9.3 (2026-12-10)
- Sureler sayfası iki sekmeye ayrıldı: "Kısa sureler" (Fâtiha ve Duhâ–Nâs, 23 sure) ve "Yâsîn, Mülk, Amme" (17 sure). Bir sureden geri dönünce o surenin sekmesi açık kalır.

## 1.9.2 (2026-12-10)
- Sureler: Yâsîn suresi eklendi (83 ayet; Arapça metin kaynaktan birebir, Türkçe okunuş ve kelime kelime anlam; meal yok). Okunuş ve anlamlar din görevlisi kontrolü bekliyor.
- "Kısa sureler" bölümünün adı "Sureler" oldu.

## 1.9.1 (2026-12-10)
- Sureler: Mülk (Tebâreke) suresi eklendi (30 ayet; Arapça metin kaynaktan birebir, Türkçe okunuş ve kelime kelime anlam; meal yok). Okunuş ve anlamlar din görevlisi kontrolü bekliyor.

## 1.9.0 (2026-12-10)
- Sureler: Amme cüzü tamamlandı. Nebe'den Leyl'e kadar 15 sure eklendi (Arapça metin kaynaktan birebir, Türkçe okunuş ve kelime kelime anlam; meal yok). Okunuş ve anlamlar din görevlisi kontrolü bekliyor.

## 1.8.8 (2026-12-10)
- Google Play paketi (AAB) artık yükleme anahtarıyla imzalanıyor.

## 1.8.7 (2026-12-10)
- Ayarlar > Gizlilik: destek e-postası eklendi (arapcaogretmenim.destek@gmail.com). Gizlilik politikası ve mağaza metnine de yazıldı.

## 1.8.6 (2026-12-10)
- Hafız sesi hazırlandı ama **kapalı** (kullanım izni bekleniyor): Mahir el-Muaykılî'nin ayet ayet okuyuşu bir kez indirilir (~9 MB), sonra internetsiz dinlenir; sureyi dinle, tek ayet dinle, her ayeti 1/3/5 kez tekrar, sesi silme. İzin gelince `www/js/hafiz.js` içinde `ACIK = true` yapılır.

## 1.8.5 (2026-12-10)
- Ayarlar > Gizlilik: Google'ın çeviri aracının (ML Kit) çalışmasıyla ilgili teknik bilgileri Google'a gönderdiği yazıldı. Gizlilik politikası ve Play beyanları Google'ın açıklamasına göre güncellendi.

## 1.8.4 (2026-12-10)
- Karşılıklı konuşma: karşı taraf artık Arapça yanında İngilizce de konuşabilir ("Karşı tarafın dili" seçimi). Sizin diliniz İngilizce ise karşı taraf Arapça ya da Türkçe olabilir.

## 1.8.3 (2026-12-10)
- Geri tuşu artık gerçekten geldiğiniz sayfaya döner (ör. Rehber'den Pratik'e geçtiyseniz geri tuşu Rehber'e götürür). Ana sayfada yanlışlıkla çıkılmasın diye iki kez basmak gerekir.
- Yarım kalan alıştırma kaybolmaz: Ana sayfada, Pratik'te ve ders sayfasında "Yarım kalan … Devam et" kartı çıkar, kaldığınız sorudan sürer.

## 1.8.2 (2026-12-10)
- Geri dönüş: Pratik alıştırmalarında, derslerin soru ekranında, eşleştirme oyununda, yaz-boz tahtasında ve Ayarlar'da "‹ Geri" düğmesi eklendi. Telefonun geri tuşu artık uygulamayı kapatmıyor; bir üst sayfaya dönüyor (ör. Sure → Sureler → Rehber → Ana sayfa). Ana sayfada geri tuşu uygulamayı arka plana alır.

## 1.8.1 (2026-12-09)
- "Teşekkürler" (şükran) kelimesinin resmi kaldırıldı.

## 1.8.0 (2026-12-09)
- Harf okuma (Dersler > Harfler): yeni Harekeler, Heceler ve Okuma bölümleri. Harekeler: üstün, esre, ötre, cezm, şedde, uzatma ve tenvin örneklerle anlatılır. Heceler: her harfin kısa, uzun ve tenvinli heceleri okunuşuyla; dokununca dinlenir. Okuma: hece ve kelime okuma alıştırması (doğru cevap puan kazandırır); kelimenin harfleri sağdan sola tek tek gösterilir.

## 1.7.5 (2026-12-09)
- Ayarlar'a Gizlilik bölümü eklendi: verilerin yalnızca telefonda kaldığı, mikrofonun ve çevirinin nasıl çalıştığı kısaca anlatılıyor.
- Mağaza hazırlığı belgeleri: docs/gizlilik.md (gizlilik politikası), docs/magaza.md (mağaza metinleri), docs/play-beyanlar.md (Play Console beyanları). Taslaktır.

## 1.7.4 (2026-12-09)
- Umre ve Hac rehberinde son öneri sadeleştirildi: "Bir hata ya da şüphe olursa kendinize göre karar vermeyin; bir din görevlisine sorun."

## 1.7.3 (2026-12-09)
- Konuşarak çevir (Çevir sekmesi): Türkçe, Arapça ya da İngilizce konuşun veya yazın; çeviri ekranda görünür ve sesli okunur. Karşılıklı konuşma modu: siz kendi dilinizde, karşınızdaki Arapça konuşur. Çeviri telefonda Google ML Kit ile yapılır, metin bir yere gönderilmez. Dil paketleri (Türkçe, Arapça; her biri ~30 MB) ilk kullanımda bir kez Wi-Fi ile indirilir, sonra internetsiz çalışır. Makine çevirisi uyarısı gösterilir.

## 1.7.2 (2026-12-09)
- Alarm sesi artık uygulama tarafından telefonun alarm ses kanalından çalınır: sessiz modda da duyulur, kendiliğinden kesilmez (en fazla 10 dakika). Bildirime dokununca ya da Sustur'a basınca susar (Samsung'un kısa bildirim baloncuğunda düğme görünmese de dokunmak yeter). Bunun için tam saat izni açık olmalı; kapalıysa eski yöntemle bildirim sesiyle çalar.

## 1.7.1 (2026-12-09)
- Zekât bilgilerinin altındaki kaynak notu kaldırıldı.

## 1.7.0 (2026-12-09)
- Umre rehberi (Umre ve Hac): adım adım Umre (hazırlık, mîkât ve ihram, ihram yasakları, Mescid-i Haram'a giriş, tavaf, tavaf namazı ve zemzem, sa'y, tıraş; Mekke'de kalırken, Medine ziyareti, kadınlar için notlar, sık yapılan hatalar). Her adımın duası Arapça, okunuş ve anlamıyla; dinlenir ve “Göster”le büyütülür. Diyanet açıklamaları esas alındı (Hanefî), metinler kontrol aşamasında.
- Hac rehberi (Umre ve Hac): adım adım Hac; hac türleri (ifrad, temettu, kıran), Terviye ve Mina, Arafat vakfesi, Müzdelife, bayramın 1. günü (taş, kurban, tıraş), ziyaret tavafı ve sa'y, Mina günleri ve üç cemre, veda tavafı, sağlık ve güvenlik. Gün gün özet ve her adımın duası.
- Tavaf ve sa'y tur sayacı (Umre ve Hac): büyük “turu bitirdim” düğmesi, 7 nokta, her turda titreşim; sa'yde turun yönü (Safa → Merve / Merve → Safa), tavafta istilâm ve remel hatırlatması; bitince sıradaki iş (tavaf namazı, sa'y, tıraş). Sayı telefonda saklanır, uygulama kapansa da kaybolmaz; sayaç açıkken ekran kararmaz (destekleyen telefonlarda). İnternetsiz çalışır.
- Hazırlık listesi: belgeler, ihram, sağlık, telefon ve hac için 27 madde; işaretler yalnızca telefonda saklanır.

## 1.6.11 (2026-12-09)
- Alarmlar artık susturana kadar çalar: telefonun alarm sesiyle, siz bildirimdeki Sustur'a basana ya da bildirime dokunana kadar (en fazla 10 dakika). Telefon sessizdeyken de alarm sesi duyulur. Telefon kapanıp açılınca alarmlar yeniden kurulur. Hatırlatmalar ekranında "Alarmı dene" düğmesi. Yeni izin istenmez.

## 1.6.10 (2026-12-09)
- Kısa sureler: Duhâ'dan Hümeze'ye 12 sure daha eklendi (Duhâ, İnşirâh, Tîn, Alak, Kadr, Beyyine, Zilzâl, Âdiyât, Kâria, Tekâsür, Asr, Hümeze); toplam 23 sure. Arapça metin yine kaynaktan birebir; okunuş ve kelime kelime anlam, meal yok. Metinler kontrol aşamasında.
- Derlemelerde Gradle önbelleği: Maven deposunun "çok fazla istek" hatası daha seyrek görülür.

## 1.6.9 (2026-12-09)
- Dualar (Rehber): Sübhâneke, Ettehiyyâtü, Allâhümme salli, Allâhümme bârik, Rabbenâ âtinâ, Rabbenağfirlî; yemek, yolculuk, abdest, evden çıkış, camiye giriş, uyku ve uyanma duaları. Arapça, okunuş ve anlam (ayet içeren dualarda anlam yok; ayet metni Kral Fahd metninden birebir). Göster, ezberden oku (kelime gizleme), Ezberledim ve tekrar programı. Metinler kontrol aşamasında; yeni dua content/dualar.json dosyasına eklenir.
- Deneme bildirimi: biri hemen, biri 1 dakika sonra gelir.
- Alarmlar, tam saat izni yoksa her kurulumda telefonun ayar ekranını açmaz (1.6.8'de alarm kurarken uygulama kapanmış gibi görünüyordu).
- Uygulamaya her dönüşte hatırlatma ve alarmlar yeniden kurulur; tam saat izni açılınca hepsi tam saatli olur.
- Test güvenliği: bütün kod dosyaları sözdizimi açısından denetlenir; sanal telefonda bildirim, alarm ve hatırlatmanın gerçekten geldiği denetlenir.

## 1.6.8 (2026-12-09)
- Kısa sureler (Rehber): Fâtiha ve Fîl'den Nâs'a 10 sure. Arapça metin Kral Fahd Kur'an Basım Kompleksi'nin Osmanlı hattı metninden birebir (testle denetlenir), Kur'an için tasarlanmış Amiri Quran yazı tipiyle. Okunuş ve kelime kelime anlam; meal yok. Metinler kontrol aşamasında.
- Ezber: kelimeye dokununca anlamı; 5 seviyede kelime gizleme; zincir yöntemi (1, 2, 1+2, 3, 1+2+3…) ve 3/5/10 tekrar sayacı; “Ezberledim” ile yeni/yakın/uzak tekrar programı (1, 3, 7, 14, 30, 60 gün). Tekrar günü gelen sureler listede ve Rehber'de görünür.

## 1.6.7 (2026-12-09)
- Hatırlatmalar ekranında bildirim durumu: bildirim izni, tam saat izni, kurulu hatırlatma ve alarm sayısı.
- “Deneme bildirimi” düğmesi: 10 saniye sonra bildirim gelir; bildirimlerin çalıştığı hemen görülür.
- Günlük hatırlatma, telefonda tam saat izni varsa tam saatinde kurulur (önce her zaman esnek kuruluyordu, telefon dakikalarca geciktirebiliyordu). İzin yoksa “Tam saat iznini aç” düğmesi.

## 1.6.6 (2026-12-09)
- Yaz-boz tahtası (Pratik): parmakla yazma ve çizme. Harf modu (28 harf, tek/başta/ortada/sonda biçimleri), kelime modu (açılan kelimeler), serbest çizim. Soluk rehber yazının üzerinden geçme ve “Ezberden yaz”. 6 renk, 3 kalınlık, silgi, geri al, temizle. “Bitti” ile kutlama ve sıradaki harf; yazılan resim paylaşılabilir.
- Harfler ekranında “Tahtada yaz” düğmesi.
- Yeni rozet: “Hattat adayı” (tahtada 10 yazı).

## 1.6.5 (2026-12-09)
- Umre ve Hac (Rehber): selamlaşma, yol ve yön, taksi, alışveriş, sağlık ve acil durum, otel cümleleri (Arapça, okunuş, Türkçe, dinleme); tabelalar, Arapça rakamlar, Umre ve Hac terimleri, telbiye, önemli numaralar. Metinler www/data/rehber/umre.json dosyasında, kontrol aşamasında.
- “Göster”: cümle ya da tabela tam ekran büyük yazıyla açılır, karşınızdakine gösterilir.
- “Benim kartım”: ad, otel, oda, kafile, telefonlar ve sağlık notu Arapça başlıklarla tam ekran kart olarak gösterilir; bilgiler yalnızca telefonda kalır.

## 1.6.4 (2026-12-09)
- Zekât ve fitre (Rehber): zekât nedir, kimler verir, nisap, kimlere verilir ve verilmez, ne zaman verilir, fitre, fidye (Diyanet kaynaklı; metinler www/data/rehber/zekat.json dosyasında, kontrol aşamasında).
- Zekât hesaplayıcı: altın (ayar, çeyrek, yarım, tam), para, döviz, ticaret malı, alacak; borçlar düşülür; nisap ve kırkta bir. Altın fiyatı elle girilir, internet gerekmez; değerler yalnızca telefonda kalır.

## 1.6.3 (2026-12-09)
- Namaz vakitleri (Rehber): 81 il, Mekke ve Medine; internetsiz, Diyanet yöntemiyle hesap. Sıradaki vakit ve kalan süre, yarının vakitleri. Hesap: adhan kütüphanesi (MIT lisansı, js/vendor/adhan-LICENSE.txt).

## 1.6.2 (2026-12-09)
- Yeni sekme düzeni: Ana sayfa · Dersler · Pratik · Çevir · Rehber. Ayarlar sağ üstteki dişli simgesinde.
- Öğrenme amacı listesi genişledi (13 amaç: Umre/Hac, Kur'an, okul/sınav, turizm, sağlık, ticaret, komşu, seyahat, Arap ülkesinde yaşam, aile, çocuğa öğretme, iş, merak). Birden fazla seçilebilir; seçime göre konuşma tarzı önerilir.
- Rehber bölümü: Hatırlatmalar ve alarmlar açık; Namaz vakitleri, Umre ve Hac, Zekât ve fitre, Kısa sureler "Yakında".
- Günlük çalışma hatırlatması: seçtiğiniz saatte adınızla bildirim; o gün çalıştıysanız gelmez.
- Alarmlar: ad, saat ve günleri seçerek haftalık tekrarlanan alarm kurma, açma/kapama, silme (en çok 20).

## 1.6.1 (2026-12-09)
- Yeni görünüm: arka planda hafif Arapça geometrik desen, gölgeli kartlar, yumuşak ekran geçişleri, altın ve zümrüt düğmeler. Açık, koyu ya da otomatik tema seçilebilir.
- Doğru cevapta şık "zıplar", yanlışta hafifçe sallanır; kısa ses ve titreşim (Ayarlar'dan kapatılabilir). Ders geçince, rozet ve hedefte konfeti.
- Ana sayfadaki sayılar yükselerek görünür. Telefonda "hareketi azalt" açıksa animasyonlar kapanır.
- Paylaşım kartı: rozet, haftalık hedef, seviye atlama ve seri için adınızla şık bir görsel; WhatsApp ve Instagram'a paylaşılabilir.
- Yazı boyutu: Normal, Büyük, Çok büyük.
- Yazı tipleri uygulamanın içinde (internetsiz de aynı görünüm, Google'a istek gitmez).
- Telefonda Arapça ses yoksa ana sayfada "Arapça sesi yükle" uyarısı; ayda bir "İlerlemenizi yedekleyin" hatırlatması.
- Eski Android WebView'li telefonlarda boş ekran yerine "WebView'i güncelleyin" yönlendirmesi; renkler eski WebView'lerde de doğru görünür.

## 1.6.0 (2026-12-09)
- Tanışma ekranı (ilk açılış): ad, öğrenme amacı (Umre/Hac, seyahat, iş, Kur'an'a giriş, merak), günlük hedef ve haftada kaç gün. Ad yalnızca telefonda saklanır, Ayarlar > Profil'den değiştirilir.
- Kişiye özel tebrik: "Tebrikler Murat! Ders geçildi.", "Merhaba Murat!", amaca göre teşvik cümlesi.
- Hedef tutturunca kutlama penceresi; haftalık hedef tutunca +20 puan ve 1 seri koruma hakkı (en çok 2). Bir gün çalışılamazsa hak kullanılır, seri bozulmaz.
- 17 rozet (ilk ders, seri, hedef, kelime sayısı, seviye bitirme...). Rapor ekranında "Rozetlerim".
- Seri artık uygulamayı açmakla değil, soru cevaplamakla sayılır.
- Çevir: açılmamış kelime ve cümleler kilitli görünür ("23. derste sizi bekliyor"); günde 3 bakma hakkı, günlük hedef tutunca +2.
- Eşleştirme oyunu: 5 ders geçince açılır; Arapça ile Türkçesini eşleştirin, hatasız bitirene +5 puan.
- Kayıt biçimi 5: eski kullanıcılar tanışma ekranını görmez, ilerleme korunur.

## 1.5.2 (2026-12-09)
- Keşif duygusu: Sözlük, Konuşma, Alıştırma, günün kelimeleri ve günlük test yalnızca açılmış derslerin içeriğini gösterir. Kalanlar "🔒 N kelime daha", "🔒 N konu daha" diye sayılır. Yanlış şıklar da açılmış kelimelerden seçilir. Çevir yine bütün kelime ve cümlelerde arar.

## 1.5.1 (2026-12-09)
- Dersler ekranı artık her şeyi baştan göstermez: yalnızca şu anki seviyenin açılmış dersleri görünür; sıradaki 2 ders "? ? ?" olarak kilitli durur, kalanlar "N gizli ders daha" diye sayılır. Sonraki seviyeler kilitli kart olarak görünür, içindeki dersler seviye açılınca ortaya çıkar. Bitirilen seviyeler kapalı özet olarak durur, istenirse tekrar için açılır.
- Seviyenin son dersi geçilince "Tebrikler! … seviyesinin kapısı açıldı" kutlaması.
- Sanal telefon testi her sürümü önceki yayının üstüne kurar ve verilerin korunduğunu denetler.

## 1.5.0 (2026-12-09)
- Aralıklı tekrar: öğrenilen her kelime 1, 3, 7, 14, 30 ve 60 gün sonra yeniden sorulur. Doğru cevap aralığı uzatır, yanlış cevap başa döndürür.
- Ana sayfada "Bugünün tekrarı": vakti gelen ve yanlış yapılan kelimeler (en çok 15 soru).
- Yeni "Rapor ve takvim" ekranı: haftalık puan grafiği, çalışılan gün, doğruluk oranı, yeni kelime ve ders sayısı; önümüzdeki 7 günün tekrar takvimi; kelimelerin durumu (yeni, öğreniliyor, kalıcı); son 5 haftanın çalışma takvimi; zorlanılan kelimeler.
- Kayıt biçimi 4: daha önce öğrenilen kelimeler tekrar sistemine eklenir. Eski ilerleme korunur ve önce yedeklenir.
- "İlerlemeyi sıfırla" artık dersleri, puanları ve tekrar takvimini de siler; seviye korunur.

## 1.4.0 (2026-12-09)
- Yeni "Dersler": Başlangıç, Orta ve İleri seviyede 49 ders. Dersler sırayla açılır. Her derste önce kelimeler ya da cümleler dinlenir, sonra en çok 12 soruluk alıştırma yapılır. %80 ile geçilir; 1-3 yıldız alınır.
- Seviye sınavı: ilk açılışta 15 soru (her seviyeden 5). "Bilmiyorum" seçeneği var. Sonuca göre uygun seviyenin ilk dersi açılır; alt seviyeler tekrar için açık kalır. Dersler ekranından tekrar yapılabilir.
- Günlük hedef ve puan: doğru cevap 2, geçilen ders 10 puan. Hedef Ayarlar'dan seçilir (10, 20, 40).
- Ana sayfada "Sıradaki ders" düğmesi, toplam puan ve günlük hedef çubuğu.
- Alt menü: Dersler sekmesinde Dersler, Sözlük, Harfler, Konuşma.
- Kayıt biçimi 3: eski ilerleme korunur, güncellemeden önce otomatik yedeklenir.

## 1.3.0 (2026-12-09)
- Sözlük 264 kelimeye çıktı (21 kategori); 199 kelimede resim var.
- Yeni "Çevir" bölümü: Türkçe (ya da Arapça) yazın, uygulamadaki kelime ve cümlelerden Arapçasını, okunuşunu görün ve dinleyin. Türkçe harfsiz yazım da bulunur (tesekkur → teşekkür).
- Yeni "Alıştırma" bölümü: Dinle → Türkçesini seç, Türkçe gör → Arapçasını seç, Arapça gör → Türkçesini seç, Resme bak → Arapçasını seç, Yaz (Arapça ekran klavyesi), Cümle dinle, Türkçe cümle → Arapçası, Karışık. Kategori seçilebilir.
- Alt menü yeni düzen: Ana sayfa · Öğren (Kelimeler/Harfler/Cümleler) · Alıştırma · Çevir · Ayarlar.
- Her soruda cevaptan sonra doğru kelime okunuşu ve ses düğmesiyle gösterilir.
- DÜZELTME: Ayarlar'da ses listesi yenilenirken oluşabilecek hata giderildi.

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
