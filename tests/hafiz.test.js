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
