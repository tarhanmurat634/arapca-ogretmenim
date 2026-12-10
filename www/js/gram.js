/** Dilbilgisi konuları: ilerleme kaydı ve küçük yardımcılar. */

/** Konunun alıştırması bitince en iyi sonucu saklar. S.gram = { konuId: { ok, n, d } } */
export function finish(S, id, ok, n, today) {
  if (!S.gram || typeof S.gram !== 'object') S.gram = {};
  const old = S.gram[id];
  if (!old || ok > old.ok || (ok === old.ok && n !== old.n)) S.gram[id] = { ok, n, d: today };
  else old.d = today;
  return S.gram[id];
}

/** Konu bitmiş sayılır mı? (alıştırmanın en az %80'i doğru) */
export const done = (S, id) => { const g = S.gram && S.gram[id]; return !!(g && g.n && g.ok / g.n >= 0.8); };

/** Seslendirilecek metin: tablolardaki ok işaretini virgüle çevirir. */
export const sayText = ar => String(ar).replace(/\s*[←→]\s*/g, '، ');
