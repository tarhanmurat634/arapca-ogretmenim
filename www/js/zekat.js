// Zekât hesabı (altın, gümüş, para, döviz, ticaret malı, alacak; borçlar düşülür).
// Saf fonksiyonlar, testli. Altın fiyatını kullanıcı girer; internet kullanılmaz.

export const NISAP_GR = 80.18;   // gram altın (Diyanet)
export const RATE = 0.025;       // kırkta bir
// Ayar -> saf altın oranı
export const AYAR = [[24, 0.995], [22, 0.916], [18, 0.75], [14, 0.585]];
// Ziynet altınları (22 ayar): [anahtar, ad, gram]
export const COINS = [['q', 'Çeyrek altın', 1.754], ['y', 'Yarım altın', 3.508], ['t', 'Tam altın', 7.016]];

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
 * Girdi: { price: gram altın fiyatı (TL), g24, g22, g18, g14: gram, cash, fx, trade, recv, debt: TL }
 * Çıktı: { goldGr, goldTl, total, net, nisap, due: zekât düşüyor mu, amount }
 */
export function calc(i) {
  const price = num(i.price);
  const goldGr = AYAR.reduce((s, [a, r]) => s + num(i['g' + a]) * r, 0) + COINS.reduce((s, [k, , g]) => s + num(i[k]) * g * 0.916, 0);
  const goldTl = goldGr * price;
  const total = goldTl + num(i.cash) + num(i.fx) + num(i.trade) + num(i.recv);
  const net = Math.max(0, total - num(i.debt));
  const nisap = NISAP_GR * price;
  const due = price > 0 && net >= nisap && net > 0;
  return { price, goldGr, goldTl, total, net, nisap, due, amount: due ? net * RATE : 0 };
}

export const tl = n => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
