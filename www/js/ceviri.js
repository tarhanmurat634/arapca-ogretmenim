// Konuşarak çeviri (Dinle-Çevir). Çeviri telefonun içinde Google ML Kit ile yapılır; metin sunucuya gönderilmez.
// Dil paketleri ilk kullanımda bir kez Google'dan indirilir (Wi-Fi gerekir), sonra internetsiz çalışır.
import { NATIVE, plugin } from './speech.js';
import { logError } from './state.js';

export const LANGS = {
  tr: { name: 'Türkçe', self: 'Türkçe', rec: 'tr-TR', tts: 'tr-TR' },
  ar: { name: 'Arapça', self: 'العربية', rec: null, tts: null },     // Arapça: kullanıcının seçtiği lehçe ve ses
  en: { name: 'İngilizce', self: 'English', rec: 'en-US', tts: 'en-US' }
};
export const rtl = l => l === 'ar';
/** İndirilmesi gereken paketler. İngilizce ML Kit'te telefonla birlikte gelir. */
export const needs = (from, to) => [...new Set([from, to])].filter(l => l !== 'en');
export const missing = (have, from, to) => needs(from, to).filter(l => !(have || []).includes(l));
/** Karşılıklı konuşmada sıradaki: konuşanın dili ve çeviri dili. */
export const turn = (who, mine, theirs) => who === 'ben' ? [mine, theirs] : [theirs, mine];
/** Karşı tarafın seçilebileceği diller (sizin dilinizden farklı) */
export const theirsFor = mine => ['ar', 'en', 'tr'].filter(l => l !== mine);
/** Sizin diliniz değişince karşı taraf aynı dilde kalmasın */
export const fixTheirs = (mine, theirs) => theirs && theirs !== mine ? theirs : theirsFor(mine)[0];

const MT = NATIVE ? plugin('Translation') : null;
export const available = () => !!MT;

export async function models() {
  if (!MT) return [];
  try { return (await MT.getDownloadedModels()).languages || []; }
  catch (e) { logError('Çeviri paketleri: ' + e.message); return []; }
}

export async function download(lang) {
  await MT.downloadModel({ language: lang });
}

export async function translate(text, from, to) {
  const t = String(text || '').trim();
  if (!t) return '';
  if (from === to) return t;
  return (await MT.translate({ text: t, sourceLanguage: from, targetLanguage: to })).text;
}
