import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from '../www/js/kayit.js';

test('kendi sesini kaydet: bellekte en fazla KEEP kayıt, aynı anahtar yenilenir', () => {
  const m = new Map();
  assert.deepEqual(K.keep(m, 'a', 1, 3), []);
  K.keep(m, 'b', 2, 3); K.keep(m, 'c', 3, 3);
  assert.deepEqual(K.keep(m, 'a', 4, 3), [1], 'eski kayıt atılır');
  assert.deepEqual([...m.keys()], ['b', 'c', 'a']);
  assert.deepEqual(K.keep(m, 'd', 5, 3), [2], 'en eski çıkar');
  assert.deepEqual([...m.keys()], ['c', 'a', 'd']);
  assert.equal(K.supported(), false, 'Node ortamında kayıt yok');
});

test('kendi sesini kaydet: Android izinleri ve kayıt dosyaya yazılmıyor', () => {
  const man = readFileSync(new URL('../android/app/src/main/AndroidManifest.xml', import.meta.url), 'utf8');
  for (const p of ['RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS']) assert.ok(man.includes(`android.permission.${p}"`), p);
  const src = readFileSync(new URL('../www/js/kayit.js', import.meta.url), 'utf8');
  assert.ok(!/localStorage|Filesystem|fetch\(|XMLHttpRequest/.test(src), 'kayıt saklanmaz ve gönderilmez');
});
