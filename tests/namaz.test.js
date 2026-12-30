import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as NZ from '../www/js/namaz.js';

const N = JSON.parse(readFileSync(new URL('../www/data/rehber/namaz.json', import.meta.url), 'utf8'));
const D = JSON.parse(readFileSync(new URL('../www/data/rehber/dualar.json', import.meta.url), 'utf8'));
const duaIds = new Set(D.cats.flatMap(c => c.items.map(i => i.id)));

test('namaz rehberi: kontrol notu, dört mezhep, üç namaz', () => {
  assert.equal(N.reviewed, false, 'hoca kontrolü bitmeden reviewed true yapılmaz');
  assert.match(N.note, /kontrol/);
  assert.deepEqual(N.mezhepler.map(m => m.id), NZ.MEZHEP);
  assert.deepEqual(N.namazlar.map(n => n.r), [2, 3, 4]);
});

test('namaz rehberi: her mezhep ve rekât için adımlar eksiksiz', () => {
  for (const mz of NZ.MEZHEP) for (const [r, n] of [[2, 11], [3, 13], [4, 14]]) {
    const S = NZ.steps(N, mz, r);
    assert.equal(S.length, n, `${mz} ${r} rekât`);
    for (const s of S) {
      assert.ok(s.text.length > 20, `${mz} ${r} ${s.id}: metin boş`);
      assert.doesNotMatch(s.text, /\{|\}|undefined/, `${mz} ${r} ${s.id}: doldurulmamış yer`);
      for (const id of s.dua) assert.ok(duaIds.has(id), 'dua bulunamadı: ' + id);
    }
    assert.equal(S[0].id, 'hazirlik'); assert.equal(S[S.length - 1].id, 'selam');
  }
});

