import test from 'node:test';
import assert from 'node:assert/strict';

test('ana sayfa vakit sayacı: geri sayım ve sıradaki vakit', async () => {
  const P = await import('../www/js/prayer.js');
  assert.deepEqual(P.countdown((1 * 3600 + 55 * 60 + 8) * 1000), ['01:55', '08']);
  assert.deepEqual(P.countdown(-5), ['00:00', '00']);
  const ct = { name: 'Adana', lat: 37, lon: 35.32, tz: 'Europe/Istanbul' };
  const h = P.homeInfo(ct, new Date('2026-12-16T10:13:00Z'));
  assert.equal(h.next.k, 'asr'); assert.equal(h.title, 'İkindi vaktine kalan');
  assert.ok(h.frac > 0 && h.frac < 1); assert.equal(h.today.length, 6);
  const gece = P.homeInfo(ct, new Date('2026-12-16T01:00:00Z'));
  assert.equal(gece.next.k, 'fajr'); assert.ok(gece.frac > 0 && gece.frac < 1);
  const V = await import('../www/js/views.js');
  const html = V.vakitHome({ S: { city: 'x' }, data: { cities: [['x', 'Adana', 37, 35.32, 'Europe/Istanbul']] } }, new Date('2026-12-16T10:13:00Z'));
  assert.match(html, /data-hvc="\d+"/); assert.match(html, /class="on"><small>İkindi/); assert.match(html, /data-go="vakit"/);
  assert.match(V.vakitHome({ S: { city: '' }, data: { cities: [] } }), /şehrinizi seçin/);
});
