// Çocuk köşesi: "Bas konuş" oyunu. Resmi gör, dinle, büyük düğmeye bas ve söyle; doğru söyleyince yıldız.
// DOM'suz, testli. Ekran ve olaylar kids-ui.js'te.

import { shuffle, scoreSpeech } from './util.js';

export const ROUND = 8;      // Bir turdaki resim sayısı
export const PASS_PCT = 50;  // Bu oranda kelime anlaşılırsa yıldız
export const TRIES = 3;      // Bu kadar denemeden sonra "Sıradaki" düğmesi öne çıkar

/**
 * Tur için resimli kelimeler seçer. Önce açılmış kelimeler; yetmezse diğer resimli kelimeler eklenir.
 * Aynı Türkçe anlam iki kez gelmez.
 */
export function pick(words, openIds, n = ROUND, rand = Math.random) {
  const pics = words.filter(w => w.img);
  const open = shuffle(pics.filter(w => openIds && openIds.has(w.id)), rand);
  const rest = shuffle(pics.filter(w => !(openIds && openIds.has(w.id))), rand);
  const out = [], seen = new Set();
  for (const w of open.concat(rest)) {
    if (seen.has(w.tr)) continue;
    seen.add(w.tr); out.push(w.id);
    if (out.length === n) break;
  }
  return out;
}

/**
 * Söylenen doğru mu? Seçili tarz ve Fasih karşılığı kabul edilir (çocuk hangisini duyduysa).
 * Dönüş: { ok, pct, heard }
 */
export function judge(targets, alts) {
  let best = { pct: -1, heard: '' };
  for (const t of [...new Set(targets.filter(Boolean))]) {
    const r = scoreSpeech(t, alts);
    if (r.pct > best.pct) best = { pct: r.pct, heard: r.heard };
  }
  return { ok: best.pct >= PASS_PCT, pct: Math.max(0, best.pct), heard: best.heard };
}

export const PRAISE = ['Aferin!', 'Süpersin!', 'Harika!', 'Bravo!', 'Maşallah!', 'Çok güzel!'];
export const TRY = ['Bir daha dene!', 'Az kaldı!', 'Önce dinle, sonra söyle!'];

/** Tur sonunda yıldıza göre mesaj. */
export function finale(stars, n) {
  if (stars === n) return 'Hepsini bildin! Sen bir yıldızsın! 🌟';
  if (stars >= n / 2) return 'Çok iyi gidiyorsun! 👏';
  return 'Güzel başladın, yine oynayalım! 💪';
}

/* ---------- Macera: istasyon istasyon ilerleyen harita ---------- */

/** Bir istasyonun yıldızı (bitirilince en az 1, çocuk her zaman ilerler). */
export function stationStars(got, n) {
  if (!n) return 0;
  const r = got / n;
  return r >= 0.8 ? 3 : r >= 0.5 ? 2 : 1;
}

/** Açık istasyon sayısı: bitirilenler ve sıradaki bir istasyon. */
export function openCount(stations, prog) {
  let i = 0;
  while (i < stations.length && prog && prog[stations[i].id] > 0) i++;
  return Math.min(stations.length, i + 1);
}

/** İstasyonun kelimeleri. Karışık istasyonda önceki istasyonlardan rastgele seçilir. */
export function stationWords(st, stations, rand = Math.random) {
  if (!st.mix) return st.words.slice();
  const before = stations.slice(0, stations.indexOf(st)).flatMap(x => x.words || []);
  return shuffle([...new Set(before)], rand).slice(0, st.mix);
}

/** Yolculuk mesajı: yanlışta ne denecek, kaç deneme sonra geçilecek. */
export const MACERA_TRIES = 3;
export const AGAIN = ['Bir daha dinle, sonra tekrar et! 👂', 'Az kaldı! Dinle ve tekrar et.'];
export const MOVE_ON = 'Sorun değil, sıradakine geçiyoruz! 🚀';

/* ---------- Ayrı kayıt: çocuk köşesi uygulamanın ana kaydına (ao.v1) karışmaz ---------- */
export const STORE_KEY = 'ao.cocuk.v1';

/**
 * Kendi kaydını okur. Kayıt yoksa 1.10.0'da ana kayda yazılmış macera yıldızları (legacy) bir kez buraya alınır.
 * Saf fonksiyon: raw = localStorage'daki metin (ya da null), legacy = eski S.macera.
 */
export function readStore(raw, legacy) {
  let o = null;
  try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
  if (!o || typeof o !== 'object') o = { v: 1, dua: {}, macera: legacy && typeof legacy === 'object' ? Object.assign({}, legacy) : {} };
  if (!o.macera || typeof o.macera !== 'object') o.macera = {};
  if (!o.dua || typeof o.dua !== 'object') o.dua = {};
  o.v = 1;
  return o;
}

/* ---------- Dua ve sure bahçesi ---------- */

/** Çocuk sesi: telefonun sesi inceltilmiş tonla ve yavaş. Yalnızca ayet içermeyen dualarda kullanılır. */
export const CHILD_VOICE = { pitch: 1.6, rate: 0.8 };

/** Kur'an için telefonun yapay sesi kullanılmaz: ayet içeren dua sesli okunmaz. */
export const speakable = dua => !!dua && Array.isArray(dua.parts) && !dua.parts.some(p => p.q);

/** Kur'an yazısındaki (Osmanlı hattı) okuma işaretlerini temizler; karşılaştırma içindir, gösterilmez. */
export const stripQ = s => String(s).replace(/[\u06D6-\u06ED\u08D3-\u08FF]/g, '').replace(/\u0671/g, '\u0627');

/** Çocuğun okuduğu ayet ya da dua parçası doğru mu? (cümlenin en az yarısı anlaşılmalı) */
export const judgeRecite = (ar, alts) => judge([stripQ(ar)], alts);

/** Bir dua ya da surenin adımları: sure için ayetler, dua için parçalar. */
export function steps(item) {
  if (item.kind === 'sure') return item.surah.ayahs.map(a => ({ ar: a.ar, tl: a.tl, q: true }));
  return item.dua.parts.map(p => ({ ar: p.ar, q: !!p.q }));
}

/** Bahçedeki bir öğenin kayıt anahtarı. */
export const itemKey = it => it.kind === 'sure' ? 's' + it.surah.n : 'd:' + it.dua.id;

/**
 * cocuk-dua.json gruplarını uygulamadaki sure ve dua verisiyle eşleştirir.
 * Bulunamayan öğe atlanır (veri değişirse çocuk köşesi bozulmaz).
 */
export function garden(cfg, sureler, dualar) {
  const sById = new Map(((sureler && sureler.surahs) || []).map(s => [s.n, s]));
  const dById = new Map(((dualar && dualar.cats) || []).flatMap(c => c.items).map(d => [d.id, d]));
  return ((cfg && cfg.groups) || []).map(g => ({
    id: g.id, title: g.title, icon: g.icon,
    items: g.items.map(x => x.n ? (sById.has(x.n) ? { kind: 'sure', icon: x.icon, about: x.about, surah: sById.get(x.n) } : null)
      : (dById.has(x.dua) ? { kind: 'dua', icon: x.icon, about: x.about, dua: dById.get(x.dua) } : null)).filter(Boolean)
  })).filter(g => g.items.length);
}
