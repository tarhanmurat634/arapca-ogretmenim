import test from 'node:test';
import assert from 'node:assert/strict';
import * as CV from '../www/js/ceviri.js';

test('gereken dil paketleri: İngilizce telefonla gelir, indirilmez', () => {
  assert.deepEqual(CV.needs('tr', 'ar'), ['tr', 'ar']);
  assert.deepEqual(CV.needs('en', 'ar'), ['ar']);
  assert.deepEqual(CV.missing(['tr'], 'tr', 'ar'), ['ar']);
  assert.deepEqual(CV.missing(['tr', 'ar', 'en'], 'ar', 'tr'), []);
  assert.deepEqual(CV.missing(undefined, 'tr', 'en'), ['tr']);
});

test('karşılıklı konuşmada sıra: ben kendi dilimden, karşı taraf Arapçadan çevrilir', () => {
  assert.deepEqual(CV.turn('ben', 'tr', 'ar'), ['tr', 'ar']);
  assert.deepEqual(CV.turn('o', 'tr', 'ar'), ['ar', 'tr']);
  assert.equal(CV.rtl('ar'), true);
  assert.equal(CV.rtl('tr'), false);
});

test('karşılıklı konuşmada karşı taraf İngilizce de konuşabilir', () => {
  assert.deepEqual(CV.turn('o', 'tr', 'en'), ['en', 'tr']);
  assert.deepEqual(CV.theirsFor('tr'), ['ar', 'en']);
  assert.deepEqual(CV.theirsFor('en'), ['ar', 'tr']);
  assert.equal(CV.fixTheirs('en', 'en'), 'ar');
  assert.equal(CV.fixTheirs('tr', 'en'), 'en');
  assert.deepEqual(CV.needs('tr', 'en'), ['tr']);
});
