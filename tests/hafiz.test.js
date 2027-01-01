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

test('hafız: okuyucu seçimi (her okuyucunun izni ayrı, Play sürümünde izinsiz okuyucu görünmez)', async () => {
  const ids = HZ.RECITERS.map(r => r.id);
  assert.deepEqual(ids, ['maher', 'minsavi', 'minsavi-muallim', 'abdullah']);
  assert.equal(new Set(HZ.RECITERS.map(r => r.dir)).size, ids.length, 'her okuyucunun klasörü ayrı');
  assert.equal(HZ.RECITERS[0].dir, 'hafiz/maher64', 'eski indirmeler korunur');
  assert.equal(HZ.RECITERS[0].base, HZ.BASE);
  for (const r of HZ.RECITERS) {
    assert.equal(r.izin, false, r.id + ': izin gelmeden true yapılmaz');
    if (r.id === 'abdullah') assert.equal(r.base, 'https://raw.githubusercontent.com/tarhanmurat634/arapca-ogretmenim-ses/main/abdullah/');
    else assert.match(r.base, /^https:\/\/everyayah\.com\/data\/[\w-]+\/$/);
    assert.ok(r.name && (r.sizeMB > 0 || r.id === 'abdullah'));
  }
  // Abdullah Çalışkan kaydı yalnızca kapsamındaki ayetleri indirir
  assert.equal(HZ.kapsamda([[78, 1, 40]], '078040.mp3'), true);
  assert.equal(HZ.kapsamda([[78, 1, 40]], '079001.mp3'), false);
  assert.equal(HZ.kapsamda(undefined, '067001.mp3'), true);
  // Test ortamında (deneme yok) hiçbir okuyucu listelenmez; seçili okuyucu varsayılan Mahir'dir.
  assert.deepEqual(HZ.list(), []);
  assert.equal(HZ.cur().id, 'maher');
  assert.equal(HZ.setReciter('yok'), 'maher');
  assert.equal(HZ.setReciter('minsavi'), 'minsavi');
  assert.equal(HZ.setReciter('maher'), 'maher');
  const main = readFileSync(new URL('../www/js/main.js', import.meta.url), 'utf8');
  assert.match(main, /HZ\.setReciter\(S\.okuyucu\)/, 'seçim uygulama açılınca geri yüklenir');
});

test('ses düzeltmeleri: yalnız yerel sürümden sonra değişen ve telefonda olan dosyalar', () => {
  const j = { surum: 3, degisen: { '2': ['093011.mp3', '097004.mp3'], '3': ['001001.mp3', '093011.mp3'] } };
  const have = new Set(['093011.mp3', '001001.mp3']);
  assert.deepEqual(HZ.degisenler(j, 1, have), ['001001.mp3', '093011.mp3']);
  assert.deepEqual(HZ.degisenler(j, 2, have), ['001001.mp3', '093011.mp3']);
  assert.deepEqual(HZ.degisenler(j, 3, have), []);
  assert.deepEqual(HZ.degisenler(null, 1, have), []);
  assert.equal(HZ.RECITERS.find(r => r.id === 'abdullah').guncel, true);
});
