import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as AN from '../www/js/anlam.js';
const j = f => JSON.parse(readFileSync(new URL('../www/data/' + f, import.meta.url), 'utf8'));
const A = j('rehber/anlam.json'), D = j('rehber/dualar.json');
const dua = Object.fromEntries(D.cats.flatMap(c => c.items).map(i => [i.id, i]));
const norm = s => s.replace(/،/g, ' ').replace(/\s+/g, ' ').trim();

test('namazda ne diyorum: kelimeler dua metniyle birebir aynı, ayet yok', () => {
  assert.equal(A.reviewed, false);
  for (const t of A.items) {
    assert.ok(t.words.length >= 2 && t.when, t.id);
    for (const w of t.words) { assert.ok(w.ar && w.tl && w.tr, t.id); assert.match(w.ar, /^[؀-ۿ\s]+$/); }
    if (t.src) {
      const d = dua[t.src]; assert.ok(d, t.src);
      assert.ok(d.parts.every(p => !p.q), t.src + ' ayet içermemeli (meal verilmez)');
      assert.equal(norm(t.words.map(w => w.ar).join(' ')), norm(d.parts.map(p => p.ar).join(' ')), t.id);
    } else assert.ok(t.tr, t.id);
  }
});

test('namazda ne diyorum: kendini dene şıkları ve kayıt', () => {
  const W = A.items.find(x => x.id === 'tehiyyat').words, pool = A.items.flatMap(x => x.words.map(w => w.tr));
  const ks = AN.order(W); assert.equal(ks.length, new Set(W.map(w => w.tr)).size, 'aynı anlam bir kez sorulur');
  for (const k of ks) { const o = AN.options(W, k, pool); assert.equal(o.length, 3); assert.equal(new Set(o).size, 3); assert.ok(o.includes(W[k].tr)); }
  const T = A.items.find(x => x.id === 'tekbir').words; const o = AN.options(T, 0, pool); assert.equal(o.length, 3, 'kısa sözde havuzdan tamamlanır');
  const S = {}; assert.equal(AN.finish(S, 'tekbir', 1, 2), true); assert.equal(AN.finish(S, 'tekbir', 1, 2), false); assert.deepEqual(S.anlam.tekbir, { best: 1, n: 2 });
});

test('umre konuşmaları: her zaman açık, umre sayfasından bağlı, satırlar tam', async () => {
  const DY = await import('../www/js/diyalog.js');
  const D = j('diyaloglar.json'), U = j('rehber/umre.json'), T = j('topics.json');
  const sec = U.sections.find(s => s.id === 'konusma'); assert.equal(sec.kind, 'dialogs');
  for (const id of sec.items) {
    const d = D.dialogs.find(x => x.id === id); assert.ok(d, id); assert.equal(d.always, true);
    assert.ok(T.some(t => t.id === d.topic), d.topic);
    assert.equal(DY.isOpen(d, T, new Set()), true, 'derslerde ilerleme olmadan da açık');
    for (const l of DY.lines(d, {})) { assert.ok(l.ar && l.tl && l.tr && ['a', 'b'].includes(l.who), id); assert.match(l.ar, /^[؀-ۿ\s.،؟!]+$/, id); }
    assert.ok(d.lines.some(l => l.who === 'a') && d.lines.some(l => l.who === 'b'));
  }
  assert.equal(DY.isOpen(D.dialogs[0], T, new Set()), false, 'diğer diyaloglar eskisi gibi kilitli');
});

test('umre adım adım: dualar telefonun yapay sesiyle okunmaz', () => {
  const src = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');
  const f = src.slice(src.indexOf('function umreSteps('), src.indexOf('function turSayac('));
  assert.ok(f.length > 100);
  assert.ok(!f.includes('data-say') && !f.includes('data-slow'), 'umre dualarında dinle düğmesi yok');
  assert.ok(f.includes('data-show'), 'Göster düğmesi duruyor');
});
