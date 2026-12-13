// Kırk Hadis (İmam Nevevî): okuma ve ezber takibi (DOM'suz, testli). Veri: data/rehber/hadis.json (scripts/hadis.mjs ile kaynaktan birebir).
// Telefon sesi yok: hadisler yalnızca yazılı gösterilir.

/** Listede gösterilecek kısa önizleme: çeviride tırnak içindeki ilk sözden birebir parça (kendimiz başlık yazmıyoruz). */
export function preview(tr, max = 90) {
  const s = String(tr || ''), m = s.match(/["“]([^"”]+)/), q = (m ? m[1] : s).replace(/\s+/g, ' ').trim();
  if (q.length <= max) return q;
  const cut = q.slice(0, max), sp = cut.lastIndexOf(' ');
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:.!?]+$/, '') + '…';
}
/** Çevirinin sonundaki kaynak (ör. "Buhari ve Müslim"). */
export function kaynak(tr) { const m = String(tr || '').match(/\[([^\]]+)\]/); return m ? m[1].trim() : ''; }

/** Günün hadisi: tarihe göre sırayla döner (her gün bir sonraki). */
export function gunun(items, dayKey) {
  if (!items || !items.length) return null;
  const d = Math.floor(Date.parse(dayKey + 'T00:00:00Z') / 864e5);
  return items[((d % items.length) + items.length) % items.length];
}

/** Kayıt: S.hadis = { oku: {n: gün}, ezb: {n: gün} } (profil başına). */
export function get(S) {
  if (!S.hadis || typeof S.hadis !== 'object') S.hadis = {};
  for (const k of ['oku', 'ezb']) if (!S.hadis[k] || typeof S.hadis[k] !== 'object') S.hadis[k] = {};
  return S.hadis;
}
/** İşareti açar/kapatır; açıldıysa true döner. Ezberlenen hadis okunmuş da sayılır. */
export function toggle(S, k, n, day) {
  const H = get(S), on = !H[k][n];
  if (on) { H[k][n] = day; if (k === 'ezb' && !H.oku[n]) H.oku[n] = day; } else delete H[k][n];
  return on;
}
export function counts(S, items) {
  const H = get(S), ids = new Set((items || []).map(x => String(x.n)));
  const c = o => Object.keys(o).filter(n => ids.has(String(n))).length;
  return { oku: c(H.oku), ezb: c(H.ezb), total: ids.size };
}
