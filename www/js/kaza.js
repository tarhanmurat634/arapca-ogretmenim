// Kaza namazı ve oruç takibi (DOM'suz, testli). Veriler yalnızca telefonda: S.kaza
//   S.kaza = { n: { sabah, ogle, ikindi, aksam, yatsi, vitir }, oruc, gun: { 'YYYY-MM-DD': kılınan kaza sayısı }, ram: { yıl: [30 gün: 0 boş, 1 tuttu, 2 tutamadı] } }
export const VAKIT = [['sabah', 'Sabah'], ['ogle', 'Öğle'], ['ikindi', 'İkindi'], ['aksam', 'Akşam'], ['yatsi', 'Yatsı'], ['vitir', 'Vitir']];
export const BIRIM = { gun: 1, ay: 30, yil: 365 };
const int = x => Math.max(0, Math.floor(Number(x) || 0));

export function get(S) {
  const K = S.kaza && typeof S.kaza === 'object' ? S.kaza : (S.kaza = {});
  K.n = K.n || {}; VAKIT.forEach(([v]) => { K.n[v] = int(K.n[v]); });
  K.oruc = int(K.oruc); K.gun = K.gun || {}; K.ram = K.ram || {};
  return K;
}
/** Borca ekler (n > 0) ya da düşer (n < 0); sıfırın altına inmez. Değişen miktarı döndürür. */
export function add(S, v, n) { const K = get(S), was = K.n[v]; K.n[v] = Math.max(0, was + n); return K.n[v] - was; }
/** Bir kaza kılındı: borç bir azalır, günün sayısı artar. */
export function kildim(S, v, today) { if (add(S, v, -1) === 0) return false; const K = get(S); K.gun[today] = (K.gun[today] || 0) + 1; return true; }
/** Geri al (kıldım yanlışlıkla basıldıysa) */
export function geri(S, v, today) { const K = get(S); add(S, v, 1); if (K.gun[today]) K.gun[today]--; }
/** Toplu ekleme: miktar × birim gün, her vakte (vitir isteğe bağlı) */
export function toplu(S, miktar, birim = 'gun', vitir = true) {
  const d = int(miktar) * (BIRIM[birim] || 1); if (!d) return 0;
  VAKIT.forEach(([v]) => { if (v !== 'vitir' || vitir) add(S, v, d); }); return d;
}
export const toplam = S => { const K = get(S); return VAKIT.reduce((s, [v]) => s + K.n[v], 0); };
export const bugun = (S, today) => get(S).gun[today] || 0;
/** Oruç borcu */
export function oruc(S, n) { const K = get(S), was = K.oruc; K.oruc = Math.max(0, was + n); return K.oruc - was; }
/** Ramazan takvimi: yılın 30 günü; gün durumunu döndürerek değiştirir (boş → tuttu → tutamadı → boş). */
export function ram(S, y) { const K = get(S); if (!Array.isArray(K.ram[y]) || K.ram[y].length !== 30) K.ram[y] = Array(30).fill(0); return K.ram[y]; }
export function cycle(S, y, d) { const R = ram(S, y); R[d] = (R[d] + 1) % 3; return R[d]; }
export const ramSay = (S, y) => { const R = ram(S, y); return { tuttu: R.filter(x => x === 1).length, kaza: R.filter(x => x === 2).length }; };
/** Ramazan'da tutulamayan günleri oruç borcuna ekler (aynı gün iki kez eklenmez). Eklenen sayıyı döndürür. */
export function ramEkle(S, y) {
  const K = get(S); K.ramEk = K.ramEk || {};
  const d = ramSay(S, y).kaza - (K.ramEk[y] || 0); if (d <= 0) return 0;
  K.ramEk[y] = (K.ramEk[y] || 0) + d; oruc(S, d); return d;
}
