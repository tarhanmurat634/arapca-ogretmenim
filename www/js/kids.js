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
  if (!o || typeof o !== 'object') o = { v: 1, macera: legacy && typeof legacy === 'object' ? Object.assign({}, legacy) : {} };
  if (!o.macera || typeof o.macera !== 'object') o.macera = {};
  o.v = 1;
  return o;
}
