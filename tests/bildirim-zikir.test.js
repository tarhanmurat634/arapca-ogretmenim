import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as ZK from '../www/js/zikir.js';
import { DEFAULTS, SHARED } from '../www/js/state.js';
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('bildirimden zikir: basılanlar Zikirmatik’e dokunuş gibi eklenir', () => {
  const S = {}; ZK.setHedef(S, 33); ZK.pick(S, 'elhamdulillah');
  for (let i = 0; i < 30; i++) ZK.tap(S, '2026-12-13');
  assert.equal(ZK.ekle(S, 5, '2026-12-13'), 5);
  const { z, n } = ZK.cur(S);
  assert.equal(n, 35); assert.equal(z.top.elhamdulillah, 35); assert.equal(ZK.bugun(S, '2026-12-13'), 35);
  assert.equal(ZK.ekle(S, 0, 'x'), 0); assert.equal(ZK.ekle(S, -3, 'x'), 0);
  assert.deepEqual(ZK.bildirim(S, true, true), { on: true, ad: 'Elhamdülillah', n: 35, h: 33, tit: true });
  assert.equal(ZK.bildirim(S, false, 0).on, false);
});

test('bildirimden zikir: varsayılan açık (vakit bildirimi açıksa), profiller ortak ayar', () => {
  assert.equal(DEFAULTS().vakitZikir, true); assert.ok(SHARED.includes('vakitZikir'));
});

test('bildirimden zikir: Android tarafı (düğme, bekleyen sayı, titreşim) ve uygulama bağlantısı', () => {
  const j = src('android/app/src/main/java/com/arapcaogretmenim/app/VakitBildirim.java');
  assert.match(j, /b\.addAction\(0, "📿 \+1 " \+ ad \+ " · " \+ zikirYazi\(top, zp\.getInt\(ZK_H, 0\)\),/);
  assert.match(j, /static synchronized int zikirArti/); assert.match(j, /static synchronized int zikirAl/);
  assert.match(j, /putInt\(ZK_N, n \+ ek\)/, 'uygulamaya verilen sayı bildirimdeki toplamla aynı kalır');
  assert.match(j, /titret\(c, h > 0 && top % h == 0 \? 350 : 25\)/);
  assert.match(src('android/app/src/main/java/com/arapcaogretmenim/app/WidgetPlugin.java'), /public void zikir\(PluginCall call\)/);
  const m = src('www/js/main.js');
  assert.match(m, /WG\.zikir\(ZK\.bildirim\(S, S\.vakitBar && S\.vakitZikir !== false, S\.fx\.vib\)\)/);
  assert.match(m, /widgetSync\(\); zikirSync\(\);/, 'uygulamaya dönünce eklenir');
  assert.match(src('.github/scripts/smoke.sh'), /BİLDİRİMDE ZİKİR SAYILDI/);
});

// Android'deki zikirYazi ile aynı kural (bildirimde "28/33 · 1 tur").
const yazi = (top, h) => { if (h <= 0) return String(top); let bu = top % h; if (bu === 0 && top > 0) bu = h; const tur = Math.floor(top / h); return bu + '/' + h + (tur > 0 ? ' · ' + tur + ' tur' : ''); };
test('bildirimden zikir: sayı yazısı', () => {
  assert.equal(yazi(0, 33), '0/33'); assert.equal(yazi(28, 33), '28/33'); assert.equal(yazi(33, 33), '33/33 · 1 tur');
  assert.equal(yazi(40, 33), '7/33 · 1 tur'); assert.equal(yazi(12, 0), '12');
  assert.match(src('android/app/src/main/java/com/arapcaogretmenim/app/VakitBildirim.java'), /int bu = top % h; if \(bu == 0 && top > 0\) bu = h;\s+int tur = top \/ h;/);
});
