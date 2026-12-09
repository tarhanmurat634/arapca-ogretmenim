import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as C from '../www/js/course.js';
import { DEFAULTS, migrate } from '../www/js/state.js';
import { seeded } from '../www/js/util.js';

const load = f => JSON.parse(readFileSync(new URL('../www/data/' + f, import.meta.url)));
const words = load('words.json'), topics = load('topics.json'), course = load('lessons.json');
const sentences = topics.flatMap(t => t.items.map(s => ({ cat: t.id, ...s })));

test('lessons.json: id benzersiz, her kelime/cümle var, seviyeler sıralı', () => {
  const ids = course.lessons.map(l => l.id);
  assert.equal(new Set(ids).size, ids.length);
  const wIds = new Set(words.map(w => w.id)), sIds = new Set(sentences.map(s => s.id)), lv = course.levels.map(l => l.id);
  let last = 0;
  for (const l of course.lessons) {
    assert.ok(lv.includes(l.level), l.id + ' seviye');
    assert.ok(lv.indexOf(l.level) >= last, l.id + ' seviyeler karışmamalı'); last = lv.indexOf(l.level);
    assert.ok(!!l.words !== !!l.sentences, l.id + ' ya kelime ya cümle dersi');
    (l.words || []).forEach(id => assert.ok(wIds.has(id), l.id + ': ' + id));
    (l.sentences || []).forEach(id => assert.ok(sIds.has(id), l.id + ': ' + id));
    assert.ok((l.words || l.sentences).length >= 3);
  }
});

test('Dersler sırayla açılır; seviye sınavı üst seviyenin ilk dersini açar', () => {
  const S = DEFAULTS();
  let st = C.lessonStatus(course, S);
  assert.equal(st.d01.open, true); assert.equal(st.d02.open, false);
  assert.equal(C.nextLesson(course, S).id, 'd01');
  C.recordLesson(S, 'd01', 7, 10, '2026-12-09'); // %70: geçemedi
  assert.equal(C.lessonStatus(course, S).d02.open, false);
  assert.equal(C.recordLesson(S, 'd01', 9, 10, '2026-12-09'), true);
  assert.equal(S.lessons.d01.stars, 2);
  C.recordLesson(S, 'd01', 8, 10, '2026-12-10'); // daha kötü sonuç en iyiyi silmez
  assert.equal(S.lessons.d01.stars, 2);
  st = C.lessonStatus(course, S);
  assert.equal(st.d02.open, true); assert.equal(C.nextLesson(course, S).id, 'd02');
  const S2 = { ...DEFAULTS(), level: 'orta' };
  const firstOrta = course.lessons.find(l => l.level === 'orta'), firstIleri = course.lessons.find(l => l.level === 'ileri');
  st = C.lessonStatus(course, S2);
  assert.equal(st[firstOrta.id].open, true); assert.equal(st.d05.open, true, 'alt seviye tekrar için açık');
  assert.equal(st[firstIleri.id].open, false);
  assert.equal(C.nextLesson(course, S2).id, firstOrta.id);
});

test('Yıldız ve seviye hesabı', () => {
  assert.deepEqual([C.stars(10, 10), C.stars(9, 10), C.stars(8, 10), C.stars(7, 10), C.stars(0, 0)], [3, 2, 1, 0, 0]);
  assert.equal(C.placementLevel({ bas: [2, 5], orta: [5, 5], ileri: [5, 5] }), 'bas');
  assert.equal(C.placementLevel({ bas: [4, 5], orta: [3, 5], ileri: [0, 5] }), 'orta');
  assert.equal(C.placementLevel({ bas: [5, 5], orta: [4, 5], ileri: [1, 5] }), 'ileri');
});

test('Ders ve seviye sınavı soruları üretilir', () => {
  for (const l of course.lessons) {
    const qs = C.lessonQuiz(l, words, sentences, seeded(1));
    assert.ok(qs.length >= Math.min(8, (l.words || l.sentences).length), l.id);
    assert.ok(qs.length <= 12);
    assert.ok(qs.filter(q => q.kind === 'write').length <= 2);
  }
  const p = C.placementQuiz(course, words, sentences, seeded(2));
  assert.equal(p.length, 15);
  assert.deepEqual(['bas', 'orta', 'ileri'].map(lv => p.filter(q => q.lv === lv).length), [5, 5, 5]);
  assert.ok(p.every(q => q.src === 'words' || q.src === 'sentences'));
});

test('Puan ve 2 → 3 kayıt dönüşümü', () => {
  const S = migrate({ schema: 2, learned: { su: '2026-01-01' }, wrong: {}, days: {}, tests: [] });
  assert.ok(S.schema >= 3); assert.equal(S.goal, 20); assert.equal(S.level, 'bas'); assert.equal(S.placed, '');
  assert.deepEqual(S.learned, { su: '2026-01-01' });
  C.addXp(S, 2, 'g1'); C.addXp(S, 10, 'g1'); C.addXp(S, 2, 'g2');
  assert.equal(C.xpOn(S, 'g1'), 12); assert.equal(C.totalXp(S), 14);
});

test('Dersler ekranı her şeyi göstermez: sonraki seviyeler ve uzak dersler gizli', () => {
  const S = DEFAULTS();
  let v = C.courseView(course, S);
  assert.deepEqual(v.map(x => x.state), ['current', 'future', 'future']);
  assert.equal(v[0].shown.filter(x => !x.peek).length, 1, 'yalnızca ilk ders açık');
  assert.equal(v[0].shown.filter(x => x.peek).length, C.PEEK, 'sıradaki 2 ders adı gizli görünür');
  assert.equal(v[0].hidden, v[0].total - 1 - C.PEEK);
  assert.equal(v[1].shown.length, 0, 'sonraki seviyenin dersleri gösterilmez');
  // Başlangıç bitince Orta şu anki seviye olur
  course.lessons.filter(l => l.level === 'bas').forEach(l => C.recordLesson(S, l.id, 10, 10, 'g'));
  v = C.courseView(course, S);
  assert.deepEqual(v.map(x => x.state), ['past', 'current', 'future']);
  assert.equal(v[0].done, v[0].total);
});

test('Açılmış içerik: yeni kullanıcı yalnızca ilk dersin kelimelerini görür', () => {
  const S = DEFAULTS();
  let u = C.unlocked(course, S);
  assert.deepEqual([...u.words].sort(), [...course.lessons[0].words].sort());
  assert.equal(u.sentences.size, 0);
  S.learned.kedi = '2026-12-01';                      // elle öğrenilen kelime de görünür
  C.recordLesson(S, 'd01', 10, 10, 'g'); C.recordLesson(S, 'd02', 10, 10, 'g');
  u = C.unlocked(course, S);
  assert.ok(u.words.has('kedi'));
  assert.equal(u.sentences.size, course.lessons[2].sentences.length, '3. ders (cümle) açıldı');
  const S2 = { ...DEFAULTS(), level: 'orta' };       // Orta'dan başlayan Başlangıç'ın hepsini görür
  const basWords = course.lessons.filter(l => l.level === 'bas').flatMap(l => l.words || []);
  assert.ok(basWords.every(id => C.unlocked(course, S2).words.has(id)));
});
