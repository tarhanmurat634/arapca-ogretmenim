import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');
const m = readFileSync(new URL('../www/js/main.js', import.meta.url), 'utf8');
const h = readFileSync(new URL('../www/js/hafiz.js', import.meta.url), 'utf8');

// Yeni ilk giriş yalnızca Deneme uygulamasında: Play sürümünde eski "tanış" ekranı kalır.
test('ilk giriş: yeni ekran herkese açık (Play sürümüne geçti); hafız sesi ayrı anahtarda', () => {
  assert.match(v, /!S\.onboarded\) return pchip \+ \(c\.yeniGiris \? ilkSoru\(c\) : tanis\(c\)\)/);
  assert.match(m, /const yeniGiris = \(\) => true;/);
  assert.match(h, /export const testApk = \(\) => DENEME;/);
});

test('ilk giriş: tek soru, 3 seçenek ve seviye bağlantısı; izin istenmez', async () => {
  const body = v.slice(v.indexOf('export const ILK'), v.indexOf('export function tanisKart'));
  assert.equal((body.match(/\['(kuran|konusma|harf)'/g) || []).length, 3);
  assert.match(body, /data-ilk="seviye"/);
  const h2 = m.slice(m.indexOf("else if (d.ilk)"), m.indexOf("else if (d.tanis)"));
  assert.ok(!/ask\(|requestPermission|mic|notify/.test(h2), 'ilk girişte izin istenmemeli');
  assert.match(h2, /if \(!S\.placed\)/, 'eski kullanıcının seviyesi ezilmemeli');
});
