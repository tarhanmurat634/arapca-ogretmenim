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
  const type = { meccan: 'Mekkî', medinan: 'Medenî' }[q.type];
  if (!type) throw new Error(n + ': inişi (Mekkî/Medenî) kaynakta yok');
  return { n, name: q.name, tr: t.tr, type, ayahs: q.verses.map((v, i) => {
    const words = v.text.split(' ');
    if (t.w[i].length !== words.length) throw new Error(n + ':' + (i + 1) + ' kelime sayısı tutmuyor (' + words.length + ' kelime, ' + t.w[i].length + ' anlam)');
    return { ar: v.text, tl: t.tl[i], w: t.w[i] };
  }) };
});
const out = { reviewed: false, source: "Arapça metin: Kral Fahd Kur'an Basım Kompleksi, Osmanlı hattı (quran-json paketi, CC BY 4.0). Okunuş ve kelime anlamları: Arapça Öğretmenim (meal değildir). Mekkî/Medenî bilgisi Kral Fahd Mushafı'na göredir; bazı sureler için farklı görüşler vardır.", surahs };
writeFileSync(new URL('../www/data/rehber/sureler.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(surahs.length + ' sure yazıldı.');

// Dualar: Kur'an'dan alınan parçalar yine kaynaktan birebir; ayet içeren duada anlam (meal) yazılmaz.
const du = JSON.parse(readFileSync(new URL('../content/dualar.json', import.meta.url)));
const cats = du.cats.map(c => ({ id: c.id, icon: c.icon, title: c.title, ...(c.intro ? { intro: c.intro } : {}), items: c.items.map(it => {
  const parts = it.parts.map(p => {
    if (p.ar) return { ar: p.ar };
    const v = quran[p.q[0] - 1].verses[p.q[1] - 1].text.split(' ');
    const i = p.from || 0;
    if (i >= v.length) throw new Error(it.id + ': ayette bu kadar kelime yok');
    return Object.assign({ ar: v.slice(i).join(' '), q: p.q[0] + ':' + p.q[1] }, i > 0 ? { part: true } : {});   // part: ayetin bir kısmı
  });
  const quranic = parts.some(p => p.q);
  if (quranic && it.tr) throw new Error(it.id + ': ayet içeren duada anlam yazılmaz');
  return Object.assign({ id: it.id, title: it.title, when: it.when, parts, tl: it.tl }, quranic ? {} : { tr: it.tr }, it.count ? { count: it.count } : {});
}) }));
writeFileSync(new URL('../www/data/rehber/dualar.json', import.meta.url), JSON.stringify({ reviewed: false, cats }, null, 1) + '\n');
console.log(cats.reduce((n, c) => n + c.items.length, 0) + ' dua yazıldı.');
