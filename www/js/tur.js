// Tavaf ve sa'y tur sayacı (DOM'suz, testli). Durum S.tur = {k: 'tavaf'|'say', n: biten tur sayısı}.
export const TOTAL = 7;
export const KINDS = { tavaf: 'Tavaf', say: "Sa'y" };

/** Turu ileri (+1) ya da geri (-1) alır; 0 ile 7 arasında kalır. Yeni durumu döndürür. */
export function step(t, d) {
  const n = Math.max(0, Math.min(TOTAL, (t.n || 0) + d));
  return { k: t.k in KINDS ? t.k : 'tavaf', n };
}

/** Sa'yde n. turun yönü: tek turlar Safa'dan Merve'ye, çift turlar Merve'den Safa'ya. */
export const dir = i => i % 2 ? 'Safa → Merve' : 'Merve → Safa';

/** Ekranda yazılacaklar: şimdiki tur, kısa ipucu, bitti mi. */
export function info(t) {
  const n = t.n || 0, cur = n + 1, done = n >= TOTAL;
  if (t.k === 'say') return {
    done, cur,
    line: done ? "Sa'y bitti, Merve'desiniz." : cur + '. tur: ' + dir(cur),
    hint: done ? 'Şimdi tıraş olup ihramdan çıkabilirsiniz.' : n === 0 ? "Safa'da Kâbe'ye dönüp dua edin, sonra Merve'ye yürüyün." : 'Erkekler yeşil ışıklar arasında hızlı yürür (hervele).'
  };
  return {
    done, cur,
    line: done ? 'Tavaf bitti.' : cur + '. tur',
    hint: done ? "İki rekât tavaf namazı kılın, zemzem için. Umredeyseniz sonra sa'y." : cur <= 3 ? 'Hacerülesved hizasında istilâm: “Bismillâhi, Allâhu ekber”. Erkekler bu turda remel yapar.' : 'Hacerülesved hizasında istilâm: “Bismillâhi, Allâhu ekber”.'
  };
}
