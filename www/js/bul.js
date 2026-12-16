// Ana sayfa araması: uygulamanın bütün bölümlerinde arar, tıklanınca ilgili yere götürür.
// DOM'a dokunmaz; Node testlerinde de kullanılır.
// Kilitli derslerin adları ve açılmamış kelimelerin Arapçası burada gösterilmez:
// kelime ve cümle sonuçları Çevir'e götürür (orada bakma hakkı kuralı geçerlidir).

import { normTr } from './search.js';
import { normAr } from './util.js';

/** Sabit sayfalar: başlık, simge, açıklama, gidilecek ekran, ek arama kelimeleri. */
export const PAGES = [
  ['Dersler', '📚', 'Seviyeye göre dersler', 'dersler', 'ders seviye kurs ogren'],
  ['Seviye sınavı', '🎯', 'Seviyenizi belirleyin', 'dersler', 'sinav seviye test yerlestirme'],
  ['Sözlük', '📖', 'Açtığınız kelimeler', 'kelimeler', 'kelime sozluk lugat'],
  ['Harfler', '🔤', 'Arap alfabesi, hareke, hece, okuma', 'harfler', 'alfabe harf hareke hece okuma elif be birlesik yazi'],
  ['Konuşma pratiği', '🗣️', 'Cümleleri dinleyip söyleyin', 'cumleler', 'konusma telaffuz mikrofon cumle soyle'],
  ['Dilbilgisi', '🧱', 'Temel kurallar ve alıştırmalar', 'dilbilgisi', 'gramer kural dilbilgisi nahiv sarf fiil zamir'],
  ['Pratik', '✏️', 'Kelime ve cümle alıştırmaları', 'alistirma', 'alistirma pratik test soru tekrar'],
  ['Yaz-boz tahtası', '✏️', 'Parmağınızla yazın', 'tahta', 'tahta yazi yaz boz ciz kalem'],
  ['Çevir', '🔁', 'Türkçe yazın, Arapçasını bulun', 'cevir', 'cevir ceviri tercume anlam'],
  ['Konuşarak çevir', '🎙️', 'Söyleyin, çevirsin', 'dinle', 'konusarak sesli ceviri tercuman'],
  ['Defterim', '📒', 'Kaydettiğiniz çeviriler', 'defter', 'defter not kayit kaydet'],
  ['Rehber', '🧭', 'Dersler dışındaki bilgiler', 'rehber', 'rehber'],
  ['Namaz vakitleri', '🕌', 'Şehrinize göre vakitler', 'vakit', 'namaz vakit vakti ezan imsak sabah ogle ikindi aksam yatsi kible'],
  ['Umre ve Hac', '🕋', 'Adım adım rehber', 'umre', 'umre hac tavaf say ihram mekke medine kabe'],
  ['Zekât ve fitre', '💰', 'Zekât hesaplama', 'zekat', 'zekat fitre sadaka hesap nisap'],
  ['Sureler', '📖', 'Kelime kelime anlam ve ezber', 'sureler', 'sure kuran ezber hafiz ayet'],
  ['Kur\'an okuma yolu', '📖', 'Kur\'an okumaya başlangıç: Mushaf işaretleri, sure sırası', 'kuranoku', 'kuran kur an okuma ogren baslangic mushaf isaret med vasil elif durak secde kucuk elif tecvid'],
  ['Dualar', '🤲', 'Namaz ve günlük dualar', 'dualar', 'dua namaz yemek yolculuk abdest kunut vitir tesbihat tesbih zikir hatim'],
  ['Hatırlatmalar ve alarmlar', '⏰', 'Çalışma hatırlatması, alarm', 'hatirlat', 'hatirlatma alarm bildirim saat uyari'],
  ['Rapor ve rozetler', '📅', 'Haftalık rapor, takvim, rozetler', 'rapor', 'rapor rozet takvim istatistik basari seri'],
  ['Ayarlar', '⚙️', 'Görünüm, ses, yedekleme', 'ayarlar', 'ayar ayarlar tema koyu yazi boyutu ses yedek yedekleme geri yukle hata']
].map(([t, i, s, go, k]) => ({ type: 'Sayfa', t, i, s, go, k }));

/**
 * Arama dizini. o.lessonOpen(id) / o.topicOpen(id): ders ya da konu açık mı (kilitliler dizine girmez).
 * Her kayıt: { type, t (başlık), i (simge), s (alt yazı), k (arama metni), ar?, go, set?, el? }
 */
