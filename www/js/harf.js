// Harf okuma: harekeler, hece tablosu, Türkçe okunuş, kelimeyi harflerine ayırma, okuma alıştırması.
// Okunuş, uygulamanın sözlüğündeki yazımla aynı kurala uyar: ince harfte e/i/u, kalın harfte a/ı/u, uzunda â/î/û.

export const FETHA = 'َ', KESRA = 'ِ', DAMMA = 'ُ', SUKUN = 'ْ', SEDDE = 'ّ';
export const TEN_F = 'ً', TEN_D = 'ٌ', TEN_K = 'ٍ';
const MARKS = /[ً-ْٰ]/g;

/** Harfin Latin karşılığı (elif ve ayn sessiz gösterilir) */
const CONS = { 'ا': '', 'أ': '', 'إ': '', 'ب': 'b', 'ت': 't', 'ث': 's', 'ج': 'c', 'ح': 'h', 'خ': 'h', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'ş', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': '', 'غ': 'ğ', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'v', 'ي': 'y' };
/** Üstünü "a" ile okunan harfler (kalın ve boğaz harfleri) */
const THICK_A = 'حخرصضطظعغق';
/** Esresi "ı" ile okunan kalın harfler */
const THICK_I = 'خصضطظغق';

/** Bir harfin harekeli okunuşu. v: 'e' (üstün), 'i' (esre), 'u' (ötre); uzun: true ise â/î/û; ten: tenvin */
export function read(ch, v, { uzun = false, ten = false } = {}) {
  const c = CONS[ch] ?? '';
  let s = v === 'e' ? (THICK_A.includes(ch) ? 'a' : 'e') : v === 'i' ? (THICK_I.includes(ch) ? 'ı' : 'i') : 'u';
  if (uzun) s = { e: 'â', a: 'â', i: 'î', ı: 'î', u: 'û' }[s];
  return c + s + (ten ? 'n' : '');
}

/** Elif harekeyi taşırken hemzeli yazılır */
const base = (ch, v) => ch === 'ا' ? (v === 'i' ? 'إ' : 'أ') : ch;

/** Bir harfin hece tablosu: kısa, uzun, tenvinli. Her hücre {ar, tl, kind} */
export function syllables(ch) {
  const out = [];
  [['e', FETHA], ['i', KESRA], ['u', DAMMA]].forEach(([v, m]) => out.push({ ar: base(ch, v) + m, tl: read(ch, v), kind: 'kısa' }));
  out.push({ ar: ch === 'ا' ? 'آ' : ch + FETHA + 'ا', tl: read(ch, 'e', { uzun: true }), kind: 'uzun' });
  out.push({ ar: base(ch, 'i') + KESRA + 'ي', tl: read(ch, 'i', { uzun: true }), kind: 'uzun' });
  out.push({ ar: base(ch, 'u') + DAMMA + 'و', tl: read(ch, 'u', { uzun: true }), kind: 'uzun' });
  if (ch !== 'ا') {
    out.push({ ar: ch + TEN_F + 'ا', tl: read(ch, 'e', { ten: true }), kind: 'tenvin' });
    out.push({ ar: ch + TEN_K, tl: read(ch, 'i', { ten: true }), kind: 'tenvin' });
    out.push({ ar: ch + TEN_D, tl: read(ch, 'u', { ten: true }), kind: 'tenvin' });
  }
  return out;
}

/** Harekeler bölümü: işaret, adı, ne yaptığı, örnekler [Arapça, okunuş] */
export const HAREKE = [
  { id: 'ustun', mark: FETHA, name: 'Üstün (fetha)', what: 'Harfin üstündeki kısa çizgi. Harfi "e" ile okutur; kalın harflerde "a" olur.', ex: [['بَ', 'be'], ['كَ', 'ke'], ['صَ', 'sa'], ['قَ', 'ka']] },
  { id: 'esre', mark: KESRA, name: 'Esre (kesra)', what: 'Harfin altındaki kısa çizgi. Harfi "i" ile okutur; kalın harflerde "ı" olur.', ex: [['بِ', 'bi'], ['كِ', 'ki'], ['صِ', 'sı'], ['قِ', 'kı']] },
  { id: 'otre', mark: DAMMA, name: 'Ötre (damme)', what: 'Harfin üstündeki küçük vav. Harfi "u" ile okutur.', ex: [['بُ', 'bu'], ['كُ', 'ku'], ['صُ', 'su'], ['قُ', 'ku']] },
  { id: 'cezm', mark: SUKUN, name: 'Cezm (sükûn)', what: 'Harfin üstündeki küçük daire. Harf sessiz okunur, önceki heceye bağlanır.', ex: [['أَبْ', 'eb'], ['مِنْ', 'min'], ['قُلْ', 'kul']] },
  { id: 'sedde', mark: SEDDE, name: 'Şedde', what: 'Harfin üstündeki küçük "w" gibi işaret. Harf iki kez, vurgulu okunur.', ex: [['رَبَّ', 'rabbe'], ['أُمّ', 'umm'], ['جَنَّة', 'cenne']] },
  { id: 'uzat', mark: 'ا ي و', name: 'Uzatma harfleri', what: 'Üstünden sonra elif, esreden sonra ye, ötreden sonra vav gelirse ses uzar: â, î, û.', ex: [['بَا', 'bâ'], ['بِي', 'bî'], ['بُو', 'bû']] },
  { id: 'tenvin', mark: TEN_F + ' ' + TEN_K + ' ' + TEN_D, name: 'Tenvin (iki üstün, iki esre, iki ötre)', what: 'Kelimenin sonunda çift hareke. Sona "n" sesi ekler: en, in, un.', ex: [['بًا', 'ben'], ['بٍ', 'bin'], ['بٌ', 'bun']] },
];

/** Harfin okunuşta adı; harf tablosunda olmayan biçimler için ek adlar */
const EXTRA = { 'أ': 'elif (hemzeli)', 'إ': 'elif (hemzeli)', 'آ': 'elif (medli)', 'ء': 'hemze', 'ؤ': 'vav (hemzeli)', 'ئ': 'ye (hemzeli)', 'ى': 'elif (ye biçiminde)', 'ة': 'yuvarlak te' };

/** Kelimeyi harflerine ayırır: [{ch, name}] (harekeler atılır) */
export function split(word, letters) {
  const names = Object.fromEntries(letters.map(l => [l.ch, l.tr]));
  return [...String(word).replace(MARKS, '')].filter(ch => names[ch] || EXTRA[ch]).map(ch => ({ ch, name: names[ch] || EXTRA[ch] }));
}

/** Harekesi tam yazılmış mı? (Okuma alıştırmasında yalnızca bunlar sorulur) */
export function voweled(word) {
  const w = String(word);
  return /^[؀-ۿ]+$/.test(w) && (w.match(MARKS) || []).length >= Math.max(1, [...w.replace(MARKS, '')].length - 2);
}

/** Duruş (vakıf) biçimi: son harfin harekesi okunmaz; şedde kalır */
export function pause(ar) {
  const m = String(ar).match(/^(.*?)([\u064B-\u0652\u0670]*)$/s);
  return m[1] + (m[2].includes(SEDDE) ? SEDDE : '');
}

/** Okuma alıştırmasına uygun kısa sözlük kelimeleri: harekesi tam, en çok 5 harf, okunuşu yazımıyla uyumlu */
export function readable(words, max = 5) {
  const out = [], seen = new Set();
  for (const w of words) {
    const f = w.fasih; if (!f || !f.ar || !f.tl) continue;
    const ar = f.ar.replace(/[؟?!.]/g, '').trim(), tl = f.tl.replace(/[؟?!.]/g, '').trim();
    if (/\s/.test(ar) || !voweled(ar) || [...ar.replace(MARKS, '')].length > max) continue;
    const bare = ar.replace(MARKS, ''), last = bare.slice(-1);
    const full = /[\u064B-\u064D]/.test(ar.slice(-3)) && /(un|in|ın|en|an)$/.test(tl) && (last !== 'ن' || /n(un|in|en|an)$/.test(tl));
    const shown = full ? ar : pause(ar);  // okunuş duruşla yazıldıysa son hareke gösterilmez
    if (bare.length < 2) continue;
    if (!full && (last === 'ة' ? !/[ea]$/.test(tl) : /[aeiıu]$/.test(tl))) continue;  // okunuş son harekeyi okuyorsa karışmasın
    if (seen.has(tl)) continue; seen.add(tl);
    out.push({ ar: shown, tl, tr: w.tr });
  }
  return out;
}

/**
 * Okuma alıştırması sorusu.
 * kind 'hece': bir harfin hecesi; seçenekler aynı harfin diğer heceleri ve başka harfin aynı hecesi.
 * kind 'kelime': kısa sözlük kelimesi; seçenekler başka kelimelerin okunuşu.
 */
export function question(kind, { letters, words = [], r = Math.random }) {
  const pick = a => a[Math.floor(r() * a.length)];
  if (kind === 'kelime' && words.length >= 4) {
    const w = pick(words), others = [];
    for (const x of shuffleR(words.filter(x => x.tl !== w.tl), r)) { if (!others.includes(x.tl)) others.push(x.tl); if (others.length === 3) break; }
    return { kind, ar: w.ar, answer: w.tl, tr: w.tr, options: shuffleR([w.tl, ...others], r) };
  }
  const L = pick(letters.filter(l => l.ch !== 'ا' && l.ch !== 'ع')), all = syllables(L.ch), s = pick(all.slice(0, 6));
  const opts = [s.tl];
  for (const x of shuffleR(all.slice(0, 6), r)) { if (!opts.includes(x.tl)) opts.push(x.tl); if (opts.length === 3) break; }
  const near = letters.filter(l => CONS[l.ch] && CONS[l.ch] !== CONS[L.ch]);
  const alt = syllables(pick(near).ch).find(x => x.kind === s.kind && x.ar.slice(-1) === s.ar.slice(-1));
  if (alt && !opts.includes(alt.tl)) opts.push(alt.tl);
  return { kind: 'hece', ar: s.ar, answer: s.tl, ch: L.ch, options: shuffleR(opts, r) };
}

function shuffleR(a, r) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

/** Sola (sonraki harfe) bağlanmayan harfler */
export const NOJOIN_NEXT = 'اأإآدذرزوؤءة';
const FORM_NOTE = {
  Tek: 'Ne sağındaki ne solundaki harfe bağlanır; tek başına yazılır.',
  'Başta': 'Sağındaki harfe bağlanmaz, solundaki harfe bağlanır.',
  Ortada: 'Hem sağındaki hem solundaki harfe bağlanır.',
  Sonda: 'Sağındaki harfe bağlanır, solundaki harfe bağlanmaz.',
};
/** Kelimenin her harfi hangi biçimde yazılır? (birleşik yazılışı adım adım göstermek için) */
export function joinSteps(word, letters) {
  const parts = split(word, letters);
  return parts.map((p, i) => {
    const prev = i > 0 && !NOJOIN_NEXT.includes(parts[i - 1].ch) && p.ch !== 'ء';
    const next = i < parts.length - 1 && !NOJOIN_NEXT.includes(p.ch) && parts[i + 1].ch !== 'ء';
    const form = prev && next ? 'Ortada' : prev ? 'Sonda' : next ? 'Başta' : 'Tek';
    const stop = NOJOIN_NEXT.includes(p.ch) && i < parts.length - 1;
    const note = stop ? (prev ? 'Sağındaki harfe bağlanır. ' : 'Sağındaki harfe bağlanmaz. ') + 'Bu harf solundaki harfe hiç bağlanmaz; bu yüzden sonraki harf yeniden başlar.' : FORM_NOTE[form];
    return { ch: p.ch, name: p.name, form, glyph: (prev ? '\u0640' : '') + p.ch + (next ? '\u0640' : ''), note };
  });
}