test('namaz rehberi: mezhep farkları doğru yerde', () => {
  const step = (mz, r, id) => NZ.steps(N, mz, r).find(s => s.id === id).text;
  assert.match(step('safii', 2, 'rekat2'), /kunut/); assert.match(step('maliki', 2, 'rekat2'), /kunut/);
  assert.match(step('hanefi', 2, 'rekat2'), /kunut okunmaz/);
  assert.doesNotMatch(step('safii', 4, 'rekat2'), /kunut/, 'kunut yalnızca sabah namazında');
  assert.match(step('maliki', 2, 'kiyam'), /yana salınır/);
  assert.match(step('maliki', 2, 'secde'), /önce eller/);
  assert.match(step('hanefi', 2, 'niyet'), /sabah namazının/); assert.match(step('hanefi', 3, 'niyet'), /akşam namazının/);
  assert.match(step('hanbeli', 2, 'sonoturus'), /Sol ayak üzerine/); assert.match(step('hanbeli', 4, 'sonoturus'), /Sol kalça/);
  assert.match(step('maliki', 2, 'selam'), /bir kez/);
  assert.doesNotMatch(readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8'), /nzSay/, 'namaz rehberinde sesli okuma düğmesi yok');
});

test('müezzinlik: ezan, kamet ve tesbihat adımları', () => {
  const M = JSON.parse(readFileSync(new URL('../www/data/rehber/muezzin.json', import.meta.url), 'utf8'));
  assert.equal(M.reviewed, false); assert.match(M.note, /kontrol/);
  assert.deepEqual(M.steps.map(s => s.id), ['ezan', 'kamet', 'selam', 'salavat', 'giris', 'kursi', 'tesbih', 'tehlil', 'dua', 'bitis']);
  for (const s of M.steps) { assert.ok(s.t.length > 20); for (const id of s.dua || []) assert.ok(duaIds.has(id), id); }
  const ez = M.steps[0].lines, km = M.steps[1].lines, w = L => L.map(l => l.tl);
  // Ezan: 4 tekbir, 2+2+2+2 şehadet ve çağrı, (sabahta) 2, 2 tekbir, 1 tevhid
  assert.equal(ez.reduce((n, l) => n + (l.note ? 0 : l.n), 0), 12, 'sabah dışı ezan: 2+2+2+2+2 tekbir/şehadet/çağrı, 1 tekbir çifti, 1 tevhid');
  assert.ok(w(ez).includes("Es-salâtü hayrun mine'n-nevm") && !w(km).includes("Es-salâtü hayrun mine'n-nevm"));
  assert.ok(w(km).includes("Kad kâmeti's-salâh") && !w(ez).includes("Kad kâmeti's-salâh"));
  assert.equal(ez[ez.length - 1].tl, 'Lâ ilâhe illallâh');
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');
  assert.match(v, /data-go="muezzin"/);
  assert.doesNotMatch(v.slice(v.indexOf('export function muezzin')), /data-say=|mzSay/, 'müezzinlikte telefon sesiyle okuma yok');
});

test('esmâ-ül hüsnâ: 99 isim, sıra, kayıt adları, telefon sesi yok', () => {
  const E = JSON.parse(readFileSync(new URL('../www/data/rehber/esma.json', import.meta.url), 'utf8'));
  assert.equal(E.reviewed, false); assert.equal(E.names.length, 99);
  E.names.forEach((x, i) => { assert.equal(x.n, i + 1); assert.ok(x.ar && x.tl && x.tr, x.n); assert.match(x.ar, /^[؀-ۿ\s]+$/, x.tl); });
  assert.equal(new Set(E.names.map(x => x.tl)).size, 99);
  assert.equal(E.names[0].tl, 'Allah'); assert.equal(E.names[1].tl, 'er-Rahmân'); assert.equal(E.names[98].tl, 'es-Sabûr');
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8'), f = v.slice(v.indexOf('export function esma'), v.indexOf('export function muezzin'));
  assert.match(v, /data-go="esma"/); assert.doesNotMatch(f, /data-say=|speak/);
  const k = readFileSync(new URL('../scripts/dua-kayit.mjs', import.meta.url), 'utf8'); assert.match(k, /esma-/);
  assert.match(readFileSync(new URL('../www/sw.js', import.meta.url), 'utf8'), /rehber\/esma\.json/);
});

test('el işi ve etkinlik: kartlar, adımlar, kelimeler, bağlantılar', () => {
  const A = JSON.parse(readFileSync(new URL('../www/data/rehber/etkinlik.json', import.meta.url), 'utf8'));
  assert.ok(A.items.length >= 8); assert.match(A.note, /büyüğün/);
  assert.equal(new Set(A.items.map(x => x.id)).size, A.items.length);
  for (const x of A.items) { assert.ok(x.steps.length >= 4 && x.mat.length >= 2, x.id); assert.match(x.ar, /^[؀-ۿ\s]+$/, x.id); assert.ok(!x.go || ['kible', 'muezzin'].includes(x.go)); }
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');
  assert.equal((v.match(/data-go="etkinlik"/g) || []).length, 2, 'Rehber ve Dini eğitimden açılır');
  assert.match(readFileSync(new URL('../www/sw.js', import.meta.url), 'utf8'), /rehber\/etkinlik\.json/);
});

test('namaz rehberi: sabah namazında Şâfiî ve Mâlikî kunut duası', () => {
  const dua = (mz, r) => NZ.steps(N, mz, r).find(s => s.id === 'rekat2').dua;
  assert.deepEqual(dua('safii', 2), ['kunut-safii']);
  assert.deepEqual(dua('maliki', 2), ['kunut1', 'kunut2']);
  assert.deepEqual(dua('hanefi', 2), []); assert.deepEqual(dua('hanbeli', 2), []);
  assert.deepEqual(dua('safii', 4), [], 'kunut yalnızca sabah namazında');
  const D = JSON.parse(readFileSync(new URL('../www/data/rehber/dualar.json', import.meta.url), 'utf8'));
  const k = D.cats.flatMap(c => c.items).find(x => x.id === 'kunut-safii');
  assert.match(k.parts[0].ar, /اهْدِنِي فِيمَنْ هَدَيْتَ/); assert.match(k.when, /Şâfiî/);
});
