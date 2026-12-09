// Genel yardımcılar. DOM'a dokunmayan fonksiyonlar Node testlerinde de kullanılır.

export const $ = s => document.querySelector(s);

/** Metni HTML içine güvenle koymak için kaçışlar. */
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Yerel tarih anahtarı: 2026-12-09 (UTC değil). */
export const dayKey = (d = new Date()) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

/** Tohumlu rastgele sayı üreteci (her gün aynı "günün kelimeleri" için). */
export function seeded(seed) {
  let s = seed % 2147483647 || 1;
  return () => (s = s * 16807 % 2147483647) / 2147483647;
}

export function shuffle(a, r = Math.random) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Arapça metni karşılaştırma için sadeleştirir: harekeler, hemze biçimleri, noktalama. */
export const normAr = s => s
  .replace(/[ً-ٰٟـ]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
  .replace(/[؟?.,،!؛:"'«»]/g, ' ')
  .split(/\s+/).filter(Boolean);

/** İki kelime arasındaki düzenleme uzaklığı. */
export function lev(a, b) {
  const m = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let p = m[0]; m[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = m[j]; m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; }
  }
  return m[b.length];
}

/**
 * Telaffuz puanı: hedef cümlenin her kelimesi duyulan metinde var mı?
 * alts: konuşma tanımanın verdiği olası metinler. En iyi eşleşen seçilir.
 * Dönüş: { pct, words:[{w, ok}], heard }
 */
export function scoreSpeech(target, alts) {
  const tw = normAr(target);
  const shown = target.replace(/[؟?.،,!]/g, '').split(/\s+/).filter(Boolean);
  let best = { n: -1, ok: tw.map(() => false), heard: '' };
  for (const a of alts) {
    const hw = normAr(a);
    const ok = tw.map(w => hw.some(h => lev(w, h) <= (w.length > 4 ? 1 : 0)));
    const n = ok.filter(Boolean).length;
    if (n > best.n) best = { n, ok, heard: a };
  }
  const n = Math.max(best.n, 0);
  return { pct: tw.length ? Math.round(n / tw.length * 100) : 0, words: shown.map((w, i) => ({ w, ok: !!best.ok[i] })), heard: best.heard };
}

let toastT;
export function toast(m) {
  const t = $('#toast'); if (!t) return;
  t.textContent = m; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}
