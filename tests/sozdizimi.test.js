import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// Uygulamanın her kod dosyası sözdizimi hatasız olmalı: tek bir hata bütün uygulamanın açılmasını engeller.
const dir = new URL('../www/js/', import.meta.url);
for (const f of readdirSync(dir).filter(f => f.endsWith('.js'))) {
  test('sözdizimi: ' + f, () => {
    assert.doesNotThrow(() => execFileSync(process.execPath, ['--check', new URL(f, dir).pathname], { stdio: 'pipe' }));
  });
}

// Çevrimdışı önbellek dosyası da hatasız olmalı ve listelediği her dosya gerçekten bulunmalı.
test('sözdizimi: sw.js ve önbellek listesi', async () => {
  const sw = new URL('../www/sw.js', import.meta.url).pathname;
  assert.doesNotThrow(() => execFileSync(process.execPath, ['--check', sw], { stdio: 'pipe' }));
  const { readFileSync, existsSync } = await import('node:fs');
  const src = readFileSync(sw, 'utf8');
  for (const f of src.match(/'\.\/[^']+'/g).map(x => x.slice(3, -1)).filter(Boolean))
    assert.ok(existsSync(new URL('../www/' + f, import.meta.url)), 'sw.js listesinde olup bulunmayan dosya: ' + f);
  for (const f of readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'vendor'))
    assert.ok(src.includes("'./js/" + f + "'"), 'sw.js listesinde eksik: js/' + f);
});

// Yarım kalmış bir birleştirme (<<<<<<< ======= >>>>>>>) hiçbir dosyada kalmamalı.
test('birleştirme işareti kalmamış', async () => {
  const { readFileSync, statSync } = await import('node:fs');
  const walk = d => readdirSync(d).flatMap(f => { const p = new URL(f, d); return statSync(p).isDirectory() ? (f === 'vendor' || f === 'fonts' ? [] : walk(new URL(f + '/', d))) : [p]; });
  const files = [...walk(new URL('../www/', import.meta.url)), ...walk(new URL('../tests/', import.meta.url)), ...walk(new URL('../content/', import.meta.url))].filter(p => /\.(js|json|html|css|md)$/.test(p.pathname));
  for (const p of files) assert.ok(!/^(<{7} |={7}$|>{7} )/m.test(readFileSync(p, 'utf8')), 'birleştirme işareti: ' + p.pathname);
});

test('sözdizimi: tıklama işleyicisinde her data- adı tek bir dala bağlı', () => {
  const m = readFileSync(new URL('../www/js/main.js', import.meta.url), 'utf8');
  const keys = [...m.matchAll(/^\s*(?:else )?if \(d\.(\w+)/gm)].map(x => x[1]);
  const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
  assert.deepEqual(dup, [], 'aynı data- adı iki dalda: ' + dup.join(', '));
});
