import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as DN from '../www/js/dini.js';

const D = JSON.parse(readFileSync(new URL('../www/data/dini.json', import.meta.url), 'utf8'));
const seeded = (n = 1) => () => (n = (n * 16807) % 2147483647) / 2147483647;

test('dini eğitim: içerik eksiksiz, kontrol notu var', () => {
  assert.equal(D.reviewed, false, 'hoca kontrolü bitmeden reviewed true yapılmaz');
  assert.match(D.note, /kontrol/);
  for (const g of DN.GAMES) {
    const L = DN.itemsOf(D, g.id), ids = L.map(x => x.id);
    assert.ok(L.length >= DN.TUR[g.id], g.id + ': bir tura yetecek kadar soru');
    assert.equal(new Set(ids).size, ids.length, g.id + ': kimlikler tekil');
  }
  for (const x of D.items) { assert.ok(x.q && x.ar && x.info); assert.equal(DN.letters(x.a).join(''), x.a, x.a + ': yalnızca harf'); }
  assert.equal(new Set(D.items.map(x => x.a)).size, D.items.length, 'aynı cevap iki kez yok');
  for (const x of D.sirala) { assert.ok(x.items.length >= 3 && x.items.length <= 8); assert.equal(new Set(x.items).size, x.items.length); }
  for (const x of D.dy) assert.equal(typeof x.a, 'boolean');
  for (const x of D.bilgi) { assert.equal(x.o.length, 3); assert.equal(new Set(x.o).size, 3); }
  assert.ok(D.dy.some(x => x.a) && D.dy.some(x => !x.a));
});

test('bulmaca: harfler, ipucu, kontrol', () => {
  assert.deepEqual(DN.letters('Cami'), ['C', 'A', 'M', 'İ']);
  for (let k = 1; k < 30; k++) {
    const t = DN.tiles('MEDİNE', seeded(k));
    assert.deepEqual([...t].sort(), [...'MEDİNE'].sort());
    assert.notEqual(t.join(''), 'MEDİNE', 'harfler cevapla aynı sırada çıkmaz');
  }
  const t = ['E', 'M', 'K', 'E', 'K'];
  let f = [];
  for (let k = 0; k < 5; k++) f = DN.hint(f, t, 'MEKKE');
  assert.ok(DN.isRight(f, t, 'MEKKE'));
  // yanlış dizilen harfler ipucunda kalkar
  assert.deepEqual(DN.hint([1, 2], t, 'MEKKE'), [1, 0]);
  assert.deepEqual(DN.hint([1, 0], t, 'MEKKE'), [1, 0, 2]);
  assert.equal(DN.isRight([1, 0, 2, 4, 3], t, 'MEKKE'), true);
  assert.equal(DN.word([0, 1], t), 'EM');
});

test('sıralama, tur seçimi, puan ve kayıt', () => {
  for (let k = 1; k < 20; k++) { const m = DN.mix(5, seeded(k)); assert.deepEqual([...m].sort(), [0, 1, 2, 3, 4]); assert.ok(!DN.ordered(m, 5)); }
  assert.deepEqual(DN.marks([0, 2, 1]), [true, false, false]);
  assert.ok(DN.ordered([0, 1, 2], 3)); assert.ok(!DN.ordered([0, 1], 3));
  const r = DN.round([{ id: 'a' }, { id: 'b' }, { id: 'c' }], { a: 3, b: 1 }, seeded(3), 2);
  assert.deepEqual(r.sort(), ['b', 'c'], 'az sorulanlar önce');
  assert.deepEqual([DN.points(true, 0), DN.points(true, 2), DN.points(false, 0)], [2, 1, 0]);
  assert.equal(DN.xpFor(25), 10);
  const S = {};
  assert.deepEqual(DN.finish(S, 'bul', ['b01', 'b02'], 8, '2026-12-12'), { rec: false, best: 8 });
  assert.deepEqual(DN.finish(S, 'bul', ['b01'], 12, '2026-12-13'), { rec: true, best: 12 });
  assert.deepEqual(S.dini.bul.seen, { b01: 2, b02: 1 });
  assert.equal(S.dini.bul.n, 2);
});

