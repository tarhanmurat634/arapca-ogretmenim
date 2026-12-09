// Sürüm yükseltme: npm run surum -- 1.2.0
// Güncellenenler: package.json, www/js/version.js, www/sw.js (önbellek adı),
// android/app/build.gradle (versionName) ve CHANGELOG.md (yeni başlık).
import { readFileSync, writeFileSync } from 'node:fs';

const v = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(v || '')) { console.error('Kullanım: npm run surum -- 1.2.0'); process.exit(1); }

const edit = (file, fn) => { const before = readFileSync(file, 'utf8'); const after = fn(before); if (after === before) console.warn('Değişmedi: ' + file); writeFileSync(file, after); };

edit('package.json', s => s.replace(/"version": "[^"]+"/, `"version": "${v}"`));
edit('www/js/version.js', s => s.replace(/APP_VERSION = '[^']+'/, `APP_VERSION = '${v}'`));
edit('www/sw.js', s => s.replace(/CACHE = 'ao-[^']+'/, `CACHE = 'ao-${v}'`));
edit('android/app/build.gradle', s => s.replace(/versionName "[^"]+"/, `versionName "${v}"`));
edit('CHANGELOG.md', s => s.includes(`## ${v} `) ? s : s.replace('## Yayınlanmamış', `## Yayınlanmamış\n\n## ${v} (${new Date().toISOString().slice(0, 10)})`));

console.log(`Sürüm ${v} olarak ayarlandı. Şimdi: npm test, git commit, git push (GitHub v${v} yayınını kendisi oluşturur)`);
