// Ses sistemi: metin okuma (TTS) ve konuşma tanıma.
//
// - Android uygulamasında (Capacitor) telefonun yerel motoru eklentilerle kullanılır.
//   Android WebView tarayıcı sesli okumayı desteklemediği için bu şarttır.
// - Tarayıcıda Web Speech API kullanılır.
// Her okuma denemesi `D.last` içine kaydedilir; Ayarlar > Cihaz testi bunu gösterir.

import { toast } from './util.js';
import { logError } from './state.js';

const SS = typeof window !== 'undefined' ? window.speechSynthesis : null;
const UA = typeof navigator !== 'undefined' ? navigator.userAgent : '';
// Capacitor çekirdeği js/vendor/capacitor.js ile yüklenir (index.html). Telefondaki köprü tek başına
// registerPlugin sağlamaz; bu dosya olmadan eklentilere ulaşılamaz.
const CAP = typeof window !== 'undefined' ? window.Capacitor : null;
export const NATIVE = !!(CAP && typeof CAP.isNativePlatform === 'function' && CAP.isNativePlatform());
export function plugin(name) {
  try {
    const reg = (typeof window !== 'undefined' && window.capacitorExports && window.capacitorExports.registerPlugin) || (CAP && CAP.registerPlugin);
    if (!reg) throw new Error('registerPlugin yok (js/vendor/capacitor.js yüklenmemiş)');
    return reg(name);
  } catch (e) { logError('Eklenti yüklenemedi: ' + name + ': ' + e.message); return null; }
}
const NTTS = NATIVE ? plugin('TextToSpeech') : null;
const NSR = NATIVE ? plugin('SpeechRecognition') : null;
export const pluginProblem = () => NATIVE && (!NTTS || !NSR);
const WebSR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
let inFrame = false; try { inFrame = window.top !== window; } catch (e) { inFrame = true; }
const isWebView = /; wv\)/.test(UA);

export const D = { voicesWait: 'bekleniyor', all: 0, ar: [], last: null, motor: null, motorD: '' };
let voices = [];
const keep = [];      // Chrome'da konuşma nesnesi silinirse onend gelmez; referansı tutuyoruz.
let S = () => ({});   // Ayarları veren fonksiyon (main.js verir)
let onChange = () => { };

const isAr = v => /^ar([-_]|$)/i.test(v.lang || '');
// Ses adlarından cinsiyet tahmini. Android Google adları (ar-xa-x-arc ...) tahminidir; cihazda doğrulanmalı.
const FEM = /female|kadın|woman|hoda|salma|zariyah|laila|layla|amira|fatima|sana|mariam|maryam|noura|reem|hala|-arc-|arc-local/i;
const MAL = /\bmale\b|erkek|naayf|hamed|shakir|tarik|maged|majed|omar|hamdan|bassel|taim|-ard-|-are-/i;
const LANGS = { fasih: ['ar-sa', 'ar-xa', 'ar-001', 'ar-ae', 'ar'], eg: ['ar-eg'], lev: ['ar-jo', 'ar-lb', 'ar-sy', 'ar-ps'] };
export const recLang = style => style === 'eg' ? 'ar-EG' : style === 'lev' ? 'ar-JO' : 'ar-SA';

export function initSpeech(getSettings, changed) {
  S = getSettings; onChange = changed || onChange;
  const t0 = Date.now();
  if (NATIVE && !NTTS) { D.voicesWait = 'yerel ses eklentisi yüklenemedi'; return; }
  if (NATIVE) {
    motorOku().then(() => onChange());
    NTTS.getSupportedVoices()
      .then(r => { voices = (r.voices || []).map((v, i) => Object.assign({}, v, { _i: i, label: v.name, name: v.voiceURI || v.name })); grabDone('yerel motor, ' + (Date.now() - t0) + ' ms'); })
      .catch(e => { D.voicesWait = 'yerel ses listesi alınamadı: ' + (e && e.message || e); logError(D.voicesWait); });
    return;
  }
  if (!SS) { D.voicesWait = 'speechSynthesis yok'; return; }
  const grab = () => { voices = SS.getVoices() || []; D.all = voices.length; D.ar = voices.filter(isAr); };
  SS.addEventListener && SS.addEventListener('voiceschanged', () => { grab(); grabDone('voiceschanged olayı (' + (Date.now() - t0) + ' ms)'); });
  const poll = () => {
    grab();
    if (voices.length) { if (D.voicesWait === 'bekleniyor') grabDone((Date.now() - t0) + ' ms içinde yüklendi'); }
    else if (Date.now() - t0 < 4000) setTimeout(poll, 250);
    else D.voicesWait = '4 sn sonra hâlâ boş';
  };
  poll();
}
function grabDone(msg) { D.all = voices.length; D.ar = voices.filter(isAr); D.voicesWait = msg; onChange(); }

