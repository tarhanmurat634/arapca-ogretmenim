import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as IOS from '../www/js/ios.js';
import * as KB from '../www/js/kible.js';
import { DEFAULTS, SHARED } from '../www/js/state.js';
const src = f => readFileSync(new URL('../www/' + f, import.meta.url), 'utf8');

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';

test('iPhone/iPad tanıma: iPhone, iPadOS (Mac gibi görünen dokunmatik) evet; Android ve gerçek Mac hayır', () => {
  assert.equal(IOS.isIOS(IPHONE, 'iPhone', 5), true);
  assert.equal(IOS.isIOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel', 5), true, 'iPadOS');
  assert.equal(IOS.isIOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel', 0), false, 'Mac');
  assert.equal(IOS.isIOS(ANDROID, 'Linux armv8l', 5), false);
  assert.equal(IOS.isIOS(), false);
});

test('ana ekrandan açılma: navigator.standalone ya da display-mode standalone', () => {
  assert.equal(IOS.standalone({ standalone: true }), true);
  assert.equal(IOS.standalone({}, () => ({ matches: true })), true);
  assert.equal(IOS.standalone({}, () => ({ matches: false })), false);
  assert.equal(IOS.standalone({}), false);
});

test('kart yalnızca iPhone + Safari sekmesi + web sürümünde; Android uygulamasında asla', () => {
  const S = { iosNote: '' }, d = '2026-12-15';
  assert.equal(IOS.showNote(S, d, { native: false, ios: true, standalone: false }), true);
  assert.equal(IOS.showNote(S, d, { native: true, ios: true, standalone: false }), false, 'Android uygulaması (yerel)');
  assert.equal(IOS.showNote(S, d, { native: false, ios: false, standalone: false }), false, 'Android tarayıcı');
  assert.equal(IOS.showNote(S, d, { native: false, ios: true, standalone: true }), false, 'zaten ana ekranda');
});

test('“Anladım” sonrası 30 gün gösterilmez, sonra yeniden hatırlatır', () => {
  const e = { native: false, ios: true, standalone: false };
  assert.equal(IOS.showNote({ iosNote: '2026-12-15' }, '2026-12-15', e), false);
  assert.equal(IOS.showNote({ iosNote: '2026-12-15' }, '2027-01-13', e), false);
  assert.equal(IOS.showNote({ iosNote: '2026-12-15' }, '2027-01-14', e), true);
  assert.equal(DEFAULTS().iosNote, '');
  assert.ok(!SHARED.includes('iosNote'));
});

test('kıble: pusula izni yalnızca iPhone/iPad’de ve requestPermission varsa istenir', async () => {
  const ok = { requestPermission: async () => 'granted' }, no = { requestPermission: async () => 'denied' }, bad = { requestPermission: async () => { throw new Error('x'); } };
  const chrome = { requestPermission: async () => 'prompt' };   // yeni Chrome (Android dahil) bu işlevi içerir
  assert.equal(KB.needsPermission(null, true), false, 'eski iPhone: izin yok');
  assert.equal(KB.needsPermission(ok, true), true);
  assert.equal(KB.needsPermission(chrome, false), false, 'Android: işlev olsa da izin istenmez, davranış değişmez');
  assert.equal(await KB.askPermission(chrome, false), 'granted', 'Android: pusula doğrudan başlar');
  assert.equal(await KB.askPermission(ok, true), 'granted');
  assert.equal(await KB.askPermission(no, true), 'denied');
  assert.equal(await KB.askPermission(chrome, true), 'denied', 'yanıt granted değilse başlamaz');
  assert.equal(await KB.askPermission(bad, true), 'error');
});

test('kıble ekranı ve olaylar: düğme, izin olmadan pusula başlamaz; kart ve service worker', () => {
  const v = src('js/views.js'), m = src('js/main.js');
  assert.match(v, /id="kbPerm"/);
  assert.match(m, /async kbPerm\(\) \{ ui\.kbPerm = await KB\.askPermission\(\)/);
  assert.match(m, /KB\.needsPermission\(\) && ui\.kbPerm !== 'granted'\) return KB\.stop\(\)/);
  assert.match(v, /IOS\.showNote\(S, dayKey\(\), IOS\.env\(NATIVE\)\)/);
  assert.match(m, /d\.iosok != null\) \{ S\.iosNote = dayKey\(\)/);
  assert.match(src('sw.js'), /'\.\/js\/ios\.js'/);
});
