// Tavaf, sa'y ve şeytan taşlama sayacı (DOM'suz, testli).
// Durum S.tur = {k: 'tavaf'|'say'|'tas', n: biten tur ya da atılan taş sayısı, d: bayramın kaçıncı günü (yalnızca taşlamada)}.
export const TOTAL = 7;
export const KINDS = { tavaf: 'Tavaf', say: "Sa'y", tas: 'Şeytan taşlama' };
export const DAYS = { 1: 'Bayramın 1. günü', 2: '2. gün', 3: '3. gün', 4: '4. gün' };
export const CEMRE = ['Küçük cemre', 'Orta cemre', 'Büyük cemre (Akabe)'];
const SAY = '“Bismillâhi, Allâhu ekber”';

const kind = t => t.k in KINDS ? t.k : 'tavaf';
/** Taşlamada bayramın günü (1-4); bilinmiyorsa 1. gün. */
export const day = t => [1, 2, 3, 4].includes(t.d) ? t.d : 1;
/** Bu sayımda toplam kaç tur ya da taş var: taşlamada 1. gün 7, sonraki günler 3 cemre × 7 = 21. */
export const total = t => kind(t) === 'tas' ? (day(t) === 1 ? TOTAL : 3 * TOTAL) : TOTAL;

/** İleri (+1) ya da geri (-1) alır; 0 ile toplam arasında kalır. Yeni durumu döndürür. */
export function step(t, d) {
  const k = kind(t), o = k === 'tas' ? { k, d: day(t), n: 0 } : { k, n: 0 };
  o.n = Math.max(0, Math.min(total(o), (t.n || 0) + d));
  return o;
}

/** Sa'yde n. turun yönü: tek turlar Safa'dan Merve'ye, çift turlar Merve'den Safa'ya. */
export const dir = i => i % 2 ? 'Safa → Merve' : 'Merve → Safa';

/** Taşlamada şimdiki cemre: 1. gün hep Akabe; sonraki günler her 7 taşta bir sonraki cemre. */
function tasInfo(t) {
  const g = day(t), all = total(t), n = Math.min(t.n || 0, all), done = n >= all;
  const ci = g === 1 ? 2 : Math.min(2, Math.floor((done ? n - 1 : n) / TOTAL));
  const inC = done ? TOTAL : n - (g === 1 ? 0 : ci * TOTAL), cur = inC + 1;
  const per = g === 1 ? [{ name: CEMRE[2], n }] : CEMRE.map((name, i) => ({ name, n: Math.max(0, Math.min(TOTAL, n - i * TOTAL)) }));
  let hint;
  if (done) hint = g === 1 ? 'Akabe cemresi tamam. Sırada kurban, sonra tıraş (temettu ve kıranda bu sıra vaciptir).'
    : g === 2 ? "Bugünün taşları tamam. Akabe'den sonra durulmaz. Yarın aynı sırayla yeniden atılır."
    : g === 3 ? "Bugünün taşları tamam. Mina'dan ayrılacaksanız 4. günün fecri doğmadan çıkın; fecir Mina'da doğarsa 4. günün taşları da atılır."
    : 'Şeytan taşlama bitti. Allah kabul etsin!';
  else if (g === 1 && n === 0) hint = 'İlk taşla birlikte telbiye kesilir. Her taşta ' + SAY + '.';
  else if (g > 1 && inC === 0 && n > 0) hint = CEMRE[ci - 1] + ' bitti. Biraz ilerleyip kıbleye dönerek dua edin, sonra ' + CEMRE[ci].toLowerCase() + 'ye geçin.';
  else hint = 'Her taşta ' + SAY + '. Taş havuzun içine düşmeli; düşmezse yerine bir taş daha atın.';
  return { done, cur, all, n, cemre: CEMRE[ci], inC, per, line: done ? (g === 1 ? 'Akabe cemresi bitti.' : DAYS[g] + ' taşları bitti.') : CEMRE[ci] + ': ' + cur + '. taş', hint };
}

/** Ekranda yazılacaklar: şimdiki tur/taş, kısa ipucu, bitti mi. */
export function info(t) {
  if (kind(t) === 'tas') return tasInfo(t);
  const n = t.n || 0, cur = n + 1, done = n >= TOTAL;
  if (t.k === 'say') return {
    done, cur,
    line: done ? "Sa'y bitti, Merve'desiniz." : cur + '. tur: ' + dir(cur),
    hint: done ? 'Şimdi tıraş olup ihramdan çıkabilirsiniz.' : n === 0 ? "Safa'da Kâbe'ye dönüp dua edin, sonra Merve'ye yürüyün." : 'Erkekler yeşil ışıklar arasında hızlı yürür (hervele).'
  };
  return {
    done, cur,
    line: done ? 'Tavaf bitti.' : cur + '. tur',
    hint: done ? "İki rekât tavaf namazı kılın, zemzem için. Umredeyseniz sonra sa'y." : cur <= 3 ? 'Hacerülesved hizasında istilâm: ' + SAY + '. Erkekler bu turda remel yapar.' : 'Hacerülesved hizasında istilâm: ' + SAY + '.'
  };
}