export const arVoices = () => voices.filter(isAr);
/** Kullanıcıya gösterilecek ses adı. Android'de bütün Arapça seslerin adı "Arabic" olduğundan koddan ayırt edilir. */
export function voiceLabel(v) {
  const m = /^ar-xa-x-(\w+)-(local|network)$/i.exec(v.name || '');
  if (m) return 'Arapça ses ' + m[1].toUpperCase() + (m[2] === 'local' ? ' (cihazda)' : ' (internet)');
  if (/^ar-language$/i.test(v.name)) return 'Arapça (varsayılan)';
  return v.name + ' (' + v.lang + ')';
}
/** Ses adından tahmini cinsiyet: 'f', 'm' ya da '' (bilinmiyor). */
export const voiceGender = v => FEM.test(v.name || '') ? 'f' : MAL.test(v.name || '') ? 'm' : '';
/** Listede gösterilecek ad: cinsiyet biliniyorsa başına eklenir. */
export const voiceLabelG = v => { const g = voiceGender(v); return (g === 'f' ? 'Kadın · ' : g === 'm' ? 'Erkek · ' : '') + voiceLabel(v); };

export function pickVoice() {
  const s = S(), ar = arVoices();
  if (s.voice) { const v = ar.find(x => x.name === s.voice); if (v) return v; }
  if (!ar.length) return null;
  const pref = LANGS[s.style] || LANGS.fasih;
  let best = null, bs = -1;
  for (const v of ar) {
    const l = v.lang.toLowerCase().replace('_', '-');
    let sc = 0; const i = pref.indexOf(l); if (i >= 0) sc += 10 - i;
    if (s.gender === 'f' && FEM.test(v.name)) sc += 5;
    if (s.gender === 'm' && MAL.test(v.name)) sc += 5;
    if (v.localService) sc += 1;
    if (sc > bs) { bs = sc; best = v; }
  }
  return best;
}
const genderKnown = v => { const s = S(); return v && ((s.gender === 'f' && FEM.test(v.name)) || (s.gender === 'm' && MAL.test(v.name))); };
const pitchFor = v => genderKnown(v) ? 1 : (S().gender === 'm' ? 0.8 : 1.1);

