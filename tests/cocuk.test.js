import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from '../www/js/kids.js';
import { seeded } from '../www/js/util.js';

const words = JSON.parse(readFileSync(new URL('../www/data/words.json', import.meta.url)));

test('Bas konuş: yalnızca resimli kelimeler, tekrarsız, önce açılmış olanlar', () => {
  const pics = words.filter(w => w.img);
  assert.ok(pics.length >= K.ROUND, 'en az bir tur kadar resimli kelime olmalı');
  const open = new Set(pics.slice(0, 3).map(w => w.id));
  const ids = K.pick(words, open, K.ROUND, seeded(42));
  assert.equal(ids.length, K.ROUND);
  assert.equal(new Set(ids).size, ids.length);
  const byId = Object.fromEntries(words.map(w => [w.id, w]));
  ids.forEach(id => assert.ok(byId[id].img));
  assert.deepEqual(new Set(ids.slice(0, 3)), open);
  assert.equal(new Set(ids.map(id => byId[id].tr)).size, ids.length);
});

test('Bas konuş: doğru söyleyince yıldız, Fasih de kabul', () => {
  assert.equal(K.judge(['قطة', 'قِطَّةٌ'], ['قطه']).ok, true);
  assert.equal(K.judge(['بس', 'قِطَّةٌ'], ['قطة']).ok, true);
  assert.equal(K.judge(['قِطَّةٌ'], ['كلب']).ok, false);
  assert.equal(K.judge(['قِطَّةٌ'], []).pct, 0);
});

const mc = JSON.parse(readFileSync(new URL('../www/data/macera.json', import.meta.url)));

test('Macera: her durağın kelimesi sözlükte var ve resimli; id ve başlıklar eksiksiz', () => {
  const byId = Object.fromEntries(words.map(w => [w.id, w]));
  const ids = new Set();
  for (const st of mc.stations) {
    assert.ok(st.id && st.title && st.icon && st.story, st.id + ': eksik alan');
    assert.ok(!ids.has(st.id), 'tekrarlanan durak: ' + st.id); ids.add(st.id);
    if (st.mix) continue;
    assert.ok(st.words.length >= 4, st.id + ': en az 4 kelime');
    st.words.forEach(id => { assert.ok(byId[id], st.id + ': sözlükte yok: ' + id); assert.ok(byId[id].img, st.id + ': resmi yok: ' + id); });
  }
  assert.ok(mc.guide && mc.guide.name && mc.guide.icon);
});

test('Macera: duraklar sırayla açılır, yıldız her zaman en az 1, karışık durak öncekilerden seçer', () => {
  const S = mc.stations;
  assert.equal(K.openCount(S, {}), 1);
  assert.equal(K.openCount(S, { [S[0].id]: 1 }), 2);
  assert.equal(K.openCount(S, { [S[1].id]: 3 }), 1, 'atlayarak açılmaz');
  assert.equal(K.openCount(S, Object.fromEntries(S.map(s => [s.id, 2]))), S.length);
  assert.equal(K.stationStars(0, 6), 1);
  assert.equal(K.stationStars(3, 6), 2);
  assert.equal(K.stationStars(5, 6), 3);
  const last = S[S.length - 1], before = new Set(S.slice(0, -1).flatMap(s => s.words || []));
  const pick = K.stationWords(last, S, seeded(7));
  assert.equal(pick.length, last.mix);
  pick.forEach(id => assert.ok(before.has(id)));
  assert.deepEqual(K.stationWords(S[0], S), S[0].words);
});

test('Çocuk köşesi kendi kaydını tutar; 1.10.0 yıldızları bir kez taşınır, bozuk kayıt sorun çıkarmaz', () => {
  assert.equal(K.STORE_KEY, 'ao.cocuk.v1');
  assert.notEqual(K.STORE_KEY, 'ao.v1');
  assert.deepEqual(K.readStore(null, { ciftlik: 3 }).macera, { ciftlik: 3 });
  assert.deepEqual(K.readStore(JSON.stringify({ v: 1, macera: { bahce: 2 } }), { ciftlik: 3 }).macera, { bahce: 2 }, 'kendi kaydı varsa eskisi alınmaz');
  assert.deepEqual(K.readStore('{bozuk', undefined).macera, {});
  assert.deepEqual(K.readStore(null, undefined).macera, {});
});

