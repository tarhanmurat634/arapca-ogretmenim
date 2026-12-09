// Sureler veri dosyasını üretir: Arapça metin quran-json paketinden (Kral Fahd Kompleksi, Osmanlı hattı)
// değiştirilmeden alınır; okunuş ve kelime kelime anlam content/sureler-tr.json dosyasından gelir.
// Kullanım: node scripts/sureler.mjs   (çıktı: www/data/rehber/sureler.json)
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const quran = require('quran-json/dist/quran.json');
const tr = JSON.parse(readFileSync(new URL('../content/sureler-tr.json', import.meta.url)));
const surahs = Object.keys(tr).map(Number).sort((a, b) => (a === 1 ? -1 : b === 1 ? 1 : a - b)).map(n => {
  const q = quran[n - 1], t = tr[n];
  if (t.tl.length !== q.verses.length || t.w.length !== q.verses.length) throw new Error(n + ': ayet sayısı tutmuyor');
  return { n, name: q.name, tr: t.tr, ayahs: q.verses.map((v, i) => {
    const words = v.text.split(' ');
    if (t.w[i].length !== words.length) throw new Error(n + ':' + (i + 1) + ' kelime sayısı tutmuyor (' + words.length + ' kelime, ' + t.w[i].length + ' anlam)');
    return { ar: v.text, tl: t.tl[i], w: t.w[i] };
  }) };
});
const out = { reviewed: false, source: "Arapça metin: Kral Fahd Kur'an Basım Kompleksi, Osmanlı hattı (quran-json paketi, CC BY 4.0). Okunuş ve kelime anlamları: Arapça Öğretmenim (meal değildir).", surahs };
writeFileSync(new URL('../www/data/rehber/sureler.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(surahs.length + ' sure yazıldı.');