export function speak(text, rate, other) {
  const s = S(), v = other ? null : pickVoice();   // other: Arapça dışı dil kodu (ör. 'tr-TR'), o dilin varsayılan sesi
  const lang = other || (v ? v.lang : (s.style === 'eg' ? 'ar-EG' : 'ar-SA'));
  const L = { text, voice: v ? v.name + ' (' + v.lang + ')' : 'seçilmedi, yalnızca dil kodu ' + lang, started: false, ended: false, error: '', delay: null };
  D.last = L;
  const t0 = Date.now();
  let done; const end = new Promise(r => { done = r; });   // okuma bitince (ya da hata olunca) çözülür
  const fail = msg => { L.error = msg; onChange(); logError('Ses: ' + msg, text); toast(sesHata(msg)); done(); };

  if (NATIVE && !NTTS) { fail('yerel ses eklentisi yüklenemedi'); return end; }
  if (NATIVE) {
    const opt = { text, lang, rate: rate || (other ? 1 : s.rate), pitch: other ? 1 : pitchFor(v), volume: 1 };
    if (v) opt.voice = v._i;
    L.started = true; onChange();
    // Bazı telefonlarda ses motoru ilk okumada hazır olmadığı için hata verir ("Failed to read text"); bir kez daha denenir.
    let tekrar = false;
    const oku = () => NTTS.speak(opt).then(() => { L.ended = true; L.delay = Date.now() - t0; onChange(); done(); }).catch(e => {
      const msg = (e && e.message) || String(e);
      if (!tekrar && D.last === L) { tekrar = true; L.retry = msg; logError('Ses (1. deneme, tekrar deneniyor): ' + msg, text); setTimeout(oku, 700); return; }
      L.started = false; fail(msg);
    });
    oku();
    return end;
  }
  if (!SS || !window.SpeechSynthesisUtterance) { L.error = 'Bu ortamda speechSynthesis yok'; onChange(); toast('Bu ortamda sesli okuma desteklenmiyor.'); done(); return end; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang; if (v) u.voice = v; u.rate = rate || (other ? 1 : s.rate); u.pitch = other ? 1 : pitchFor(v);
  u.onstart = () => { L.started = true; L.delay = Date.now() - t0; onChange(); };
  u.onend = () => { L.ended = true; onChange(); done(); };
  u.onerror = e => { if (e.error === 'interrupted' || e.error === 'canceled') { L.error = e.error; onChange(); done(); } else fail(e.error || 'bilinmeyen hata'); };
  keep.push(u); if (keep.length > 6) keep.shift();
  const go = () => {
    SS.speak(u); if (SS.paused) SS.resume();
    setTimeout(() => { if (!L.started && !L.error && D.last === L) fail('3 sn içinde başlamadı'); }, 3000);
  };
  if (SS.speaking || SS.pending) { SS.cancel(); setTimeout(go, 80); } else go();
  return end;
}

const AS = NATIVE ? plugin('AoSes') : null;
/**
 * Telefonun ses motoru durumu (Samsung'un motoru Arapça okumaz):
 * 'google' Google motoru seçili; 'baska' başka motor seçili ama Google'ınki var; 'googleyok' Google'ın motoru yok ya da kapalı; '' bilinmiyor.
 */
export function motorDurumu(m) {
  if (!m) return '';
  if (m.motor === 'com.google.android.tts') return 'google';
  if (!m.google) return 'googleyok';
  return m.motor ? 'baska' : '';
}
/** Seçili motorun kullanıcıya gösterilecek adı. */
export const motorAdi = m => !m || !m.motor ? '' : /samsung/i.test(m.motor) ? 'Samsung' : /google/i.test(m.motor) ? 'Google' : 'telefonun kendi';
/** Motor bilgisini telefondan okur (D.motor). */
export async function motorOku() {
  if (!AS) return null;
  try { D.motor = await AS.durum(); D.motorD = motorDurumu(D.motor); if (D.motorIlk == null) D.motorIlk = D.motor.motor || ''; } catch (e) { logError('Ses motoru okunamadı: ' + ((e && e.message) || e)); }
  return D.motor;
}
/** Arapça ses indirme sayfası: Google'ınki doğrudan açılır (motor seçme ekranı çıkmaz); olmazsa eski yol. */
export const openInstall = () => !NATIVE ? Promise.reject(new Error('yalnızca Android uygulamasında'))
  : AS ? AS.kur().catch(() => NTTS ? NTTS.openInstall() : Promise.reject(new Error('ses eklentisi yok'))) : NTTS ? NTTS.openInstall() : Promise.reject(new Error('ses eklentisi yok'));
/** Ses motoru açılıştan sonra değişti mi? (Değiştiyse yeni motorun çalışması için uygulama yeniden başlamalı.) */
export const motorDegisti = () => !!(D.motor && D.motorIlk != null && (D.motor.motor || '') !== D.motorIlk);
/** Uygulamayı yeniden başlatır (yalnızca Android). */
export const yenidenBaslat = () => AS ? AS.yenidenBaslat() : Promise.reject(new Error('yalnızca Android uygulamasında'));
/** Telefonun "Metin okuma" ayarları (tercih edilen motor). */
export const openTtsSettings = () => AS ? AS.ayar() : Promise.reject(new Error('yalnızca Android uygulamasında'));
/** Google ses uygulamasının Play Store sayfası. */
export const openGoogleTts = () => AS ? AS.magaza() : Promise.reject(new Error('yalnızca Android uygulamasında'));
/** Uygulamaya dönünce ses listesi yeniden okunur (Arapça ses indirildiyse görünsün). */
export function refreshVoices() {
  if (!NATIVE || !NTTS) return Promise.resolve();
  motorOku();
  return NTTS.getSupportedVoices().then(r => { voices = (r.voices || []).map((v, i) => Object.assign({}, v, { _i: i, label: v.name, name: v.voiceURI || v.name })); grabDone('yeniden okundu'); }).catch(() => { });
}

/** Mikrofon hatalarının Türkçe açıklaması (Android'in İngilizce hata metinleri yerine). */
/** Ses (okuma) hatasının Türkçe açıklaması. */
export function sesHata(raw) {
  const s = String(raw || '');
  if (/not supported/i.test(s)) return 'Telefonun ses motoru Arapça okumuyor. Ana sayfadaki “Arapça ses” kartındaki adımları yapın.';
  if (/failed to read|not yet initialized|not initialized/i.test(s)) return 'Kelime okunamadı. Arapça ses yüklü mü bakın: Ayarlar > Cihaz testi > Sesi test et.';
  return 'Ses hatası: ' + s;
}

export function micHata(raw) {
  const s = String(raw || '');
  if (/no match|didn't understand/i.test(s)) return 'Söylediğinizi anlayamadım. Telefonu ağzınıza biraz yaklaştırıp tane tane, biraz daha yüksek sesle tekrar deneyin.';
  if (/no speech|speech timeout/i.test(s)) return 'Ses duyulmadı. Düğmeye bastıktan sonra hemen konuşmaya başlayın.';
  if (/network/i.test(s)) return 'Konuşma tanıma için internet bağlantısı gerekiyor. Bağlantınızı kontrol edip tekrar deneyin.';
  if (/busy/i.test(s)) return 'Mikrofon şu an meşgul. Birkaç saniye bekleyip tekrar deneyin.';
  if (/permission/i.test(s)) return 'Mikrofon izni yok. Telefon Ayarlar > Uygulamalar > Arapça Öğretmenim > İzinler bölümünden mikrofonu açın.';
  if (/audio/i.test(s)) return 'Mikrofon kaydı başlatılamadı. Başka bir uygulama mikrofonu kullanıyorsa kapatıp tekrar deneyin.';
  if (/server|client/i.test(s)) return 'Konuşma tanıma hizmeti cevap vermedi. Biraz sonra tekrar deneyin.';
  return 'Mikrofon: ' + s + '. Tekrar deneyin.';
}
/** "No match" ve "ses duyulmadı" gibi durumlar hata kaydına yazılmaz (kullanıcı hatası değil, olağan). */
export const micOlagan = raw => /no match|didn't understand|no speech|speech timeout/i.test(String(raw || ''));

let recBusy = false;
/**
 * Mikrofondan bir cümle dinler.
 * Dönüş: { alts: string[] } veya { error: 'kullanıcıya gösterilecek açıklama' }
 */
export async function listen(onListening, other) {
  if (recBusy) return { error: 'Zaten dinleniyor.' };
  recBusy = true;
  const lang = other || recLang(S().style);   // other: Arapça dışı dil kodu (ör. 'tr-TR')
  try {
    if (NATIVE && !NSR) return { error: 'Yerel mikrofon eklentisi yüklenemedi. Hata raporunu paylaşın.' };
    if (NATIVE) {
      const a = await NSR.available();
      if (!a.available) return { error: 'Bu telefonda konuşma tanıma hizmeti bulunamadı. Google uygulamasının yüklü ve güncel olduğundan emin olun.' };
      let p = await NSR.checkPermissions();
      if (p.speechRecognition !== 'granted') p = await NSR.requestPermissions();
      if (p.speechRecognition !== 'granted') return { error: 'Mikrofon izni verilmedi. Telefon Ayarlar > Uygulamalar > Arapça Öğretmenim > İzinler bölümünden mikrofonu açın.' };
      onListening && onListening();
      const r = await NSR.start({ language: lang, maxResults: 3, partialResults: false, popup: false });
      const m = (r && r.matches) || [];
      return m.length ? { alts: m } : { error: 'Ses algılanmadı, tekrar deneyin.' };
    }
    if (!WebSR) return { error: 'Bu ortamda mikrofonla konuşma tanıma yok. Telefonda Chrome ile açın. (Önizleme penceresi mikrofonu engeller.)' };
    return await new Promise(res => {
      const r = new WebSR();
      r.lang = lang; r.maxAlternatives = 3; r.interimResults = false;
      let done = false;
      r.onresult = e => { done = true; res({ alts: [...e.results[0]].map(a => a.transcript) }); };
      r.onerror = e => { done = true; res({ error: 'Mikrofon hatası: ' + e.error + (e.error === 'not-allowed' ? ' (mikrofon izni verilmedi)' : '') }); };
      r.onend = () => { if (!done) res({ error: 'Ses algılanmadı, tekrar deneyin.' }); };
      try { r.start(); onListening && onListening(); } catch (err) { done = true; res({ error: 'Başlatılamadı: ' + err.message }); }
      // Bazı tarayıcılarda dinleme hiç bitmeyebilir; 12 sn sonra durdurulur.
      setTimeout(() => { if (!done) { done = true; try { r.abort(); } catch (e) { } res({ error: 'Süre doldu, ses algılanmadı. Tekrar deneyin.' }); } }, 12000);
    });
  } catch (e) {
    const raw = (e && e.message) || String(e);
    if (!micOlagan(raw)) logError('Mikrofon: ' + raw);
    return { error: micHata(raw) };
  } finally { recBusy = false; }
}

export function diagText() {
  const l = D.last, v = pickVoice();
  return [
    'Ortam: ' + (NATIVE ? 'Android uygulaması (yerel ses ve mikrofon motoru)' : isWebView ? 'Android WebView (uygulama içi)' : /Android/.test(UA) ? 'Android tarayıcı' : 'masaüstü/diğer') + (inFrame ? ', çerçeve içinde' : ''),
    NATIVE ? 'Metin okuma: yerel eklenti' + (D.motor ? ', motor: ' + (D.motor.motor || 'bilinmiyor') + (D.motor.google ? ' (Google motoru var)' : ' (Google motoru YOK)') : '') : 'speechSynthesis: ' + (SS ? 'var' : 'YOK'),
    'Ses listesi: ' + D.all + ' ses, ' + D.ar.length + ' Arapça (' + D.voicesWait + ')',
    'Arapça sesler: ' + (D.ar.length ? D.ar.map(v => voiceLabel(v) + ' [' + v.name + ', ' + v.lang + (v.localService ? ', cihazda' : ', ağ') + ']').join('; ') : 'yok'),
    'Seçilen ses: ' + (v ? v.name : 'yok'),
    'Konuşma tanıma: ' + (NATIVE ? 'yerel eklenti' : WebSR ? 'var' : 'YOK'),
    l ? 'Son okuma: "' + l.text + '"' + (l.retry ? ' (ilk denemede hata: ' + l.retry + ', tekrar denendi)' : '') + '\n  ses: ' + l.voice + '\n  başladı: ' + (l.started ? 'evet' + (l.delay != null ? ' (' + l.delay + ' ms)' : '') : 'hayır') + ', bitti: ' + (l.ended ? 'evet' : 'hayır') + (l.error ? '\n  hata: ' + l.error : '') : 'Son okuma: henüz yok',
    'Tarayıcı: ' + UA].join('\n');
}

/** Tanı sonucunu kullanıcıya bir cümleyle açıklar. */
export function verdict() {
  const l = D.last; if (!l) return '';
  if (NATIVE && l.error) return 'Yerel ses motoru hata verdi. "Arapça ses verisini yükle" düğmesiyle ses paketini kontrol edin, sonra Tanı metnini paylaşın.';
  if (NATIVE && !D.ar.length && D.motorD === 'baska') return 'Telefonun ses motoru ' + motorAdi(D.motor) + '; bu motor Arapça okumaz. Ana sayfadaki kartta yazan 2 adımı yapın: motoru Google yapın, Arapça sesi indirin.';
  if (NATIVE && !D.ar.length) return 'Telefonda Arapça ses bulunamadı. "Arapça ses verisini yükle" düğmesine basıp Arapça paketi indirin.';
  if (l.started) return 'Ses motoru çalıştı. Ses gelmiyorsa telefonun medya ses seviyesini ve sessiz modu kontrol edin.';
  if (!SS) return 'Bu ortamda tarayıcı sesli okuma sunmuyor.';
  if (isWebView) return 'Uygulama Android WebView içinde çalışıyor; WebView tarayıcı sesli okumayı genellikle desteklemez. Android uygulaması yerel eklentiyle derlenmeli.';
  if (!D.ar.length) return 'Arapça ses bulunamadı. Telefonda Ayarlar > Metin okuma çıkışı > Google > Arapça ses verisini indirin, sonra sayfayı yenileyin.';
  return 'Ses motoru yanıt vermedi. Sayfayı yenileyip tekrar deneyin; sürerse Tanı metnini kopyalayıp paylaşın.';
}
