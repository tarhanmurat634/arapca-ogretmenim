// Paylaşım kartı: rozet, seri, seviye için şık bir görsel (1080x1080) çizer ve paylaşır.
// Android'de Capacitor Share + Filesystem eklentileri, tarayıcıda Web Share ya da indirme kullanılır.

import { plugin, NATIVE } from './speech.js';
import { LOGO } from './views.js';

const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

/** Kartı çizip PNG (base64) döndürür. o = {icon, title, sub, name} */
export async function drawCard(o) {
  try { await document.fonts.ready; } catch (e) { }
  const S = 1080, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#0a6b53'); g.addColorStop(1, '#043a2d');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  // Geometrik desen
  x.strokeStyle = 'rgba(214,174,85,.14)'; x.lineWidth = 2;
  for (let i = 0; i < S; i += 120) for (let j = 0; j < S; j += 120) {
    x.save(); x.translate(i + 60, j + 60); x.strokeRect(-30, -30, 60, 60); x.rotate(Math.PI / 4); x.strokeRect(-30, -30, 60, 60); x.restore();
  }
  // Altın çerçeve
  x.strokeStyle = '#D6AE55'; x.lineWidth = 10; x.strokeRect(40, 40, S - 80, S - 80);
  x.textAlign = 'center'; x.fillStyle = '#fff';
  x.font = '220px serif'; x.fillText(o.icon || '🏆', S / 2, 400);
  x.fillStyle = '#D6AE55'; x.font = '800 64px Figtree, sans-serif'; x.fillText(o.name ? o.name : 'Tebrikler!', S / 2, 520);
  x.fillStyle = '#fff'; x.font = '800 72px Figtree, sans-serif';
  wrap(x, o.title, S / 2, 620, S - 200, 84);
  x.font = '400 44px Figtree, sans-serif'; x.fillStyle = 'rgba(255,255,255,.85)';
  wrap(x, o.sub || '', S / 2, 790, S - 220, 56);
  try { const logo = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(LOGO(120).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))); x.drawImage(logo, S / 2 - 290, 900, 96, 96); } catch (e) { }
  x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '800 44px Figtree, sans-serif'; x.fillText('Arapça Öğretmenim', S / 2 - 176, 945);
  x.fillStyle = '#D6AE55'; x.font = '400 34px Figtree, sans-serif'; x.fillText('Konuşarak Arapça öğren.', S / 2 - 176, 990);
  return c.toDataURL('image/png');
}
function wrap(x, text, cx, y, max, lh) {
  const words = String(text).split(' '); let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > max && line) { x.fillText(line, cx, y); y += lh; line = w; } else line = t; }
  if (line) x.fillText(line, cx, y);
}

/** Haftalık aile raporu görseli (1080 genişlik, satır sayısına göre uzar). r: haftalik.report() */
export async function drawReport(r, range) {
  try { await document.fonts.ready; } catch (e) { }
  const W = 1080, rowH = 150, H = 470 + r.rows.length * rowH + 230, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0a6b53'); g.addColorStop(1, '#043a2d');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#D6AE55'; x.lineWidth = 10; x.strokeRect(40, 40, W - 80, H - 80);
  x.textAlign = 'center'; x.fillStyle = '#D6AE55'; x.font = '800 64px Figtree, sans-serif'; x.fillText('Haftalık aile raporu', W / 2, 165);
  x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '400 40px Figtree, sans-serif'; x.fillText(range, W / 2, 225);
  x.fillStyle = '#fff'; x.font = '700 44px Figtree, sans-serif';
  x.fillText(r.top.length ? '🏆 Haftanın yıldızı: ' + r.top.join(', ') : 'Bu hafta birlikte başlayalım!', W / 2, 320);
  x.font = '400 36px Figtree, sans-serif'; x.fillStyle = 'rgba(255,255,255,.85)';
  x.fillText(`Ailece ${r.total.xp} puan · ${r.total.words} yeni kelime${r.total.cuz ? ' · ' + r.total.cuz + ' cüz' : ''}`, W / 2, 380);
  r.rows.forEach((p, i) => {
    const y = 440 + i * rowH;
    x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(90, y, W - 180, rowH - 20);
    x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '64px serif'; x.fillText(p.icon, 115, y + 88);
    x.fillStyle = '#fff'; x.font = '800 46px Figtree, sans-serif'; x.fillText(p.name, 210, y + 60);
    x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '400 32px Figtree, sans-serif';
    x.fillText(`${p.days}/7 gün · ${p.words} kelime · ${p.lessons} ders${p.cuz ? ' · ' + p.cuz + ' cüz' : ''}${p.streak >= 2 ? ' · 🔥' + p.streak : ''}`, 210, y + 108);
    x.textAlign = 'right'; x.fillStyle = '#D6AE55'; x.font = '800 54px Figtree, sans-serif'; x.fillText(String(p.xp), W - 120, y + 70);
    x.font = '400 28px Figtree, sans-serif'; x.fillText('puan', W - 120, y + 108);
  });
  try { const logo = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(LOGO(120).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))); x.drawImage(logo, W / 2 - 290, H - 190, 96, 96); } catch (e) { }
  x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '800 44px Figtree, sans-serif'; x.fillText('Arapça Öğretmenim', W / 2 - 176, H - 145);
  x.fillStyle = '#D6AE55'; x.font = '400 34px Figtree, sans-serif'; x.fillText('Konuşarak Arapça öğren.', W / 2 - 176, H - 100);
  return c.toDataURL('image/png');
}

/** Kartı paylaşır. Başarısız olursa false döner (çağıran ekrana mesaj yazar). */
export async function shareCard(o) {
  return sharePng(await drawCard(o), (o.name ? o.name + ', ' : '') + o.title + ' · Arapça Öğretmenim ile Arapça öğreniyorum.');
}

/** Hazır bir PNG'yi (data URL) paylaşır: Android'de paylaşım menüsü, web'de paylaş ya da indir. */
export async function sharePng(png, text) {
  if (NATIVE) {
    const FS = plugin('Filesystem'), SH = plugin('Share');
    if (!FS || !SH) return false;
    const r = await FS.writeFile({ path: 'paylas-' + Date.now() + '.png', data: png.split(',')[1], directory: 'CACHE' });
    await SH.share({ title: 'Arapça Öğretmenim', text, files: [r.uri], dialogTitle: 'Paylaş' });
    return true;
  }
  try {
    const blob = await (await fetch(png)).blob(), file = new File([blob], 'arapca-ogretmenim.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return true; }
  } catch (e) { if (e && e.name === 'AbortError') return true; }
  const a = document.createElement('a'); a.href = png; a.download = 'arapca-ogretmenim.png'; a.click();
  return true;
}