test('Çocuk köşesi ana kayda ve ilerlemeye dokunmaz', async () => {
  const { DEFAULTS } = await import('../www/js/state.js');
  assert.ok(!('macera' in DEFAULTS()), 'ana kayıtta çocuk alanı olmamalı');
  const src = readFileSync(new URL('../www/js/kids-ui.js', import.meta.url), 'utf8');
  for (const bad of ['state.js', 'course.js', 'rewards.js', 'srs.js', 'addXp', 'progress(', 'S.learned', 'S.wrong', 'S.days', "'ao.v1'"]) assert.ok(!src.includes(bad), 'kids-ui.js şuna dokunmamalı: ' + bad);
  assert.ok(!/A\.S\(\)\.\w+\s*=[^=]/.test(src) && !/\bS\.\w+\s*=[^=]/.test(src), 'ayarlara yazmamalı');
  const main = readFileSync(new URL('../www/js/main.js', import.meta.url), 'utf8');
  assert.ok(!/macera|startKids|kidsMic/.test(main.replace(/KIDS\.[a-zA-Z]+/g, '')), 'main.js yalnızca KIDS bağlantılarını içermeli');
});

const cfg = JSON.parse(readFileSync(new URL('../www/data/cocuk-dua.json', import.meta.url)));
const sureler = JSON.parse(readFileSync(new URL('../www/data/rehber/sureler.json', import.meta.url)));
const dualar = JSON.parse(readFileSync(new URL('../www/data/rehber/dualar.json', import.meta.url)));

test('Dua bahçesi: her öğe uygulamadaki sure ya da duayla eşleşir; açıklama ve simge var', () => {
  const g = K.garden(cfg, sureler, dualar);
  const want = cfg.groups.reduce((a, x) => a + x.items.length, 0), got = g.reduce((a, x) => a + x.items.length, 0);
  assert.equal(got, want, 'eşleşmeyen öğe var');
  g.flatMap(x => x.items).forEach(it => { assert.ok(it.icon && it.about, K.itemKey(it)); assert.ok(K.steps(it).length > 0, K.itemKey(it)); });
  assert.equal(new Set(g.flatMap(x => x.items).map(K.itemKey)).size, got, 'tekrarlanan öğe');
  assert.deepEqual(K.garden(cfg, null, null), [], 'veri yoksa bozulmaz');
});

test("Kur'an için yapay ses yok: sure adımları ve ayet içeren dualar sesli okunamaz", () => {
  const g = K.garden(cfg, sureler, dualar).flatMap(x => x.items);
  for (const it of g) {
    if (it.kind === 'sure') { K.steps(it).forEach(s => assert.equal(s.q, true)); continue; }
    const hasQ = it.dua.parts.some(p => p.q);
    assert.equal(K.speakable(it.dua), !hasQ, it.dua.id);
  }
  assert.ok(g.some(it => it.kind === 'dua' && !K.speakable(it.dua)), 'ayetli dua örneği listede olmalı');
  assert.ok(g.some(it => it.kind === 'dua' && K.speakable(it.dua)), 'sesli dua örneği listede olmalı');
});

test('Çocuğun okuduğu ayet: Osmanlı hattı işaretleri karşılaştırmayı bozmaz', () => {
  const ihlas = sureler.surahs.find(s => s.n === 112).ayahs;
  assert.equal(K.judgeRecite(ihlas[0].ar, ['قل هو الله احد']).ok, true);
  assert.equal(K.judgeRecite(ihlas[1].ar, ['الله الصمد']).ok, true);
  assert.equal(K.judgeRecite(ihlas[2].ar, ['لم يلد ولم يولد']).ok, true);
  assert.equal(K.judgeRecite(ihlas[0].ar, ['صباح الخير']).ok, false);
  assert.equal(K.stripQ('ٱلۡحَمۡدُ'), 'الحَمدُ');
});

test('Dua yıldızları ayrı kayıtta', () => {
  const o = K.readStore(JSON.stringify({ v: 1, macera: {} }), null);
  assert.deepEqual(o.dua, {});
  assert.deepEqual(K.readStore(null, null).dua, {});
});
