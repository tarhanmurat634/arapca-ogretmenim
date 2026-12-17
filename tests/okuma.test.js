import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as OK from '../www/js/okuma.js';
import * as V from '../www/js/views.js';
import { DEFAULTS, SHARED } from '../www/js/state.js';
const src = f => readFileSync(new URL('../www/' + f, import.meta.url), 'utf8');
const json = f => JSON.parse(src(f));
const d = json('data/rehber/okuma.json'), su = json('data/rehber/sureler.json');

test('okuma yolu: hoca onayına kadar kontrol aşamasında; 6 Mushaf işareti', () => {
  assert.equal(d.reviewed, false);
  assert.deepEqual(d.isaretler.map(t => t.id), ['kucuk-elif', 'med', 'kucuk-vav', 'vasil-elif', 'durak', 'secde']);
  for (const t of d.isaretler) { assert.ok(t.ad && t.isaret && t.aciklama.length, t.id); assert.ok(t.ornekler.length, t.id + ' örneği var'); }
  assert.equal(new Set(d.isaretler.map(t => t.id)).size, d.isaretler.length, 'kimlikler tekil');
});

test('örnekler Kur\'an metninden birebir: parçalar birleşince kelimenin kendisi, metin JSON\'a kopyalanmaz', () => {
  for (const t of d.isaretler) for (const o of t.ornekler) {
    const ex = OK.example(su, o);
    assert.ok(ex, `${t.id}: ${o.s}:${o.a} kelime ${o.k} bulunamadı`);
    assert.equal(ex.parts.join(''), ex.word, t.id);
    assert.equal(ex.words.join(' '), ex.ayah.ar, t.id + ': ayet aynen');
    assert.ok(o.vurgu.length <= 4, t.id + ': yalnızca küçük bir parça (metin kopyası değil)');
    assert.ok(!('ar' in o), t.id + ': ayet metni okuma.json\'da yazılmaz');
  }
  // vurgunun gerçekten anlatılan işareti içerdiği
  const has = (id, ch) => d.isaretler.find(t => t.id === id).ornekler.every(o => o.vurgu.includes(ch) || (id === 'kucuk-vav'));
  assert.ok(has('kucuk-elif', 'ٰ')); assert.ok(has('med', 'ٓ')); assert.ok(has('vasil-elif', 'ٱ'));
  assert.ok(has('durak', 'ۖ')); assert.ok(has('secde', '۩'));
  const kv = d.isaretler.find(t => t.id === 'kucuk-vav').ornekler;
  assert.ok(kv[0].vurgu.includes('ۥ') && kv[1].vurgu.includes('ۦ'), 'küçük vav ve küçük ye');
});

test('bulunamayan yer ya da parça null döner (yanlış metin gösterilmez)', () => {
  assert.equal(OK.example(su, { s: 1, a: 99, k: 0, vurgu: 'x' }), null);
  assert.equal(OK.example(su, { s: 1, a: 1, k: 0, vurgu: 'zzz' }), null);
  assert.equal(OK.example(su, { s: 999, a: 1, k: 0, vurgu: 'x' }), null);
});

test('giriş sorusu, harfler ve anladım işaretleri; profil başına kayıt', () => {
  assert.deepEqual(DEFAULTS().okuma, { sev: '', harf: false, done: {} });
  assert.ok(!SHARED.includes('okuma'));
  const S = {};
  assert.deepEqual(OK.get(S), { sev: '', harf: false, done: {} }); assert.ok(!('okuma' in S), 'okumak kaydı değiştirmez');
  OK.setSev(S, 'bas'); assert.equal(S.okuma.sev, 'bas'); assert.equal(S.okuma.harf, false);
  OK.setSev(S, 'harf'); assert.equal(S.okuma.harf, true, 'harfleri bilen 2. basamaktan başlar');
  OK.setSev(S, 'yanlis'); assert.equal(S.okuma.sev, 'harf');
  OK.toggleDone(S, 'med', '2026-12-16'); assert.deepEqual(OK.progress(S, d), { done: 1, all: 6 });
  OK.toggleDone(S, 'med', '2026-12-16'); assert.deepEqual(OK.progress(S, d), { done: 0, all: 6 });
  assert.equal(OK.next(d, 'kucuk-elif').id, 'med'); assert.equal(OK.next(d, 'secde'), null);
});

