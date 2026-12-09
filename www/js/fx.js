// Küçük keyif efektleri: konfeti, titreşim, kısa ses, sayaç. Ayarlardan kapatılabilir.
// "Hareketi azalt" açık telefonlarda konfeti ve sayaç çalışmaz.

const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Kısa titreşim (Android WebView'de VIBRATE izniyle çalışır). */
export function buzz(S, pattern) {
  if (!S.fx.vib || !navigator.vibrate) return;
  try { navigator.vibrate(pattern); } catch (e) { }
}

let ac = null;
/** Dosyasız, yumuşak kısa ses: doğru = iki nota yukarı, yanlış = tek alçak nota, kutlama = üç nota. */
export function chime(S, kind) {
  if (!S.fx.snd) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { ok: [659, 988], bad: [220], win: [523, 659, 784, 1047] }[kind] || [];
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.09;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(kind === 'bad' ? 0.05 : 0.08, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.4);
    });
  } catch (e) { }
}

/** Doğru / yanlış geri bildirimi. */
export function feedback(S, ok) { chime(S, ok ? 'ok' : 'bad'); buzz(S, ok ? 18 : [40, 60, 40]); }

/** Konfeti: hafif, 1,6 saniye, kendi kendini temizler. */
export function confetti() {
  if (reduced()) return;
  const c = document.createElement('canvas'); c.id = 'fx'; document.body.appendChild(c);
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr;
  c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px';
  const x = c.getContext('2d'), cols = ['#D6AE55', '#075B46', '#3FA684', '#f3d58b', '#ffffff'];
  const ps = Array.from({ length: 90 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 14 * dpr, vy: (-Math.random() * 14 - 6) * dpr,
    s: (4 + Math.random() * 5) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: cols[Math.random() * cols.length | 0] }));
  const t0 = performance.now();
  (function tick(t) {
    const k = (t - t0) / 1600; x.clearRect(0, 0, W, H);
    if (k >= 1) { c.remove(); return; }
    x.globalAlpha = 1 - Math.max(0, k - .7) / .3;
    ps.forEach(p => { p.vy += .45 * dpr; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vx *= .99;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
    requestAnimationFrame(tick);
  })(t0);
}

/** Kutlama: konfeti + ses + titreşim. */
export function celebrate(S) { confetti(); chime(S, 'win'); buzz(S, [30, 50, 30, 50, 60]); }

/** Ana sayfadaki sayıların 0'dan yükselerek görünmesi. */
export function countUp(root) {
  if (reduced()) return;
  root.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count; if (!to) return;
    const t0 = performance.now(), d = 600;
    (function tick(t) { const k = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
  });
}
