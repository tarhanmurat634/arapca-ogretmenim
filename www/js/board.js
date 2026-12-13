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
  await guideText(c, w, h, 'rgba(7,91,70,.16)');
}
const font = n => `600 ${n}px "Noto Naskh Arabic", serif`;
/** Rehber yazıyı çizer (arka planda soluk; denetimde gizli bir tuvalde). */
async function guideText(c, w, h, color, text = B.guide) {
  try { await document.fonts.load(font(100), text); } catch (e) { }
  let n = Math.min(h * 0.62, 260); c.font = font(n);
  while (c.measureText(text).width > w - 40 && n > 30) { n -= 8; c.font = font(n); }
  c.fillStyle = color; c.textAlign = 'center'; c.direction = 'rtl'; c.textBaseline = 'alphabetic';
  c.fillText(text, w / 2, h * 0.62);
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

/* ---------- Denetim: yazı rehbere benziyor mu? ----------
   Hafif kayma, eğrilik, büyük-küçük yazma sayılmaz: yazı, rehberin kutusuna oturtulup (ortalanır, en çok 2 kat
   büyütülüp küçültülür) kalın bir payla karşılaştırılır. Rehberin çoğunun üzerinden geçilmediyse ya da çizginin çoğu
   rehberin dışındaysa (ters, bambaşka harf, karalama) "olmadı" denir. */
const tuval = (w, h) => { const o = document.createElement('canvas'); o.width = w; o.height = h; return o; };
function izgara(c, w, h, cell) {
  const d = c.getImageData(0, 0, w, h).data, W = Math.ceil(w / cell), H = Math.ceil(h / cell), g = new Uint8Array(W * H);
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 40) g[((y / cell) | 0) * W + ((x / cell) | 0)] = 1;
  return { g, W, H };
}
function kutu({ g, W, H }) {
  let x0 = W, y0 = H, x1 = -1, y1 = -1, n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y * W + x]) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return n ? { x0, y0, x1, y1, n, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, d: Math.hypot(x1 - x0 + 1, y1 - y0 + 1) } : null;
}
function genislet({ g, W, H }, r) {
  const o = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y * W + x])
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && dx * dx + dy * dy <= r * r) o[Y * W + X] = 1; }
  return { g: o, W, H };
}
/** Denetimin payları (hücre = tahtanın kısa kenarı / div; r: hücre cinsinden pay; cov/ins: en az oranlar). */
export const AYAR = { div: 60, r: 2, rHide: 2, cov: 0.75, ins: 0.8, covHide: 0.7, insHide: 0.75, cok: 0.88, cokHide: 0.84 };   // 28 harf ve örnek kelimelerle ayarlandı
/** ink: çizimin olduğu tuval (CSS pikseli, w×h). { cover, inside, ok } */
export async function score(ink, w, h, text = B.guide, hide = B.hide) {
  const gc = tuval(w, h); await guideText(gc.getContext('2d'), w, h, '#000', text);
  const A = AYAR, cell = Math.max(3, Math.round(Math.min(w, h) / A.div));
  const G = izgara(gc.getContext('2d'), w, h, cell), U0 = izgara(ink.getContext('2d'), w, h, cell);
  const kg = kutu(G), ku = kutu(U0); if (!kg || !ku) return { cover: 0, inside: 0, ok: false };
  // Yazıyı rehberin yerine ve boyuna getir (yalnızca orantılı; ters ya da başka şekil düzelmez).
  const k = Math.max(0.5, Math.min(2, kg.d / ku.d)), U = { g: new Uint8Array(G.W * G.H), W: G.W, H: G.H };
  for (let y = 0; y < U0.H; y++) for (let x = 0; x < U0.W; x++) if (U0.g[y * U0.W + x]) {
    const X = Math.round(kg.cx + (x - ku.cx) * k), Y = Math.round(kg.cy + (y - ku.cy) * k);
    if (X >= 0 && Y >= 0 && X < U.W && Y < U.H) U.g[Y * U.W + X] = 1;
  }
  const r = hide ? A.rHide : A.r, Ud = genislet(U, r + (k > 1.2 ? 1 : 0)), Gd = genislet(G, r);
  let gn = 0, gh = 0, un = 0, uh = 0;
  for (let i = 0; i < G.g.length; i++) { if (G.g[i]) { gn++; if (Ud.g[i]) gh++; } if (U.g[i]) { un++; if (Gd.g[i]) uh++; } }
  const cover = gh / gn, inside = uh / un;
  const ok = cover >= (hide ? A.covHide : A.cov) && inside >= (hide ? A.insHide : A.ins);
  // seviye: 2 çok güzel (ufak sapmalar), 1 olmuş ama özen gerekir, 0 olmadı (ters, bambaşka, karalama)
  const cok = cover >= (hide ? A.cokHide : A.cok) && inside >= (hide ? A.cokHide : A.cok);
  return { cover, inside, ok, seviye: ok ? (cok ? 2 : 1) : 0 };
}
/** Tahtadaki yazıyı denetler. Rehber yoksa (serbest) null. */
export async function check() {
  if (!B.guide || !cv) return null;
  const w = cv.clientWidth, h = cv.clientHeight, ink = tuval(w, h), c = ink.getContext('2d');
  B.strokes.forEach(s => line(c, s));
  return score(ink, w, h);
}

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
