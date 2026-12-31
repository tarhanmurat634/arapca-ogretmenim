import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as AS from '../www/js/anasayfa.js';

const D = AS.VARSAYILAN;

test('ilk açılış: mevcut kullanıcının ana sayfası bugünkü sırayla, Yeni etiketi yok', () => {
  const b = AS.birlestir(undefined);
  assert.deepEqual(b.on, D); assert.deepEqual(b.off, []); assert.deepEqual(b.yeni, []); assert.equal(b.degisti, true);
});

test('kimlikler tekil ve hepsi tanımlı; bölüm ile kısayol karışmaz', () => {
  assert.equal(new Set(D).size, D.length);
  for (const id of D) assert.ok(AS.tanimli(id), id);
  for (const id of Object.keys(AS.BOLUM)) assert.match(id, /^b:/);
  for (const id of Object.keys(AS.KISAYOL)) assert.match(id, /^k:[a-z]+$/);
});

test('güncelleme: yer korunur, kaldırılan geri gelmez, yeni özellik sona Yeni etiketiyle eklenir', () => {
  const kayit = { on: ['b:gunkel', 'k:cevir', 'b:vakit', 'b:uyari'], off: ['b:hero'], yeni: [] };
  const yeniD = [...D, 'k:kible'];      // güncellemeyle gelen yeni kısayol
  const b = AS.birlestir(kayit, yeniD);
  assert.deepEqual(b.on.slice(0, 4), kayit.on, 'kullanıcının sırası aynen kalır');
  assert.ok(!b.on.includes('b:hero'), 'kaldırılan geri gelmez'); assert.ok(b.off.includes('b:hero'));
  assert.equal(b.on.at(-1), 'k:kible'); assert.ok(b.yeni.includes('k:kible'));
  // İkinci açılışta aynı kalır, Yeni etiketi korunur, bir daha eklenmez.
  const b2 = AS.birlestir({ on: b.on, off: b.off, yeni: b.yeni }, yeniD);
  assert.deepEqual(b2.on, b.on); assert.equal(b2.degisti, false); assert.ok(b2.yeni.includes('k:kible'));
});

test('uygulamadan çıkarılan özellik iki listeden de hatasız silinir', () => {
  const b = AS.birlestir({ on: ['b:vakit', 'b:eskiozellik', 'k:alistirma', 'k:yokartik', 7, null], off: ['b:silindi', 'b:hero'], yeni: ['b:eskiozellik'] });
  assert.ok(!b.on.includes('b:eskiozellik') && !b.on.includes('k:yokartik'));
  assert.ok(!b.off.includes('b:silindi')); assert.ok(b.off.includes('b:hero'));
  assert.ok(!b.yeni.includes('b:eskiozellik')); assert.equal(b.degisti, true);
});

test('en az bir kısayol kalır; uyarılar bölümü kaldırılamaz', () => {
  let t = { on: ['b:vakit', 'b:uyari', 'k:cevir'], off: [], yeni: [] };
  const r = AS.kaldir(t, 'k:cevir'); assert.ok(r.hata); assert.ok(r.on.includes('k:cevir'));
  assert.ok(AS.kaldir(t, 'b:uyari').hata);
  // Saklanan listede hiç kısayol kalmamışsa (ör. tek kısayol uygulamadan çıktı) biri geri konur.
  const b = AS.birlestir({ on: ['b:vakit', 'b:uyari', 'k:yokartik'], off: ['k:alistirma', 'k:cevir', 'k:rapor', ...D.filter(x => x.startsWith('b:') && !['b:vakit', 'b:uyari'].includes(x))], yeni: [] });
  assert.ok(b.on.some(AS.kisayolMu));
  // Kilitli bölüm kaldırılanlara düşmüşse ana sayfaya döner.
  assert.ok(AS.birlestir({ on: ['k:cevir'], off: ['b:uyari'] }).on.includes('b:uyari'));
});

test('taşı, sırala, ekle, kaldır, varsayılana dön', () => {
  let t = { on: ['b:vakit', 'k:cevir', 'b:gunkel'], off: [], yeni: ['b:gunkel'] };
  assert.deepEqual(AS.tasi(t, 'b:gunkel', -1).on, ['b:vakit', 'b:gunkel', 'k:cevir']);
  assert.deepEqual(AS.tasi(t, 'b:vakit', -1).on, t.on, 'en üstteki yukarı gitmez');
  assert.deepEqual(AS.sirala(t, ['b:gunkel', 'b:vakit', 'k:cevir']).on, ['b:gunkel', 'b:vakit', 'k:cevir']);
  assert.deepEqual(AS.sirala(t, ['b:gunkel']).on, t.on, 'eksik sıra kabul edilmez');
  t = AS.kaldir(t, 'b:gunkel'); assert.deepEqual(t.off, ['b:gunkel']); assert.deepEqual(t.yeni, []);
  t = AS.ekle(t, 'k:kible'); assert.equal(t.on.at(-1), 'k:kible');
  t = AS.ekle(t, 'b:gunkel'); assert.deepEqual(t.off, []); assert.equal(t.on.at(-1), 'b:gunkel');
  assert.deepEqual(AS.varsayilanaDon(), { on: D, off: [], yeni: [] });
});

test('kısayollar gerçek sayfalara gider; Play sürümü ana sayfası değişmedi', () => {
  const m = readFileSync(new URL('../www/js/main.js', import.meta.url), 'utf8');
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');
  const sayfa = new Set([...v.matchAll(/^export (?:function|const) ([a-z]+)\b/gm)].map(x => x[1]));
  for (const id of Object.keys(AS.KISAYOL)) assert.ok(sayfa.has(id.slice(2)), 'sayfa yok: ' + id);
  assert.match(m, /if \(!yeniGiris\(\)\) return null;/, 'düzen yalnızca Deneme uygulamasında');
  assert.match(v, /if \(c\.yeniGiris && c\.ana\) \{/);
});
