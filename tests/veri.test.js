// İçerik dosyalarının bozulmadığını kontrol eder. Yeni kelime/cümle eklerken bu test çalıştırılmalı: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = f => JSON.parse(readFileSync(new URL('../www/data/' + f, import.meta.url), 'utf8'));
const AR = /[؀-ۿ]/;
const STYLES = ['fasih', 'eg', 'lev'];

function checkVariants(item, where) {
  for (const s of STYLES) {
    assert.ok(item[s], `${where}: "${s}" eksik`);
    assert.ok(AR.test(item[s].ar || ''), `${where}: ${s}.ar Arapça harf içermiyor`);
    assert.ok((item[s].tl || '').trim(), `${where}: ${s}.tl (okunuş) boş`);
  }
}

test('kelimeler: zorunlu alanlar ve benzersiz id', () => {
  const words = load('words.json'), ids = new Set();
  assert.ok(words.length >= 10);
  for (const w of words) {
    assert.match(w.id, /^[a-z0-9-]+$/, `geçersiz id: ${w.id}`);
    assert.ok(!ids.has(w.id), `tekrarlanan id: ${w.id}`); ids.add(w.id);
    assert.ok(w.tr && w.cat, `${w.id}: tr veya cat boş`);
    checkVariants(w, w.id);
  }
});

test('harfler: 28 harf, her birinde ad ve örnek', () => {
  const letters = load('letters.json');
  assert.equal(letters.length, 28);
  assert.equal(new Set(letters.map(l => l.ch)).size, 28, 'tekrarlanan harf');
  for (const l of letters) {
    assert.ok(AR.test(l.ch) && AR.test(l.name) && AR.test(l.ex.ar), `${l.tr}: Arapça alan eksik`);
    assert.ok(l.tr && l.sound && l.ex.tl && l.ex.tr, `${l.tr}: Türkçe alan eksik`);
  }
});

test('cümleler: konu ve cümle id\'leri benzersiz', () => {
  const topics = load('topics.json'), ids = new Set();
  for (const t of topics) {
    assert.ok(t.id && t.title && t.items.length, `konu eksik: ${t.id}`);
    for (const s of t.items) {
      assert.ok(!ids.has(s.id), `tekrarlanan cümle id: ${s.id}`); ids.add(s.id);
      assert.ok(s.tr, `${s.id}: Türkçe boş`);
      checkVariants(s, s.id);
    }
  }
});
