import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as DS from '../www/js/duases.js';

const d = JSON.parse(readFileSync(new URL('../www/data/rehber/dualar.json', import.meta.url), 'utf8'));
const all = d.cats.flatMap(c => c.items);

// KURAL: Kur'an ayeti telefonun yapay sesiyle okunmaz.
test('dua sesi: ayetler hiçbir zaman telefon sesine (TTS) gitmez', () => {
  for (const it of all) {
    const segs = DS.segments(it), tts = segs.filter(s => s.kind === 'tts').map(s => s.text).join(' ');
    for (const p of it.parts.filter(p => p.q)) assert.ok(!tts.includes(p.ar), it.id + ': ayet TTS metnine karışmış');
    const hf = segs.filter(s => s.kind === 'hafiz').flatMap(s => s.files);
    assert.deepEqual(hf, it.parts.filter(p => p.q).map(p => DS.ayahFile(p.q)), it.id);
    // ayetsiz kısımların hepsi TTS'de
    for (const p of it.parts.filter(p => !p.q)) assert.ok(tts.includes(p.ar), it.id);
  }
});

test('dua sesi: ayetin bir kısmı işaretli, dosya adları doğru', () => {
  const seg = id => DS.segments(all.find(x => x.id === id));
  assert.equal(DS.ayahFile('2:201'), '002201.mp3');
  assert.deepEqual(seg('hatim-tekabbel'), [{ kind: 'hafiz', files: ['002127.mp3'], partial: true }]);
  assert.deepEqual(seg('hatim-saffat'), [{ kind: 'hafiz', files: ['037180.mp3', '037181.mp3', '037182.mp3'], partial: false }]);
  assert.equal(seg('tsb-euzu')[0].kind, 'tts');
  assert.deepEqual(seg('tsb-euzu')[1], { kind: 'hafiz', files: ['001001.mp3'], partial: false });
  assert.equal(seg('kunut1').length, 1);
  assert.equal(seg('kunut1')[0].kind, 'tts');
  assert.ok(DS.files(d).includes('002255.mp3'));
});

// Ekran kodu: dua ekranında data-say yalnızca DS.segments'in tts kısmından beslenir.
test('dua sesi: dualar ekranı ayet metnini data-say ile göndermez', () => {
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');
  const body = v.slice(v.indexOf('export function dualar'), v.indexOf('\n}\n', v.indexOf('export function dualar')));
  assert.ok(!/data-say|data-slow/.test(body), 'dualar() içinde doğrudan data-say olmamalı');
  const ds = v.slice(v.indexOf('function duaSes('));
  assert.ok(/g\.kind === 'tts'\) return `<button class="btn alt" data-say/.test(ds));
});
