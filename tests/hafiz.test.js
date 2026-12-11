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
