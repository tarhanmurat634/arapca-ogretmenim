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

// Ekran kodu: dualar telefon sesiyle hiç okunmaz; yalnızca ayetler hafız sesiyle çalar.
test('dua sesi: dualar ekranında telefon sesi düğmesi yok', () => {
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');
  const body = v.slice(v.indexOf('export function dualar'), v.indexOf('\n}\n', v.indexOf('export function dualar')));
  assert.ok(!/data-say|data-slow/.test(body), 'dualar() içinde doğrudan data-say olmamalı');
  const ds = v.slice(v.indexOf('function duaSes('));
  const fn = ds.slice(0, ds.indexOf('\n}\n'));
  assert.ok(!/data-say|data-slow/.test(fn), 'duaSes telefon sesi düğmesi üretmemeli');
  assert.ok(/data-hzd/.test(fn));
});

test('dua kayıtları: liste geçerli dualara ve var olan dosyalara bağlı', () => {
  const K = JSON.parse(readFileSync(new URL('../www/data/dua-kayit.json', import.meta.url), 'utf8'));
  const D = JSON.parse(readFileSync(new URL('../www/data/rehber/dualar.json', import.meta.url), 'utf8'));
  const ids = new Set(D.cats.flatMap(c => c.items.map(i => i.id)));
  for (const [id, f] of Object.entries(K.files)) {
    assert.ok(ids.has(id), 'dua yok: ' + id);
    assert.match(f, /\.(mp3|m4a)$/);
    assert.ok(readFileSync(new URL('../www/ses/dua/' + f, import.meta.url)).length > 1000, 'dosya yok ya da boş: ' + f);
  }
});

test('Deneme hoca kayıtları: her kimlik gerçek bir duaya/satıra, her dosya var; okuyanın adı depoda yok', () => {
  const K = JSON.parse(readFileSync(new URL('../www/data/dua-kayit.json', import.meta.url), 'utf8'));
  const D = JSON.parse(readFileSync(new URL('../www/data/rehber/dualar.json', import.meta.url), 'utf8'));
  const M = JSON.parse(readFileSync(new URL('../www/data/rehber/muezzin.json', import.meta.url), 'utf8'));
  const N = JSON.parse(readFileSync(new URL('../www/data/rehber/namaz.json', import.meta.url), 'utf8'));
  const ids = new Set([...D.cats.flatMap(c => c.items.map(i => i.id)), 'ezan', 'kamet', 'ezan-dua']);
  for (const st of M.steps) (st.lines || []).forEach((l, i) => ids.add('mz:' + st.id + '.' + i));
  for (const st of N.steps) (st.ar || []).forEach((l, i) => ids.add('nz:' + st.id + '.' + i));
  assert.ok(Object.keys(K.deneme).length >= 60);
  for (const [id, f] of Object.entries(K.deneme)) {
    assert.ok(ids.has(id), 'kimlik yok: ' + id);
    assert.match(f, /^h2\/[a-z0-9-]+\.mp3$/);
    assert.ok(readFileSync(new URL('../www/ses/dua/' + f, import.meta.url)).length > 1000, 'dosya yok: ' + f);
  }
  assert.equal(K.okuyan.h2, 'bir hocamız', 'okuyan adının yazılmasını istemedi');
  assert.doesNotMatch(JSON.stringify(K), /Tarhan|Aşık/i);
  const m = readFileSync(new URL('../www/js/main.js', import.meta.url), 'utf8');
  assert.match(m, /if \(!K \|\| !K\.deneme \|\| !yeniGiris\(\)\) return;/, 'kayıtlar yalnızca Deneme uygulamasında');
  assert.match(K.kilit, /^[0-9a-f]{8}$/, 'kayıtlar kontrol koduyla kilitli');
  assert.match(m, /hocaKoduAcik\(\) \? K\.deneme : \{\}/);
});
