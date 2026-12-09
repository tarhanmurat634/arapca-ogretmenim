// Hedefler, ödüller, rozetler, seri koruma ve Çevir bakma hakkı. DOM'a dokunmaz; testlerde de kullanılır.

import { addDays } from './srs.js';

// Öğrenme amaçları: [id, simge, ad, önerilen konuşma tarzı, teşvik cümlesi]. Birden fazlası seçilebilir.
export const REASONS = [
  ['umre', '🕋', 'Umre / Hac', 'fasih', 'Umre ve Hac yolculuğunuza bir adım daha yaklaştınız.'],
  ['kuran', '📖', "Kur'an ve dini metinler", 'fasih', "Kur'an'ın diline bir adım daha yaklaştınız."],
  ['okul', '🎓', 'Okul / sınav (İHL, ilahiyat, YDS)', 'fasih', 'Sınavınıza bir adım daha hazırsınız.'],
  ['turizm', '🏨', 'Turizm ve otelcilik', 'fasih', 'Misafirlerinizi kendi dilinde karşılamaya bir adım daha yakınsınız.'],
  ['saglik', '🏥', 'Sağlık çalışanı', 'lev', 'Hastalarınızla anlaşmaya bir adım daha yakınsınız.'],
  ['ticaret', '🛍️', 'Ticaret ve emlak', 'eg', 'Müşterilerinizle kendi dillerinde konuşmaya bir adım daha yakınsınız.'],
  ['komsu', '🤝', 'Komşu ve iş arkadaşı', 'lev', 'Komşularınızla sohbete bir adım daha yakınsınız.'],
  ['seyahat', '✈️', 'Seyahat', 'eg', 'Seyahatinizde konuşabileceğiniz bir cümle daha.'],
  ['yasam', '🏠', 'Arap ülkesinde yaşamak / çalışmak', 'fasih', 'Yeni hayatınıza bir adım daha hazırsınız.'],
  ['aile', '💍', 'Aile ve akraba', 'lev', 'Sevdiklerinizle aynı dilde konuşmaya bir adım daha yakınsınız.'],
  ['cocuk', '👶', 'Çocuğuma öğretmek', 'fasih', 'Çocuğunuza öğreteceğiniz bir kelime daha.'],
  ['is', '💼', 'İş', 'fasih', 'İş hayatınız için bir adım daha.'],
  ['merak', '💡', 'Merak, kendimi geliştirmek', 'fasih', 'Her gün biraz daha ilerliyorsunuz.']
].map(([id, icon, title, style, line]) => ({ id, icon, title, style, line }));
const reasonsOf = S => (S.reasons && S.reasons.length ? S.reasons : S.reason ? [S.reason] : []);
/** Seçilen ilk amaca göre önerilen konuşma tarzı ('' = öneri yok). */
export const suggestStyle = S => { const r = REASONS.find(x => x.id === reasonsOf(S)[0]); return r ? r.style : ''; };
/** Seçili amaçlar arasında gün gün dönen teşvik cümlesi. */
export const reasonLine = (S, day = '') => {
  const rs = reasonsOf(S).map(id => REASONS.find(x => x.id === id)).filter(Boolean);
  if (!rs.length) return '';
  const n = day ? +day.replace(/-/g, '') : 0;
  return rs[n % rs.length].line;
};
export function toggleReason(S, id) {
  if (!REASONS.some(r => r.id === id)) return;
  const rs = reasonsOf(S).slice(), i = rs.indexOf(id);
  if (i >= 0) rs.splice(i, 1); else rs.push(id);
  S.reasons = rs; S.reason = rs[0] || '';
}
export const WEEK_DAYS = [3, 5, 7];
export const FREE_PEEKS = 3, GOAL_PEEKS = 2, MAX_FREEZE = 2, WEEK_XP = 20;
export const NAME_MAX = 24;

/** Kullanıcının adını güvenli hâle getirir: boşluklar sadeleşir, en çok 24 harf. */
export const cleanName = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
/** "Tebrikler Ayşe!" ya da ad yoksa "Tebrikler!" */
export const cheer = S => S.name ? `Tebrikler ${S.name}!` : 'Tebrikler!';


/** Çalışılan gün işareti (cevap verilince). 'f' = seri koruma ile kurtarılan gün. */
export const markDay = (S, today) => { if (S.days[today] !== 1) S.days[today] = 1; };

/** Seri: bugün henüz çalışılmadıysa dünden geriye sayılır (sabah seri 0 görünmesin). */
export function streak(S, today) {
  let d = S.days[today] ? today : addDays(today, -1), n = 0;
  while (S.days[d]) { n++; d = addDays(d, -1); }
  return n;
}

/** Dün çalışılmadıysa ve önceki gün çalışıldıysa seri koruma hakkı kullanılır. */
export function applyFreeze(S, today) {
  const y = addDays(today, -1), y2 = addDays(today, -2);
  if (!S.days[y] && S.days[y2] && S.freeze > 0) { S.days[y] = 'f'; S.freeze--; return true; }
  return false;
}

