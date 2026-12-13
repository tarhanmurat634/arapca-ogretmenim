import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SHARED, DEFAULTS } from '../www/js/state.js';
const r = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('sürekli vakit bildirimi: varsayılan kapalı, profiller arasında ortak, Android tarafı bağlı', () => {
  assert.equal(DEFAULTS().vakitBar, false); assert.ok(SHARED.includes('vakitBar'));
  const man = r('android/app/src/main/AndroidManifest.xml');
  assert.match(man, /<receiver android:name="\.VakitBildirim" android:exported="false">[\s\S]*?BOOT_COMPLETED[\s\S]*?<\/receiver>/);
  const j = r('android/app/src/main/java/com/arapcaogretmenim/app/VakitBildirim.java');
  assert.match(j, /getBoolean\(ON, false\)/, 'kapalı başlar');
  assert.match(j, /setOngoing\(true\)/); assert.match(j, /setChronometerCountDown\(true\)/); assert.match(j, /IMPORTANCE_DEFAULT/); assert.match(j, /setSound\(null, null\)/); assert.match(j, /enableVibration\(false\)/); assert.match(j, /setSilent\(true\)/);
  assert.doesNotMatch(j, /http|URL\(/, 'internet kullanmaz');
  assert.match(r('android/app/src/main/java/com/arapcaogretmenim/app/WidgetPlugin.java'), /public void surekli\(PluginCall call\)[\s\S]*VakitBildirim\.setEnabled/);
  assert.match(r('www/js/views.js'), /data-vbar="1"/);
  assert.match(r('www/js/main.js'), /notify\.ask\(\)/);
});
