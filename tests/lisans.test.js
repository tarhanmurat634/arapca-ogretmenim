import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as LS from '../www/js/lisans.js';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const ver = p => JSON.parse(readFileSync(new URL('../node_modules/' + p + '/package.json', import.meta.url), 'utf8'));

test('lisanslar: uygulamaya giren her paket listede, sürüm ve lisans tutuyor', () => {
  const runtime = Object.keys(pkg.dependencies).filter(p => p !== '@capacitor/cli');
  for (const p of runtime) {
    const r = LS.LIBS.find(x => x[0] === p); assert.ok(r, 'lisans listesinde yok: ' + p);
    const j = ver(p); assert.equal(r[1], j.version, p + ' sürümü'); assert.equal(r[2], j.license, p + ' lisansı');
  }
  // Uygulamaya kopyalanan geliştirme paketleri: adhan, yazı tipleri, quran-json
  const a = LS.LIBS.find(x => x[0] === 'adhan'); assert.equal(a[1], ver('adhan').version);
  for (const [, p, l] of LS.FONTS) { assert.ok(pkg.devDependencies[p], p); assert.equal(ver(p).license, 'OFL-1.1'); assert.match(l, /OFL/); }
  const q = LS.CONTENT.find(x => x.pkg === 'quran-json'); assert.equal(ver('quran-json').license, 'CC-BY-4.0'); assert.match(q.l, /CC BY 4\.0/);
});

test('lisanslar: lisans dosyaları uygulamada, Ayarlar\'da bağlantı ve telif satırı var', () => {
  for (const f of ['fonts/OFL-Figtree.txt', 'fonts/OFL-NotoNaskhArabic.txt', 'fonts/OFL-amiri-quran.txt', 'js/vendor/adhan-LICENSE.txt'])
    assert.ok(existsSync(new URL('../www/' + f, import.meta.url)), f);
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');
  assert.match(v, /data-go="lisans"/); assert.match(v, /LS\.COPYRIGHT/);
  assert.ok(!/gmail\.com/.test(LS.COPYRIGHT));
});