/** Haftanın (pazartesi başlangıçlı) ilk günü. */
export function weekKey(day) {
  const [y, m, d] = day.split('-').map(Number), wd = (new Date(y, m - 1, d).getDay() + 6) % 7;
  return addDays(day, -wd);
}
export function weekProgress(S, today) {
  const start = weekKey(today); let done = 0;
  for (let i = 0; i < 7; i++) { const d = addDays(start, i); if (d > today) break; if (S.days[d] === 1) done++; }
  return { done, goal: S.weekDays, start };
}
/** Haftalık hedef ilk kez tutunca: +1 seri koruma (en çok 2) ve +20 puan. true döner. */
export function checkWeek(S, today) {
  const p = weekProgress(S, today);
  if (p.done < p.goal || S.weekDone[p.start]) return false;
  S.weekDone[p.start] = 1;
  S.freeze = Math.min(MAX_FREEZE, S.freeze + 1);
  S.xp[today] = (S.xp[today] || 0) + WEEK_XP;
  return true;
}

/* ---------- Rozetler ---------- */
const lessonsDone = S => Object.values(S.lessons).filter(l => l.stars > 0).length;
const levelDone = (x, id) => { const ls = x.course.lessons.filter(l => l.level === id); return ls.length > 0 && ls.every(l => (x.S.lessons[l.id] || {}).stars > 0); };
const goalDays = S => Object.values(S.xp).filter(v => v >= S.goal).length;
const learned = S => Object.keys(S.learned).length;

export const BADGES = [
  ['ilk-ders', '🌱', 'İlk adım', 'İlk dersi geçin', x => lessonsDone(x.S) >= 1],
  ['bes-ders', '📗', 'Beş ders', '5 ders geçin', x => lessonsDone(x.S) >= 5],
  ['on-bes-ders', '📚', 'Kitap kurdu', '15 ders geçin', x => lessonsDone(x.S) >= 15],
  ['hatasiz', '⭐', 'Hatasız', 'Bir dersi 3 yıldızla geçin', x => Object.values(x.S.lessons).some(l => l.stars === 3)],
  ['seri-3', '🔥', '3 gün seri', '3 gün üst üste çalışın', x => x.streak >= 3],
  ['seri-7', '🔥', '1 hafta seri', '7 gün üst üste çalışın', x => x.streak >= 7],
  ['seri-30', '🏆', '1 ay seri', '30 gün üst üste çalışın', x => x.streak >= 30],
  ['hedef-1', '🎯', 'Hedef tuttu', 'Günlük hedefi bir kez tutturun', x => goalDays(x.S) >= 1],
  ['hedef-10', '🎯', 'Kararlı', 'Günlük hedefi 10 gün tutturun', x => goalDays(x.S) >= 10],
  ['hafta', '📅', 'Haftanın yıldızı', 'Haftalık hedefi tutturun', x => Object.keys(x.S.weekDone).length >= 1],
  ['kelime-25', '💬', '25 kelime', '25 kelime öğrenin', x => learned(x.S) >= 25],
  ['kelime-100', '🗣️', '100 kelime', '100 kelime öğrenin', x => learned(x.S) >= 100],
  ['kalici-10', '🧠', 'Sağlam hafıza', '10 kelimeyi kalıcı hâle getirin', x => Object.values(x.S.srs).filter(c => c.b >= 4).length >= 10],
  ['oyun', '🎮', 'Oyuncu', 'Eşleştirme oyununu bitirin', x => !!x.S.games],
  ['hattat', '✍️', 'Hattat adayı', 'Yaz-boz tahtasında 10 yazı bitirin', x => (x.S.draws || 0) >= 10],
  ['hatim', '🌙', 'Hatim', 'Hatim takibinde bir hatmi tamamlayın', x => (x.S.hatims || []).length >= 1],
  ['seviye-bas', '🥉', 'Başlangıç tamam', 'Başlangıç seviyesini bitirin', x => levelDone(x, 'bas')],
  ['seviye-orta', '🥈', 'Orta tamam', 'Orta seviyeyi bitirin', x => levelDone(x, 'orta')],
  ['seviye-ileri', '🥇', 'İleri tamam', 'İleri seviyeyi bitirin', x => levelDone(x, 'ileri')]
].map(([id, icon, title, hint, test]) => ({ id, icon, title, hint, test }));

/** Yeni kazanılan rozetleri kaydeder ve döndürür. */
export function evaluate(S, course, today) {
  const x = { S, course, streak: streak(S, today) };
  return BADGES.filter(b => !S.badges[b.id] && b.test(x)).map(b => { S.badges[b.id] = today; return b; });
}

/* ---------- Çevir: açılmamış kelimeye bakma hakkı ---------- */
const peekToday = (S, today) => (S.peek && S.peek.d === today ? S.peek.ids : []);
export const peeksLeft = (S, today, goalMet) => Math.max(0, FREE_PEEKS + (goalMet ? GOAL_PEEKS : 0) - peekToday(S, today).length);
export const peeked = (S, id, today) => peekToday(S, today).includes(id);
export function usePeek(S, id, today, goalMet) {
  if (peeked(S, id, today)) return true;
  if (peeksLeft(S, today, goalMet) <= 0) return false;
  if (!S.peek || S.peek.d !== today) S.peek = { d: today, ids: [] };
  S.peek.ids.push(id);
  return true;
}

/* ---------- Oyunlar: ders geçtikçe açılır ---------- */
export const GAME_UNLOCK = 5;
export const gameOpen = S => lessonsDone(S) >= GAME_UNLOCK;
