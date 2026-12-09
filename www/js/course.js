// Dersler, seviye sınavı ve günlük hedef. DOM'a dokunmaz; Node testlerinde de kullanılır.

import { buildQuiz } from './quiz.js';

export const PASS = 0.8;            // Dersi geçmek için gereken doğru oranı
export const XP = { answer: 2, lesson: 10 };
export const GOALS = [[10, 'Hafif'], [20, 'Orta'], [40, 'Yoğun']];

/** Doğru oranına göre yıldız: %100 → 3, %90 → 2, %80 → 1, altı → 0 (geçemedi). */
export const stars = (ok, n) => { const p = n ? ok / n : 0; return p >= 1 ? 3 : p >= 0.9 ? 2 : p >= PASS ? 1 : 0; };

/**
 * Her dersin durumu: { done, stars, open }.
 * Açık olan dersler: ilk ders, önceki dersi geçilmiş ders, başlangıç seviyesinin ve
 * altındaki seviyelerin ilk dersi, başlangıç seviyesinden aşağıdaki bütün dersler (tekrar için).
 */
export function lessonStatus(course, S) {
  const lv = id => course.levels.findIndex(l => l.id === id);
  const start = Math.max(0, lv(S.level));
  const out = {};
  course.lessons.forEach((l, i) => {
    const rec = S.lessons[l.id], prev = course.lessons[i - 1];
    const firstOfLevel = !prev || prev.level !== l.level;
    out[l.id] = {
      done: !!(rec && rec.stars > 0), stars: rec ? rec.stars : 0,
      open: i === 0 || lv(l.level) < start || (firstOfLevel && lv(l.level) <= start) || !!(prev && out[prev.id].done)
    };
  });
  return out;
}

/** Sıradaki ders: başlangıç seviyesinden itibaren açık ve geçilmemiş ilk ders. */
export function nextLesson(course, S) {
  const st = lessonStatus(course, S), start = Math.max(0, course.levels.findIndex(l => l.id === S.level));
  const lvl = l => course.levels.findIndex(x => x.id === l.level);
  return course.lessons.find(l => lvl(l) >= start && st[l.id].open && !st[l.id].done)
    || course.lessons.find(l => st[l.id].open && !st[l.id].done) || null;
}

/** Ders sonucunu kaydeder; en iyi yıldız saklanır. Geçildiyse true döner. */
export function recordLesson(S, id, ok, n, day) {
  const s = stars(ok, n), old = S.lessons[id];
  if (!old || s > old.stars) S.lessons[id] = { stars: s, d: day };
  return s > 0;
}

/**
 * Seviye sınavı sonucu. r = { bas: [doğru, soru], orta: [...], ileri: [...] }
 * Bir seviyenin %70'ini bilen bir üst seviyeden başlar.
 */
export function placementLevel(r, ids = ['bas', 'orta', 'ileri']) {
  let i = 0;
  while (i < ids.length - 1) {
    const [ok, n] = r[ids[i]] || [0, 0];
    if (!n || ok / n < 0.7) break;
    i++;
  }
  return ids[i];
}

export const addXp = (S, n, day) => { S.xp[day] = (S.xp[day] || 0) + n; };
export const xpOn = (S, day) => S.xp[day] || 0;
export const totalXp = S => Object.values(S.xp).reduce((a, b) => a + b, 0);


/** Ders alıştırması: önce tanıma soruları, sonra tekrar ve en çok 2 yazma sorusu (en çok 12 soru). */
export function lessonQuiz(lesson, words, sentences, rnd = Math.random) {
  if (lesson.sentences) {
    const its = lesson.sentences.map(id => sentences.find(s => s.id === id)).filter(Boolean);
    return buildQuiz(its, sentences, ['sent-listen', 'sent-tr-ar'], 8, rnd).concat(buildQuiz(its, sentences, ['sent-tr-ar', 'sent-listen'], 4, rnd));
  }
  const its = lesson.words.map(id => words.find(w => w.id === id)).filter(Boolean);
  return buildQuiz(its, words, ['listen-tr', 'tr-ar', 'img-ar', 'ar-tr'], 8, rnd)
    .concat(buildQuiz(its, words, ['ar-tr', 'listen-tr'], 2, rnd), buildQuiz(its, words, ['write'], 2, rnd));
}

