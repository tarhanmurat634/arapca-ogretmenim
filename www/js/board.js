// Yaz-boz tahtası: parmakla çizim, soluk harf/kelime rehberi, geri alma.
// Çizgiler bellekte tutulur; ekran yeniden çizilse de kaybolmaz (uygulama kapanınca silinir).

export const COLORS = [['#1b1b1b', 'Siyah'], ['#075B46', 'Yeşil'], ['#d93a3a', 'Kırmızı'], ['#2f6fdb', 'Mavi'], ['#8a46c9', 'Mor'], ['#f08a1c', 'Turuncu']];
export const SIZES = [[4, 'İnce'], [9, 'Orta'], [16, 'Kalın']];

export const B = { strokes: [], color: COLORS[1][0], size: 9, erase: false, guide: '', hide: false };
let cv = null, ctx = null, bg = null, drawing = null;

const dpr = () => Math.min(3, window.devicePixelRatio || 1);

function line(c, s) {
  const p = s.pts; if (!p.length) return;
  c.save();
  c.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
  c.strokeStyle = s.color; c.fillStyle = s.color; c.lineWidth = s.size * (s.erase ? 2.5 : 1); c.lineCap = 'round'; c.lineJoin = 'round';
  if (p.length === 1) { c.beginPath(); c.arc(p[0][0], p[0][1], c.lineWidth / 2, 0, Math.PI * 2); c.fill(); }
  else {
    c.beginPath(); c.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    c.lineTo(p[p.length - 1][0], p[p.length - 1][1]); c.stroke();
  }
  c.restore();
}

/** Arka plan: defter çizgisi ve soluk rehber yazı. Koordinatlar CSS pikseli. */
async function paintBg() {
  if (!bg) return;
  const c = bg.getContext('2d'), w = bg.clientWidth, h = bg.clientHeight, k = dpr();
  bg.width = w * k; bg.height = h * k; c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, w, h);
  c.strokeStyle = 'rgba(7,91,70,.18)'; c.lineWidth = 1; c.setLineDash([6, 6]);
  [0.62].forEach(f => { c.beginPath(); c.moveTo(12, h * f); c.lineTo(w - 12, h * f); c.stroke(); });
  c.setLineDash([]);
  if (!B.guide || B.hide) return;
  const font = n => `600 ${n}px "Noto Naskh Arabic", serif`;
  try { await document.fonts.load(font(100), B.guide); } catch (e) { }
  let n = Math.min(h * 0.62, 260); c.font = font(n);
  while (c.measureText(B.guide).width > w - 40 && n > 30) { n -= 8; c.font = font(n); }
  c.fillStyle = 'rgba(7,91,70,.16)'; c.textAlign = 'center'; c.direction = 'rtl'; c.textBaseline = 'alphabetic';
  c.fillText(B.guide, w / 2, h * 0.62);
}

function redraw() {
  if (!cv) return;
  const w = cv.clientWidth, h = cv.clientHeight, k = dpr();
  cv.width = w * k; cv.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.clearRect(0, 0, w, h);
  B.strokes.forEach(s => line(ctx, s));
}

const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

/** Ekran her çizildiğinde tahtayı yeniden bağlar. */
export function mount(canvas, back) {
  cv = canvas; bg = back; ctx = cv.getContext('2d');
  redraw(); paintBg();
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    drawing = { color: B.color, size: B.size, erase: B.erase, pts: [pos(e)] }; B.strokes.push(drawing); line(ctx, drawing);
  });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return; e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    evs.forEach(x => drawing.pts.push(pos(x)));
    redraw();
  });
  const end = () => { drawing = null; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', end);
}

export const undo = () => { B.strokes.pop(); redraw(); };
export const clear = () => { B.strokes = []; redraw(); };
export const empty = () => !B.strokes.some(s => !s.erase);

/** Paylaşmak için: beyaz zemin + rehber + çizim + küçük imza. PNG (data URL). */
export function snapshot(title) {
  const k = dpr(), w = cv.width, h = cv.height, o = document.createElement('canvas');
  o.width = w; o.height = h + 60 * k; const c = o.getContext('2d');
  c.fillStyle = '#fffdf6'; c.fillRect(0, 0, o.width, o.height);
  c.drawImage(bg, 0, 0); c.drawImage(cv, 0, 0);
  c.fillStyle = '#075B46'; c.font = `700 ${18 * k}px Figtree, sans-serif`; c.textAlign = 'center';
  c.fillText((title ? title + ' · ' : '') + 'Arapça Öğretmenim', w / 2, h + 38 * k);
  return o.toDataURL('image/png');
}
