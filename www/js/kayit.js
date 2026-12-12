// Kendi sesini kaydet ve dinle: telaffuzu örnekle karşılaştırmak için.
// Kayıt yalnızca uygulama açıkken bellekte durur: dosyaya yazılmaz, hiçbir yere gönderilmez.
// Uygulama kapanınca ya da son KEEP kayıttan eskiyse silinir.

export const MAX_MS = 8000;   // en uzun kayıt (sonra kendiliğinden durur)
export const KEEP = 12;       // bellekte tutulan en fazla kayıt

const clips = new Map();      // anahtar -> { url }
let rec = null;               // { key, mr, stream, timer }
let audio = null, playing = null;

/** Map'e ekler; KEEP'i aşarsa en eskiyi çıkarıp atılacakları döndürür (DOM'suz, testli). */
export function keep(map, key, val, max = KEEP) {
  const out = [];
  if (map.has(key)) { out.push(map.get(key)); map.delete(key); }
  map.set(key, val);
  while (map.size > max) { const k = map.keys().next().value; out.push(map.get(k)); map.delete(k); }
  return out;
}

/** Telefon/tarayıcı ses kaydını destekliyor mu? */
export const supported = () => typeof navigator !== 'undefined' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && typeof MediaRecorder !== 'undefined';
export const recording = () => rec && rec.key;
export const has = key => clips.has(key);
export const playingKey = () => playing;

function pickType() {
  for (const t of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) return t;
  return '';
}

/**
 * Kaydı başlatır. onChange her durum değişiminde çağrılır (yeniden çizmek için).
 * Hata olursa Türkçe açıklama döndürür, olmazsa null.
 */
export async function start(key, onChange) {
  if (!supported()) return 'Bu telefonda ses kaydı desteklenmiyor.';
  if (rec) stop();
  stopPlay();
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { return e && e.name === 'NotAllowedError' ? 'Mikrofon izni verilmedi. Telefon ayarlarından uygulamaya mikrofon izni verebilirsiniz.' : 'Mikrofon açılamadı.'; }
  const type = pickType(), mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined), parts = [];
  const r = rec = { key, mr, stream, timer: null };
  mr.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
  mr.onstop = () => {
    stream.getTracks().forEach(t => t.stop());
    clearTimeout(r.timer);
    if (rec === r) rec = null;
    if (parts.length) {
      const url = URL.createObjectURL(new Blob(parts, { type: mr.mimeType || type || 'audio/webm' }));
      keep(clips, key, { url }).forEach(o => URL.revokeObjectURL(o.url));
    }
    onChange && onChange();
  };
  mr.start();
  r.timer = setTimeout(() => stop(), MAX_MS);
  onChange && onChange();
  return null;
}

/** Kaydı bitirir (kayıt onstop'ta hazır olur). */
export function stop() { if (rec && rec.mr.state !== 'inactive') rec.mr.stop(); }

/** Kaydı çalar; çalarken tekrar basılırsa durdurur. */
export function play(key, onChange) {
  const c = clips.get(key); if (!c) return;
  if (playing === key) { stopPlay(); onChange && onChange(); return; }
  stopPlay();
  if (!audio) audio = new Audio();
  audio.onended = audio.onerror = () => { playing = null; onChange && onChange(); };
  audio.src = c.url; playing = key;
  audio.play().catch(() => { playing = null; onChange && onChange(); });
  onChange && onChange();
}
export function stopPlay() { if (audio) audio.pause(); playing = null; }