/** Seviye sınavı: her seviyeden 5 soru, kolaydan zora. İleri seviyede 2 cümle sorusu. */
export function placementQuiz(course, words, sentences, rnd = Math.random) {
  const wById = Object.fromEntries(words.map(w => [w.id, w]));
  return course.levels.flatMap(lv => {
    const ls = course.lessons.filter(l => l.level === lv.id);
    const ws = ls.flatMap(l => l.words || []).map(id => wById[id]).filter(Boolean);
    const ss = ls.flatMap(l => l.sentences || []).map(id => sentences.find(s => s.id === id)).filter(Boolean);
    const nS = lv.id === 'ileri' ? 2 : 1;
    const qw = buildQuiz(ws, words, ['ar-tr', 'listen-tr', 'tr-ar'], 5 - nS, rnd).map(q => ({ ...q, src: 'words', lv: lv.id }));
    const qs = buildQuiz(ss, sentences, ['sent-tr-ar', 'sent-listen'], nS, rnd).map(q => ({ ...q, src: 'sentences', lv: lv.id }));
    return qw.concat(qs);
  });
}

/**
 * Dersler ekranında ne görüneceği. Merak uyandırmak için her şey baştan gösterilmez:
 *  - geçmiş seviyeler: 'past' (kapalı özet, istenirse açılır)
 *  - şu anki seviye: 'current' (açık dersler + sıradaki en çok 2 kilitli ders adı gizli)
 *  - sonraki seviyeler: 'future' (yalnızca ad, ders sayısı ve "neler var")
 */
export const PEEK = 2;
export function courseView(course, S) {
  const st = lessonStatus(course, S), nx = nextLesson(course, S);
  const lvIdx = id => course.levels.findIndex(l => l.id === id);
  const cur = nx ? lvIdx(nx.level) : course.levels.length - 1;
  return course.levels.map((lv, i) => {
    const ls = course.lessons.filter(l => l.level === lv.id);
    const done = ls.filter(l => st[l.id].done).length;
    const state = i < cur ? 'past' : i === cur ? 'current' : 'future';
    let shown = [], hidden = 0;
    if (state !== 'future') {
      const open = ls.filter(l => st[l.id].open);
      const locked = ls.filter(l => !st[l.id].open);
      shown = open.map(l => ({ l, ...st[l.id], peek: false })).concat(locked.slice(0, PEEK).map(l => ({ l, ...st[l.id], peek: true })));
      hidden = Math.max(0, locked.length - PEEK);
    }
    return { lv, state, total: ls.length, done, shown, hidden };
  });
}

/**
 * Kullanıcının görebileceği içerik: açılmış derslerin kelime ve cümleleri + öğrendiği kelimeler.
 * Sözlük, Konuşma, Alıştırma ve günün kelimeleri yalnızca bunları gösterir (Çevir hepsinde arar).
 */
export function unlocked(course, S) {
  const st = lessonStatus(course, S), words = new Set(Object.keys(S.learned)), sentences = new Set();
  course.lessons.forEach(l => {
    if (!st[l.id].open) return;
    (l.words || []).forEach(id => words.add(id));
    (l.sentences || []).forEach(id => sentences.add(id));
  });
  return { words, sentences };
}

/** Kelimenin ya da cümlenin geçtiği ilk ders (Çevir'de "şu derste açılır" demek için). */
export const lessonOf = (course, id) => course.lessons.find(l => (l.words || l.sentences).includes(id)) || null;
