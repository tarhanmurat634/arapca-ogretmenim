// İmam Nevevî'nin Kırk Hadis'i: Arapça metin ve Türkçe çeviri kaynaktan birebir alınır, www/data/rehber/hadis.json yazılır.
// Kaynak: fawazahmed0/hadith-api (kamu malı / Unlicense). Çalıştırma: node scripts/hadis.mjs
// Metne dokunulmaz; yalnızca biçim temizlenir: <br> satır sonu olur, görünmez yön işaretleri (U+202A-202E) silinir, baş/son boşluk kırpılır.
import { writeFileSync } from 'node:fs';

const BASE = 'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/';
const get = async f => { const r = await fetch(BASE + f); if (!r.ok) throw new Error(f + ': ' + r.status); return r.json(); };
export const clean = s => String(s).replace(/<br\s*\/?>/gi, '\n').replace(/[‪-‮]/g, '').replace(/[ \t]*\n[ \t]*/g, '\n').trim();

const [A, T] = await Promise.all([get('ara-nawawi.json'), get('tur-nawawi.json')]);
if (A.hadiths.length !== T.hadiths.length) throw new Error('Arapça ve Türkçe hadis sayısı farklı');
const items = A.hadiths.map((h, i) => {
  const t = T.hadiths[i];
  if (h.hadithnumber !== t.hadithnumber) throw new Error('Numara uyuşmuyor: ' + h.hadithnumber);
  return { n: h.hadithnumber, ar: clean(h.text), tr: clean(t.text) };
});
const out = {
  reviewed: false,
  note: 'Arapça metin ve Türkçe çeviri açık bir kaynaktan birebir alınmıştır; çeviri hoca kontrolü aşamasındadır.',
  source: { name: 'hadith-api (fawazahmed0)', url: 'https://github.com/fawazahmed0/hadith-api', license: 'Unlicense (kamu malı)', editions: ['ara-nawawi', 'tur-nawawi'], fetched: new Date().toISOString().slice(0, 10) },
  items,
};
writeFileSync(new URL('../www/data/rehber/hadis.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(items.length + ' hadis yazıldı.');
