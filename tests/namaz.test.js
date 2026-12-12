import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as NZ from '../www/js/namaz.js';

const N = JSON.parse(readFileSync(new URL('../www/data/rehber/namaz.json', import.meta.url), 'utf8'));
const D = JSON.parse(readFileSync(new URL('../www/data/rehber/dualar.json', import.meta.url), 'utf8'));
const duaIds = new Set(D.cats.flatMap(c => c.items.map(i => i.id)));

test('namaz rehberi: kontrol notu, dört mezhep, üç namaz', () => {
  assert.equal(N.reviewed, false, 'hoca kontrolü bitmeden reviewed true yapılmaz');
  assert.match(N.note, /kontrol/);
  assert.deepEqual(N.mezhepler.map(m => m.id), NZ.MEZHEP);
  assert.deepEqual(N.namazlar.map(n => n.r), [2, 3, 4]);
});

test('namaz rehberi: her mezhep ve rekât için adımlar eksiksiz', () => {
  for (const mz of NZ.MEZHEP) for (const [r, n] of [[2, 11], [3, 13], [4, 14]]) {
    const S = NZ.steps(N, mz, r);
    assert.equal(S.length, n, `${mz} ${r} rekât`);
    for (const s of S) {
      assert.ok(s.text.length > 20, `${mz} ${r} ${s.id}: metin boş`);
      assert.doesNotMatch(s.text, /\{|\}|undefined/, `${mz} ${r} ${s.id}: doldurulmamış yer`);
      for (const id of s.dua) assert.ok(duaIds.has(id), 'dua bulunamadı: ' + id);
    }
    assert.equal(S[0].id, 'hazirlik'); assert.equal(S[S.length - 1].id, 'selam');
  }
});

test('namaz rehberi: mezhep farkları doğru yerde', () => {
  const step = (mz, r, id) => NZ.steps(N, mz, r).find(s => s.id === id).text;
  assert.match(step('safii', 2, 'rekat2'), /kunut/); assert.match(step('maliki', 2, 'rekat2'), /kunut/);
  assert.match(step('hanefi', 2, 'rekat2'), /kunut okunmaz/);
  assert.doesNotMatch(step('safii', 4, 'rekat2'), /kunut/, 'kunut yalnızca sabah namazında');
  assert.match(step('maliki', 2, 'kiyam'), /yana salınır/);
  assert.match(step('maliki', 2, 'secde'), /önce eller/);
  assert.match(step('hanefi', 2, 'niyet'), /sabah namazının/); assert.match(step('hanefi', 3, 'niyet'), /akşam namazının/);
  assert.match(step('hanbeli', 2, 'sonoturus'), /Sol ayak üzerine/); assert.match(step('hanbeli', 4, 'sonoturus'), /Sol kalça/);
  assert.match(step('maliki', 2, 'selam'), /bir kez/);
  assert.equal(NZ.speakText({ title: 'Rükû', text: '“Allâhü ekber” deyin.' }), 'Rükû. Allâhü ekber deyin.');
});
