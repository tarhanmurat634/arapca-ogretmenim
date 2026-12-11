// Dua ses kayıtlarını (insan sesi) uygulamaya bağlar.
// Kullanım: kayıtları www/ses/dua/<dua-id>.mp3 (veya .m4a) olarak koyun, sonra: node scripts/dua-kayit.mjs
// www/data/dua-kayit.json listesini yeniden yazar. Dosya adı bir dua kimliğine uymuyorsa hata verir.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../www/', import.meta.url);
const ids = new Set(JSON.parse(readFileSync(new URL('data/rehber/dualar.json', root), 'utf8')).cats.flatMap(c => c.items.map(i => i.id)));
const files = {}, bad = [];
for (const f of readdirSync(new URL('ses/dua/', root)).sort()) {
  const m = f.match(/^(.+)\.(mp3|m4a)$/); if (!m) continue;
  if (!ids.has(m[1])) bad.push(f); else files[m[1]] = f;
}
if (bad.length) { console.error('Bu dosyalar hiçbir duaya uymuyor:', bad.join(', ')); process.exit(1); }
writeFileSync(new URL('data/dua-kayit.json', root), JSON.stringify({ note: 'İnsan sesiyle okunmuş dua kayıtları (www/ses/dua). Dualar telefonun yapay sesiyle okunmaz.', files }, null, 1) + '\n');
console.log(Object.keys(files).length + ' kayıt bağlandı.');
