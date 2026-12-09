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
