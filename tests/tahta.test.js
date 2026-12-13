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
