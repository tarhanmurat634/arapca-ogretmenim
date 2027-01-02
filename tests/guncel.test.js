import test from 'node:test';
import assert from 'node:assert/strict';
import * as GN from '../www/js/guncel.js';

test('sürüm karşılaştırma', () => {
  assert.equal(GN.yeniMi('2.46.10', '2.46.9'), true);
  assert.equal(GN.yeniMi('v2.47.0', '2.46.3'), true);
  assert.equal(GN.yeniMi('2.46.3', '2.46.3'), false);
  assert.equal(GN.yeniMi('2.45.9', '2.46.0'), false);
});
test('GitHub yayınından test APK bağlantısı', () => {
  const rel = { tag_name: 'v2.47.0', assets: [{ name: 'arapca-ogretmenim-2.47.0.aab', browser_download_url: 'x.aab' }, { name: 'arapca-ogretmenim-2.47.0-test.apk', browser_download_url: 'x.apk' }] };
  assert.deepEqual(GN.yayindan(rel, '2.46.3'), { tur: 'apk', yeni: '2.47.0', link: 'x.apk' });
  assert.equal(GN.yayindan(rel, '2.47.0'), null);
  assert.equal(GN.yayindan({ ...rel, prerelease: true }, '2.46.3'), null);
  assert.equal(GN.yayindan({ tag_name: 'v2.47.0', assets: [] }, '2.46.3'), null);
});
