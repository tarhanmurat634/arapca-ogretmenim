// Zekât hesabı (altın, gümüş, para, döviz, ticaret malı, alacak; borçlar düşülür).
// Saf fonksiyonlar, testli. Altın fiyatını kullanıcı girer; internet kullanılmaz.

export const NISAP_GR = 80.18;   // gram altın (Diyanet)
export const RATE = 0.025;       // kırkta bir
// Altın cinsleri. Her cinsin piyasa fiyatı ayrıdır (işçilik, ayar, kuyumcu farkı): kullanıcı her birinin fiyatını
// ayrı yazar. Yazmazsa has altın fiyatından ayarına ve ağırlığına göre tahmin edilir ve bu ekranda söylenir.
//   k: miktar alanı, pk: fiyat alanı (1 gram ya da 1 adet), saf: saf altın oranı, gr: 1 adetin gramı (gramlıkta 1)
export const TURLER = [
  { k: 'g24', pk: 'price', ad: '24 ayar (has) altın', birim: 'gram', saf: 0.995, gr: 1 },
  { k: 'g22', pk: 'p22', ad: '22 ayar altın (bilezik vb.)', birim: 'gram', saf: 0.916, gr: 1 },
  { k: 'g18', pk: 'p18', ad: '18 ayar altın', birim: 'gram', saf: 0.75, gr: 1 },
  { k: 'g14', pk: 'p14', ad: '14 ayar altın', birim: 'gram', saf: 0.585, gr: 1 },
  { k: 'q', pk: 'pq', ad: 'Çeyrek altın', birim: 'adet', saf: 0.916, gr: 1.754 },
  { k: 'y', pk: 'py', ad: 'Yarım altın', birim: 'adet', saf: 0.916, gr: 3.508 },
  { k: 't', pk: 'pt', ad: 'Tam altın', birim: 'adet', saf: 0.916, gr: 7.016 },
  { k: 'a', pk: 'pa', ad: 'Ata (Cumhuriyet) altını', birim: 'adet', saf: 0.916, gr: 7.216 },
];
/** Fiyatı yazılmamış cins için has altın fiyatından tahmin (1 gram ya da 1 adet). */
export const tahmin = (t, price) => price * t.gr * t.saf / 0.995;

/** Metinden sayı: "1.250,50" veya "1250.5" -> 1250.5; boş/geçersiz -> 0. */
export function num(v) {
  let s = String(v == null ? '' : v).trim().replace(/\s|₺|TL/gi, '');
  if (!s) return 0;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s);
  return isFinite(n) && n > 0 ? n : 0;
}

/**
 * Girdi: { price: has (24 ayar) gram altın fiyatı, her cinsin miktarı (TURLER k) ve kendi fiyatı (TURLER pk), cash, fx, trade, recv, debt: TL }
 * Çıktı: { goldGr (saf altın), goldTl, tahmini: [fiyatı tahmin edilen cinsler], total, net, nisap, due: zekât düşüyor mu, amount }
 */
export function calc(i) {
  const price = num(i.price), tahmini = [];
  let goldGr = 0, goldTl = 0;
  TURLER.forEach(t => {
    const n = num(i[t.k]); if (!n) return;
    goldGr += n * t.gr * t.saf;
    let p = num(i[t.pk]); if (!p) { p = tahmin(t, price); if (t.pk !== 'price') tahmini.push(t.ad); }
    goldTl += n * p;
  });
  const total = goldTl + num(i.cash) + num(i.fx) + num(i.trade) + num(i.recv);
  const net = Math.max(0, total - num(i.debt));
  const nisap = NISAP_GR * price;
  const due = price > 0 && net >= nisap && net > 0;
  return { price, goldGr, goldTl, tahmini, total, net, nisap, due, amount: due ? net * RATE : 0 };
}

export const tl = n => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
