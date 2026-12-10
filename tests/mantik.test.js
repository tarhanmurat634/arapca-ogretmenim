// Puanlama, kayıt göçü ve yedekleme mantığının testleri.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normAr, scoreSpeech, lev, seeded, shuffle } from '../www/js/util.js';
import { migrate, SCHEMA, exportBackup, parseBackup, DEFAULTS } from '../www/js/state.js';

test('normAr harekeleri ve hemzeleri sadeleştirir', () => {
  assert.deepEqual(normAr('أَهْلًا وَسَهْلًا.'), ['اهلا', 'وسهلا']);
  assert.deepEqual(normAr('مَدْرَسَةٌ'), ['مدرسه']);
});

test('lev uzaklığı', () => {
  assert.equal(lev('كتاب', 'كتاب'), 0);
  assert.equal(lev('كتاب', 'كتب'), 1);
});

test('telaffuz puanı: tam, kısmi, boş', () => {
  assert.equal(scoreSpeech('صَبَاحُ الْخَيْرِ.', ['صباح الخير']).pct, 100);
  const r = scoreSpeech('أُرِيدُ كُوبَ شَايٍ.', ['اريد قهوة', 'اريد كوب شاي']);
  assert.equal(r.pct, 100);
  assert.equal(r.heard, 'اريد كوب شاي');
  const k = scoreSpeech('أُرِيدُ كُوبَ شَايٍ.', ['اريد قهوه']);
  assert.equal(k.pct, 33);
  assert.deepEqual(k.words.map(w => w.ok), [true, false, false]);
  assert.equal(scoreSpeech('مرحبا', []).pct, 0);
});

test('günün kelimeleri her gün aynı sırayı verir', () => {
  const a = shuffle([1, 2, 3, 4, 5, 6], seeded(20261209)), b = shuffle([1, 2, 3, 4, 5, 6], seeded(20261209));
  assert.deepEqual(a, b);
});

test('sürüm 1 kaydı kayıpsız güncel biçime çevrilir', () => {
  const v1 = { style: 'eg', learned: { 0: '2026-12-01', 21: '2026-12-02' }, wrong: { 5: 2 }, days: { '2026-12-01': 1 }, tests: [{ d: '2026-12-01', ok: 7, n: 10 }] };
  let backedUp = null;
  const s = migrate(v1, (n, copy) => { backedUp = backedUp || { n, copy }; });
  assert.equal(s.schema, SCHEMA);
  assert.deepEqual(s.learned, { merhaba: '2026-12-01', su: '2026-12-02' });
  assert.deepEqual(s.wrong, { evet: 2 });
  assert.equal(s.style, 'eg');
  assert.equal(s.tests.length, 1);
  assert.equal(backedUp.n, 1);
  assert.deepEqual(backedUp.copy.learned, v1.learned, 'göçten önce eski hâli yedeklenmeli');
});

test('daha yeni sürümden gelen kayıt reddedilir', () => {
  assert.throws(() => migrate({ schema: SCHEMA + 1 }));
});

test('yedek al / geri yükle', () => {
  const S = Object.assign(DEFAULTS(), { learned: { cay: '2026-12-09' } });
  const back = parseBackup(exportBackup(S));
  assert.deepEqual(back.learned, S.learned);
  assert.throws(() => parseBackup('{"x":1}'), /yedeği değil/);
  assert.throws(() => parseBackup('bozuk'), /okunamadı/);
});

test('geri tuşu: her sayfanın bir üst sayfası var, ana sayfada çıkılır', async () => {
  const { parentOf, EXTRA, TABS } = await import('../www/js/views.js');
  assert.equal(parentOf('home'), null);
  assert.equal(parentOf('tahta'), 'alistirma');
  assert.equal(parentOf('sure'), 'sureler');
  assert.equal(parentOf('defter'), 'cevir');
  assert.equal(parentOf('test', { from: 'alistirma' }), 'alistirma');
  assert.equal(parentOf('test', { from: 'ogren', lesson: { id: 'd01' } }), 'ders');
  assert.equal(parentOf('ayarlar', null, 'rehber'), 'rehber');
  for (const v of [...EXTRA, 'dersler', 'kelimeler', 'harfler', 'cumleler', 'alistirma', 'cevir', 'rehber', 'oyun', 'ders']) assert.ok(parentOf(v, { from: 'home' }, 'home'), v);
  assert.ok(TABS.length);
});
