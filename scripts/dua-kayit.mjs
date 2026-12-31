// Dua ses kayıtlarını (insan sesi) uygulamaya bağlar.
// Kullanım: kayıtları www/ses/dua/<dua-id>.mp3 (veya .m4a) olarak koyun, sonra: node scripts/dua-kayit.mjs
// www/data/dua-kayit.json listesini yeniden yazar. Dosya adı bir dua kimliğine uymuyorsa hata verir.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../www/', import.meta.url);
const ids = new Set(JSON.parse(readFileSync(new URL('data/rehber/dualar.json', root), 'utf8')).cats.flatMap(c => c.items.map(i => i.id)));
// Müezzinlik bölümündeki ezan ve kamet kayıtları da bu klasöre konur (ezan.mp3, kamet.mp3, ezan-dua.mp3).
for (const id of ['ezan', 'kamet', 'ezan-dua']) ids.add(id);
// Esmâ-ül Hüsnâ: tek tek esma-1.mp3 … esma-99.mp3, hepsi birden esma.mp3
ids.add('esma'); for (let n = 1; n <= 99; n++) ids.add('esma-' + n);
const files = {}, bad = [];
for (const f of readdirSync(new URL('ses/dua/', root)).sort()) {
  const m = f.match(/^(.+)\.(mp3|m4a)$/); if (!m) continue;
  if (!ids.has(m[1])) bad.push(f); else files[m[1]] = f;
}
if (bad.length) { console.error('Bu dosyalar hiçbir duaya uymuyor:', bad.join(', ')); process.exit(1); }
// "deneme", "okuyan", "etiket" gibi elle yazılan alanlar korunur (yalnızca "files" yeniden yazılır).
const eski = (() => { try { return JSON.parse(readFileSync(new URL('data/dua-kayit.json', root), 'utf8')); } catch (e) { return {}; } })();
writeFileSync(new URL('data/dua-kayit.json', root), JSON.stringify({ ...eski, note: 'İnsan sesiyle okunmuş dua kayıtları (www/ses/dua). Dualar telefonun yapay sesiyle okunmaz.', files }, null, 1) + '\n');
console.log(Object.keys(files).length + ' kayıt bağlandı.');
