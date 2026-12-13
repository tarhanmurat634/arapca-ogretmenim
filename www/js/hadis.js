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

/* ---------- Ezber: kelime sıralama ----------
   Hadis parça parça (birkaç kelime) çalışılır: karışık kelimelere doğru sırayla dokunulur. Metin değiştirilmez;
   kelimeler kaynaktaki gibi (harekeli, noktalamasıyla) gösterilir, yan yana gelince metnin kendisi olur. */
const NOKTA = /[،,.:؛!?"”“)]$/;
/** Hadisin metni, sondaki kaynak notu olmadan ("رواه البخاري…", "حديث حسن…"): ezberlenen kısım. Metin kesilir, değiştirilmez. */
export function soz(ar) {
  const s = String(ar || ''), m = s.slice(Math.floor(s.length * 0.25)).search(/\[?\s*رَوَاهُ|رَوَيْنَاهُ|حَدِيثٌ\s+حَسَنٌ|حَدِيثٌ\s+صَحِيحٌ|حديث\s+حسن/);
  if (m < 0) return s.trim();
  return s.slice(0, Math.floor(s.length * 0.25) + m).replace(/[\s\[،,]+$/, '').trim();
}
/** Metni parçalara böler: noktalamada ya da en çok `max` kelimede biter; kısa son parça bir öncekine eklenir. */
export function parcala(text, max = 6) {
  const w = String(text || '').split(/\s+/).filter(x => x && !/^[".،,]+$/.test(x)), out = [];
  let cur = [];
  w.forEach(x => { cur.push(x); if (cur.length >= max || (cur.length >= 3 && NOKTA.test(x))) { out.push(cur); cur = []; } });
  if (cur.length) { if (cur.length < 3 && out.length && out[out.length - 1].length + cur.length <= max + 2) out[out.length - 1].push(...cur); else out.push(cur); }
  return out;
}
/** Sıralama oturumu. m: 'soz' | 'tam' */
export function sirala(it, m = 'soz', r = Math.random) {
  const parts = parcala(m === 'soz' ? soz(it.ar) : it.ar);
  return { m, parts, p: 0, built: 0, pool: karistir(parts[0].length, r), miss: 0, ipucu: 0, bitti: false };
}
function karistir(n, r) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let k = 0; k < 6; k++) { for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (n < 2 || a.some((x, i) => x !== i)) break; }
  return a;
}
/** Bir kelimeye dokunuldu (parçadaki sırası i). Aynı yazılan kelimeler birbirinin yerine geçer. { ok, parca: parça bitti, bitti } */
export function sec(z, i, r = Math.random) {
  const P = z.parts[z.p], want = P[z.built];
  if (z.bitti || z.pool.indexOf(i) < 0) return { ok: false };
  if (P[i] !== want) { z.miss++; return { ok: false }; }
  // aynı yazılan kelimeyse havuzdan beklenen sıradakini çıkar (görünüm aynı)
  const take = z.pool.includes(z.built) && P[z.built] === P[i] ? z.built : i;
  z.pool.splice(z.pool.indexOf(take), 1);
  if (take !== z.built) { const q = z.pool.indexOf(z.built); if (q >= 0) z.pool[q] = take; }
  z.built++;
  if (z.built < P.length) return { ok: true };
  z.p++; z.built = 0;
  if (z.p >= z.parts.length) { z.bitti = true; z.p = z.parts.length - 1; z.built = z.parts[z.p].length; z.pool = []; return { ok: true, parca: true, bitti: true }; }
  z.pool = karistir(z.parts[z.p].length, r);
  return { ok: true, parca: true };
}
/** İpucu: sıradaki kelimenin parçadaki sırası. */
export function siradaki(z) { return z.bitti ? -1 : z.built; }
