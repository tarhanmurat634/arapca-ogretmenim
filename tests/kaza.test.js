import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../www/js/kaza.js';

test('kaza namazı: ekle, kıl, geri al, sıfırın altına inmez', () => {
  const S = {};
  assert.equal(K.toplam(S), 0);
  assert.equal(K.toplu(S, 2, 'gun'), 2); assert.equal(K.toplam(S), 12);
  assert.equal(K.toplu(S, 1, 'ay', false), 30); assert.equal(S.kaza.n.vitir, 2); assert.equal(S.kaza.n.sabah, 32);
  assert.equal(K.kildim(S, 'sabah', '2027-01-01'), true); assert.equal(S.kaza.n.sabah, 31); assert.equal(K.bugun(S, '2027-01-01'), 1);
  K.geri(S, 'sabah', '2027-01-01'); assert.equal(S.kaza.n.sabah, 32); assert.equal(K.bugun(S, '2027-01-01'), 0);
  S.kaza.n.vitir = 0; assert.equal(K.kildim(S, 'vitir', '2027-01-01'), false); assert.equal(S.kaza.n.vitir, 0);
  assert.equal(K.add(S, 'ogle', -1000), -32); assert.equal(S.kaza.n.ogle, 0);
  assert.equal(K.toplu(S, 'abc'), 0); assert.equal(K.toplu(S, -3), 0);
  assert.equal(K.toplu(S, 1, 'yil'), 365);
});

test('oruç: borç ve Ramazan takvimi', () => {
  const S = { kaza: { n: { sabah: '3' } } };
  assert.equal(K.get(S).n.sabah, 3, 'bozuk/eski veri düzeltilir');
  assert.equal(K.oruc(S, 5), 5); assert.equal(K.oruc(S, -9), -5); assert.equal(S.kaza.oruc, 0);
  assert.equal(K.ram(S, 2027).length, 30);
  assert.equal(K.cycle(S, 2027, 0), 1); assert.equal(K.cycle(S, 2027, 1), 1); assert.equal(K.cycle(S, 2027, 1), 2); assert.equal(K.cycle(S, 2027, 2), 1); assert.equal(K.cycle(S, 2027, 2), 2); assert.equal(K.cycle(S, 2027, 2), 0);
  assert.deepEqual(K.ramSay(S, 2027), { tuttu: 1, kaza: 1 });
  assert.deepEqual(K.ramSay(S, 2026), { tuttu: 0, kaza: 0 }, 'yıllar ayrı');
});

test('oruç: Ramazan\'da tutulamayanlar bir kez eklenir', () => {
  const S = {}; K.cycle(S, 2027, 3); K.cycle(S, 2027, 3); K.cycle(S, 2027, 4); K.cycle(S, 2027, 4);
  assert.equal(K.ramEkle(S, 2027), 2); assert.equal(S.kaza.oruc, 2);
  assert.equal(K.ramEkle(S, 2027), 0, 'ikinci kez eklenmez');
  K.cycle(S, 2027, 5); K.cycle(S, 2027, 5); assert.equal(K.ramEkle(S, 2027), 1); assert.equal(S.kaza.oruc, 3);
});
