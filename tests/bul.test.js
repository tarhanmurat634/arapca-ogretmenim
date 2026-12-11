import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as B from '../www/js/bul.js';

const j = f => JSON.parse(readFileSync(new URL('../www/data/' + f, import.meta.url), 'utf8'));
const data = { words: j('words.json'), letters: j('letters.json'), topics: j('topics.json'), course: j('lessons.json'),
  sureler: j('rehber/sureler.json'), dualar: j('rehber/dualar.json'), gram: j('dilbilgisi.json') };
const first = data.course.lessons[0].id;
const L = B.index(data, { lessonOpen: id => id === first, topicOpen: id => id === data.topics[0].id });
const top = q => B.find(L, q)[0];

test('arama: sure, sayfa, dua, dilbilgisi, harf bulunur', () => {
  assert.equal(top('yasin').go, 'sure');
  assert.equal(top('yasin').set.sure, 36);
  assert.equal(top('Yâsîn').set.sure, 36);
  assert.equal(top('namaz vakti').go, 'vakit');
  assert.equal(top('ezan').go, 'vakit');
  assert.equal(top('zekat').go, 'zekat');
  assert.ok(B.find(L, 'tavaf').slice(0, 5).some(x => x.go === 'umre'));
  assert.equal(top('tavaf').go, 'dualar');
  assert.equal(top('subhaneke').go, 'dualar');
  assert.ok(top('subhaneke').el.startsWith('dua-'));
  assert.equal(top('zamirler').go, 'dilbilgisi');
  assert.equal(top('tesbihat').set.dc, 'tesbihat');
  assert.equal(top('hatim duası').set.dc, 'hatim');
  assert.equal(top('kunut').el, 'dua-kunut1');
  assert.equal(top('yedek').go, 'ayarlar');
  assert.equal(top('يس').set.sure, 36);
});

test('arama: kilitli dersler ve konular dizine girmez, kelimeler Arapçasız Çevir\'e gider', () => {
  const ders = L.filter(x => x.type === 'Ders');
  assert.equal(ders.length, 1);
  assert.equal(L.filter(x => x.type === 'Konuşma').length, 1);
  const w = B.find(L, 'su').filter(x => x.type === 'Kelime');
  assert.ok(w.length >= 1 && w.length <= 5);
  for (const x of L.filter(x => x.type === 'Kelime' || x.type === 'Cümle')) { assert.equal(x.go, 'cevir'); assert.equal(x.ar, undefined); }
  // tam eşleşen kelime öne geçer; kısa arama "suresi"ni bulmaz
  const r = B.find(L, 'su');
  assert.equal(r[0].t, 'su');
  assert.ok(!r.some(x => x.type === 'Sure'));
  // kısmi eşleşen kelimeler sayfaların ardından gelir
  const z = B.find(L, 'zekat');
  assert.equal(z[0].go, 'zekat');
});

test('arama: boş ve anlamsız arama', () => {
  assert.deepEqual(B.find(L, ''), []);
  assert.deepEqual(B.find(L, '   '), []);
  assert.deepEqual(B.find(L, 'qqqzzzxx'), []);
});
