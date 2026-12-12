// Diyaloglar: satırları çözer, kilit ve ilerleme. DOM'suz, testli.
// Satır ya uygulamadaki bir cümleye bağlıdır ({who, s: cümle id}) ya da kendi metnini taşır ({who, ar, tl, tr}).
// Diyaloglar her zaman Fasih Arapçadır.

/** Satırları tam metinle döndürür: [{who, ar, tl, tr}] */
export function lines(dlg, sById) {
  return dlg.lines.map(l => {
    if (!l.s) return { who: l.who, ar: l.ar, tl: l.tl, tr: l.tr };
    const s = sById[l.s]; if (!s) throw new Error(dlg.id + ': cümle yok: ' + l.s);
    return { who: l.who, ar: s.fasih.ar, tl: s.fasih.tl, tr: s.tr, s: l.s };
  });
}

/** Diyalog açık mı? Bağlı olduğu konuşma konusunun en az bir cümlesi açılmışsa. */
export const isOpen = (dlg, topics, openSentences) => {
  if (dlg.always) return true;   // Umre konuşmaları: derslerdeki ilerlemeyi beklemeden açık
  const t = topics.find(x => x.id === dlg.topic);
  return !!(t && t.items.some(x => openSentences.has(x.id)));
};

/** Rol yapma sonucu: en iyi ortalama saklanır. S.dia = { id: { pct, d } } */
export function finish(S, id, pct, today) {
  if (!S.dia || typeof S.dia !== 'object') S.dia = {};
  const old = S.dia[id];
  S.dia[id] = { pct: Math.max(pct, old ? old.pct : 0), d: today };
  return S.dia[id];
}
/** Rol yaparken söylenen satırların ortalaması (geçilenler 0 sayılır). */
export const average = (scores, n) => n ? Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / n) : 0;
