// Zikirmatik: dijital tesbih sayacı (DOM'suz, testli). Sayılar telefonda kalır, uygulama kapansa da kaybolmaz. Telefon sesi yok.
// S.zikir = { id: seçili zikir, hedef, n: {zikir: şu anki sayı}, top: {zikir: toplam}, gun: {'YYYY-MM-DD': o günün toplamı} }
export const HEDEF = [33, 99, 100, 500, 1000, 0];   // 0: serbest (hedefsiz)
export const ZIKIRLER = [
  { id: 'subhanallah', ad: 'Sübhânallah', tr: 'Allah her türlü eksiklikten uzaktır.' },
  { id: 'elhamdulillah', ad: 'Elhamdülillah', tr: 'Hamd Allah’a mahsustur.' },
  { id: 'allahuekber', ad: 'Allâhu ekber', tr: 'Allah en büyüktür.' },
  { id: 'tevhid', ad: 'Lâ ilâhe illallah', tr: 'Allah’tan başka ilah yoktur.' },
  { id: 'estagfirullah', ad: 'Estağfirullah', tr: 'Allah’tan bağışlanma dilerim.' },
  { id: 'salavat', ad: 'Salavât', tr: 'Peygamberimize salât ve selam.' },
  { id: 'serbest', ad: 'Serbest sayım', tr: 'Dilediğiniz zikri sayın.' },
];
const GUN_SAKLA = 60;

export function get(S) {
  const z = S.zikir && typeof S.zikir === 'object' ? S.zikir : (S.zikir = {});
  for (const k of ['n', 'top', 'gun']) if (!z[k] || typeof z[k] !== 'object') z[k] = {};
  if (!ZIKIRLER.some(x => x.id === z.id)) z.id = 'subhanallah';
  if (!HEDEF.includes(z.hedef)) z.hedef = 33;
  return z;
}
export const cur = S => { const z = get(S); return { z, it: ZIKIRLER.find(x => x.id === z.id), n: z.n[z.id] || 0 }; };
/** Bir sayar. { n, tur, tamam } döner; tamam: hedef (ya da hedefin katı) bu dokunuşla doldu. */
export function tap(S, day) {
  const z = get(S), n = (z.n[z.id] || 0) + 1;
  z.n[z.id] = n; z.top[z.id] = (z.top[z.id] || 0) + 1; z.gun[day] = (z.gun[day] || 0) + 1;
  const ks = Object.keys(z.gun).sort(); while (ks.length > GUN_SAKLA) delete z.gun[ks.shift()];
  return { n, tur: z.hedef ? Math.floor(n / z.hedef) : 0, tamam: !!z.hedef && n % z.hedef === 0 };
}
/** Son sayıyı geri alır (yanlışlıkla basınca). */
export function undo(S, day) {
  const z = get(S), n = z.n[z.id] || 0; if (!n) return 0;
  z.n[z.id] = n - 1; if (z.top[z.id]) z.top[z.id]--; if (z.gun[day]) z.gun[day]--;
  return n - 1;
}
/** Şu anki sayıyı sıfırlar; toplamlar kalır. */
export function reset(S) { const z = get(S); z.n[z.id] = 0; }
export function pick(S, id) { const z = get(S); if (ZIKIRLER.some(x => x.id === id)) z.id = id; }
export function setHedef(S, h) { const z = get(S); if (HEDEF.includes(h)) z.hedef = h; }
export const bugun = (S, day) => get(S).gun[day] || 0;
export const toplam = S => Object.values(get(S).top).reduce((a, b) => a + b, 0);
/** Bildirimde basılanları ekler (her biri bir dokunuş gibi sayılır). Eklenen sayıyı döndürür. */
export function ekle(S, ek, day) { let k = 0; for (; k < Math.min(ek | 0, 100000); k++) tap(S, day); return k; }
/** Bildirime gidecek bilgi. */
export function bildirim(S, on, tit) { const { z, it, n } = cur(S); return { on: !!on, ad: it.ad, n, h: z.hedef, tit: !!tit }; }
/** 12345 -> "12.345" */
export const sayi = n => Number(n || 0).toLocaleString('tr-TR');
