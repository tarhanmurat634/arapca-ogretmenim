# İngilizce Öğretmenim — Plan

Karar: **Tamamen ayrı yeni depo.** Arapça Öğretmenim'in kodu başlangıç olarak kopyalanır, sonra iki
uygulama bağımsız gelişir.

**Durum:** Depo `tarhanmurat634/ingilizce-ogretmenim` (gizli) açıldı, **0.1.0** gönderildi. Bundan sonraki
plan o deponun `YOL_HARITASI.md` dosyasında tutulur; bu dosya ilk kararın kaydıdır.

## Neden ayrı depo, bedeli ne?
- **Artısı:** İki uygulama birbirini bozmaz; İngilizce kendi hızında, kendi sürüm numarasıyla ilerler.
  Arapçaya özgü bölümler (harfler, sureler, namaz, zekât, umre, dualar) İngilizcede hiç bulunmaz.
- **Bedeli:** Ortak kodda (test motoru, tekrar, ödül, hatırlatma, ses) bulunan bir hata **iki depoda
  ayrı ayrı** düzeltilir. Bunu kolaylaştırmak için ortak dosyalar aşağıda listelendi; bu dosyalarda
  yapılan düzeltmeler CHANGELOG'da "Ortak:" diye işaretlenir ki öbür depoya da taşınsın.

## Kararınızı bekleyen noktalar (kodlamadan önce)
| Konu | Öneri | Not |
|---|---|---|
| Depo adı | `ingilizce-ogretmenim` (gizli) | |
| Paket adı | `com.ingilizceogretmenim.app` | **Play'e ilk yüklemeden sonra değiştirilemez** |
| Uygulama adı | İngilizce Öğretmenim — "Konuşarak İngilizce öğren." | |
| Varsayılan aksan | Amerikan; ayarlardan İngiliz | Arapçadaki Fasih/Mısır/Şam düğmesinin yerini alır |
| Renk ve logo | Lacivert + kırmızı vurgu (yeşil-altından ayrışsın) | Yeni simge ve açılış görselleri gerekir |
| Hedef kitle | Yetişkin + lise/üniversite | Çocuk modu sonraya |

