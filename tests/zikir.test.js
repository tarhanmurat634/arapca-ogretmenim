import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as ZK from '../www/js/zikir.js';

test('zikirmatik: sayma, hedef ve tur, geri alma, sıfırlama', () => {
  const S = {}, d = '2026-12-13';
  assert.equal(ZK.cur(S).it.id, 'subhanallah'); assert.equal(ZK.get(S).hedef, 33);
  let r; for (let i = 0; i < 33; i++) r = ZK.tap(S, d);
  assert.deepEqual(r, { n: 33, tur: 1, tamam: true });
  r = ZK.tap(S, d); assert.equal(r.tamam, false); assert.equal(r.n, 34);
  assert.equal(ZK.undo(S, d), 33); assert.equal(ZK.bugun(S, d), 33); assert.equal(ZK.get(S).top.subhanallah, 33);
  ZK.reset(S); assert.equal(ZK.cur(S).n, 0); assert.equal(ZK.toplam(S), 33, 'sıfırlama toplamı silmez');
  assert.equal(ZK.undo(S, d), 0, 'sıfırdan geri alınmaz');
  ZK.pick(S, 'salavat'); ZK.tap(S, d); ZK.pick(S, 'subhanallah'); assert.equal(ZK.cur(S).n, 0); ZK.pick(S, 'salavat'); assert.equal(ZK.cur(S).n, 1, 'her zikrin sayısı ayrı');
  ZK.setHedef(S, 0); for (let i = 0; i < 40; i++) assert.equal(ZK.tap(S, d).tamam, false, 'serbestte hedef yok');
  ZK.setHedef(S, 7); assert.equal(ZK.get(S).hedef, 0, 'listede olmayan hedef seçilmez');
  ZK.pick(S, 'yok'); assert.equal(ZK.get(S).id, 'salavat');
  assert.equal(ZK.sayi(12345), '12.345');
});

test('zikirmatik: günlük kayıt 60 günle sınırlı, telefon sesi yok', () => {
  const S = {};
  for (let i = 0; i < 70; i++) ZK.tap(S, `2026-${String(1 + Math.floor(i / 28)).padStart(2, '0')}-${String(1 + i % 28).padStart(2, '0')}`);
  assert.equal(Object.keys(ZK.get(S).gun).length, 60); assert.equal(ZK.toplam(S), 70);
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');
  const f = v.slice(v.indexOf('export function zikir('), v.indexOf('/* ---------- İmsakiye'));
  assert.ok(f.length > 300); assert.doesNotMatch(f, /data-say=|data-slow=/);
});
