// Namaz nasıl kılınır? Dört mezhebe göre adım adım (DOM'suz, testli). İçerik data/rehber/namaz.json'da, kontrol aşamasında.
// Her adımın ortak metni (t), mezhebe göre eki (m) ve yalnızca 2 rekâtlı namazda eklenen notu (m2) vardır.

export const MEZHEP = ['hanefi', 'safii', 'maliki', 'hanbeli'];

const OTURUS = {
  2: 'Sol ayak üzerine oturulur, sağ ayak dik tutulur.',
  3: 'Sol kalça üzerine oturulur, sol ayak sağ ayağın altından çıkarılır.',
};

/** Seçilen mezhep ve rekât sayısı için adımlar: [{ id, icon, title, text, ar, dua, fatiha }] */
export function steps(N, mz, r) {
  if (!N) return [];
  const nm = (N.namazlar.find(x => x.r === r) || N.namazlar[0]).namaz;
  return N.steps.filter(s => !s.r || s.r.includes(r)).map(s => {
    const parts = [s.t, s.m && s.m[mz], r === 2 && s.m2 && s.m2[mz]].filter(Boolean);
    const text = parts.join(' ').replace('{namaz}', nm).replace('{oturus}', OTURUS[r === 2 ? 2 : 3]);
    return { id: s.id, icon: s.icon, title: s.title, text, ar: s.ar || [], dua: (s.dua && s.dua[mz]) || [], fatiha: !!s.fatiha };
  });
}

/** Sesli okuma için adımın Türkçe metni (Arapça ve tırnak işaretleri olmadan). */
export const speakText = st => (st.title + '. ' + st.text).replace(/[“”]/g, '');