test('dini eğitim Rehber\'den açılır ve çevrimdışı önbellekte', () => {
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8'), sw = readFileSync(new URL('../www/sw.js', import.meta.url), 'utf8');
  assert.match(v, /data-go="dini"/);
  assert.ok(sw.includes('./js/dini.js') && sw.includes('./data/dini.json'));
});

test('hafıza oyunu: deste, puan, içerik', () => {
  const H = DN.itemsOf(D, 'haf');
  assert.ok(H.length >= DN.TUR.haf);
  for (const x of H) assert.ok(x.tr && x.icon && x.ar);
  const d = DN.deck(['a', 'b', 'c'], seeded(7));
  assert.equal(d.length, 6); assert.deepEqual([...d].sort(), ['a', 'a', 'b', 'b', 'c', 'c']);
  assert.equal(DN.hafScore(6), 18, 'en iyi oyun');
  assert.equal(DN.hafScore(10), 14);
  assert.equal(DN.hafScore(60), 1, 'en az 1 puan');
});

test('yakındaki camiler: harita uygulamasını açar, konum izni eklenmez', () => {
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8'), man = readFileSync(new URL('../android/app/src/main/AndroidManifest.xml', import.meta.url), 'utf8');
  assert.match(v, /geo:0,0\?q=cami/);
  assert.doesNotMatch(man, /ACCESS_(FINE|COARSE)_LOCATION/);
});

test('eşleştirme: veri, puan ve sütunlar', () => {
  const E = DN.itemsOf(D, 'esl');
  assert.ok(E.length >= 20);
  assert.equal(new Set(E.map(x => x.l)).size, E.length, 'soldakiler tekil');
  assert.equal(new Set(E.map(x => x.r)).size, E.length, 'sağdakiler tekil');
  const ids = DN.round(E, {}, Math.random, DN.TUR.esl), s = DN.sides(ids);
  assert.equal(ids.length, 5); assert.deepEqual([...s.L].sort(), [...ids].sort()); assert.deepEqual([...s.R].sort(), [...ids].sort());
  assert.equal(DN.eslScore(0, 5), 10); assert.equal(DN.eslScore(3, 5), 7); assert.equal(DN.eslScore(50, 5), 1);
  assert.ok(DN.PAIRS.includes('esl') && DN.byId('esl').key === 'eslesme');
});

test('yarışma: zorluk sırası, basamak, baraj ve jokerler', () => {
  const Y = DN.itemsOf(D, 'yar');
  for (const lv of [1, 2, 3]) assert.ok(Y.filter(x => x.lv === lv).length >= 12, 'zorluk ' + lv);
  for (const x of Y) { assert.equal(x.o.length, 3); assert.equal(new Set(x.o).size, 3, x.id); }
  const ids = DN.yarRound(Y, {}), lv = ids.map(id => Y.find(x => x.id === id).lv);
  assert.equal(ids.length, DN.TUR.yar); assert.deepEqual(lv, [1, 1, 1, 1, 2, 2, 2, 3, 3, 3]);
  assert.equal(DN.prize(0), 0); assert.equal(DN.prize(10), 50); assert.equal(DN.LADDER.length, 10);
  assert.equal(DN.kept(4), 0); assert.equal(DN.kept(5), 10); assert.equal(DN.kept(7), 10); assert.equal(DN.kept(9), 30);
  const nid = DN.swap(Y, ids, ids[8], {}); assert.ok(nid && !ids.includes(nid) && Y.find(x => x.id === nid).lv === 3);
  const opts = ['a', 'b', 'c']; for (let k = 0; k < 20; k++) assert.notEqual(opts[DN.half(opts, 'b')], 'b');
});
