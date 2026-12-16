// Kur'an okuma yolu: giriş sorusu, basamaklar, Mushaf işaretleri.
// Harf öğretimi burada yapılmaz (Harfler bölümüne bağlanır). Kur'an metni burada yazılmaz:
// örnekler sureler.json'daki metinden yer bilgisiyle (sure, ayet, kelime sırası) birebir alınır.
// Telefon sesi kullanılmaz; ses yalnızca hoca kaydıdır. Hesaplar DOM'suz ve testli.

/** Giriş sorusunun cevapları */
export const SEVIYE = [['bas', 'Hiç okuyamıyorum'], ['harf', 'Harfleri biliyorum, zorlanıyorum'], ['okur', 'Okuyorum, ezber yapacağım']];

/** Okuma yolu kaydını yalnızca okur (ekranlar için; S'yi değiştirmez). */
export const get = S => { const o = (S && S.okuma) || {}; return { sev: o.sev || '', harf: !!o.harf, done: o.done || {} }; };
/** Kullanıcının okuma yolu kaydı (profil başına); yoksa oluşturur. Değiştiren işlemler için. */
export const st = S => {
  if (!S.okuma || typeof S.okuma !== 'object') S.okuma = { sev: '', harf: false, done: {} };
  if (!S.okuma.done) S.okuma.done = {};
  return S.okuma;
};

/** Giriş sorusunu cevaplar. 'harf' cevabı harfleri bilindi sayar. */
export function setSev(S, sev) {
  if (!SEVIYE.some(([k]) => k === sev)) return st(S);
  const o = st(S); o.sev = sev; if (sev === 'harf' || sev === 'okur') o.harf = true;
  return o;
}

/** Bir Mushaf işaretini “anladım” olarak işaretler (ya da geri alır). */
export function toggleDone(S, id, day) {
  const o = st(S); if (o.done[id]) delete o.done[id]; else o.done[id] = day; return o;
}

/** Mushaf işaretlerinde ilerleme */
export const progress = (S, d) => { const o = get(S), all = (d && d.isaretler) || []; return { done: all.filter(t => o.done[t.id]).length, all: all.length }; };

/** Sıradaki konu (yoksa null) */
export const next = (d, id) => { const L = (d && d.isaretler) || [], i = L.findIndex(t => t.id === id); return i >= 0 && i + 1 < L.length ? L[i + 1] : null; };
export const byId = (d, id) => ((d && d.isaretler) || []).find(t => t.id === id) || null;

/**
 * Örneğin kelimesini Kur'an metninden alır ve renklendirilecek parçaya böler.
 * Dönüş: { ayah, words, k, word, parts: [önce, vurgu, sonra] } ya da metin bulunamazsa null.
 * parts birleşince word'ün kendisidir; metin değişmez.
 */
export function example(sureler, o) {
  const s = sureler && sureler.surahs.find(x => x.n === o.s), ayah = s && s.ayahs[o.a - 1];
  if (!ayah) return null;
  const words = ayah.ar.split(' '), k = o.k < 0 ? words.length + o.k : o.k, word = words[k];
  if (word == null) return null;
  const i = word.indexOf(o.vurgu);
  if (i < 0) return null;
  return { ayah, words, k, word, parts: [word.slice(0, i), o.vurgu, word.slice(i + o.vurgu.length)], sure: s };
}

/** Tek başına duran hareke ya da işaretin görünmesi için önüne uzatma çizgisi (ـ) koyar. Yalnızca gösterim içindir. */
export const lone = s => String(s).split(' ').map(p => /^\p{Mn}/u.test(p) ? 'ـ' + p : p).join(' ');

/** Hoca kaydı dosyası (yoksa null) */
export const sesOf = (d, id) => (d && d.ses && d.ses[id]) || null;
