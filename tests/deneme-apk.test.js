import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const oku = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('deneme APK ayrı uygulama olarak kurulur, Play paketi değişmez', () => {
  const g = oku('android/app/build.gradle');
  assert.match(g, /applicationId "com\.arapcaogretmenim\.app"/, 'Play paket adı aynı kalmalı');
  assert.match(g, /debug \{\s*applicationIdSuffix "\.deneme"/, 'deneme APK paketi .deneme ile bitmeli');
  assert.doesNotMatch(g.split('release {')[2] || g.slice(g.lastIndexOf('release {')), /applicationIdSuffix/, 'AAB (release) paketine ek konmamalı');
  assert.match(oku('android/app/src/debug/res/values/strings.xml'), /<string name="app_name">Arapça Ö\. Deneme<\/string>/);
  assert.match(oku('android/app/src/main/res/values/strings.xml'), /<string name="app_name">Arapça Öğretmenim<\/string>/);
  assert.match(oku('.github/scripts/smoke.sh'), /PKG=com\.arapcaogretmenim\.app\.deneme/);
  assert.doesNotMatch(oku('.github/scripts/smoke.sh'), /\$PKG\/\.MainActivity/, 'kısa etkinlik adı .deneme paketinde bulunamaz');
});