## Kodun ayrılması
**Olduğu gibi alınacak ortak dosyalar** (DOM'suz ve testli; dil bilmezler):
`quiz.js`, `srs.js`, `course.js`, `rewards.js`, `reminders.js`, `notify.js`, `fx.js`, `share.js`,
`search.js`, `state.js` (kayıt anahtarı değişir, aşağıya bakın), `util.js` (Arapça sadeleştirme hariç).

**Uyarlanacak dosyalar:**
| Dosya | Değişiklik |
|---|---|
| `speech.js` | Diller `ar-*` → `en-US` / `en-GB`; ses listesi ve tanı ekranı İngilizce seslere göre |
| `util.js` | `normAr` yerine `normEn`: küçük harf, kesme işareti (don't = dont), noktalama; telaffuz puanı aynı mantıkla |
| `views.js` | `STYLES` = `{ us: 'Amerikan', uk: 'İngiliz' }`; "Harfler" sekmesi yerine **"Sesler"** (Türkçede olmayan sesler); Rehber içeriği yenilenir |
| `state.js` | Kayıt anahtarı `io.v1`, `SCHEMA` 1'den başlar (yeni uygulama, eski göçler silinir) |
| `index.html`, `manifest`, `capacitor.config.json` | Ad, renk, paket adı; Arapça yazı tipleri kaldırılır, yalnız Figtree kalır |
| `.github/workflows/*` | Dosya adları `ingilizce-ogretmenim-*`, yeni imza anahtarı (Arapçanınkiyle **aynı olmamalı**) |
| `tests/*` | Arapçaya özgü testler (sureler, vakit, zekât) silinir; veri testi yeni biçime göre yazılır |

**Alınmayacaklar:** `prayer.js`, `zekat.js`, `ezber.js`, `board.js` (sonra harf/kelime yazma için
geri gelebilir), `vendor/adhan.js`, `data/letters.json`, `data/cities.json`, `data/rehber/*`,
`content/`, `scripts/sureler.mjs`, Arapça yazı tipleri, `quran-json` ve `adhan` paketleri.

## Veri biçimi
Arapçadaki `fasih/eg/lev` yerine `us/uk`. `tl`, Türkçe harflerle okunuştur (IPA yerine; isteyen için
ayrıca `ipa` alanı eklenebilir). İngiliz söylenişi Amerikandan farklı değilse `uk` yazılmaz.
```json
{"id":"merhaba","tr":"merhaba","cat":"Selam","img":"👋","us":{"en":"hello","tl":"helou"}}
{"id":"su","tr":"su","cat":"Yemek","us":{"en":"water","tl":"vâdır"},"uk":{"en":"water","tl":"voota"}}
{"id":"asansor","tr":"asansör","cat":"Şehir","us":{"en":"elevator","tl":"elıveytır"},"uk":{"en":"lift","tl":"lift"}}
```
`lessons.json` ve `topics.json` aynı yapıda kalır; böylece ders, test ve tekrar motoru değişmeden çalışır.

## İçerik: Türkçe konuşanlara özel İngilizce
Arapçadaki "Türkçeden köprü" yöntemi burada da kullanılır: Türkçede zaten olan İngilizce/Fransızca
kökenli kelimelerle başlanır (taksi, otel, futbol, internet, televizyon) ve **sahte dostlar** ayrıca
öğretilir (sympathetic ≠ sempatik, actually ≠ aktüel, sensible ≠ hassas).

Türk öğrencinin zorlandığı noktalar dersin içine yerleşir:
- **Sesler:** th (think / this), w–v ayrımı, kısa–uzun ünlü (ship / sheep), kelime sonundaki
  sessizler, vurgu. "Sesler" sekmesi bunları dinle–söyle–karşılaştır biçiminde öğretir.
- **Dilbilgisi:** a / an / the (Türkçede yok), cümle sırası (Özne–Yüklem–Nesne), he / she / it,
  to be, present perfect, edatlar (in / on / at), soru yapısı (do / does).

Seviyeler (CEFR'e bağlı, seviye sınavıyla başlar):
| Seviye | İlk sürümdeki hedef | Konular |
|---|---|---|
| Başlangıç (A1) | ~150 kelime, 15 ders | selamlaşma, sayılar, aile, renkler, yemek, saat, to be |
| Orta (A2) | ~150 kelime, 15 ders | alışveriş, yol sorma, otel, iş, geçmiş zaman, sık fiiller |
| İleri (B1) | ~100 kelime, 10 ders | duygular, sağlık, telefon, iş görüşmesi, present perfect |

**Rehber sekmesi (Arapçadaki umre/zekât yerine):** Yurt dışı yolculuğu (havalimanı, otel, restoran,
"Göster" kartı aynen kullanılır), iş İngilizcesi (e-posta kalıpları, toplantı), düzensiz fiiller tablosu,
sınav hazırlığı (YDS/YÖKDİL) — sonuncusu kullanıcı istedikçe.

İçerik yayından önce **ana dili İngilizce olan ya da İngilizce öğretmeni olan biri** tarafından kontrol
edilir (`"reviewed": true`).

## Sürüm sırası
| Sürüm | İçerik |
|---|---|
| 0.1 ✅ | Yeni depo, kod kopyası, Arapçaya özgü her şeyin çıkarılması, ad/paket/renk, testler yeşil, APK derleniyor |
| 0.2 | `speech.js` ve `normEn`: İngilizce okuma ve telaffuz puanı **gerçek telefonda** denenir |
| 0.3 | Başlangıç (A1) içeriği: kelimeler, konuşma cümleleri, 15 ders, seviye sınavı |
| 0.4 | Sesler sekmesi (th, w/v, kısa–uzun ünlü), sahte dostlar |
| 0.5 | Orta ve İleri içerik, Rehber: yolculuk |
| 1.0 | Logo ve mağaza görselleri, gizlilik politikası, Google Play kapalı test (onayınızla) |

## Bu depoda değişen
Yalnızca bu plan dosyası ve YOL_HARITASI'ndaki "Öğretmenim ailesi" satırı. Arapça uygulamanın koduna
dokunulmadı.