export function index(data, o = {}) {
  const out = PAGES.map(p => Object.assign({}, p, { k: normTr(p.t + ' ' + p.s + ' ' + p.k) }));
  const add = x => out.push(Object.assign(x, { k: normTr(x.t + ' ' + (x.s || '') + ' ' + (x.k || '')) }));
  if (data.sureler) for (const s of data.sureler.surahs)
    add({ type: 'Sure', t: s.tr + ' suresi', i: '📖', s: (s.type ? s.type + ' · ' : '') + s.ayahs.length + ' ayet', ar: s.name, go: 'sure', set: { sure: s.n } });
  if (data.dualar) for (const c of data.dualar.cats) add({ type: 'Dua bölümü', t: c.title, i: c.icon || '🤲', s: c.items.length + ' dua', go: 'dualar', set: { dc: c.id } });
  if (data.dualar) for (const c of data.dualar.cats) for (const d of c.items)
    add({ type: 'Dua', t: d.title, i: c.icon || '🤲', s: c.title + (d.when ? ' · ' + d.when : ''), go: 'dualar', set: { dc: c.id }, el: 'dua-' + d.id });
  if (data.gram) for (const g of data.gram.topics)
    add({ type: 'Dilbilgisi', t: g.title, i: g.icon || '🧱', s: g.desc, go: 'dilbilgisi', set: { gt: g.id, gq: null, gp: null, gok: 0 } });
  if (data.letters) data.letters.forEach((l, i) =>
    add({ type: 'Harf', t: l.tr + ' harfi', i: '🔤', s: l.sound, ar: l.ch, go: 'harfler', set: { letter: i, hm: 'harf' } }));
  if (data.course && o.lessonOpen) data.course.lessons.forEach((l, i) => {
    if (o.lessonOpen(l.id)) add({ type: 'Ders', t: (i + 1) + '. ders: ' + l.title, i: '📚', s: 'Ders', go: 'ders', set: { lesson: l.id } });
  });
  if (data.topics && o.topicOpen) for (const tp of data.topics.filter(x => o.topicOpen(x.id)))
    add({ type: 'Konuşma', t: tp.title + ' cümleleri', i: '🗣️', s: 'Konuşma pratiği', go: 'cumleler', set: { topic: tp.id }, topic: tp.id });
  // Kelime ve cümleler: yalnızca Türkçesi; Arapçası Çevir'de (bakma hakkıyla) görünür.
  if (data.words) for (const w of data.words) add({ type: 'Kelime', t: w.tr, i: '🔁', s: 'Çevir’de Arapçasını görün', go: 'cevir', set: { tq: w.tr }, low: true });
  if (data.topics) for (const tp of data.topics) for (const it of tp.items)
    add({ type: 'Cümle', t: it.tr, i: '🔁', s: 'Çevir’de Arapçasını görün', go: 'cevir', set: { tq: it.tr }, low: true });
  return out;
}

const isAr = s => /[؀-ۿ]/.test(s);

function score(q, qt, k) {
  if (!k) return 0;
  if (k === q) return 100;
  const ws = k.split(' ');
  if (q.length < 3) return ws.includes(q) ? 70 : 0;   // çok kısa aramada yalnızca tam kelime ("su" "suresi"ni bulmasın)
  if (k.startsWith(q)) return 85;
  if ((' ' + k).includes(' ' + q)) return 70;
  if (k.includes(q)) return 50;
  const hit = qt.filter(t => t.length >= 3 && ws.some(w => w.startsWith(t)));
  return hit.length === qt.length ? 40 : 0;
}

/** Arar. Dönüş: en iyi eşleşenler. Kelime/cümle sonuçları en fazla 5; tam eşleşen kelime öne geçer, öbürleri sona. */
export function find(list, query, limit = 12) {
  const raw = String(query || '').trim();
  if (!raw) return [];
  let sc;
  if (isAr(raw)) {
    const q = normAr(raw).join(' ');
    if (!q) return [];
    sc = x => { if (!x.ar) return 0; const a = normAr(x.ar).join(' '); return a === q ? 100 : a.includes(q) ? 60 : 0; };
  } else {
    const q = normTr(raw), qt = q.split(' ').filter(Boolean);
    if (!q) return [];
    sc = x => { const t = score(q, qt, normTr(x.t)); return x.low ? t : Math.max(t ? t + 5 : 0, score(q, qt, x.k)); };
  }
  const rank = x => x.low ? (x.s >= 100 ? x.s + 10 : x.s - 60) : x.s;
  const hits = list.map(x => ({ x, s: sc(x) })).filter(h => h.s > 0).map(h => Object.assign(h, { r: rank({ low: h.x.low, s: h.s }) }))
    .sort((a, b) => b.r - a.r || a.x.t.length - b.x.t.length);
  let nLow = 0, nMain = 0;
  return hits.filter(h => h.x.low ? nLow++ < 5 : nMain++ < limit).map(h => h.x);
}
