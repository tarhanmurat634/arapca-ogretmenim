// Haftalık aile raporu: her profilin son 7 günü (DOM'suz, testli).
// Veriler yalnızca telefondaki profillerden okunur; hiçbir yere gönderilmez.

import { weekReport, addDays } from './srs.js';
import { streak } from './rewards.js';

/** Bir kişinin son 7 günü */
export function summary(S, today) {
  const w = weekReport(S, today), start = addDays(today, -6);
  const cuz = Object.values((S.hatim && S.hatim.done) || {}).filter(d => typeof d === 'string' && d >= start && d <= today).length;
  return { xp: w.xp, days: w.active, goals: w.goals, words: w.newWords, lessons: w.l, answers: w.a, pct: w.pct, streak: streak(S, today), cuz };
}

/**
 * Aile raporu. list: [{ id, name, icon, S }]. Puana göre sıralı satırlar, haftanın yıldızı ve toplamlar.
 * Hiç çalışılmadıysa yıldız yok.
 */
export function report(list, today) {
  const rows = list.map(p => ({ id: p.id, name: p.name, icon: p.icon, ...summary(p.S, today) }))
    .sort((a, b) => b.xp - a.xp || b.days - a.days || a.name.localeCompare(b.name, 'tr'));
  const top = rows.length && rows[0].xp > 0 ? rows.filter(r => r.xp === rows[0].xp && r.days === rows[0].days).map(r => r.name) : [];
  const sum = k => rows.reduce((n, r) => n + r[k], 0);
  return { from: addDays(today, -6), to: today, rows, top, total: { xp: sum('xp'), words: sum('words'), lessons: sum('lessons'), cuz: sum('cuz') } };
}

/** 2026-12-07 → "7 Aralık" */
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const gun = k => { const [, m, d] = k.split('-').map(Number); return d + ' ' + AY[m - 1]; };
export const aralik = r => gun(r.from) + ' – ' + gun(r.to);

/** Paylaşım için düz metin (WhatsApp'a yapıştırılabilir) */
export function text(r) {
  const L = [`📊 Haftalık aile raporu (${aralik(r)})`, ''];
  r.rows.forEach((x, i) => L.push(`${i === 0 && r.top.includes(x.name) ? '⭐' : x.icon} ${x.name}: ${x.xp} puan, ${x.days}/7 gün, ${x.words} yeni kelime, ${x.lessons} ders${x.cuz ? `, ${x.cuz} cüz` : ''}${x.streak >= 2 ? `, 🔥 ${x.streak} gün seri` : ''}`));
  L.push('');
  if (r.top.length) L.push(`🏆 Haftanın yıldızı: ${r.top.join(', ')}`);
  L.push(`Ailece: ${r.total.xp} puan, ${r.total.words} yeni kelime${r.total.cuz ? `, ${r.total.cuz} cüz` : ''}`);
  L.push('', 'Arapça Öğretmenim ile Arapça öğreniyoruz.');
  return L.join('\n');
}
