import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = f => readFileSync(new URL('../www/' + f, import.meta.url), 'utf8');

test('yaz-boz tahtası ekrana sığar: araçlar tek blokta, tahta boyu ekrana göre', () => {
  const v = src('js/views.js'), m = src('js/main.js'), css = src('css/app.css');
  const t = v.slice(v.indexOf('export function tahta('), v.indexOf('export function oyun('));
  for (const id of ['tbErase', 'tbUndo', 'tbClear', 'tbHide', 'tbShare', 'tbDone', 'tbCv', 'tbBg']) assert.ok(t.includes(`'${id}'`) || t.includes(`"${id}"`), id);
  assert.ok(t.indexOf('class="tbfoot"') > t.indexOf('class="board"'), 'araçlar tahtanın hemen altında');
  assert.match(t, /<h1 class="srh">Yaz-boz tahtası<\/h1>/);
  assert.match(m, /if \(ui\.cur === 'tahta'\) \{ fitBoard\(\); Board\.mount/);
  assert.match(m, /window\.innerHeight - navH - top - ft\.offsetHeight - 16/);
  assert.match(css, /#view:has\(\.tbv\)\{zoom:1\}/);
});

test('yaz-boz tahtası: Bitti yazıyı örnekle karşılaştırır (ufak sapma övülür, ters/başka yazı sayılmaz)', () => {
  const b = src('js/board.js'), m = src('js/main.js');
  assert.match(b, /export const AYAR = \{ div: 60, r: 2, rHide: 2, cov: 0\.75, ins: 0\.8, covHide: 0\.7, insHide: 0\.75, cok: 0\.88, cokHide: 0\.84 \}/);
  assert.match(b, /seviye: ok \? \(cok \? 2 : 1\) : 0/);
  assert.match(b, /Math\.max\(0\.5, Math\.min\(2, kg\.d \/ ku\.d\)\)/, 'büyük-küçük yazmak sayılmaz ama ters çevrilmez');
  assert.match(m, /if \(r && !r\.ok\) \{\s*FX\.feedback\(S, false\)/);
  const d = m.slice(m.indexOf('async tbDone()'), m.indexOf('tbGuide(true); render(); showQueue();'));
  assert.ok(d.indexOf('return;\n    }') < d.indexOf('S.draws = (S.draws || 0) + 1'), 'olmayan yazı sayılmaz, sonraki harfe geçilmez');
  assert.match(d, /Biraz daha özenle daha iyisini de yapabilirsin/); assert.match(d, /'Maşallah', 'Aferin'/);
  assert.match(m, /if \(clear\) \{ Board\.clear\(\); t\.miss = 0; \}/);
});
