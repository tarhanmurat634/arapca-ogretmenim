import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normTr, search } from '../www/js/search.js';
import { buildQuiz, checkTyped, MIXED, KINDS } from '../www/js/quiz.js';
import { seeded } from '../www/js/util.js';

const words = JSON.parse(readFileSync(new URL('../www/data/words.json', import.meta.url)));
const topics = JSON.parse(readFileSync(new URL('../www/data/topics.json', import.meta.url)));
const data = { words, topics };
const sentences = topics.flatMap(t => t.items.map(s => ({ cat: t.id, ...s })));

test('normTr Türkçe harfleri ve noktalamayı sadeleştirir', () => {
  assert.equal(normTr('Teşekkür Ederim!'), 'tesekkur ederim');
  assert.equal(normTr('IŞIK, ılık'), 'isik ilik');
  assert.equal(normTr('Çay (sıcak)'), 'cay');
});

test('Çevir: Türkçe kelime bulunur, en iyi eşleşme başta', () => {
  const r = search('su', data);
  assert.ok(r.words.length > 0);
  assert.equal(normTr(r.words[0].tr), 'su');
  assert.ok(search('tesekkur', data).sentences.length + search('tesekkur', data).words.length > 0, 'şapkasız yazım da bulunmalı');
});

test('Çevir: Arapça yazınca da bulunur, boş ve anlamsız sorgu sonuç vermez', () => {
  const w = words.find(x => x.fasih.ar.length > 3);
  assert.ok(search(w.fasih.ar, data).words.some(x => x.id === w.id));
  assert.deepEqual(search('   ', data), { words: [], sentences: [] });
  const r = search('qxzqxz', data);
  assert.equal(r.words.length + r.sentences.length, 0);
});

test('Soru üretici: 10 soru, 4 farklı şık, doğru cevap şıklarda', () => {
  for (const kinds of [MIXED, ['img-ar'], ['write'], ['tr-ar']]) {
    const qs = buildQuiz(words, words, kinds, 10, seeded(7));
    assert.equal(qs.length, 10);
    const byId = Object.fromEntries(words.map(w => [w.id, w]));
    for (const q of qs) {
      if (q.kind === 'write') { assert.equal(q.options.length, 0); continue; }
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.options.includes(q.id));
      const trs = q.options.map(o => byId[o].tr);
      assert.equal(new Set(trs).size, 4, 'aynı anlamlı iki şık olmamalı');
      if (q.kind === 'img-ar') {
        assert.ok(byId[q.id].img);
        assert.equal(q.options.filter(o => byId[o].img === byId[q.id].img).length, 1, 'aynı resimli yanlış şık olmamalı');
      }
    }
  }
});

test('Soru üretici: cümleler ve az öğe', () => {
  const qs = buildQuiz(sentences, sentences, ['sent-listen'], 10, seeded(3));
  assert.equal(qs.length, 10);
  assert.ok(Object.values(KINDS).some(k => k.src === 'sentences'));
  assert.equal(buildQuiz(words.slice(0, 2), words, ['ar-tr'], 10).length, 2);
  assert.equal(buildQuiz(words.filter(w => !w.img), words, ['img-ar'], 10).length, 0);
});

test('Yazma kontrolü: hareke ve hemze önemsiz, bir harf farkı "neredeyse"', () => {
  assert.equal(checkTyped('كتاب', ['كِتَابٌ']), 'ok');
  assert.equal(checkTyped('اسد', ['أَسَد']), 'ok');
  assert.equal(checkTyped('كتب', ['كِتَابٌ']), 'near');
  assert.equal(checkTyped('بيت', ['كِتَابٌ']), 'bad');
  assert.equal(checkTyped('', ['كِتَابٌ']), 'bad');
  assert.equal(checkTyped('ماء', ['مَيَّة', 'مَاء']), 'ok');
});
