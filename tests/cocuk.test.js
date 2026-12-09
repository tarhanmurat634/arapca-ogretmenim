import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from '../www/js/kids.js';
import { seeded } from '../www/js/util.js';

const words = JSON.parse(readFileSync(new URL('../www/data/words.json', import.meta.url)));

test('Bas konuş: yalnızca resimli kelimeler, tekrarsız, önce açılmış olanlar', () => {
  const pics = words.filter(w => w.img);
  assert.ok(pics.length >= K.ROUND, 'en az bir tur kadar resimli kelime olmalı');
  const open = new Set(pics.slice(0, 3).map(w => w.id));
  const ids = K.pick(words, open, K.ROUND, seeded(42));
  assert.equal(ids.length, K.ROUND);
  assert.equal(new Set(ids).size, ids.length);
  const byId = Object.fromEntries(words.map(w => [w.id, w]));
  ids.forEach(id => assert.ok(byId[id].img));
  assert.deepEqual(new Set(ids.slice(0, 3)), open);
  assert.equal(new Set(ids.map(id => byId[id].tr)).size, ids.length);
});

test('Bas konuş: doğru söyleyince yıldız, Fasih de kabul', () => {
  assert.equal(K.judge(['قطة', 'قِطَّةٌ'], ['قطه']).ok, true);
  assert.equal(K.judge(['بس', 'قِطَّةٌ'], ['قطة']).ok, true);
  assert.equal(K.judge(['قِطَّةٌ'], ['كلب']).ok, false);
  assert.equal(K.judge(['قِطَّةٌ'], []).pct, 0);
});
