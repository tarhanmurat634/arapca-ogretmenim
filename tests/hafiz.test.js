import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as HZ from '../www/js/hafiz.js';

const d = JSON.parse(readFileSync(new URL('../www/data/rehber/sureler.json', import.meta.url)));

test('hafız sesi izin alınana kadar kapalı', () => {
  assert.equal(HZ.ACIK, false);
  assert.equal(HZ.acik(), false);
});

test('ayet dosya adları ve dinleme sırası', () => {
  assert.equal(HZ.file(1, 1), '001001.mp3');
  assert.equal(HZ.file(114, 6), '114006.mp3');
  const all = HZ.files(d.surahs);
  assert.equal(all.length, d.surahs.reduce((n, s) => n + s.ayahs.length, 0));
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual(HZ.playlist(112, 4), ['112001.mp3', '112002.mp3', '112003.mp3', '112004.mp3']);
  assert.deepEqual(HZ.playlist(112, 2, 2, 2), ['112002.mp3', '112002.mp3']);
});

// Hafız sesi Play sürümünde izin gelene kadar kapalı kalmalı: deneme anahtarı yalnızca debug derlemesine girer.
test('hafız: deneme anahtarı yalnızca test APK\'sında', async () => {
  const { existsSync, readFileSync } = await import('node:fs');
  const u = p => new URL('../' + p, import.meta.url);
  assert.equal(JSON.parse(readFileSync(u('android/app/src/debug/assets/public/deneme.json'), 'utf8')).hafiz, true);
  assert.ok(!existsSync(u('www/deneme.json')), 'www/deneme.json Play sürümüne de girer, olmamalı');
  assert.ok(!existsSync(u('android/app/src/release/assets/public/deneme.json')));
  assert.ok(!existsSync(u('android/app/src/main/assets/public/deneme.json')) || !existsSync(u('www/deneme.json')));
  const H = await import('../www/js/hafiz.js');
  assert.equal(H.ACIK, false, 'İzin gelmeden ACIK true yapılmaz');
  assert.match(H.BASE, /Maher_AlMuaiqly_64kbps\/$/);
});

test('hafız: asılı kalan indirme zaman aşımına uğrar, hata tekrar denenir', async () => {
  await assert.rejects(HZ.timeout(new Promise(() => {}), 20, 'x.mp3'), /Zaman aşımı: x\.mp3/);
  assert.equal(await HZ.timeout(Promise.resolve(5), 20), 5);
  let n = 0;
  assert.equal(await HZ.withRetry(async () => { if (++n < 3) throw new Error('ağ'); return 'ok'; }, 3, 1), 'ok');
  assert.equal(n, 3);
  n = 0;
  await assert.rejects(HZ.withRetry(async () => { n++; throw new Error('hep'); }, 2, 1), /hep/);
  assert.equal(n, 2);
});

test('hafız: sure sesi için gereken dosyalar (besmele dahil)', () => {
  const s = n => d.surahs.find(x => x.n === n);
  assert.deepEqual(HZ.surahFiles(s(1)), HZ.playlist(1, 7));
  assert.deepEqual(HZ.surahFiles(s(112)), ['001001.mp3', ...HZ.playlist(112, 4)]);
});

test('hafız: tekrar sayısı okurken değişebilir (her ayet sonunda o anki seçim)', () => {
  // 3 tekrar seçiliyken: aynı ayet tekrar
  assert.deepEqual(HZ.step(0, 0, 3, 4), { i: 0, r: 1 });
  assert.deepEqual(HZ.step(0, 2, 3, 4), { i: 1, r: 0 });
  // okurken 3'ten 1'e düşürüldü: kalan tekrarlar atlanır, sonraki ayete geçilir
  assert.deepEqual(HZ.step(0, 1, 1, 4), { i: 1, r: 0 });
  // 1'den 5'e çıkarıldı: o ayet de 5'e tamamlanır
  assert.deepEqual(HZ.step(2, 0, 5, 4), { i: 2, r: 1 });
  // son ayet bitince null
  assert.equal(HZ.step(3, 0, 1, 4), null);
  // sure başındaki besmele (once=1) tekrar edilmez
  assert.deepEqual(HZ.step(0, 0, 5, 4, 1), { i: 1, r: 0 });
  assert.deepEqual(HZ.step(1, 0, 5, 4, 1), { i: 1, r: 1 });
  // sure ekranı tekrarı listeye gömmez, o anki seçimi verir
  const m = readFileSync(new URL('../www/js/main.js', import.meta.url), 'utf8');
  assert.match(m, /\(\) => ui\.hz\.rep \|\| 1/);
});