test('sure sırası var olan surelerden; ses yalnızca hoca kaydı ve dosyası mevcut', () => {
  for (const n of d.sira) assert.ok(su.surahs.some(s => s.n === n), 'sure ' + n);
  assert.equal(d.sira[0], 1);
  for (const [id, f] of Object.entries(d.ses)) { assert.ok(OK.byId(d, id), id); assert.ok(existsSync(new URL('../www/ses/okuma/' + f, import.meta.url)), f); }
  const v = src('js/views.js');
  assert.doesNotMatch(v.slice(v.indexOf('/* ---------- Kur\'an okuma yolu'), v.indexOf('export function sureler(c)')), /speak\(|data-say|data-slow/, 'telefon sesi yok');
});

test('ekranlar: kart, yol, konu; harf öğretimi yerine Harfler bölümüne bağlantı', () => {
  assert.equal(typeof V.kuranoku, 'function'); assert.equal(typeof V.kurankonu, 'function');
  const S = { ...DEFAULTS() }, data = { okuma: d, sureler: su };
  const c = { S, data, ui: { okk: 'med' } };
  const yol = V.kuranoku(c);
  assert.match(yol, /data-go="harfler"/); assert.match(yol, /kontrol aşamasındadır/);
  assert.equal((yol.match(/data-okk=/g) || []).length, 6);
  const konu = V.kurankonu(c);
  assert.match(konu, /class="okv"/); assert.match(konu, /Hoca kaydı bekleniyor/);
  assert.match(konu, /data-okk="kucuk-vav"/, 'sonraki konu');
  const ui2 = { okk: 'yok' }; assert.match(V.kurankonu({ S, data, ui: ui2 }), /Küçük elif/, 'bilinmeyen konu: ilk bitmemiş konu'); assert.equal(ui2.okk, 'kucuk-elif');
  assert.match(V.kurankonu({ S, data: { okuma: null, sureler: su }, ui: {} }), /Konu bulunamadı/);
  assert.equal(V.parentOf('kurankonu'), 'kuranoku'); assert.equal(V.parentOf('kuranoku'), 'sureler');
  assert.match(src('sw.js'), /'\.\/js\/okuma\.js'/); assert.match(src('sw.js'), /'\.\/data\/rehber\/okuma\.json'/);
});

test('okuma yolu sayfaları doğrudan açılır ve Rehber sekmesinde görünür', async () => {
  const V = await import('../www/js/views.js');
  for (const v of ['kuranoku', 'kurankonu']) {
    assert.ok(V.EXTRA.includes(v), v + ' EXTRA');
    assert.equal(V.tabOf(v), 'rehber');
  }
});

test('okuma yolunda hafız sesi: yalnızca hafız açıkken ve dosya inmişse, ayet dosyaları doğru', async () => {
  const HZ = await import('../www/js/hafiz.js');
  const files = V.okFiles(d);
  assert.ok(files.includes('001001.mp3') && files.includes('112004.mp3') && files.includes('096019.mp3'));
  assert.equal(new Set(files).size, files.length);
  // Testte (tarayıcı dışı) hafız kapalıdır: sayfada hafız düğmesi ve indirme kutusu çıkmaz, telefon sesi hiç yoktur.
  assert.equal(HZ.acik(), false);
  const html = V.kurankonu({ S: { ...DEFAULTS() }, data: { okuma: d, sureler: su }, ui: { okk: 'med', hz: { have: new Set(files) } } });
  assert.doesNotMatch(html, /data-hzd=|hzDlOk|data-say|speak/);
});
