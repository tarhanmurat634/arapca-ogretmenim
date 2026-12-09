import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// Uygulamanın her kod dosyası sözdizimi hatasız olmalı: tek bir hata bütün uygulamanın açılmasını engeller.
const dir = new URL('../www/js/', import.meta.url);
for (const f of readdirSync(dir).filter(f => f.endsWith('.js'))) {
  test('sözdizimi: ' + f, () => {
    assert.doesNotThrow(() => execFileSync(process.execPath, ['--check', new URL(f, dir).pathname], { stdio: 'pipe' }));
  });
}
