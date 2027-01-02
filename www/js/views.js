// Ekranlar. Her fonksiyon HTML metni döndürür; olaylar main.js'te tek yerden yönetilir.
// Veri dosyalarından gelen metinler her zaman esc() ile yazılır.

import { esc, normAr } from './util.js';
import { arVoices, verdict, NATIVE, voiceLabelG } from './speech.js';
import * as SP from './speech.js';
import * as HV from './hava.js';
import * as VB from './vakitbil.js';
import { APP_VERSION } from './version.js';
import { KINDS } from './quiz.js';
import { search } from './search.js';
import { GOALS, PASS, XP, xpOn, totalXp, courseView as C_VIEW } from './course.js';
import { weekReport, forecast, boxes, addDays } from './srs.js';
import * as W from './rewards.js';
import { lessonOf } from './course.js';
import { dayKey } from './util.js';
import { errors, snapshots, profiles, allProfiles, ICONS, PROF_MAX } from './state.js';
import * as HF from './haftalik.js';
import * as N from './reminders.js';
import * as P from './prayer.js';
import * as Z from './zekat.js';
import * as H from './harf.js';
import * as DF from './defter.js';
import * as G from './gram.js';
import * as BUL from './bul.js';
import * as DS from './duases.js';
import * as DY from './diyalog.js';
import * as HK from './hikaye.js';
import * as HZL from './hizli.js';
import * as DN from './dini.js';
import * as NZ from './namaz.js';
import * as KB from './kible.js';
import * as LS from './lisans.js';
import * as GN from './guncel.js';
import * as HZ from './hafiz.js';
import * as AN from './anlam.js';
import * as KZ from './kaza.js';
import * as HT from './hatim.js';
import { B as BOARD, COLORS, SIZES } from './board.js';
import * as E from './ezber.js';
import * as TUR from './tur.js';
import * as AF from './aile.js';
import * as KR from './kayit.js';
import * as KK from './kok.js';
import * as HD from './hadis.js';
import * as ZK from './zikir.js';
import * as IOS from './ios.js';
import * as OK from './okuma.js';
import * as IM from './imsakiye.js';
import * as CV from './ceviri.js';
import * as AS from './anasayfa.js';

export const STYLES = { fasih: 'Fasih', eg: 'Mısır', lev: 'Şam' };
const NOJOIN = 'اددذرزو';

export const I = {
  quran: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5c3.2-1 6.2-.6 9 1.2 2.8-1.8 5.8-2.2 9-1.2v5.3c-3.2-1-6.2-.6-9 1.2-2.8-1.8-5.8-2.2-9-1.2z"/><path d="M12 7.7V13"/><path d="m6 14.5 12 6.5M18 14.5 6 21"/></svg>',
  spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  mic: '<svg width="18" height="18" style="vertical-align:-3px;margin-right:6px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  chk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/></svg>',
  abc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 18c3 0 4-2 4-5V6M12 12c0 4 1 6 4 6s4-2 4-6M16 6v2"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
  cog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>'
};
export const LOGO = n => `<svg width="${n}" height="${n}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#075B46" stroke="#D6AE55" stroke-width="3"/><path d="M50 74C40 67 28 66 18 69V44c10-3 22-2 32 5 10-7 22-8 32-5v25c-10-3-22-2-32 5z" fill="#F7F4EA"/><path d="M50 49v25" stroke="#D6AE55" stroke-width="3"/><path d="M50 74C40 67 28 66 18 69" fill="none" stroke="#D6AE55" stroke-width="3"/><path d="M50 74c10-7 22-8 32-5" fill="none" stroke="#D6AE55" stroke-width="3"/><path d="M34 14h32a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8H55l-5 7-5-7H34a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8z" fill="#D6AE55"/><text x="50" y="37" text-anchor="middle" font-size="22" font-family="Noto Naskh Arabic,serif" font-weight="700" fill="#075B46">ع</text></svg>`;
export const TABS = [['home', 'Ana sayfa', 'home'], ['ogren', 'Dersler', 'book'], ['alistirma', 'Pratik', 'pen'], ['cevir', 'Çevir', 'swap'], ['rehber', 'Rehber', 'compass']];
/** Sekmesi olmayan ama adresle açılabilen ekranlar. */
export const EXTRA = ['kuran', 'zikir', 'imsakiye', 'hadis', 'peygamber', 'kok', 'haftalik', 'profil', 'aile', 'hatim', 'kaza', 'anlam', 'etkinlik', 'esma', 'muezzin', 'kible', 'namaz', 'dini', 'ayarlar', 'hatirlat', 'rapor', 'vakit', 'zekat', 'umre', 'tahta', 'sureler', 'sure', 'dualar', 'dinle', 'defter', 'lisans', 'kuranoku', 'kurankonu'];
export const LEARN = [['dersler', 'Dersler'], ['kelimeler', 'Sözlük'], ['harfler', 'Harfler'], ['cumleler', 'Konuşma'], ['dilbilgisi', 'Dilbilgisi']];
/** Alt alt ekranların hangi sekmede sayıldığı. */
/* Deneme: alt menü Kur'an · Dersler · [Arapça Öğretmenim] · Çevir · Rehber. Pratik, Dersler'in içinde bir sekme olur. */
export const TABS_YENI = [['kuran', "Kur'an", 'quran'], ['ogren', 'Dersler', 'book'], ['home', 'Arapça Öğretmenim', 'logo'], ['cevir', 'Çevir', 'swap'], ['rehber', 'Rehber', 'compass']];
export const KURAN_SAYFA = ['kuran', 'sureler', 'sure', 'kuranoku', 'kurankonu', 'hatim'];
export const sekmeler = yeni => yeni ? TABS_YENI : TABS;
export const sekmeOf = (v, T, yeni) => {
  if (!yeni) return tabOf(v, T);
  if (KURAN_SAYFA.includes(v)) return 'kuran';
  const t = tabOf(v, T); return t === 'alistirma' ? 'ogren' : t;
};
let YENI = false;
export const setYeni = v => { YENI = !!v; };
export const tabOf = (v, T) => LEARN.some(l => l[0] === v) || v === 'ders' || v === 'kok' ? 'ogren' : v === 'rapor' ? 'home' : v === 'oyun' || v === 'tahta' || v === 'hizli' ? 'alistirma' : v === 'dinle' || v === 'defter' ? 'cevir' : ['hatirlat', 'vakit', 'zekat', 'umre', 'sureler', 'sure', 'kuranoku', 'kurankonu', 'dualar', 'dini', 'namaz', 'kible', 'muezzin', 'esma', 'etkinlik', 'anlam', 'kaza', 'hatim', 'aile', 'peygamber', 'hadis', 'zikir', 'imsakiye'].includes(v) ? 'rehber' : v === 'test' ? (T && T.from) || 'home' : v;
/** Geri gidilecek sayfa: [sayfa, düğme yazısı]. Ana sayfada null (uygulamadan çıkılır). */
const BACK = { tahta: 'alistirma', oyun: 'alistirma', hizli: 'alistirma', dinle: 'cevir', defter: 'cevir', sure: 'sureler', kuranoku: 'sureler', kurankonu: 'kuranoku', ders: 'dersler', rapor: 'home',
  kok: 'kelimeler', haftalik: 'rapor', profil: 'ayarlar', hatirlat: 'rehber', vakit: 'rehber', zekat: 'rehber', umre: 'rehber', sureler: 'rehber', dualar: 'rehber', dini: 'rehber', namaz: 'rehber', kible: 'rehber', muezzin: 'rehber', esma: 'rehber', etkinlik: 'rehber', anlam: 'rehber', kaza: 'rehber', hatim: 'rehber', aile: 'dini', peygamber: 'dini', hadis: 'rehber', zikir: 'rehber', imsakiye: 'rehber', lisans: 'ayarlar' };
export const BACK_NAME = { dini: 'Dini eğitim', ayarlar: 'Ayarlar', home: 'Ana sayfa', dersler: 'Dersler', alistirma: 'Pratik', cevir: 'Çevir', rehber: 'Rehber', sureler: 'Sureler', kuranoku: 'Okuma yolu', ders: 'Ders', kelimeler: 'Sözlük', harfler: 'Harfler', cumleler: 'Konuşma', dilbilgisi: 'Dilbilgisi' };
export function parentOf(v, T, prev) {
  if (v === 'home') return null;
  if (v === 'test') return T && T.lesson ? 'ders' : (T && T.from === 'ogren' ? 'dersler' : (T && T.from) || 'home');
  if (v === 'ayarlar') return prev && prev !== 'ayarlar' ? prev : 'home';
  return BACK[v] || 'home';
}
/** Yarım kalan alıştırma: kaldığı sorudan sürdürülür */
export const halfTest = T => !!(T && !T.placement && T.i > 0 && T.i < T.qs.length);
const resume = (c, lessonId) => halfTest(c.T) && (!lessonId || (c.T.lesson && c.T.lesson.id === lessonId))
  ? `<div class="card row resume"><div class="grow"><b>Yarım kalan: ${esc(c.T.title)}</b><div class="muted">Soru ${c.T.i + 1} / ${c.T.qs.length} · ${c.T.ok} doğru</div></div><button class="btn" data-resume>Devam et ›</button></div>` : '';
const backBtn = (to, extra = '') => `<button class="btn alt" data-go="${to}"${extra}>‹ ${BACK_NAME[to] || 'Geri'}</button>`;

const subnav = cur => `<div class="seg sub${YENI ? ' alti' : ''}">${(YENI ? [...LEARN, ['alistirma', 'Pratik']] : LEARN).map(([k, t]) => `<button data-go="${k}" aria-pressed="${k === cur}">${t}</button>`).join('')}</div>`;
const pic = img => img ? `<div class="pic" aria-hidden="true">${esc(img)}</div>` : '';

/** Seçili konuşma tarzındaki Arapça metin ve okunuş. */
export const say = (item, S) => item[S.style] || item.fasih;

const wordRow = (w, S) => {
  const t = say(w, S), on = !!S.learned[w.id];
  return `<div class="card word row">${pic(w.img)}<div class="grow"><div class="ar">${esc(t.ar)}</div><div class="tl">${esc(t.tl)}</div><div class="tr">${esc(w.tr)}</div></div>`
    + `<button class="ib ghost" data-say="${esc(t.ar)}" aria-label="Dinle">${I.spk}</button>`
    + `<button class="ib ${on ? 'on' : 'ghost'}" data-learn="${esc(w.id)}" aria-label="Öğrendim" aria-pressed="${on}">${I.chk}</button></div>`;
};

const STAR = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const levelName = (c, id) => (c.data.course.levels.find(l => l.id === id) || {}).title || '';
const goalBar = c => { const x = xpOn(c.S, dayKey()), g = c.S.goal; return `<div class="goal"><div class="row"><b class="grow">Günlük hedef</b><span>${Math.min(x, g)}/${g} puan${x >= g ? ' ✓' : ''}</span></div><div class="bar"><i style="width:${Math.min(100, x / g * 100)}%"></i></div></div>`; };

/** Amaç seçimi (çoklu) ve önerilen konuşma tarzı. */
const reasonChips = S => {
  const rs = S.reasons && S.reasons.length ? S.reasons : S.reason ? [S.reason] : [], st = W.suggestStyle(S);
  return `<div class="chips wrap">${W.REASONS.map(r => `<button data-reason="${r.id}" aria-pressed="${rs.includes(r.id)}">${r.icon} ${esc(r.title)}</button>`).join('')}</div>`
    + (st ? `<p class="muted">Önerilen konuşma tarzı: <b>${STYLES[st]}</b>${st === S.style ? ' ✓' : ` <button class="btn alt" style="min-height:36px;padding:4px 12px" data-style="${st}">Bunu seç</button>`}</p>` : '');
};

export function tanis(c) {
  const { S } = c;
  return `<div class="card welcome"><div style="text-align:center">${LOGO(72)}</div><h1 style="text-align:center">Hoş geldiniz!</h1>
  <p>Arapça yolculuğunuza başlamadan önce sizi biraz tanıyalım. Bunlar yalnızca bu telefonda saklanır.</p>
  <label for="nm"><b>Size nasıl hitap edelim?</b></label>
  <input id="nm" maxlength="${W.NAME_MAX}" autocomplete="given-name" placeholder="Adınız (isteğe bağlı)" value="${esc(S.name)}">
  <h2>Neden Arapça öğreniyorsunuz?</h2><p class="muted" style="margin-top:-8px">Birden fazla seçebilirsiniz.</p>${reasonChips(S)}
  <h2>Günlük hedefiniz</h2><div class="seg">${GOALS.map(([g, t]) => `<button data-goal="${g}" aria-pressed="${S.goal === g}">${t}<br><small>${g / 2} soru</small></button>`).join('')}</div>
  <h2>Haftada kaç gün?</h2><div class="seg">${W.WEEK_DAYS.map(n => `<button data-week="${n}" aria-pressed="${S.weekDays === n}">${n} gün</button>`).join('')}</div>
  <p class="muted">Haftalık hedefi tutturunca puan ve “seri koruma” hakkı kazanırsınız: bir gün çalışamazsanız seriniz bozulmaz.</p>
  <div class="btns" style="justify-content:center"><button class="btn gold big" data-onboard>Başlayalım</button></div></div>`;
}

/* ---------- Yeni ilk giriş (yalnızca Deneme uygulaması): tek soru, hemen ilk ders ---------- */
export const ILK = [['kuran', '📖', "Kur'an okumak ve anlamak", 'Fâtiha suresi: okunuşu ve kelime anlamları'],
  ['konusma', '💬', 'Günlük konuşma', 'İlk ders: Selamlaşma'],
  ['harf', '🔤', 'Sıfırdan, harflerden başlamak', 'İlk harf: Elif']];
export function ilkSoru() {
  return `<div class="card welcome ilk"><div style="text-align:center">${LOGO(72)}</div><h1 style="text-align:center">Hoş geldiniz! 👋</h1>
  <h2 style="text-align:center;margin-top:4px">Arapçaya nereden başlamak istersiniz?</h2>
  <div class="ilkler">${ILK.map(([k, ic, t, a]) => `<button class="btn big ilkb" data-ilk="${k}"><span>${ic}</span><b>${esc(t)}</b><small>${esc(a)}</small></button>`).join('')}</div>
  <p style="text-align:center;margin:14px 0 0"><button class="linkbtn" data-ilk="seviye">Biraz biliyorum, seviyemi ölç ›</button></p></div>`;
}
/** İlk dersten sonra: ad ve günlük hedef (isteğe bağlı). */
export function tanisKart(c) {
  const { S } = c;
  return `<div class="card welcome" id="tanisKart"><b>😊 Sizi biraz tanıyalım</b> <small class="muted">(isteğe bağlı)</small>
  <label for="nm" class="muted" style="display:block;margin-top:8px">Size nasıl hitap edelim?</label>
  <input id="nm" maxlength="${W.NAME_MAX}" autocomplete="given-name" placeholder="Adınız" value="${esc(S.name)}" style="width:100%">
  <p class="muted" style="margin:10px 0 6px">Günlük hedefiniz</p><div class="seg">${GOALS.map(([g, t]) => `<button data-goal="${g}" aria-pressed="${S.goal === g}">${t}<br><small>${g / 2} soru</small></button>`).join('')}</div>
  <div class="btns"><button class="btn gold" data-tanis="ok">Kaydet</button><button class="btn alt" data-tanis="sonra">Sonra</button></div></div>`;
}

/* ---------- Kolay mod: büyükler için sade ana ekran (büyük yazı, az düğme) ---------- */
export const KOLAY = [['vakit', '🕌', 'Namaz vakitleri'], ['zikir', '📿', 'Zikirmatik'], ['dualar', '🤲', 'Dualar'], ['sureler', '📖', 'Sureler'],
  ['kible', '🧭', 'Kıble'], ['imsakiye', '🌙', 'İmsakiye'], ['hadis', '📜', 'Kırk Hadis'], ['dersler', '🔤', 'Arapça dersleri']];
function kolayHome(c) {
  const { S, data } = c, ct = S.city && P.city(data.cities, S.city), now = new Date();
  const d = now.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  let vk = `<button class="card kvakit" data-go="vakit"><b>🕌 Namaz vakitleri için şehrinizi seçin</b><span>Dokunun ›</span></button>`;
  if (ct) {
    const s = P.status(ct, now);
    vk = `<button class="card kvakit" data-go="vakit" aria-label="Namaz vakitleri">${s.next ? `<span>Sıradaki vakit · ${esc(ct.name)}</span><b>${esc(s.next.label)} ${P.hm(ct, s.next.at)}</b><span class="kleft">${P.leftText(s.left)} kaldı</span>` : `<b>${esc(ct.name)}</b>`}</button>`;
  }
  return `<h1 class="khi">Selamün aleyküm${S.name ? ' ' + esc(S.name) : ''}</h1><p class="kdate">${esc(d)}</p>${vk}
    <div class="kgrid">${KOLAY.map(([to, ic, t]) => `<button class="kbtn" data-go="${to}"><span>${ic}</span><b>${t}</b></button>`).join('')}</div>
    <div class="btns" style="justify-content:center;margin-top:18px"><button class="btn alt" id="kolayCik">Kolay moddan çık</button></div>`;
}

/** Ana sayfa: sıradaki ezan vaktine geri sayım ve günün 6 vakti. Dokununca Namaz vakitleri açılır. */
export function vakitHome(c, now = new Date()) {
  const { S, data } = c, ct = S.city && data.cities && P.city(data.cities, S.city);
  if (!ct) return `<button class="card hvsec" data-go="vakit">🕌 Ezan vakitlerini burada görmek için şehrinizi seçin <span aria-hidden="true">›</span></button>`;
  const h = P.homeInfo(ct, now);
  if (!h) return '';
  const [hm, ss] = P.countdown(h.next.at - now);
  const w = c.havaAcik ? HV.hazir(ct.id) : null, kw = w && HV.KELIME[w.k];
  const kr = c.yeniGiris && c.data.kerahat ? VB.aktif(ct, c.data.kerahat, now) : null, krs = c.yeniGiris && c.data.kerahat ? VB.sonraki(ct, c.data.kerahat, now) : null;
  const krh = kr ? `<span class="hvkr">⚠️ Kerahat vakti (namaz kılınmaz) · bitiş ${P.hm(ct, kr.son)}</span>` : '';
  const hva = w ? `<span class="hvw">${kw[0]} ${w.derece}° · Arapçası: <span class="ar" dir="rtl" lang="ar">${esc(kw[1])}</span> (${esc(kw[2])}) = ${esc(kw[3])}</span>` : '';
  const zm = c.havaAcik ? P.zaman(ct, now) : '';
  return `<button class="card hv${w ? ' hvh' : ''}${zm && zm !== 'gunduz' ? ' z-' + zm : ''}"${krs ? ` data-krh="${+krs}"` : ''} data-go="vakit" aria-label="Namaz vakitleri: ${esc(h.title)} ${hm}">${HV.cizim(w)}
  <span class="hvt"><span>⏳ ${esc(h.title)}</span><span class="hvc-city">📍 ${esc(ct.name)}</span></span>
  ${c.yeniGiris ? (() => { const t = P.tarih(ct, now); return `<span class="hvd">📅 ${esc(t.miladi)}${t.hicri ? ` · 🌙 ${esc(t.hicri)}` : ''}</span>`; })() : ''}
  <b class="hvc" data-hvc="${+h.next.at}">${hm}<small>:${ss}</small></b>
  <span class="hvbar"><i style="width:${Math.round(h.frac * 100)}%"></i></span>
  <span class="hvrow">${h.today.map(v => `<span class="${v.k === h.next.k ? 'on' : ''}"><small>${esc(v.label)}</small>${P.hm(ct, v.at)}</span>`).join('')}</span>${krh}${hva}
</button>${w ? `<p class="muted hvk">${esc(HV.KAYNAK)}</p>` : ''}`;
}

/**
 * "Arapça ses yok" kartı. m: telefonun ses motoru bilgisi ({ motor, google }).
 * Samsung'un motoru Arapça okumaz: o seçiliyse önce motoru Google yapma adımı gösterilir.
 */
export function sesKarti(m, degisti) {
  if (degisti && SP.motorDurumu(m) === 'google') return `<div class="card welcome" id="sesKart"><b>✅ Ses motoru Google oldu</b>
  <p style="margin:6px 0">Arapça sesin çalışması için uygulamanın bir kez yeniden başlaması gerekiyor. İlerlemeniz silinmez.</p>
  <p class="muted" style="margin:0 0 6px;font-size:14px">Arapça sesi henüz indirmediyseniz önce “Arapça sesi yükle”ye basın, sonra yeniden başlatın.</p>
  <div class="btns" style="margin-top:0"><button class="btn" id="sesYeniden">🔄 Uygulamayı yeniden başlat</button><button class="btn alt" id="installVoice">Arapça sesi yükle</button></div></div>`;
  const durum = SP.motorDurumu(m), ad = SP.motorAdi(m), son = '<p class="muted" style="margin:8px 0 0;font-size:14px">Bitince uygulamayı yeniden başlatın (son kullanılanlardan yukarı kaydırıp kapatın, sonra açın) ya da: <button class="linkbtn" id="sesYeniden">🔄 yeniden başlat</button></p>';
  const test = '<button class="btn alt" data-go="ayarlar">Ses testi</button>';
  if (durum === 'baska') return `<div class="card welcome" id="sesKart"><b>🔈 Arapça ses için 2 adım</b>
  <p style="margin:6px 0">Telefonunuzun ses motoru <b>${esc(ad)}</b>. Bu motor Arapça okumuyor; Google'ın motoru okuyor (ücretsiz).</p>
  <ol class="sesadim"><li><b>Ses ayarlarını açın.</b> “<b>Tercih edilen motor</b>” yazısına basın (sağdaki çarka değil) ve <b>Google Ses Tanıma ve Sentez Hizmeti</b>'ni seçin.</li>
  <li><b>Arapça sesi yükleyin.</b> Açılan listede <b>Arapça</b>'nın yanındaki indirme okuna basın.</li></ol>
  <div class="btns" style="margin-top:0"><button class="btn" id="sesAyar">1. Ses ayarlarını aç</button><button class="btn" id="installVoice">2. Arapça sesi yükle</button>${test}</div>${son}</div>`;
  if (durum === 'googleyok') return `<div class="card welcome" id="sesKart"><b>🔈 Telefonunuzda Arapça ses bulunamadı</b>
  <p style="margin:6px 0">Arapça okuma için Google'ın ücretsiz ses uygulaması gerekiyor: <b>Google Ses Tanıma ve Sentez Hizmeti</b>. Play Store'da yükleyin ya da güncelleyin (“Devre dışı” ise etkinleştirin).</p>
  <p class="muted" style="margin:0 0 6px;font-size:14px">Play Store'daki reklamlı (Sponsorlu) uygulamaları yüklemeyin; yalnızca Google'ınkini.</p>
  <div class="btns" style="margin-top:0"><button class="btn" id="sesMagaza">Play Store'da aç</button><button class="btn alt" id="sesAyar">Ses ayarlarını aç</button>${test}</div>${son}</div>`;
  return `<div class="card welcome" id="sesKart"><b>🔈 Telefonunuzda Arapça ses bulunamadı</b><p class="muted" style="margin:6px 0">Kelimelerin okunması için Google'ın Arapça ses verisini bir kez yükleyin (ücretsiz). Açılan listede <b>Arapça</b>'nın yanındaki indirme okuna basın.</p><div class="btns" style="margin-top:0"><button class="btn" id="installVoice">Arapça sesi yükle</button>${test}</div>${son}</div>`;
}

/** Yeni sürüm kartı (guncel.js). Test APK'sında dosya tarayıcıda iner; Play'de güncelleme uygulama içinde açılır. */
export function guncelKart(c) {
  const g = c.ui && c.ui.gnc; if (!GN.goster(g)) return '';
  const ad = g.yeni ? ' (' + esc(g.yeni) + ')' : '';
  if (g.tur === 'play') return `<div class="card welcome"><b>🆕 Yeni sürüm var${ad}</b><p style="margin:6px 0">Yenilikler ve düzeltmeler için güncelleyin. Kayıtlarınız silinmez.</p>
    <div class="btns"><button class="btn" id="gncPlay">⬇️ Güncelle</button><button class="btn alt" id="gncSonra">Sonra</button></div></div>`;
  return `<div class="card welcome"><b>🆕 Yeni test sürümü var${ad}</b><p style="margin:6px 0">“Güncelle”ye basınca dosya iner. İnen dosyayı açıp <b>Güncelle</b>’ye basın; uygulamayı silmeden üstüne kurun, kayıtlarınız silinmez. Play Protect çıkarsa <b>Diğer ayrıntılar › Yine de yükle</b>. Kurulmazsa silmeyin, bize yazın.</p>
    <div class="btns"><a class="btn" href="${esc(g.link)}">⬇️ Güncelle</a><button class="btn alt" id="gncSonra">Sonra</button></div></div>`;
}
export function home(c) {
  const { S, daily, byId } = c;
  const learned = Object.keys(S.learned).length, wc = c.review.length;
  const d = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  const PR = profiles(), me = PR && PR.list.find(p => p.id === PR.active);
  const pchip = me ? `<button class="btn alt prch" data-go="profil">${me.icon} ${esc(me.name)} · Profili değiştir</button>` : '';
  if (!S.onboarded) return pchip + (c.yeniGiris ? ilkSoru(c) : tanis(c));
  if (S.kolay) return pchip + kolayHome(c);
  const welcome = S.placed ? '' : `<div class="card welcome"><h2 style="margin-top:0">${S.name ? 'Hoş geldiniz ' + esc(S.name) + '!' : 'Hoş geldiniz!'}</h2><p>Size uygun derslerden başlamak için seviyenizi belirleyelim. Sınav 15 soru, yaklaşık 3 dakika sürer. Bilmediğiniz soruda “Bilmiyorum” deyin.</p>
  <div class="btns"><button class="btn gold" data-place>Seviye sınavına başla</button><button class="btn alt" data-zero>Sıfırdan başlayacağım</button></div></div>`;
  const nx = c.next;
  const wk = W.weekProgress(S, dayKey());
  const needBk = (learned >= 10 || Object.keys(S.lessons).length >= 3) && (!S.lastBackup || S.lastBackup <= addDays(dayKey(), -30));
  const notes = guncelKart(c) + (c.noVoice ? sesKarti(c.motor, c.motorDegisti) : '')
    + (IOS.showNote(S, dayKey(), IOS.env(NATIVE)) ? `<div class="card welcome" id="iosNote"><b>📲 iPhone’da ilerlemeniz silinmesin</b><p style="margin:6px 0">Safari’de alttaki <b>Paylaş</b> düğmesine (kare ve yukarı ok) basın, <b>Ana Ekrana Ekle</b>’yi seçin, sonra <b>Ekle</b> deyin. Uygulamayı bundan sonra ana ekrandaki simgeden açın.</p><p class="muted" style="margin:6px 0">Ana ekrana eklenmezse iPhone, siteyi bir süre açmadığınızda ilerlemenizi silebilir. Ara ara yedek de alın (Ayarlar > Yedekleme).</p><div class="btns" style="margin-top:0"><button class="btn alt" data-go="ayarlar">Yedekleme</button><button class="btn alt" data-iosok>Anladım</button></div></div>` : '')
    + (needBk ? `<div class="card"><b>💾 İlerlemenizi yedekleyin</b><p class="muted" style="margin:6px 0">Telefon değişirse ya da uygulama silinirse ilerlemeniz kaybolmasın. Bir dakika sürer.</p><div class="btns" style="margin-top:0"><button class="btn" id="bkCopy">Yedeği kopyala</button><button class="btn alt" data-bklater>Sonra</button></div></div>` : '');
  const ust = c.yeniGiris ? vakitHome(c) + kisaSureler(c) : '';  // Deneme: saat ve namaz vakitleri en üstte
  if (c.yeniGiris && c.ana) {
    // Deneme: düzenlenebilir ana sayfa. Bölümler kullanıcının sırasıyla çizilir (bkz. anasayfa.js).
    if (c.ui.ad) return anaDuzenle(c);
    const P = {
      'b:vakit': () => vakitHome(c), 'b:kisasure': () => kisaSureler(c),
      'b:uyari': () => `${notes}${pchip}${S.tanisSonra ? tanisKart(c) : ''}${welcome}${resume(c)}`,
      'b:selam': () => `<h1>${S.name ? 'Merhaba ' + esc(S.name) + '!' : 'Merhaba!'}</h1><p class="muted" style="margin-top:-8px">${[S.city ? '' : d, W.reasonLine(S) && S.placed ? W.reasonLine(S) : ''].filter(Boolean).map(esc).join(' · ')}</p>`,
      'b:bul': () => bulBox(c),
      'b:hero': () => `<div class="hero"><div><b data-count="${c.streak}">${c.streak}</b><span>gün seri</span></div><div><b data-count="${totalXp(S)}">${totalXp(S)}</b><span>toplam puan</span></div><div><b data-count="${learned}">${learned}</b><span>öğrenilen kelime</span></div></div>
  ${c.streak >= 3 ? `<div class="btns" style="justify-content:flex-end;margin-top:6px"><button class="btn alt sharebtn" data-share="streak">🔥 ${c.streak} günlük seriyi paylaş</button></div>` : ''}`,
      'b:hedef': () => `${goalBar(c)}
  <div class="row muted" style="font-size:14px;margin-top:-4px"><span class="grow">Bu hafta: <b>${wk.done}/${wk.goal}</b> gün${wk.done >= wk.goal ? ' ✓' : ''}</span><span>${'❄️'.repeat(S.freeze) || ''} ${S.freeze ? S.freeze + ' seri koruma' : ''}</span></div>`,
      'b:hafta': () => haftaOzet(c), 'b:anla': () => anlaCard(c),
      'b:calis': () => `<div class="btns">${nx ? `<button class="btn big" data-lesson="${esc(nx.id)}">Sıradaki ders: ${esc(nx.title)}<small>${esc(levelName(c, nx.level))} · ${nx.words ? nx.words.length + ' kelime' : nx.sentences.length + ' cümle'}</small></button>` : ''}
  <button class="btn gold big" data-go="test" data-mode="daily">Günlük test<small>10 soru: anlam, dinleme ve yazılış</small></button>
  <button class="btn alt big" data-go="test" data-mode="wrong" ${wc ? '' : 'disabled'}>Bugünün tekrarı<small>${wc ? wc + ' kelimenin tekrar vakti geldi' : 'Bugün tekrar edilecek kelime yok'}</small></button></div>`,
      'b:gunkel': () => `<h2>Günün kelimeleri (${STYLES[S.style]})</h2>${daily.map(id => byId[id]).filter(Boolean).map(w => wordRow(w, S)).join('')}`,
    };
    const ESKI = { 'k:alistirma': I.pen, 'k:cevir': I.swap, 'k:rapor': I.cal };
    const yeni = id => c.ana.yeni.includes(id) ? '<span class="ybadge">Yeni</span>' : '';
    const kisa = id => { const [ic, t] = AS.KISAYOL[id]; return `<button class="btn alt" data-go="${id.slice(2)}" data-anaid="${id}">${ESKI[id] || `<span class="kic">${ic}</span>`}${esc(t)}${yeni(id)}</button>`; };
    let out = '', grup = [];
    const kapat = () => { if (grup.length) { out += `<div class="btns">${grup.map(kisa).join('')}</div>`; grup = []; } };
    for (const id of c.ana.on) {
      if (AS.kisayolMu(id)) { grup.push(id); continue; }
      kapat(); const h = P[id] ? P[id]() : '';
      out += yeni(id) && h.trim() ? `<div class="anyeni">${yeni(id)}${h}</div>` : h;
    }
    kapat();
    return out + `<div class="anduz"><button class="btn alt" data-anaduz>⚙️ Ana sayfayı düzenle</button></div>`;
  }
  return `${ust}${notes}${pchip}${S.tanisSonra ? tanisKart(c) : ''}${welcome}${resume(c)}<h1>${S.name ? 'Merhaba ' + esc(S.name) + '!' : 'Merhaba!'}</h1><p class="muted" style="margin-top:-8px">${[c.yeniGiris && S.city ? '' : d, W.reasonLine(S) && S.placed ? W.reasonLine(S) : ''].filter(Boolean).map(esc).join(' · ')}</p>
  ${c.yeniGiris ? '' : vakitHome(c)}${bulBox(c)}
  <div class="hero"><div><b data-count="${c.streak}">${c.streak}</b><span>gün seri</span></div><div><b data-count="${totalXp(S)}">${totalXp(S)}</b><span>toplam puan</span></div><div><b data-count="${learned}">${learned}</b><span>öğrenilen kelime</span></div></div>
  ${c.streak >= 3 ? `<div class="btns" style="justify-content:flex-end;margin-top:6px"><button class="btn alt sharebtn" data-share="streak">🔥 ${c.streak} günlük seriyi paylaş</button></div>` : ''}
  ${goalBar(c)}
  <div class="row muted" style="font-size:14px;margin-top:-4px"><span class="grow">Bu hafta: <b>${wk.done}/${wk.goal}</b> gün${wk.done >= wk.goal ? ' ✓' : ''}</span><span>${'❄️'.repeat(S.freeze) || ''} ${S.freeze ? S.freeze + ' seri koruma' : ''}</span></div>
  ${c.yeniGiris ? haftaOzet(c) : ''}
  ${anlaCard(c)}
  <div class="btns">${nx ? `<button class="btn big" data-lesson="${esc(nx.id)}">Sıradaki ders: ${esc(nx.title)}<small>${esc(levelName(c, nx.level))} · ${nx.words ? nx.words.length + ' kelime' : nx.sentences.length + ' cümle'}</small></button>` : ''}
  <button class="btn gold big" data-go="test" data-mode="daily">Günlük test<small>10 soru: anlam, dinleme ve yazılış</small></button>
  <button class="btn alt big" data-go="test" data-mode="wrong" ${wc ? '' : 'disabled'}>Bugünün tekrarı<small>${wc ? wc + ' kelimenin tekrar vakti geldi' : 'Bugün tekrar edilecek kelime yok'}</small></button></div>
  <div class="btns"><button class="btn alt" data-go="alistirma">${I.pen}Alıştırma yap</button><button class="btn alt" data-go="cevir">${I.swap}Türkçe yaz, Arapçasını bul</button><button class="btn alt" data-go="rapor">${I.cal}Rapor, rozet ve takvim</button></div>
  <h2>Günün kelimeleri (${STYLES[S.style]})</h2>${daily.map(id => byId[id]).filter(Boolean).map(w => wordRow(w, S)).join('')}`;
}

export function dersler(c) {
  const { S, ui } = c, co = c.data.course;
  const card = ({ l, done, open, stars, peek }) => peek
    ? `<div class="lesson locked" aria-label="Kilitli ders"><span class="no">🔒</span><b>? ? ?</b><small>Önceki dersi geçince açılır</small></div>`
    : `<button class="lesson ${done ? 'done' : ''}" data-lesson="${esc(l.id)}"><span class="no">${co.lessons.indexOf(l) + 1}</span><b>${esc(l.title)}</b><small>${l.words ? l.words.length + ' kelime' : l.sentences.length + ' cümle'}</small><span class="stars">${done ? STAR(stars) : 'Yeni'}</span></button>`;
  return `${subnav('dersler')}<h1>Dersler</h1>
  <p class="muted" style="margin-top:-6px">Her dersi geçtikçe yenisi açılır. Bir seviyeyi bitirince sonraki seviyenin kapısı açılır. Geçmek için soruların %${PASS * 100}'i.</p>
  ${C_VIEW(co, S).map(v => {
    const head = `<div class="row"><h2 class="grow" style="margin:0">${v.state === 'future' ? '🔒 ' : v.state === 'past' ? '✓ ' : ''}${esc(v.lv.title)}</h2><span class="muted">${v.done}/${v.total}</span></div><div class="bar"><i style="width:${v.done / v.total * 100}%"></i></div>`;
    if (v.state === 'future') return `<div class="card level future">${head}<p class="muted" style="margin-bottom:0">${v.total} ders sizi bekliyor: ${esc(v.lv.desc)}. Önceki seviyeyi bitirince açılır.</p></div>`;
    if (v.state === 'past') return `<div class="card level">${head}${ui.openLv === v.lv.id ? `<div class="lessons" style="margin-top:10px">${v.shown.map(card).join('')}</div>` : `<button class="btn alt" style="margin-top:10px" data-openlv="${esc(v.lv.id)}">Dersleri göster (tekrar için)</button>`}</div>`;
    return `<div class="card level current">${head}<p class="muted">${esc(v.lv.desc)}</p><div class="lessons">${v.shown.map(card).join('')}</div>${v.hidden ? `<p class="muted" style="margin-bottom:0;text-align:center">ve ${v.hidden} gizli ders daha…</p>` : ''}</div>`;
  }).join('')}
  <p class="muted">Başlangıç seviyeniz: <b>${esc(levelName(c, S.level))}</b>${S.placed ? '' : ' (seviye sınavı yapılmadı)'}.</p>
  <div class="btns" style="margin-top:0"><button class="btn alt" data-place>${S.placed ? 'Seviye sınavını tekrar yap' : 'Seviye sınavına gir'}</button></div>`;
}

export function ders(c) {
  const { S, ui } = c, l = c.data.course.lessons.find(x => x.id === ui.lesson);
  if (!l) return '<p>Ders bulunamadı.</p>';
  const its = l.words ? l.words.map(id => c.byId[id]) : l.sentences.map(id => c.item('sentences', id));
  const all = its.map(x => say(x, S).ar).join('، ');
  return `<button class="btn alt" data-go="dersler">‹ Dersler</button><h1>${esc(l.title)}</h1>${resume(c, l.id)}
  <p class="muted" style="margin-top:-6px">1. Önce ${l.words ? 'kelimeleri' : 'cümleleri'} dinleyin ve okunuşlarına bakın. 2. Hazır olunca alıştırmaya geçin.</p>
  <div class="btns" style="margin-top:0"><button class="btn alt" data-slow="${esc(all)}">${I.spk}Hepsini dinle</button></div>
  ${l.words ? its.map(w => wordRow(w, S)).join('') : its.map(x => { const v = say(x, S); return `<div class="card sent row"><div class="grow"><div class="ar">${esc(v.ar)}</div><div class="tl">${esc(v.tl)}</div><div class="tr">${esc(x.tr)}</div></div><button class="ib ghost" data-say="${esc(v.ar)}" aria-label="Dinle">${I.spk}</button></div>`; }).join('')}
  <div class="btns" style="justify-content:center"><button class="btn gold big" data-start="${esc(l.id)}">Alıştırmaya başla<small>Dinle, seç ve yaz</small></button></div>`;
}

const DAY = d => { const [y, m, n] = d.split('-').map(Number); return new Date(y, m - 1, n); };
const wd = d => DAY(d).toLocaleDateString('tr-TR', { weekday: 'short' });

export function rapor(c) {
  const { S, byId } = c, today = dayKey(), w = weekReport(S, today), f = forecast(S, today, 7), bx = boxes(S);
  const max = Math.max(S.goal, ...w.days.map(x => x.xp));
  // Son 5 hafta, pazartesiden başlayarak
  const back = (DAY(today).getDay() + 6) % 7 + 28, cells = [];
  for (let i = back; i >= 0; i--) { const d = addDays(today, -i), x = S.xp[d] || 0; cells.push(`<i class="h${x >= S.goal ? 3 : x >= S.goal / 2 ? 2 : x || S.days[d] ? 1 : 0}" title="${d}: ${x} puan"></i>`); }
  const miss = Object.keys(S.wrong).map(id => byId[id]).filter(Boolean).slice(0, 8);
  const tot = bx.yeni + bx.ogreniliyor + bx.kalici;
  return `<button class="btn alt" data-go="home">‹ Ana sayfa</button><h1>Rapor, rozet ve takvim</h1>
  <button class="mode" data-go="haftalik"><b>👨‍👩‍👧 Haftalık aile raporu</b><small>${profiles() ? 'Bütün profillerin son 7 günü yan yana; paylaşılabilir.' : 'Son 7 gününüz; paylaşılabilir. Kardeş profili eklerseniz herkes yan yana görünür.'}</small></button>
  <h2>Bu hafta</h2><div class="hero"><div><b>${w.xp}</b><span>puan</span></div><div><b>${w.active}/7</b><span>çalışılan gün</span></div><div><b>${w.goals}</b><span>hedef tutturulan gün</span></div></div>
  <div class="card"><div class="chart">${w.days.map(x => `<div><span>${x.xp || ''}</span><i class="${x.goal ? 'ok' : ''}" style="height:${Math.round(x.xp / max * 72)}%"></i><small>${esc(wd(x.d))}</small></div>`).join('')}</div>
  <p class="muted" style="margin-bottom:0">Yeşil sütun: günlük hedef (${S.goal} puan) tutturuldu. ${w.a} soru cevaplandı, doğruluk %${w.pct}. ${w.newWords} yeni kelime, ${w.l} ders geçildi.</p></div>
  <h2>Tekrar takvimi</h2><p class="muted" style="margin-top:-6px">Kelimeler, unutmaya başlayacağınız zamana göre yeniden sorulur: 1, 3, 7, 14, 30 ve 60 gün sonra.</p>
  <div class="days7">${f.map((x, i) => `<div class="${i === 0 && x.n ? 'now' : ''}"><small>${i === 0 ? 'Bugün' : esc(wd(x.d))}</small><b>${x.n}</b></div>`).join('')}</div>
  ${f[0].n ? '<div class="btns"><button class="btn" data-go="test" data-mode="wrong">Bugünün tekrarına başla</button></div>' : ''}
  <h2>Kelimelerim</h2><div class="card">${tot ? `<div class="stack"><i style="flex:${bx.yeni};background:var(--bad)"></i><i style="flex:${bx.ogreniliyor};background:var(--gold)"></i><i style="flex:${bx.kalici};background:var(--ok)"></i></div>
  <p style="margin-bottom:0"><b>${bx.yeni}</b> yeni · <b>${bx.ogreniliyor}</b> öğreniliyor · <b>${bx.kalici}</b> kalıcı</p>` : '<p class="muted" style="margin:0">Ders geçtikçe ya da kelime öğrendikçe burada görünür.</p>'}</div>
  <h2>Çalışma takvimi</h2><div class="card"><div class="heat">${['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map(x => `<small>${x}</small>`).join('')}${cells.join('')}</div>
  <p class="muted" style="margin-bottom:0">Koyu kare: günlük hedef tutturuldu. Açık kare: çalışıldı.</p></div>
  <div class="row" style="margin-top:22px"><h2 class="grow" style="margin:0">Rozetlerim <span class="muted" style="font-size:14px">${Object.keys(S.badges).length}/${W.BADGES.length}</span></h2>${Object.keys(S.badges).length ? '<button class="btn alt" data-share="badges">Paylaş</button>' : ''}</div><div style="height:10px"></div>
  <div class="badges">${W.BADGES.map(b => S.badges[b.id] ? `<div class="badge on"><span>${b.icon}</span><b>${esc(b.title)}</b><small>${esc(b.hint)}</small></div>` : `<div class="badge"><span>🔒</span><b>${esc(b.title)}</b><small>${esc(b.hint)}</small></div>`).join('')}</div>
  ${miss.length ? `<h2>Zorlandığınız kelimeler</h2>${miss.map(x => wordRow(x, S)).join('')}` : ''}`;
}

const HMODES = [['harf', 'Harfler'], ['bag', 'Birleşik'], ['hareke', 'Hareke'], ['hece', 'Hece'], ['oku', 'Okuma']];

export function harfler(c) {
  const m = c.ui.hm || 'harf', top = `${subnav('harfler')}<div class="seg">${HMODES.map(([k, t]) => `<button data-hm="${k}" aria-pressed="${m === k}">${t}</button>`).join('')}</div>`;
  if (m === 'hareke') return top + harekeler();
  if (m === 'hece') return top + heceler(c);
  if (m === 'oku') return top + okuma(c);
  if (m === 'bag') return top + birlesik(c);
  return top + harfKart(c);
}

function harekeler() {
  return `<h1>Harekeler</h1><p class="muted">Arapçada kısa sesler harfin üstüne ya da altına konan küçük işaretlerle yazılır. Bunlara hareke denir. Örneklere dokunup dinleyin.</p>
  ${H.HAREKE.map(x => `<div class="card hk"><div class="row"><div class="hmark ar">${esc(x.mark.length === 1 ? 'ـ' + x.mark : x.mark)}</div><div class="grow"><b>${esc(x.name)}</b><div class="muted">${esc(x.what)}</div></div></div>
  <div class="sylls">${x.ex.map(([ar, tl]) => `<button data-say="${esc(ar)}"><span class="ar">${esc(ar)}</span><small>${esc(tl)}</small></button>`).join('')}</div></div>`).join('')}
  <div class="btns"><button class="btn" data-hm="hece">Heceleri çalış ›</button></div>`;
}

function heceler(c) {
  const L = c.data.letters[c.ui.letter], rows = H.syllables(L.ch), grp = k => rows.filter(r => r.kind === k);
  const cells = a => `<div class="sylls">${a.map(r => `<button data-say="${esc(r.ar)}"><span class="ar">${esc(r.ar)}</span><small>${esc(r.tl)}</small></button>`).join('')}</div>`;
  return `<h1>Heceler: ${esc(L.tr)} <span class="ar">${esc(L.ch)}</span></h1><p class="muted">Harfi harekelerle okuyun. Dokunursanız dinlersiniz. Başka harf için aşağıdan seçin.</p>
  <div class="card"><h3 style="margin-top:0">Kısa</h3>${cells(grp('kısa'))}<h3>Uzun</h3>${cells(grp('uzun'))}${grp('tenvin').length ? '<h3>Tenvin</h3>' + cells(grp('tenvin')) : ''}</div>
  <div class="letters" dir="rtl">${c.data.letters.map((l, i) => `<button class="ar" data-hl="${i}" aria-pressed="${i === c.ui.letter}" aria-label="${esc(l.tr)}">${esc(l.ch)}</button>`).join('')}</div>`;
}

function okuma(c) {
  const { ui } = c, q = ui.hq, k = ui.hk || 'hece', sc = ui.hs || { ok: 0, n: 0 };
  const kinds = `<div class="seg">${[['hece', 'Hece oku'], ['kelime', 'Kelime oku']].map(([x, t]) => `<button data-hk="${x}" aria-pressed="${k === x}">${t}</button>`).join('')}</div>`;
  if (!q) return `<h1>Okuma</h1>${kinds}<p class="muted">Yükleniyor…</p>`;
  const done = ui.hp != null, parts = q.kind === 'kelime' ? H.split(q.ar, c.data.letters) : [];
  const opt = (o, i) => `<button class="btn ${done ? (o === q.answer ? '' : 'alt') : 'alt'}" data-hans="${i}" ${done ? 'disabled' : ''} style="${done && o === q.answer ? '' : done && i === ui.hp ? 'border-color:var(--bad,#c0392b)' : ''}">${esc(o)}</button>`;
  return `<h1>Okuma</h1>${kinds}
  <p class="muted">${k === 'hece' ? 'Heceyi okuyun, doğru okunuşu seçin.' : 'Kelimeyi harekelerine bakarak okuyun, doğru okunuşu seçin.'} ${sc.n ? `Doğru: ${sc.ok}/${sc.n}` : ''}</p>
  <div class="card" style="text-align:center"><div class="ar hq" dir="rtl">${esc(q.ar)}</div>
  <div class="btns" style="justify-content:center">${q.options.map(opt).join('')}</div>
  ${done ? `<p style="font-weight:700" class="${q.options[ui.hp] === q.answer ? '' : 'err'}">${q.options[ui.hp] === q.answer ? 'Doğru!' : 'Doğrusu: ' + esc(q.answer)}${q.tr ? ' · <span class="muted" style="font-weight:400">' + esc(q.tr) + '</span>' : ''}</p>
  ${parts.length ? `<p class="muted" style="margin-bottom:4px">Harfleri (sağdan sola):</p><div class="sylls" dir="rtl">${parts.map(p => `<div class="sp"><span class="ar">${esc(p.ch)}</span><small>${esc(p.name)}</small></div>`).join('')}</div><p class="muted" style="font-size:14px">Harfler birleşince biçimleri değişir; bitişmeyen harflerden (ا د ذ ر ز و) sonra yeni bir parça başlar.</p>` : ''}
  <div class="btns" style="justify-content:center"><button class="ib" data-say="${esc(q.ar)}" aria-label="Dinle">${I.spk}</button><button class="btn" data-hnext>Sonraki ›</button></div>` : ''}</div>`;
}

function birlesik(c) {
  const Ls = c.data.letters, wi = ((c.ui.bw || 0) % Ls.length + Ls.length) % Ls.length, ex = Ls[wi].ex;
  const steps = H.joinSteps(ex.ar, Ls), n = steps.length, k = Math.min(c.ui.bs == null ? 0 : c.ui.bs, n);
  const bare = steps.map(s => s.ch), built = bare.slice(0, k).join(''), rest = bare.slice(k);
  const cur = k > 0 ? steps[k - 1] : null;
  return `<h1>Birleşik yazılış</h1><p class="muted">Arapça harfler kelimede birbirine bağlanır ve bulunduğu yere göre biçim değiştirir. Kelimeyi harf harf kuralım: <b>İleri</b>'ye basın.</p>
  <div class="card bag"><div class="row"><div class="grow"><span class="ar" style="font-size:34px">${esc(ex.ar)}</span> <span class="tl">${esc(ex.tl)}</span> · <b>${esc(ex.tr)}</b></div><button class="ib" data-say="${esc(ex.ar)}" aria-label="Dinle">${I.spk}</button></div>
  <div class="bagw" dir="rtl"><span class="ar built">${esc(built)}</span>${rest.map(ch => `<span class="ar loose">${esc(ch)}</span>`).join('')}</div>
  ${cur ? `<div class="bstep"><div class="ar bglyph">${esc(cur.glyph)}</div><div><b>${k}. harf: ${esc(cur.name)} <span class="ar">${esc(cur.ch)}</span> · ${esc(cur.form)}</b><div class="muted">${esc(cur.note)}</div></div></div>` : `<p class="muted">Harfler önce ayrı ayrı duruyor (sağdan sola okunur).</p>`}
  <div class="btns" style="justify-content:center"><button class="btn alt" data-bs="${k - 1}" ${k === 0 ? 'disabled' : ''}>‹ Geri</button><button class="btn" data-bs="${k + 1}" ${k === n ? 'disabled' : ''}>İleri ›</button><button class="btn alt" data-bs="${k === n ? 0 : n}">${k === n ? 'Baştan' : 'Hepsi'}</button></div>
  ${k === n ? `<div class="forms" dir="rtl">${steps.map(s => `<div><div class="ar">${esc(s.glyph)}</div><small>${esc(s.name)} · ${esc(s.form)}</small></div>`).join('')}</div>` : ''}</div>
  <div class="btns" style="justify-content:center"><button class="btn alt" data-bw="${wi - 1}">‹ Önceki kelime</button><button class="btn alt" data-bw="${wi + 1}">Sonraki kelime ›</button></div>
  <p class="muted" style="font-size:14px">Sola bağlanmayan 6 harf: <span class="ar" dir="rtl" style="display:inline-block">ا د ذ ر ز و</span> Bunlardan sonra gelen harf yeni bir parça gibi başlar.</p>`;
}

/** Kendi sesini kaydet ve dinle düğmeleri (kayıt yalnızca bellekte, kayit.js) */
export function recUi(key) {
  if (!KR.supported()) return '';
  const on = KR.recording() === key;
  return `<button class="btn ${on ? 'krec' : 'alt'}" data-krec="${esc(key)}">${on ? '⏹ Bitir' : '🎙 Kaydet'}</button>${KR.has(key) && !on ? `<button class="btn alt" data-kply="${esc(key)}">${KR.playingKey() === key ? '⏹ Durdur' : '▶ Sesim'}</button>` : ''}`;
}
const recNote = '<p class="muted" style="font-size:13px;margin:6px 0 0">🎙 Kaydınızı dinleyip örnekle karşılaştırın. Kayıt yalnızca uygulama açıkken telefonda durur, hiçbir yere gönderilmez.</p>';

function harfKart(c) {
  const L = c.data.letters[c.ui.letter], h = L.ch, j = !NOJOIN.includes(h);
  const forms = [['Tek', h], ['Başta', j ? h + 'ـ' : h], ['Ortada', j ? 'ـ' + h + 'ـ' : 'ـ' + h], ['Sonda', 'ـ' + h]];
  return `<h1>${c.data.letters.length} harf</h1><div class="card"><div class="lbig"><div class="glyph ar">${esc(h)}</div><div><div style="font-size:22px;font-weight:800">${esc(L.tr)} <span class="ar" style="font-weight:600">${esc(L.name)}</span></div><div class="muted">${esc(L.sound)}</div>
  <div class="btns"><button class="btn" data-say="${esc(L.name)}">Harfi dinle</button>${recUi('h' + c.ui.letter)}<button class="btn alt" data-tbgo="${c.ui.letter}">✏️ Tahtada yaz</button></div>${KR.has('h' + c.ui.letter) ? recNote : ''}</div></div>
  <div class="forms">${forms.map(f => `<div><div class="ar">${esc(f[1])}</div><small>${f[0]}</small></div>`).join('')}</div>
  <div class="row" style="margin-top:12px"><div class="grow"><span class="ar" style="font-size:28px">${esc(L.ex.ar)}</span> <span class="tl">${esc(L.ex.tl)}</span> · <b>${esc(L.ex.tr)}</b></div><button class="ib" data-say="${esc(L.ex.ar)}" aria-label="Örneği dinle">${I.spk}</button></div></div>
  <div class="letters" dir="rtl">${c.data.letters.map((l, i) => `<button class="ar" data-letter="${i}" aria-pressed="${i === c.ui.letter}" aria-label="${esc(l.tr)}">${esc(l.ch)}</button>`).join('')}</div>`;
}

/* ---------- Namazda ne kadar anlıyorum? (anlam.js) ---------- */
const anlaBar = pct => `<div class="anbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>`;
function anlaGauge(S, A) {
  const c = AN.cover(S, AN.namazItems(A));
  return `<div class="card anga"><div class="row"><div class="grow"><b>🕌 Namazda anladığınız</b><div class="muted" style="font-size:14px">${c.ok} / ${c.n} kelime</div></div><span class="anpct">%${c.pct}</span></div>${anlaBar(c.pct)}
    <p class="muted" style="font-size:14px;margin:8px 0 0">“🎯 Kendini dene”de doğru bildiğiniz kelimeler <b class="anok">yeşil</b> olur, oran yükselir. Sureler bu hesaba katılmaz.</p></div>`;
}
function anlaCard(c) {
  const A = c.data.anlam; if (!A) return '';
  const k = AN.cover(c.S, AN.namazItems(A));
  return `<button class="card anga anhome" data-go="anlam"><div class="row"><div class="grow"><b>🕌 Namazda ne kadar anlıyorsunuz?</b><div class="muted" style="font-size:14px">${k.ok ? `Namazda söylediklerinizin <b>%${k.pct}</b>'ini anlıyorsunuz. Artırmak için dokunun.` : 'Namazda söylediğiniz kelimelerin anlamını öğrenin, oranınızı görün.'}</div></div><span class="anpct">%${k.pct}</span></div>${anlaBar(k.pct)}</button>`;
}

/* ---------- Kök ağacı (kok.js) ---------- */
function kokLink(c) {
  const K = c.data.kok; if (!K) return '';
  const st = KK.stats(c.S, K.items);
  return `<button class="card kklink" data-go="kok"><span class="kkic">🌳</span><span class="grow"><b>Kök ağacı: Zaten biliyorsunuz!</b><small class="muted">${st.roots ? `${st.roots} kök açtınız, Türkçede ${st.words} kelimeyi zaten biliyormuşsunuz.` : 'Kitap, mektup, kâtip aynı kökten. Türkçedeki Arapça kelimeleri keşfedin.'}</small></span><span>›</span></button>`;
}
const kokAr = (ar, harf) => KK.marks(ar, harf).map(x => x.k ? `<span class="kh">${esc(x.t)}</span>` : esc(x.t)).join('');
export function kokRes(K, q) {
  if (!K || !String(q || '').trim()) return '';
  const f = KK.find(K.items, q);
  if (!f.length) return '<p class="muted" style="margin:6px 0 0">Bu kelime listemizde yok. Başka bir kelime deneyin: kitap, misafir, hayat…</p>';
  return f.map(x => `<button class="kkr" data-kki="${x.k.id}"><b>${esc(x.w.w)}</b><span class="muted"> · ${esc(x.w.a)}</span><span class="grow"></span><span class="ar" dir="rtl">${esc(x.k.harf.join(' '))}</span><small>${esc(x.k.anlam)} ›</small></button>`).join('');
}
export function kok(c) {
  const { S, ui, data } = c, K = data.kok, z = ui.kk, head = `${backBtn('kelimeler')}<h1>🌳 Kök ağacı</h1>`;
  if (!K) return head + '<p class="err">Kök ağacı yüklenemedi.</p>';
  const warn = K.reviewed ? '' : `<p class="muted" style="font-size:14px">ℹ️ ${esc(K.note)}</p>`, by = id => K.items.find(k => k.id === id);
  if (z.t) {
    const t = z.t;
    if (t.done) return head + `<div class="card q"><div style="font-size:48px">${t.ok === t.n ? '🏆' : '🌱'}</div><h2 style="margin:4px 0">${t.ok} / ${t.n}</h2><p>${t.ok === t.n ? 'Hepsini bildiniz!' : 'Kökleri açıp kelimelere bakarak tekrar deneyin.'}${t.rec ? '<br><b>Yeni rekor!</b>' : ''}</p>
      <div class="btns" style="justify-content:center"><button class="btn" id="kkTest">Yeniden dene</button><button class="btn alt" id="kkQuit">Köklere dön</button></div></div>`;
    const q = t.q, picked = !!t.pick, rk = by(q.right);
    return head + `<p class="muted" style="margin:2px 0 8px">Soru ${t.i + 1} / ${t.n} · ${t.ok} doğru</p>
      <div class="card" style="text-align:center"><div style="font-size:34px;font-weight:800">${esc(q.w.w)}</div><p class="muted" style="margin:6px 0 0">Bu Türkçe kelime hangi Arapça kökten geliyor?</p></div>
      <div class="gopts hzlo" style="grid-template-columns:1fr">${q.opts.map(id => { const k = by(id); return `<button class="btn kko${picked ? (id === q.right ? '' : id === t.pick ? ' bad' : ' alt') : ' alt'}" data-kkt="${id}"${picked ? ' disabled' : ''}><span class="ar" dir="rtl">${esc(k.harf.join(' '))}</span> ${esc(k.anlam)}</button>`; }).join('')}</div>
      ${picked ? `<div class="card"><b>${esc(q.w.w)}</b>: ${esc(q.w.a)}. Kökü <b>${esc(rk.tl)}</b> (${esc(rk.anlam)}). Aynı kökten: ${esc(rk.tr.filter(w => w.w !== q.w.w).map(w => w.w).join(', '))}.</div>
      <div class="btns" style="justify-content:center"><button class="btn gold" id="kkNext">${t.i + 1 < t.n ? 'Sonraki ›' : 'Sonucu gör'}</button></div>` : ''}
      <div class="btns" style="justify-content:center"><button class="btn alt" id="kkQuit">Bitir</button></div>`;
  }
  const k = z.id && by(z.id);
  if (k) {
    const i = K.items.indexOf(k), nx = K.items[(i + 1) % K.items.length];
    return `<button class="btn alt" data-kki="">‹ Bütün kökler</button>
      <div class="kt"><div class="ktroot"><div class="ar" dir="rtl">${esc(k.harf.join(' '))}</div><b>${esc(k.tl)}</b><span>${esc(k.anlam)}</span></div>
      <div class="ktsec"><h3>🌿 Arapçada</h3><div class="ktbr">${k.ar.map(a => `<div class="ktn"><span class="ar" dir="rtl">${kokAr(a.ar, k.harf)}</span><span class="grow"><i>${esc(a.tl)}</i><small>${esc(a.tr)}</small></span><button class="ib ghost" data-say="${esc(a.ar)}" aria-label="Dinle">${I.spk}</button></div>`).join('')}</div></div>
      <div class="ktsec"><h3>🍃 Türkçede zaten bildikleriniz</h3><div class="ktbr ktleaf">${k.tr.map(w => `<div class="ktn"><b>${esc(w.w)}</b><small>${esc(w.a)}</small></div>`).join('')}</div></div></div>
      <p class="muted" style="font-size:14px">Altın renkli harfler kökün harfleridir. Arapçada kelimeler çoğunlukla üç harfli bir kökten türer; kökü tanıyınca yeni kelimenin anlamını tahmin edebilirsiniz.</p>
      <div class="btns" style="justify-content:center"><button class="btn" data-kki="${nx.id}">Sonraki kök: ${esc(nx.anlam)} ›</button></div>` + warn;
  }
  const st = KK.stats(S, K.items), seen = KK.get(S).seen;
  return head + `<p class="muted" style="margin-top:-6px">Türkçede her gün kullandığınız yüzlerce kelime Arapça köklerden gelir. Bir kök seçin ya da bildiğiniz bir kelimeyi yazın.</p>
    <div class="card anga"><div class="row"><div class="grow"><b>🍃 Keşfettikleriniz</b><div class="muted" style="font-size:14px">${st.roots} / ${st.total} kök · Türkçede ${st.words} kelimeyi zaten biliyorsunuz</div></div><span class="anpct">${st.words}</span></div>${anlaBar(Math.round(st.roots * 100 / st.total))}</div>
    <input type="search" id="kkq" placeholder="🔍 Türkçe kelime yazın: kitap, misafir…" value="${esc(z.q)}" aria-label="Türkçe kelime ara" autocomplete="off"><div id="kkRes">${kokRes(K, z.q)}</div>
    <div class="btns"><button class="btn gold" id="kkTest">🎯 Kendini dene: hangi kökten?</button></div>${KK.get(S).best ? `<p class="muted" style="margin:-4px 0 8px;font-size:14px">En iyi sonucunuz: ${KK.get(S).best} / 8</p>` : ''}
    <div class="kkl">${K.items.map(x => `<button class="kki${seen[x.id] ? ' ok' : ''}" data-kki="${x.id}"><span class="ar" dir="rtl">${esc(x.harf.join(' '))}</span><b>${esc(x.anlam)}</b><small>${esc(x.tr.slice(0, 3).map(w => w.w).join(', '))}…</small>${seen[x.id] ? '<span class="kkok">✓</span>' : ''}</button>`).join('')}</div>` + warn;
}

/* ---------- Zikirmatik (zikir.js). Telefon sesi yok. ---------- */
export function zikirTur(h, n) { return h ? (n >= h ? `${Math.floor(n / h)} tur tamam · bu turda ${n % h}` : `${h - n} kaldı`) : 'Serbest sayım'; }
export function zikir(c) {
  const { S } = c, { z, it, n } = ZK.cur(S), h = z.hedef, p = h ? Math.round((n % h || (n ? h : 0)) * 100 / h) : 0, day = dayKey();
  return `${backBtn('rehber')}<h1>📿 Zikirmatik</h1>
    <div class="chips">${ZK.ZIKIRLER.map(x => `<button data-zrz="${x.id}" aria-pressed="${x.id === z.id}">${esc(x.ad)}</button>`).join('')}</div>
    <div class="seg zrseg">${ZK.HEDEF.map(x => `<button data-zrh="${x}" aria-pressed="${x === h}">${x || '∞'}</button>`).join('')}</div>
    <div class="zrwrap"><button class="zrbtn${h && n && n % h === 0 ? ' tamam' : ''}" id="zrTap" style="--p:${p}" aria-label="${esc(it.ad)}: say"><span class="zrin"><b id="zrN">${ZK.sayi(n)}</b><span id="zrH">${h ? '/ ' + h : ''}</span><small id="zrT">${zikirTur(h, n)}</small></span></button></div>
    <p class="zrad"><b>${esc(it.ad)}</b><br><span class="muted">${esc(it.tr)}</span></p>
    <div class="btns" style="justify-content:center"><button class="btn alt" id="zrUndo">↩ Geri al</button><button class="btn alt" id="zrReset">Sıfırla</button></div>
    <div class="card zrst"><div><b id="zrBugun">${ZK.sayi(ZK.bugun(S, day))}</b><span>bugün</span></div><div><b id="zrTop">${ZK.sayi(z.top[z.id] || 0)}</b><span>bu zikir toplam</span></div><div><b id="zrHep">${ZK.sayi(ZK.toplam(S))}</b><span>hepsi</span></div></div>
    <p class="muted" style="font-size:14px">Ortadaki daireye her dokunuşta bir sayılır. Hedef dolunca telefon uzun titrer. Sayılar telefonda kalır, uygulamayı kapatsanız da kaybolmaz. Titreşim Ayarlar > Efektler'den kapatılabilir.</p>`;
}

/* ---------- İmsakiye (imsakiye.js) ---------- */
export function imsakiye(c) {
  const { S, ui, data } = c, ct = S.city && P.city(data.cities, S.city), head = `${backBtn('rehber')}<h1>🌙 İmsakiye</h1>`;
  if (!ct) return head + `<p class="muted">Ramazan imsakiyesi için şehrinizi seçin.</p><label for="citySel" class="muted">Şehir</label><select id="citySel"><option value="">Şehir seçin</option>${data.cities.map(x => `<option value="${x[0]}">${esc(x[1])}</option>`).join('')}</select>`;
  const [y, m, d] = P.cityDay(ct), today = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const def = IM.current(S, today), hy = ui.im.hy || (def && def.hy), r = hy && IM.ramazan(S, hy);
  if (!r) return head + '<p class="muted">Çizelge şimdilik 2034 Ramazan’ına kadar hazır.</p>';
  const ys = Object.keys(IM.RAMAZAN).map(Number), i = ys.indexOf(hy), nowNo = IM.dayNo(r, today);
  const cd = hy === (def && def.hy) ? IM.countdown(ct, r, new Date(), today) : null;
  const top = !cd ? '' : cd.kind === 'gun' ? `<div class="card imcd"><span>Ramazan’a</span><b>${cd.days} gün</b><span>kaldı</span></div>`
    : cd.kind === 'bayram' ? '<div class="card imcd"><b>🎉 Ramazan Bayramınız mübarek olsun!</b></div>'
    : `<div class="card imcd"><span>${cd.n}. gün · ${cd.kind === 'iftar' ? 'İftara' : 'Sahurun bitmesine (imsak)'}</span><b>${P.leftText(cd.left)}</b><span>${cd.kind === 'iftar' ? 'Akşam ezanı' : 'İmsak'} ${P.hm(ct, cd.at)}</span></div>`;
  const rows = IM.rows(ct, r), short = k => `${esc(IM.tarih(k, { day: 'numeric', month: 'short' }))}<small>${esc(IM.tarih(k, { weekday: 'short' }))}</small>`;
  return head + `<div class="row"><button class="ib ghost" data-imy="${ys[i - 1] || ''}"${ys[i - 1] ? '' : ' disabled'} aria-label="Önceki Ramazan">‹</button><div class="grow" style="text-align:center"><b>Ramazan ${r.hy} · ${esc(ct.name)}</b><div class="muted" style="font-size:14px">${esc(IM.tarih(r.start, { day: 'numeric', month: 'long', year: 'numeric' }))} – Bayram ${esc(IM.tarih(r.bayram, { day: 'numeric', month: 'long' }))}</div></div><button class="ib ghost" data-imy="${ys[i + 1] || ''}"${ys[i + 1] ? '' : ' disabled'} aria-label="Sonraki Ramazan">›</button></div>
    ${top}
    <div class="imwrap"><table class="imt"><thead><tr><th>Gün</th><th>Tarih</th><th>İmsak</th><th>Güneş</th><th>Öğle</th><th>İkindi</th><th>Akşam<br><small>iftar</small></th><th>Yatsı</th></tr></thead>
    <tbody>${rows.map(x => `<tr${x.n === nowNo ? ' class="bugun"' : ''}><td>${x.n}</td><td class="imd">${short(x.d)}</td>${x.t.map((v, k) => `<td${k === 0 || k === 4 ? ' class="imk"' : ''}>${P.hm(ct, v.at)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="btns" style="justify-content:center"><button class="btn gold" id="imShare">📤 Resim olarak paylaş</button><button class="btn alt" id="imCopy">📋 Metni kopyala</button></div>
    ${hy === (def && def.hy) ? imAlarm(S) : ''}${imOruc(S, r, today)}
    <div class="card"><b>Ramazan’ın 1. günü</b><p class="muted" style="margin:4px 0 8px;font-size:14px">Başlangıç günü hicri takvim hesabıdır (Umm al-Qura). Diyanet’in ilan ettiği günle karşılaştırın; farklıysa bir gün kaydırın.</p>
      <div class="seg"><button data-ima="-1" aria-pressed="${r.adj === -1}">Bir gün önce</button><button data-ima="0" aria-pressed="${r.adj === 0}">Hesaplanan</button><button data-ima="1" aria-pressed="${r.adj === 1}">Bir gün sonra</button></div></div>
    <p class="muted" style="font-size:14px">Vakitler internetsiz, Diyanet yöntemiyle telefonda hesaplanır; resmî imsakiyeden 1-2 dakika farklı olabilir. İmsak vaktinde sahur biter, akşam ezanıyla iftar edilir.</p>`;
}

function imAlarm(S) {
  const a = IM.al(S);
  return `<div class="card imal"><b>⏰ Sahur alarmı ve iftar bildirimi</b>
    <p class="muted" style="margin:4px 0 8px;font-size:14px">Ramazan boyunca her gün imsaktan önce, siz susturana kadar çalar. Şehir ya da başlangıç günü değişirse kendiliğinden yeniden kurulur.</p>
    <div class="seg"><button data-ias="1" aria-pressed="${a.on}">Açık</button><button data-ias="0" aria-pressed="${!a.on}">Kapalı</button></div>
    ${a.on ? `<p style="margin:8px 0 4px">İmsaktan kaç dakika önce çalsın?</p><div class="seg">${IM.DK.map(k => `<button data-iad="${k}" aria-pressed="${a.dk === k}">${k} dk</button>`).join('')}</div>
    <label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" id="imIftar"${a.iftar ? ' checked' : ''}> Akşam ezanı vaktinde iftar bildirimi de gelsin</label>` : ''}</div>`;
}
function imOruc(S, r, today) {
  const y = IM.kazaYil(r), R = KZ.ram(S, y), n = KZ.ramSay(S, y), yeni = n.kaza - ((KZ.get(S).ramEk || {})[y] || 0);
  return `<div class="card"><b>🌙 Oruç takvimim</b>
    <p class="muted" style="margin:4px 0 8px;font-size:14px">Güne dokunun: bir kez ✓ tuttum, iki kez ✗ tutamadım, üç kez boş. Kaza takibindeki “Ramazan ${y}” takvimiyle aynıdır.</p>
    <div class="kzg">${Array.from({ length: r.days }, (_, d) => { const v = R[d], k = IM.addDays(r.start, d), ileri = k > today;
      return `<button class="kzd${v === 1 ? ' ok' : v === 2 ? ' bad' : ''}" data-imo="${d}"${ileri ? ' disabled' : ''} aria-label="${d + 1}. gün${v === 1 ? ', tuttum' : v === 2 ? ', tutamadım' : ''}">${d + 1}<span>${v === 1 ? '✓' : v === 2 ? '✗' : ''}</span></button>`; }).join('')}</div>
    <p style="margin:8px 0 0">✓ ${n.tuttu} gün tuttunuz${n.kaza ? ` · ✗ ${n.kaza} gün tutamadınız` : ''}</p>
    ${yeni > 0 ? `<div class="btns"><button class="btn gold" id="imRamEkle">Tutamadığım ${yeni} günü kaza borcuma ekle</button></div>` : ''}</div>`;
}

/* ---------- Kırk Hadis (hadis.js; data/rehber/hadis.json). Yalnızca yazılı; telefon sesi yok. ---------- */
export function hadis(c) {
  const { S, ui, data } = c, H = data.hadis, head = `${backBtn('rehber')}<h1>📜 Kırk Hadis</h1>`;
  if (!H) return head + '<p class="err">Kırk Hadis yüklenemedi.</p>';
  const L = H.items, rec = HD.get(S), z = ui.hd, warn = `<p class="muted" style="font-size:14px">ℹ️ ${esc(H.note)} Kaynak: ${esc(H.source.name)} (${esc(H.source.license)}).</p>`;
  const it = z.n && L.find(x => x.n === z.n);
  if (it && z.sr) return hdSirala(it, z.sr, rec) + warn;
  if (it) {
    const i = L.indexOf(it), pv = L[i - 1], nx = L[i + 1], src = HD.kaynak(it.tr), oku = !!rec.oku[it.n], ezb = !!rec.ezb[it.n];
    return `<button class="btn alt" data-hd="0">‹ Bütün hadisler</button>
      <h1 style="margin-bottom:2px">${it.n}. hadis</h1>${src ? `<p class="muted" style="margin-top:0">📚 ${esc(src)}</p>` : ''}
      ${z.gizle ? `<button class="card hdar gizli" id="hdGizle" dir="rtl" lang="ar" aria-label="Gizli metni göster">${esc(it.ar)}</button>` : `<div class="card hdar" dir="rtl" lang="ar">${esc(it.ar)}</div>`}
      ${z.gizle ? '<p class="muted" style="text-align:center;margin:-4px 0 8px;font-size:14px">Ezberinizi okuyun, sonra görmek için metne dokunun.</p>' : ''}
      <div class="card hdtr"><b>Türkçesi</b><p>${esc(it.tr)}</p></div>
      <div class="btns hdbt"><button class="btn ${oku ? '' : 'alt'}" data-hdk="oku" aria-pressed="${oku}">${oku ? '✓ Okudum' : '📖 Okudum'}</button><button class="btn ${ezb ? 'gold' : 'alt'}" data-hdk="ezb" aria-pressed="${ezb}">${ezb ? '✓ Ezberledim' : '🧠 Ezberledim'}</button></div>
      <div class="btns hdbt"><button class="btn alt" id="hdHide">${z.gizle ? '📖 Arapçayı göster' : '👳 Ezber için gizle'}</button><button class="btn alt" id="hdBig">🔍 Büyük göster</button><button class="btn alt" id="hdCopy">📋 Kopyala</button></div>
      <button class="card hdsrgo" id="hdSirala"><b>🧩 Sıralayarak ezberle</b><small class="muted">Karışık kelimeleri doğru sıraya dizin; hadis parça parça aklınızda kalsın.</small></button>
      <div class="btns" style="justify-content:space-between">${pv ? `<button class="btn alt" data-hd="${pv.n}">‹ ${pv.n}. hadis</button>` : '<span></span>'}${nx ? `<button class="btn" data-hd="${nx.n}">${nx.n}. hadis ›</button>` : ''}</div>` + warn;
  }
  const k = HD.counts(S, L), g = HD.gunun(L, dayKey());
  return head + `<p class="muted" style="margin-top:-6px">İmam Nevevî'nin derlediği hadisler: Arapça metni ve Türkçesi. Okuduklarınızı ve ezberlediklerinizi işaretleyin.</p>
    <div class="card anga"><div class="row"><div class="grow"><b>📖 ${k.oku} / ${k.total} okundu</b><div class="muted" style="font-size:14px">🧠 ${k.ezb} hadis ezberlendi</div></div><span class="anpct">${k.ezb}</span></div>${anlaBar(Math.round(k.oku * 100 / (k.total || 1)))}</div>
    ${g ? `<button class="card hdgun" data-hd="${g.n}"><small>☀️ Günün hadisi · ${g.n}. hadis</small><span>${esc(HD.preview(g.tr, 140))}</span></button>` : ''}
    <div class="hdl">${L.map(x => `<button class="hdi${rec.ezb[x.n] ? ' ezb' : rec.oku[x.n] ? ' oku' : ''}" data-hd="${x.n}"><span class="no">${x.n}</span><span class="grow">${esc(HD.preview(x.tr))}</span><span class="st">${rec.ezb[x.n] ? '🧠' : rec.oku[x.n] ? '✓' : '›'}</span></button>`).join('')}</div>` + warn;
}

function hdSirala(it, z, rec) {
  const P = z.parts, cur = P[z.p], ezb = !!rec.ezb[it.n];
  const seg = `<div class="seg"><button data-hsm="soz" aria-pressed="${z.m === 'soz'}">💬 Hadis metni</button><button data-hsm="tam" aria-pressed="${z.m === 'tam'}">📜 Kaynak notuyla</button></div>`;
  const once = P.slice(Math.max(0, z.p - 2), z.p).map(p => p.join(' ')).join(' ');
  const head = `<button class="btn alt" id="hdSrKapat">‹ ${it.n}. hadis</button><h1 style="margin-bottom:4px">🧩 ${it.n}. hadisi sırala</h1>${seg}
    <div class="row" style="margin:10px 0 4px"><span class="grow muted">Parça ${z.p + 1} / ${P.length}</span><span class="muted" id="hdSrMiss">${z.miss ? `✗ ${z.miss} yanlış` : ''}</span></div>${anlaBar(Math.round((z.bitti ? P.length : z.p) * 100 / P.length))}`;
  if (z.bitti) return head + `<div class="card hdsrok"><b>🎉 Tamamladınız!</b><p>${z.miss ? `${z.miss} yanlış dokunuş, ${z.ipucu} ipucu. Bir kez daha deneyin, hatasız yapınca ezberiniz pekişir.` : z.ipucu ? `Hatasız, ${z.ipucu} ipucuyla. Bir de ipucusuz deneyin.` : 'Hatasız ve ipucusuz! Maşallah.'}</p></div>
    <div class="card hdar" dir="rtl" lang="ar">${esc(P.map(p => p.join(' ')).join(' '))}</div>
    <div class="btns hdbt"><button class="btn alt" id="hdSrBas">↻ Baştan</button>${ezb ? '<span class="muted">🧠 Ezberlediklerinizde</span>' : '<button class="btn gold" data-hdk="ezb">🧠 Ezberledim olarak işaretle</button>'}</div>`;
  return head + `${once ? `<div class="hdsronce" dir="rtl" lang="ar">… ${esc(once)}</div>` : ''}
    <div class="card hdsrbuilt" dir="rtl" lang="ar" aria-live="polite">${cur.slice(0, z.built).map(w => `<span>${esc(w)}</span>`).join(' ')}${z.built < cur.length ? '<span class="hdsrbos" aria-hidden="true">…</span>' : ''}</div>
    <div class="hdsrpool" dir="rtl">${z.pool.map(i => `<button class="hdsrw${z.hint === i ? ' ipucu' : ''}" data-hsw="${i}" lang="ar">${esc(cur[i])}</button>`).join('')}</div>
    <div class="btns hdbt"><button class="btn alt" id="hdSrIpucu">💡 İpucu</button><button class="btn alt" id="hdSrBas">↻ Baştan</button></div>
    <p class="muted" style="font-size:14px">Sağdan başlayarak sıradaki kelimeye dokunun. Doğruysa yukarıya eklenir.</p>`;
}

/* ---------- Peygamberler soy ağacı (data/rehber/peygamber.json). Resim yok; yalnızca isimler. Telefon sesi yok. ---------- */
const PG_HON = id => id === 'muhammed' ? ' ﷺ' : ' (a.s.)';
export function peygamber(c) {
  const P = c.data.peygamber, head = `${backBtn('dini')}<h1>🌴 Peygamberler soy ağacı</h1>`;
  if (!P) return head + '<p class="err">Soy ağacı yüklenemedi.</p>';
  const by = Object.fromEntries(P.items.map(x => [x.id, x]));
  const n = (id, cls = '') => { const x = by[id]; return `<button class="pgn${cls ? ' ' + cls : ''}" data-pg="${id}" aria-label="${esc(x.tr)}${PG_HON(id)}: ayrıntı"><span class="ar" dir="rtl">${esc(x.ar)}</span><b>${esc(x.tr)}</b>${id === 'muhammed' ? '<small>Son peygamber ﷺ</small>' : ''}</button>`; };
  const l = (t, lab = '') => `<div class="pgl ${t}">${lab ? `<span>${esc(lab)}</span>` : ''}</div>`;
  return head + `<p class="muted" style="margin-top:-6px">Kur'an'da adı geçen 25 peygamber ve aralarındaki bağlar. Bir isme dokunun.</p>
  <div class="pgleg"><span><i class="s"></i>baba, oğul</span><span><i class="d"></i>aradan nesiller geçti</span><span><i class="h"></i>kardeş, yeğen, aynı dönem</span></div>
  <div class="pgt">
    ${n('adem', 'pgbig')}${l('d', 'nesiller')}${n('idris')}${l('d', 'nesiller')}${n('nuh', 'pgbig')}${l('d')}
    <div class="pgbox"><small>Nûh'tan sonra, İbrâhim'den önce</small><div class="pgrow">${n('hud')}${n('salih')}</div></div>${l('d', 'nesiller')}
    <div class="pgpair">${n('ibrahim', 'pgbig')}<span class="pgh">yeğeni</span>${n('lut')}</div>
    <div class="pgsplit">
      <div class="pgc pgleft">${l('s', 'oğlu')}${n('ismail')}${l('d grow', 'İsmâil’in soyundan birçok nesil')}</div>
      <div class="pgc">${l('s', 'oğlu')}${n('ishak')}${l('s', 'oğlu')}${n('yakub')}${l('s', 'oğlu')}${n('yusuf')}${l('d', 'soyu')}
        <div class="pgbox pgisr"><small>İsrâiloğulları</small>${n('musa')}<span class="pgh">kardeşi</span>${n('harun')}${l('d', 'nesiller')}${n('davud')}${l('s', 'oğlu')}${n('suleyman')}${l('d', 'nesiller')}${n('zekeriya')}${l('s', 'oğlu')}${n('yahya')}${l('e', 'aynı dönem')}${n('isa')}</div>
      </div>
    </div>
    <div class="pgjoin"></div>${n('muhammed', 'son')}
  </div>
  <div class="card pgbox pgother"><b>Kur'an'da adı geçen diğer peygamberler</b><p class="muted" style="margin:4px 0 8px;font-size:14px">Aralarındaki soy bağı kesin olarak bilinmiyor.</p><div class="pgrow">${['eyyub', 'suayb', 'zulkifl', 'ilyas', 'elyesa', 'yunus'].map(id => n(id)).join('')}</div></div>
  <p class="muted" style="font-size:14px">🌙 Peygamberlerin resmi yapılmaz; ağaçta yalnızca isimleri yazılıdır.</p>
  <p class="muted" style="font-size:14px">ℹ️ ${esc(P.note)}</p>`;
}
export function pgDetail(x) {
  return `<div class="card pgd" role="dialog" aria-modal="true"><div class="ar" dir="rtl">${esc(x.ar)}</div><h2>${esc(x.tr)}${PG_HON(x.id)}</h2>
    <p>${esc(x.kisa)}</p>
    ${x.rel ? `<p><b>Soyu:</b> ${esc(x.rel)} <span class="pgsrc ${x.rs || 'b'}">${x.rs === 'k' ? "Kur'an'da geçer" : x.rs === 'r' ? 'rivayetlere göre' : 'kesin bilgi yok'}</span></p>` : ''}
    ${x.kavim ? `<p><b>Gönderildiği yer:</b> ${esc(x.kavim)}</p>` : ''}${x.kitap ? `<p><b>Verilen kitap:</b> ${esc(x.kitap)}</p>` : ''}
    <div class="btns" style="justify-content:center"><button class="btn" data-n>Kapat</button></div></div>`;
}

export function kelimeler(c) {
  const { S, ui } = c, words = c.data.words.filter(w => c.open.words.has(w.id)), locked = c.data.words.length - words.length;
  const cats = ['Tümü', ...new Set(words.map(w => w.cat))];
  const ql = ui.q.toLocaleLowerCase('tr'), nq = normAr(ui.q).join('');
  const list = words.filter(w => (ui.cat === 'Tümü' || w.cat === ui.cat) && (!ui.q
    || w.tr.toLocaleLowerCase('tr').includes(ql)
    || (nq && normAr(w.fasih.ar + ' ' + w.eg.ar + ' ' + w.lev.ar).join(' ').includes(nq))
    || [w.fasih.tl, w.eg.tl, w.lev.tl].some(t => t.toLowerCase().includes(ql))));
  return `${subnav('kelimeler')}<h1>Sözlük</h1>${kokLink(c)}<input type="search" id="q" placeholder="Türkçe ya da Arapça ara" value="${esc(ui.q)}" aria-label="Ara">
  <div class="chips" style="margin-top:10px">${cats.map(x => `<button data-cat="${esc(x)}" aria-pressed="${x === ui.cat}">${esc(x)}</button>`).join('')}</div>
  ${list.length ? list.map(w => wordRow(w, S)).join('') : `<p class="muted">${ui.q ? 'Açılmış kelimeler arasında bulunamadı. Tüm kelimelerde aramak için Çevir bölümünü kullanın.' : 'Sonuç bulunamadı.'}</p>`}
  ${locked ? `<div class="card level future" style="text-align:center"><b>🔒 ${locked} kelime daha</b><p class="muted" style="margin-bottom:0">Yeni dersler açıldıkça sözlüğünüz büyür.</p></div>` : ''}`;
}

export function cumleler(c) {
  const { S, ui } = c, open = c.data.topics.filter(x => x.items.some(s => c.open.sentences.has(s.id)));
  const t = open.find(x => x.id === ui.topic) || open[0], locked = c.data.topics.length - open.length;
  const kseg = `<div class="seg" style="margin-bottom:12px"><button data-km="cumle" aria-pressed="${!ui.km || ui.km === 'cumle'}">💬 Cümleler</button><button data-km="diyalog" aria-pressed="${ui.km === 'diyalog'}">🎭 Diyaloglar</button><button data-km="hikaye" aria-pressed="${ui.km === 'hikaye'}">📖 Hikâyeler</button></div>`;
  if (ui.km === 'diyalog') return `${subnav('cumleler')}<h1>Konuşma pratiği</h1>${kseg}` + diyaloglar(c);
  if (ui.km === 'hikaye') return `${subnav('cumleler')}<h1>Konuşma pratiği</h1>${kseg}` + hikayeler(c);
  const head = `${subnav('cumleler')}<h1>Konuşma pratiği</h1>${kseg}<p class="muted" style="margin-top:-6px">Dinleyin, sonra mikrofona basıp söyleyin. Hangi kelimelerin anlaşıldığını görürsünüz.</p>`;
  if (!t) return head + `<div class="card level future" style="text-align:center"><b>🔒 Konuşma pratiği ilk cümle dersiyle açılır</b><p class="muted" style="margin-bottom:0">Dersler bölümünde ilerledikçe ${c.data.topics.length} konu tek tek açılacak.</p></div>`;
  ui.topic = t.id;
  return `${head}
  <div class="chips">${open.map(x => `<button data-topic="${esc(x.id)}" aria-pressed="${x.id === t.id}">${esc(x.title)}</button>`).join('')}${locked ? `<button disabled>🔒 ${locked} konu daha</button>` : ''}</div>
  ${t.items.map(s => { const v = say(s, S); return `<div class="card sent"><div class="ar">${esc(v.ar)}</div><div class="tl">${esc(v.tl)}</div><div class="tr">${esc(s.tr)}</div>
  <div class="btns"><button class="ib" data-say="${esc(v.ar)}" aria-label="Dinle">${I.spk}</button><button class="btn alt" data-slow="${esc(v.ar)}">Yavaş dinle</button><button class="btn" data-rec="${esc(s.id)}">${I.mic}Söyle</button>${recUi('s' + s.id)}</div>${KR.has('s' + s.id) ? recNote : ''}<div class="res" id="res-${esc(s.id)}"></div></div>`; }).join('')}`;
}

export function scoreHtml(r) {
  const bad = r.words.filter(x => !x.ok).map(x => x.w);
  return `<div class="ar">${r.words.map(x => `<span class="${x.ok ? 'w-ok' : 'w-bad'}">${esc(x.w)}</span>`).join(' ')}</div>
  <p><b>${r.pct}%</b> doğru. ${r.pct === 100 ? 'Harika, bütün kelimeler anlaşıldı!' : bad.length ? 'Şu kelimeleri tekrar dinleyip deneyin: <span class="ar">' + bad.map(esc).join('، ') + '</span>' : ''}</p>
  <p class="muted">Duyulan: <span class="ar">${esc(r.heard)}</span></p>`;
}

const KEYS = ['ض ص ث ق ف غ ع ه خ ح ج', 'ش س ي ب ل ا ت ن م ك ط', 'ذ ئ ء ؤ ر ى ة و ز ظ د', 'أ إ آ'];
const arOpt = k => k === 'tr-ar' || k === 'img-ar' || k === 'sent-tr-ar';

export function test(c) {
  const { S, T } = c;
  if (!T) return '<p>Test bulunamadı.</p>';
  if (T.i >= T.qs.length) {
    const n = T.ok, R = T.result || {};
    if (R.kind === 'placement') return `<h1>Seviyeniz: ${esc(levelName(c, R.level))}</h1><div class="card q"><p>${Object.entries(R.r).map(([k, [ok, m]]) => `${esc(levelName(c, k))}: <b>${ok}/${m}</b>`).join(' · ')}</p>
      <p>${R.level === 'bas' ? 'Baştan, selamlaşma dersinden başlıyoruz.' : 'Daha alt seviyedeki dersler de tekrar için açık.'}</p><div class="btns" style="justify-content:center">${c.next ? `<button class="btn" data-lesson="${esc(c.next.id)}">İlk ders: ${esc(c.next.title)}</button>` : ''}<button class="btn alt" data-go="dersler">Dersler</button></div></div>`;
    if (R.kind === 'lesson') return `<h1>${esc(T.title)}</h1><div class="card q"><div style="font-size:52px;font-weight:800;color:var(--g)">${n}/${T.qs.length}</div><div class="stars big">${STAR(R.stars)}</div>
      ${R.levelUp ? `<div class="levelup">🎉 ${esc(W.cheer(S))} <b>${esc(R.levelUp)}</b> seviyesinin kapısı açıldı.<br><button class="btn alt sharebtn" data-share="level">Paylaş</button></div>` : ''}<p>${R.stars ? esc(W.cheer(S)) + ' Ders geçildi. +' + XP.lesson + ' puan.' + (R.nextL && !R.levelUp ? ' Sıradaki ders açıldı.' : '') : 'Geçmek için %' + PASS * 100 + ' gerekli. Kelimeleri bir kez daha dinleyip tekrar deneyin.'}</p>
      <div class="btns" style="justify-content:center">${R.stars && R.nextL ? `<button class="btn" data-lesson="${esc(R.nextL.id)}">Sıradaki: ${esc(R.nextL.title)}</button>` : `<button class="btn" data-again>Tekrar dene</button>`}<button class="btn alt" data-go="dersler">Dersler</button></div></div>`;
    return `<h1>${esc(T.title)} bitti</h1><div class="card q"><div style="font-size:52px;font-weight:800;color:var(--g)">${n}/${T.qs.length}</div><p>${n === T.qs.length ? 'Mükemmel!' : n >= T.qs.length * 0.7 ? 'Çok iyi gidiyorsunuz.' : T.src === 'words' ? 'Yanlışlar tekrar listesine eklendi.' : 'Cümleleri bir kez daha dinleyip tekrar deneyin.'}</p>
    <div class="btns" style="justify-content:center"><button class="btn" data-again>Yeniden</button><button class="btn alt" data-go="${esc(T.from)}">${T.from === 'home' ? 'Ana sayfa' : 'Alıştırmalar'}</button>${T.src === 'words' && c.review.length ? '<button class="btn alt" data-go="test" data-mode="wrong">Bugünün tekrarı</button>' : ''}</div></div>`;
  }
  const Q = T.qs[T.i], src = Q.src || T.src, get = id => c.item(src, id), it = get(Q.id), v = say(it, S), sent = src === 'sentences';
  const big = `<button class="ib" style="width:84px;height:84px;margin:10px auto" data-say="${esc(v.ar)}" aria-label="Dinle">${I.spk}</button>`;
  const trBig = `<div style="font-size:${sent ? 24 : 30}px;font-weight:800">${esc(it.tr)}</div>`;
  const prompt = {
    'ar-tr': `<div class="ar">${esc(v.ar)}</div><div class="tl">${esc(v.tl)}</div><p class="muted">Anlamı nedir?</p>`,
    'listen-tr': `${big}<p class="muted">Dinleyin. Duyduğunuz kelimenin anlamı nedir?</p>`,
    'sent-listen': `${big}<div><button class="btn alt" data-slow="${esc(v.ar)}">Yavaş dinle</button></div><p class="muted">Dinleyin. Cümlenin anlamı nedir?</p>`,
    'tr-ar': `${trBig}<p class="muted">Arapçası hangisi?</p>`,
    'sent-tr-ar': `${trBig}<p class="muted">Arapçası hangisi?</p>`,
    'img-ar': `<div class="pic big" aria-label="Resim">${esc(it.img || '')}</div><p class="muted">Bu nedir? Arapçası hangisi?</p>`,
    'write': `${it.img ? `<div class="pic big" aria-hidden="true">${esc(it.img)}</div>` : ''}${trBig}<p class="muted">Arapçasını yazın (${esc(STYLES[S.style])})</p>`
  }[Q.kind];
  let body;
  if (Q.kind === 'write') {
    body = `<input id="typed" class="ar typed" dir="rtl" inputmode="none" autocomplete="off" spellcheck="false" value="${esc(T.typed || '')}" aria-label="Arapça cevap" ${T.picked != null ? 'readonly' : ''}>`
      + (T.picked == null ? `<div class="kbd ar" dir="rtl">${KEYS.map(r => `<div>${r.split(' ').map(k => `<button data-key="${k}">${k}</button>`).join('')}</div>`).join('')}<div><button class="wide" data-key=" " aria-label="Boşluk">boşluk</button><button data-key="⌫" aria-label="Sil">⌫</button></div></div>
      <div class="btns" style="justify-content:center"><button class="btn" data-check>Kontrol et</button><button class="btn alt" data-check="skip">Bilmiyorum</button></div>`
        : `<p class="${T.picked === 'bad' ? 'err' : ''}" style="font-weight:700">${T.picked === 'ok' ? 'Doğru!' : T.picked === 'near' ? 'Neredeyse doğru, bir harf farklı.' : 'Doğrusu:'}</p>`);
  } else {
    const cls = o => T.picked == null ? '' : o === Q.id ? 'ok' : o === T.picked ? 'bad' : '';
    body = `<div class="opts">${Q.options.map(o => `<button data-ans="${esc(o)}" ${T.picked != null ? 'disabled' : ''} class="${cls(o)}">${arOpt(Q.kind) ? `<span class="ar" style="font-size:${sent ? 20 : 24}px">${esc(say(get(o), S).ar)}</span>` : esc(get(o).tr)}</button>`).join('')}${T.placement && T.picked == null ? '<button data-ans="?" class="idk">Bilmiyorum</button>' : ''}</div>`;
  }
  const after = T.picked == null ? '' : `<div class="card row answer"><div class="grow"><div class="ar">${esc(v.ar)}</div><div class="tl">${esc(v.tl)}</div><div class="tr">${esc(it.tr)}</div></div><button class="ib ghost" data-say="${esc(v.ar)}" aria-label="Dinle">${I.spk}</button></div>
  <div class="btns" style="justify-content:center"><button class="btn" data-next>Devam</button></div>`;
  return `${T.placement ? '' : backBtn(parentOf('test', T))}<h1>${esc(T.title)}</h1><div class="muted">Soru ${T.i + 1} / ${T.qs.length} · ${T.ok} doğru</div><div class="bar"><i style="width:${T.i / T.qs.length * 100}%"></i></div>
  <div class="card q">${prompt}${body}${after}</div>`;
}

export function alistirma(c) {
  const { S, ui, data } = c, cats = ['Tümü', ...new Set(data.words.filter(w => c.open.words.has(w.id)).map(w => w.cat))], ns = c.open.sentences.size;
  const card = k => `<button class="mode" data-ex="${k}"><b>${esc(KINDS[k].title)}</b><small>${esc(KINDS[k].hint)}</small></button>`;
  return `${c.yeniGiris ? subnav('alistirma') : ''}<h1>Pratik</h1>${resume(c)}<p class="muted" style="margin-top:-6px">Her turda 10 soru, yalnızca açtığınız derslerden. Yanlış yaptığınız kelimeler tekrar listesine eklenir.</p>
  <h2>Kelimeler</h2><div class="chips">${cats.map(x => `<button data-xcat="${esc(x)}" aria-pressed="${x === ui.xcat}">${esc(x)}</button>`).join('')}</div>
  <div class="modes">${['listen-tr', 'tr-ar', 'ar-tr', 'img-ar', 'write'].map(card).join('')}<button class="mode" data-ex="mixed"><b>Karışık</b><small>Hepsinden birer soru.</small></button></div>
  <h2>Yaz-boz tahtası</h2><div class="modes"><button class="mode" data-go="tahta"><b>✏️ Yaz-boz tahtası</b><small>Harfleri ve kelimeleri parmağınızla yazın, boyayın, silin.</small></button></div>
  <h2>Oyunlar</h2>${W.gameOpen(S) ? '<div class="modes"><button class="mode" data-game><b>🎮 Eşleştirme</b><small>Arapça ile Türkçesini en hızlı şekilde eşleştirin.</small></button></div>'
    : `<div class="mode" style="opacity:.6"><b>🔒 Eşleştirme oyunu</b><small>${W.GAME_UNLOCK} ders geçince açılır (${Object.values(S.lessons).filter(l => l.stars > 0).length}/${W.GAME_UNLOCK}).</small></div>`}
  <div class="modes" style="margin-top:8px">${HZL.GAMES.map(g => HZL.isOpen(S, g) ? `<button class="mode" data-hzl="${g.id}"><b>${g.icon} ${esc(g.title)}</b><small>${esc(g.hint)}${S.hiz && S.hiz[g.id] ? ` · Rekor: ${S.hiz[g.id].best}` : ''}</small></button>`
    : `<div class="mode" style="opacity:.6"><b>🔒 ${esc(g.title)}</b><small>Ödül: ${g.unlock} ders geçince açılır (${HZL.left(S, g)} ders kaldı).</small></div>`).join('')}</div>
  <h2>Cümleler</h2>${ns ? `<div class="modes">${['sent-listen', 'sent-tr-ar'].map(card).join('')}</div>` : '<p class="muted">🔒 Cümle alıştırmaları ilk cümle dersiyle açılır.</p>'}`;
}

export function cevir(c) {
  const { S, ui, data } = c, r = search(ui.tq, data), q = ui.tq.trim(), today = dayKey();
  const goalMet = xpOn(S, today) >= S.goal, left = W.peeksLeft(S, today, goalMet);
  const isOpen = (x, isWord) => (isWord ? c.open.words : c.open.sentences).has(x.id) || W.peeked(S, x.id, today);
  const lockedRow = (x, isWord) => { const l = lessonOf(data.course, x.id), n = l ? data.course.lessons.indexOf(l) + 1 : 0;
    return `<div class="card word row lockrow">${isWord ? `<div class="pic" aria-hidden="true">🔒</div>` : ''}<div class="grow"><div class="tr" style="font-size:17px">${esc(x.tr)}</div><div class="muted" style="font-size:14px">${l ? `${n}. derste (${esc(l.title)}) sizi bekliyor` : 'Derslerde sizi bekliyor'}</div></div>`
    + (left ? `<button class="btn alt" data-peek="${esc(x.id)}">Göster</button>` : '') + '</div>'; };
  const row = (x, isWord) => { if (!isOpen(x, isWord)) return lockedRow(x, isWord); const v = say(x, S); return `<div class="card word row">${isWord ? pic(x.img) : ''}<div class="grow"><div class="ar"${isWord ? '' : ' style="font-size:22px"'}>${esc(v.ar)}</div><div class="tl">${esc(v.tl)}</div><div class="tr">${esc(x.tr)}${x.topic ? ' <span class="muted">· ' + esc(x.topic) + '</span>' : ''}</div></div>`
    + `<button class="ib ghost" data-say="${esc(v.ar)}" aria-label="Dinle">${I.spk}</button></div>`; };
  const ex = ['su', 'teşekkür ederim', 'ne kadar', 'hastane', 'kahve'];
  return `<h1>Çevir</h1>
  <div class="modes" style="margin-bottom:12px">${(() => { const n = (S.defter || []).length, dn = DF.due(S, today).length; return `<button class="mode" data-go="defter"><b>📒 Defterim${n ? ' (' + n + ')' : ''}</b><small>${dn ? dn + ' cümle bugün tekrar bekliyor.' : n ? 'Kaydettiğiniz cümleler ve tekrarları.' : 'Konuşarak çevir\'de bir çeviriyi “Defterime ekle” ile kaydedin, sonra tekrar edin.'}</small></button>`; })()}<button class="mode" data-go="dinle"><b>🎙️ Konuşarak çevir</b><small>Türkçe, Arapça ya da İngilizce konuşun ya da yazın; telefon çevirip sesli okusun. Karşılıklı konuşma modu da var.</small></button></div>
  <p class="muted">Uygulamadaki kelime ve cümlelerde arayın: Türkçe bir kelime ya da cümle yazın, Arapçasını ve okunuşunu görün, dinleyin. Arapça da yazabilirsiniz.</p>
  <input type="search" id="tq" placeholder="Örn: su, teşekkür ederim" value="${esc(ui.tq)}" aria-label="Çevrilecek metin">
  ${!q ? `<div class="chips" style="margin-top:10px">${ex.map(x => `<button data-tq="${esc(x)}">${esc(x)}</button>`).join('')}</div>`
    : r.words.length + r.sentences.length === 0 ? `<div class="card"><p style="margin:0"><b>“${esc(q)}”</b> için kayıtlı bir karşılık bulunamadı.</p><p class="muted">Şimdilik uygulamadaki ${data.words.length} kelime ve ${data.topics.reduce((n, t) => n + t.items.length, 0)} cümle içinde arıyoruz. Daha kısa ya da farklı bir kelime deneyin. Serbest çeviri ileride yapay zekâ öğretmenle gelecek.</p></div>`
      : `<p class="muted" style="margin:8px 0 0">${left ? `Henüz açmadığınız kelimelere bugün <b>${left}</b> kez bakabilirsiniz.` : `Bugünkü bakma hakkınız bitti.${goalMet ? '' : ' Günlük hedefi tutturursanız +' + W.GOAL_PEEKS + ' hak.'} Açtığınız dersler her zaman görünür.`}</p>`
      + (r.words.length ? `<h2>Kelimeler</h2>${r.words.map(w => row(w, true)).join('')}` : '') + (r.sentences.length ? `<h2>Cümleler</h2>${r.sentences.map(s => row(s, false)).join('')}` : '')}`;
}

const soon = (icon, t, d) => `<div class="mode soon"><b>${icon} ${t}</b><small>${d}</small><span class="tag">Yakında</span></div>`;
export function rehber(c) {
  const { S } = c, on = S.alarms.filter(a => a.on).length;
  const html = `<h1>Rehber</h1><p class="muted" style="margin-top:-6px">Derslerin dışında işinize yarayacak bilgiler ve araçlar.</p>
  <div class="modes"><button class="mode" data-go="hatirlat"><b>⏰ Hatırlatmalar ve alarmlar</b><small>${S.remind.on ? 'Çalışma hatırlatması her gün ' + esc(S.remind.time) : 'Çalışma hatırlatması kapalı'}${on ? ' · ' + on + ' alarm açık' : ''}</small></button>
  <button class="mode" data-go="vakit"><b>🕌 Namaz vakitleri</b><small>${vakitLine(c)}</small></button>
  <button class="mode" data-go="kible"><b>🧭 Kıble yönü</b><small>${(() => { const ct = S.city && P.city(c.data.cities, S.city); return ct ? esc(ct.name) + ' için kıble ' + Math.round(KB.bearing(ct.lat, ct.lon)) + '° · pusula ile bulun' : 'Şehrinizi seçin, pusula ile kıbleyi bulun.'; })()}</small></button>
  <button class="mode" data-go="umre"><b>🕋 Umre ve Hac</b><small>Adım adım umre ve hac rehberi, hazırlık listesi, yolculukta lazım olacak cümleler, Benim kartım.</small></button>
  <button class="mode" data-go="zekat"><b>💰 Zekât ve fitre</b><small>Kimler verir, kimlere verilir, zekât hesaplama.</small></button>
  <button class="mode" data-go="sureler"><b>📖 Sureler</b><small>${(() => { const n = E.due(S, dayKey()).filter(x => typeof x === 'number').length; return n ? n + ' sure bugün tekrar bekliyor' : 'Kelime kelime anlam ve ezber yöntemleri.'; })()}</small></button>
  <button class="mode" data-go="namaz"><b>🧎 Namaz nasıl kılınır?</b><small>Dört mezhebe göre adım adım: sabah, akşam ve dört rekâtlı namazlar.</small></button>
  <button class="mode" data-go="hatim"><b>📗 Hatim planı</b><small>${HT.active(S) ? `${HT.doneCount(S)} / 30 cüz okundu.` : 'Kur’an’ı kaç günde bitireceğinizi seçin, okuduğunuz cüzleri işaretleyin.'}</small></button>
  <button class="mode" data-go="kaza"><b>📋 Kaza takibi</b><small>${(() => { const n = KZ.toplam(S), o = KZ.get(S).oruc; return n || o ? `${n ? n + ' kaza namazı' : ''}${n && o ? ', ' : ''}${o ? o + ' gün kaza orucu' : ''} kaldı.` : 'Kaza namazı sayacı, Ramazan oruç takvimi ve kaza orucu.'; })()}</small></button>
  <button class="mode" data-go="anlam"><b>💬 Namazda ne diyorum?</b><small>Namazda söylenen sözler kelime kelime: her Arapça kelimenin anlamı.</small></button>
  <button class="mode" data-go="muezzin"><b>📢 Müezzinlik</b><small>Ezan, kamet ve namazdan sonra tesbihat, adım adım.</small></button>
  <button class="mode" data-go="etkinlik"><b>🎨 El işi ve etkinlik</b><small>Fener, Kâbe maketi, tesbih, iyilik kavanozu… Adım adım, her birinde bir Arapça kelime.</small></button>
  <button class="mode" data-go="esma"><b>✨ Esmâ-ül Hüsnâ</b><small>Allah'ın 99 güzel ismi: Arapçası, okunuşu ve anlamı.</small></button>
  <button class="mode" data-go="zikir"><b>📿 Zikirmatik</b><small>${(() => { const n = ZK.bugun(S, dayKey()); return n ? `Bugün ${ZK.sayi(n)} zikir.` : 'Dijital tesbih: 33, 99, 100 ya da serbest; sayılar kaybolmaz.'; })()}</small></button>
  <button class="mode" data-go="imsakiye"><b>🌙 İmsakiye</b><small>Ramazan’ın gün gün vakit çizelgesi, iftar ve sahur sayacı.</small></button>
  <button class="mode" data-go="hadis"><b>📜 Kırk Hadis</b><small>${(() => { const k = c.data.hadis && HD.counts(S, c.data.hadis.items); return k && k.oku ? `${k.oku} / ${k.total} okundu, ${k.ezb} ezberlendi.` : 'İmam Nevevî’nin Kırk Hadis’i: Arapçası ve Türkçesi, ezber takibi.'; })()}</small></button>
  <button class="mode" data-go="dualar"><b>🤲 Dualar</b><small>Namaz duaları, kunut, tesbihat, hatim duası, yemek, yolculuk ve daha fazlası.</small></button>
  <button class="mode" data-go="dini"><b>🌙 Dini eğitim</b><small>Bilgi yarışması, doğru mu yanlış mı, bulmaca ve sıralama.</small></button></div>`;
  return c.yeniGiris ? rehberGrup(c, html) : html;
}

/* ---------- Rehber konu sekmeleri ve sık kullanılanlar (yalnızca Deneme uygulaması) ---------- */
export const REHBER_GRUP = [['namaz', '🕌 Namaz', ['vakit', 'kible', 'namaz', 'anlam', 'muezzin', 'kaza']], ['kuran', "📖 Kur'an", ['sureler', 'hatim']],
  ['dua', '🤲 Dua ve zikir', ['dualar', 'zikir', 'esma', 'hadis']], ['ramazan', '🌙 Ramazan ve Hac', ['imsakiye', 'umre', 'zekat']], ['aile', '👨‍👩‍👧 Aile', ['dini', 'etkinlik']]];
export const REHBER_IDS = REHBER_GRUP.flatMap(g => g[2]);
/** En çok açılan 4 bölüm (en az 2 kez açılmış olanlar). */
export const sikKullanilan = S => Object.entries(S.rsay || {}).filter(([k, n]) => REHBER_IDS.includes(k) && n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
function rehberGrup(c, html) {
  const btn = Object.fromEntries((html.match(/<button class="mode" data-go="[a-z]+">[\s\S]*?<\/button>/g) || []).map(b => [b.match(/data-go="([a-z]+)"/)[1], b]));
  const ad = id => ((btn[id] || '').match(/<b>([^<]*)<\/b>/) || [, id])[1];
  // Kur'an'ın artık kendi alt sekmesi var: Rehber'de Kur'an grubu ve sureler/hatim kısayolu gösterilmez.
  const GR = REHBER_GRUP.filter(x => x[0] !== 'kuran'), fav = sikKullanilan(c.S).filter(id => !KURAN_SAYFA.includes(id)), g = GR.find(x => x[0] === c.ui.rg) || GR[0];
  const favHtml = fav.length ? `<h2 style="margin-bottom:6px">⭐ Sık kullandıklarım</h2><div class="rfav">${fav.map(id => { const [ic, ...t] = ad(id).split(' '); return `<button class="rfb" data-go="${id}"><span>${ic}</span><b>${esc(t.join(' '))}</b></button>`; }).join('')}</div>` : '';
  return `<h1>Rehber</h1><p class="muted" style="margin-top:-6px">Derslerin dışında işinize yarayacak bilgiler ve araçlar.</p>
  ${favHtml}<h2 style="margin-bottom:6px">📂 Bölümler</h2><div class="rgc rgk">${GR.map(([k, t]) => `<button data-rg="${k}" aria-pressed="${k === g[0]}">${t}</button>`).join('')}</div>
  <div class="modes">${g[2].map(id => btn[id] || '').join('')}</div>
  <div class="btns" style="justify-content:center">${(btn.hatirlat || '').replace('class="mode"', 'class="btn alt"').replace(/<small>[\s\S]*?<\/small>/, '')}</div>`;
}

/** Deneme: ana sayfayı düzenleme (aynı sayfa, düzenleme kipinde). Taslak ui.ad'de; Kaydet'e kadar hiçbir şey saklanmaz. */
function anaDuzenle(c) {
  const t = c.ui.ad, E = AS.eklenebilir(t), tekK = t.on.filter(AS.kisayolMu).length <= 1;
  const bilgi = id => AS.BOLUM[id] ? AS.BOLUM[id][1] : 'Kısayol';
  const satir = (id, i) => `<div class="adi${AS.kilitli(id) ? ' kilit' : ''}" data-adid="${id}"><span class="adt" aria-label="Sürükleyerek taşı" title="Sürükleyerek taşı">☰</span>
    <div class="grow"><b>${esc(AS.ad(id))}</b>${t.yeni.includes(id) ? ' <span class="ybadge">Yeni</span>' : ''}<small>${esc(bilgi(id))}${AS.kilitli(id) ? ' · kaldırılamaz' : ''}</small></div>
    <span class="adud"><button class="adb" data-ady="up" data-adid="${id}" aria-label="Yukarı taşı" ${i === 0 ? 'disabled' : ''}>▲</button><button class="adb" data-ady="down" data-adid="${id}" aria-label="Aşağı taşı" ${i === t.on.length - 1 ? 'disabled' : ''}>▼</button></span>
    <button class="adb adx" data-ady="del" data-adid="${id}" aria-label="Kaldır" ${AS.kilitli(id) || (AS.kisayolMu(id) && tekK) ? 'disabled' : ''}>✕</button></div>`;
  const ekleBtn = id => `<button class="adk" data-ady="add" data-adid="${id}">➕ ${esc(AS.ad(id))}</button>`;
  return `<h1>Ana sayfayı düzenle</h1><p class="muted" style="margin-top:-6px">☰ işaretinden tutup sürükleyin ya da ▲ ▼ ile sıralayın. ✕ ile kaldırın; kaldırdıklarınızı aşağıdan geri ekleyebilirsiniz. Başka sayfalardaki bir düğmeye <b>basılı tutarak</b> da ana sayfaya kısayol ekleyebilirsiniz.</p>
  ${t.hata ? `<p class="err" role="alert">${esc(t.hata)}</p>` : ''}
  <div class="adl" data-noswipe>${t.on.map(satir).join('')}</div>
  ${E.kaldirilan.length ? `<h2>Kaldırılanlar</h2><div class="adkl">${E.kaldirilan.map(ekleBtn).join('')}</div>` : ''}
  <h2>Kısayol ekle</h2><div class="adkl">${E.kisayol.map(ekleBtn).join('') || '<span class="muted">Bütün kısayollar ana sayfada.</span>'}</div>
  <div class="btns" style="justify-content:center;margin-top:14px"><button class="btn alt" data-ady="reset">↺ Varsayılana dön</button></div>
  ${c.ui.adOnay ? `<div class="card welcome" role="alertdialog"><b>Ana sayfa ilk haline dönsün mü?</b><p class="muted" style="margin:6px 0">Bölümler ilk sıralarına döner, kaldırdıklarınız geri gelir, sonradan eklediğiniz kısayollar çıkar.</p><div class="btns" style="margin-top:0"><button class="btn" data-ady="resetok">Evet, varsayılana dön</button><button class="btn alt" data-ady="resetno">Hayır</button></div></div>` : ''}
  <div class="adbar"><button class="btn" data-ady="save">✓ Kaydet</button><button class="btn alt" data-ady="cancel">Vazgeç</button></div>`;
}

/** Ana sayfa: kısa sureler şeridi (yalnızca Deneme uygulaması). Ezberlenenlerde ✓. */
export const KISA = [1, 103, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114];
function kisaSureler(c) {
  const su = c.data.sureler; if (!su) return '';
  const L = KISA.map(n => su.surahs.find(x => x.n === n)).filter(Boolean);
  return `<div class="ksr"><div class="row ksb"><b class="grow">📖 Kısa sureler</b><small class="muted ksip">${L.length} sure · kaydırın ⟶</small></div><div class="ksw"><div class="chips ksl">${L.map(x => { const h = E.st(c.S, x.n); return `<button data-sure="${x.n}">${esc(x.tr)}${h && h.s === 'done' ? ' ✓' : ''}</button>`; }).join('')}<button data-go="sureler">Tüm sureler ›</button></div><button class="ksok" data-ksok aria-label="Diğer sureleri göster">›</button></div></div>`;
}

/** Yakındaki camiler: telefonun harita uygulamasında "cami" araması (uygulama konum izni istemez). */
export const CAMI_URL = () => NATIVE ? 'geo:0,0?q=cami' : 'https://www.google.com/maps/search/cami';
const vakitLine = c => { const ct = c.S.city && P.city(c.data.cities, c.S.city); if (!ct) return 'Şehrinizi seçin, internetsiz görün.'; const s = P.status(ct); return esc(ct.name) + ' · ' + (s.next ? s.next.label + ' ' + P.hm(ct, s.next.at) : ''); };

export function vakit(c) {
  const { S, data } = c, ct = S.city && P.city(data.cities, S.city);
  const sel = `<label for="citySel" class="muted">Şehir</label><select id="citySel"><option value="">Şehir seçin</option>${data.cities.map(x => `<option value="${x[0]}" ${S.city === x[0] ? 'selected' : ''}>${esc(x[1])}</option>`).join('')}</select>`;
  let body = '<p class="muted">Vakitleri görmek için şehrinizi seçin.</p>';
  if (ct) {
    const s = P.status(ct), tm = P.day(ct, new Date(), 1);
    const date = new Date().toLocaleDateString('tr-TR', { timeZone: ct.tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    body = `<div class="card vnext"><div class="muted">${esc(date)}${c.yeniGiris && P.tarih(ct).hicri ? ' · 🌙 ' + esc(P.tarih(ct).hicri) : ''}</div>${s.next ? `<div>Sıradaki vakit: <b>${s.next.label}</b> ${P.hm(ct, s.next.at)}</div><div class="vleft" id="vleft">${P.leftText(s.left)} kaldı</div>` : ''}</div>
    <div class="vtimes">${s.today.map(v => `<div class="${s.cur && s.cur.k === v.k ? 'now' : ''}"><small>${v.label}</small><b>${P.hm(ct, v.at)}</b></div>`).join('')}</div>
    <p class="muted" style="margin-top:12px">Yarın: ${tm.map(v => v.label + ' ' + P.hm(ct, v.at)).join(' · ')}</p>${c.yeniGiris ? kerahatKart(c, ct) + vakitBilKart(c) : ''}`;
  }
  return `<button class="btn alt" data-go="rehber">‹ Rehber</button><h1>Namaz vakitleri</h1>${sel}${body}
  <div class="card" style="margin-top:12px"><a class="btn" id="camiler" style="text-decoration:none" href="${esc(CAMI_URL())}"${NATIVE ? "" : " target=\"_blank\" rel=\"noopener\""}>🕌 Yakındaki camiler</a>
  <p class="muted" style="font-size:14px;margin:8px 0 0">Telefonunuzun harita uygulamasında yakındaki camiler açılır; uzaklığı ve yol tarifini orada görürsünüz. Uygulama konumunuzu almaz.</p></div>
  <p class="muted" style="font-size:14px">Vakitler internetsiz, Diyanet'in kullandığı yöntemle il merkezi için hesaplanır. İlçenizde ve Diyanet'in yayımladığı takvimde 1-2 dakika fark olabilir; ihtiyat için resmî takvimi esas alın.</p>`;
}

/** Kerahat vakitleri (deneme): bugünün üç aralığı, şu an içindeyse vurgulu. */
function kerahatKart(c, ct) {
  const K = c.data.kerahat; if (!K) return '';
  const now = new Date(), L = VB.kerahat(ct, K, now);
  return `<div class="card krh"><b>⚠️ Kerahat vakitleri</b><p class="muted" style="margin:4px 0 8px;font-size:14px">${esc(K.genel)}</p>
  ${L.map(a => { const on = now >= a.bas && now < a.son; return `<div class="krhr${on ? ' on' : ''}"><div class="row"><b class="grow">${esc(a.ad)}${on ? ' · şu an' : ''}</b><b>${P.hm(ct, a.bas)} – ${P.hm(ct, a.son)}</b></div><small class="muted">${esc(a.aciklama)}</small></div>`; }).join('')}
  ${K.reviewed ? '' : `<p class="muted" style="font-size:13px;margin:8px 0 0">ℹ️ ${esc(K.note)}</p>`}</div>`;
}
/** Vakit bildirimi ayarı (deneme): her vakit ayrı açılır; isteğe bağlı birkaç dakika önce. */
function vakitBilKart(c) {
  const vb = c.S.vb || { on: {}, once: 0 };
  return `<div class="card"><b>🔔 Vakit bildirimi</b><p class="muted" style="margin:4px 0 8px;font-size:14px">Seçtiğiniz vakit girince telefonun normal bildirim sesiyle haber verilir. İnternet gerekmez.</p>
  <div class="chips wrap">${P.NAMES.map(([k, l]) => `<button data-vbk="${k}" aria-pressed="${!!vb.on[k]}">${vb.on[k] ? '🔔' : '🔕'} ${esc(l)}</button>`).join('')}</div>
  <p class="muted" style="margin:10px 0 6px">Ne zaman?</p><div class="seg">${VB.ONCE.map(n => `<button data-vbo="${n}" aria-pressed="${(+vb.once || 0) === n}">${n ? n + ' dk önce' : 'Vakit girince'}</button>`).join('')}</div>
  <div class="chips wrap" style="margin-top:12px"><button data-vbc="${vb.cami ? 0 : 1}" aria-pressed="${!!vb.cami}">${vb.cami ? '✅' : '⬜'} 🚶 Camiye yürümeyi hatırlat</button></div><small class="muted">Açıkken bildirime kısa bir hadis eklenir.</small>
  ${vb.cami ? `<div class="krhr" style="margin-top:8px">${VB.CAMI.hadisler.map(([t, k]) => `<p style="margin:4px 0">“${esc(t)}”<br><small class="muted">${esc(k)}</small></p>`).join('')}<small class="muted">ℹ️ Hadis metinleri kontrol aşamasındadır.</small></div>` : ''}
  ${c.notifPerm === false ? '<p class="muted" style="font-size:14px;margin:8px 0 0">Bildirim izni kapalı. Telefon Ayarlar > Uygulamalar > Arapça Öğretmenim > Bildirimler bölümünden açın.</p>' : ''}</div>`;
}

/** Ana sayfa: son 7 günün özeti (yalnızca Deneme uygulaması). Dokununca haftalık rapor açılır. */
export function haftaSay(S, today) {
  const h = HF.summary(S, today), zg = (S.zikir && S.zikir.gun) || {};
  let zikir = 0; for (let i = 0; i < 7; i++) zikir += zg[addDays(today, -i)] || 0;
  return { gun: h.days, kelime: h.words, ders: h.lessons, zikir, cuz: h.cuz };
}
function haftaOzet(c) {
  const h = haftaSay(c.S, dayKey());
  const L = [[h.gun, 'gün çalıştınız', '📅'], [h.kelime, 'yeni kelime', '🔤'], [h.zikir, 'zikir', '📿'], [h.cuz, 'cüz okundu', '📗']].filter((x, i) => i < 2 || x[0]);
  return `<button class="card hfoz" data-go="rapor"><b>📊 Son 7 gün</b><span class="hfl">${L.map(([n, t, i]) => `<span><i>${i}</i><b>${ZK.sayi ? ZK.sayi(n) : n}</b><small>${t}</small></span>`).join('')}</span><small class="muted">Haftalık raporu aç ›</small></button>`;
}

/** Ayarlar > Destek (yalnızca Deneme uygulaması). */
export const DESTEK_MAIL = 'arapcaogretmenim.destek@gmail.com';
function destekKart() {
  const r = (k, ic, t, a) => `<button class="drow" data-destek="${k}"><span aria-hidden="true">${ic}</span><span><b>${t}</b><small>${a}</small></span></button>`;
  return `<h2 id="destek">Destek</h2><div class="card dstk">
  ${r('sorun', '💬', 'Sorun bildir', 'Bir şey yanlış çalışıyorsa bize yazın. Hata kaydı e-postaya kendiliğinden eklenir.')}
  <a class="drow" href="mailto:${DESTEK_MAIL}"><span aria-hidden="true">✉️</span><span><b>İletişim</b><small>${DESTEK_MAIL}</small></span></a>
  ${r('kilavuz', '🧭', 'Kısa kılavuzu göster', 'Uygulamayı ana sayfada adım adım tanıtır.')}
  ${r('paylas', '📤', 'Uygulamayı paylaş', 'Sevdiklerinize Arapça Öğretmenim’i gönderin.')}
  ${r('hakkinda', 'ℹ️', 'Hakkında', 'Kaynaklar, lisanslar, sürüm ' + esc(APP_VERSION))}</div>`;
}

/** Zekât hesap sonucu (yazarken yalnızca bu kısım yenilenir). */
export function zekatRes(S) {
  const r = Z.calc(S.zk || {});
  if (!r.price) return '<p class="muted">Hesap için önce has (24 ayar) gram altın fiyatını yazın; nisap onunla hesaplanır.</p>';
  return `${r.goldTl ? `<div class="row"><span class="grow">Altınlarınızın değeri</span><b>${Z.tl(r.goldTl)}</b></div>` : ''}
  ${r.tahmini.length ? `<p class="muted" style="font-size:13px;margin:2px 0 6px">⚠️ Fiyatını yazmadığınız cinsler has altın fiyatından tahmin edildi: ${esc(r.tahmini.join(', '))}. Kuyumcunun söylediği fiyatı yazarsanız hesap daha doğru olur.</p>` : ''}
  <div class="row"><span class="grow">Toplam varlık</span><b>${Z.tl(r.total)}</b></div>
  <div class="row"><span class="grow">Borçlar düşülünce</span><b>${Z.tl(r.net)}</b></div>
  <div class="row"><span class="grow">Nisap (${Z.NISAP_GR.toLocaleString("tr-TR")} gr altın)</span><b>${Z.tl(r.nisap)}</b></div>
  <div class="zres ${r.due ? 'ok' : ''}">${r.due ? `Verilecek zekât<br><b>${Z.tl(r.amount)}</b><small>Net varlığınızın kırkta biri</small>` : 'Varlığınız nisap miktarının altında; zekât düşmüyor.'}</div>`;
}

export function zekat(c) {
  const { S, ui, data } = c, d = data.zekat, tab = ui.zk || 'bilgi', v = S.zk || {};
  const head = `<button class="btn alt" data-go="rehber">‹ Rehber</button><h1>Zekât ve fitre</h1>
  <div class="seg"><button data-zk="bilgi" aria-pressed="${tab === 'bilgi'}">Bilgiler</button><button data-zk="hesap" aria-pressed="${tab === 'hesap'}">Zekât hesapla</button></div>`;
  if (!d) return head + '<p class="err">Bilgiler yüklenemedi.</p>';
  const warn = d.reviewed ? '' : '<p class="muted" style="font-size:14px">ℹ️ Bu bölümün metinleri kontrol aşamasındadır.</p>';
  if (tab === 'bilgi') return head + warn + d.sections.map((s, i) => `<details class="card info"${i === 0 ? ' open' : ''}><summary><b>${esc(s.icon)} ${esc(s.title)}</b></summary><ul>${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('');
  const f = (k, label, hint = '') => `<label class="zf"><span>${label}${hint ? `<small>${hint}</small>` : ''}</span><input inputmode="decimal" data-zf="${k}" value="${esc(v[k] || '')}" placeholder="0"></label>`;
  const pr = Z.num(v.price), est = t => pr ? '≈ ' + Math.round(Z.tahmin(t, pr)).toLocaleString('tr-TR') : 'Fiyat';
  const gold = t => `<div class="zg"><b>${esc(t.ad)}</b><label><small>Kaç ${t.birim}?</small><input inputmode="decimal" data-zf="${t.k}" value="${esc(v[t.k] || '')}" placeholder="0" aria-label="${esc(t.ad)}: kaç ${t.birim}"></label>
    <label><small>1 ${t.birim} fiyatı (TL)</small><input inputmode="decimal" data-zf="${t.pk}" value="${esc(v[t.pk] || '')}" placeholder="${t.pk === 'price' ? '0' : est(t)}" data-zest="${t.pk === 'price' ? '' : t.k}" aria-label="${esc(t.ad)}: 1 ${t.birim} fiyatı"></label></div>`;
  return head + warn + `<h2>Altın</h2><p class="muted" style="font-size:14px;margin-top:-6px">Her cinsin fiyatı farklıdır (ayar, işçilik). Güncel alış fiyatlarını kuyumcudan ya da bankadan öğrenip her birine ayrı yazın. Has altın fiyatı nisap için gereklidir; boş bıraktığınız fiyatlar ondan tahmin edilir.</p>
  <div class="card">${Z.TURLER.map(gold).join('')}</div>
  <h2>Para ve diğer varlıklar</h2><div class="card">${f('cash', 'Nakit ve bankadaki para (TL)')}${f('fx', 'Döviz (TL karşılığı)')}${f('trade', 'Ticaret malları (TL)', 'Satmak için alınmış mallar')}${f('recv', 'Alacaklar (TL)', 'Geri alınması beklenen')}</div>
  <h2>Borçlar</h2><div class="card">${f('debt', 'Ödenmesi gereken borçlar (TL)')}</div>
  <h2>Sonuç</h2><div class="card" id="zkRes">${zekatRes(S)}</div>
  <p class="muted" style="font-size:14px">Ev, kullanılan araç ve ev eşyası zekâta dahil değildir. Hesap; altın, para, döviz ve ticaret malları içindir. Girdiğiniz değerler yalnızca bu telefonda saklanır. Emin olmadığınız durumlarda müftülüğe danışın.</p>
  <div class="btns"><button class="btn alt" id="zkClear">Değerleri temizle</button></div>`;
}

/** "Benim kartım" alanları: [anahtar, Türkçe, Arapça etiket, örnek] */
export const CARD = [['name', 'Adınız soyadınız', 'الاسم', 'Ahmet Yılmaz'], ['hotel', 'Otel adı', 'الفندق', 'Otelin adı'], ['room', 'Oda numarası', 'رقم الغرفة', '512'],
  ['group', 'Kafile / firma', 'المجموعة', 'Firma adı'], ['guide', 'Kafile görevlisinin telefonu', 'هاتف المرشد', '+966 ...'], ['home', 'Türkiye\'deki yakınınızın telefonu', 'هاتف للتواصل في تركيا', '+90 ...'],
  ['health', 'Sağlık notu (isteğe bağlı)', 'ملاحظة صحية', 'Ör. şeker hastasıyım']];
export const cardHtml = S => `<div class="ar" style="font-size:26px;text-align:center">أنا من تركيا. لا أتكلم العربية. من فضلك ساعدني.</div><p style="text-align:center;margin:4px 0 14px">Türkiye'denim. Arapça bilmiyorum. Lütfen bana yardım edin.</p>`
  + CARD.filter(([k]) => S.card[k]).map(([k, t, a]) => `<div class="crow"><div class="ar">${a}</div><div class="cv">${esc(S.card[k])}</div><small>${t}</small></div>`).join('');

export function umre(c) {
  const { S, ui, data } = c, d = data.umre, cur = ui.us || 'adim';
  const head = `<button class="btn alt" data-go="rehber">‹ Rehber</button><h1>Umre ve Hac</h1>`;
  if (!d) return head + '<p class="err">Bilgiler yüklenemedi.</p>';
  const chip = (id, t) => `<button data-us="${id}" aria-pressed="${cur === id}">${t}</button>`;
  const chips = `<div class="chips">${d.sections.map(s => chip(s.id, s.icon + ' ' + esc(s.title)) + (s.id === 'hac' ? chip('sayac', '🔢 Tur ve taş sayacı') : '')).join('')}<button data-us="kart" aria-pressed="${cur === 'kart'}">🪪 Benim kartım</button></div>`;
  const warn = d.reviewed ? '' : '<p class="muted" style="font-size:14px">ℹ️ Bu bölümün metinleri kontrol aşamasındadır.</p>';
  if (cur === 'sayac') return head + chips + turSayac(S, c.yeniGiris);
  if (cur === 'kart') return head + chips + `<p class="muted">Kaybolursanız ya da yardım gerekirse bu kartı göstereceksiniz. Bilgiler yalnızca bu telefonda saklanır.</p>
    <div class="card">${CARD.map(([k, t, , ph]) => `<label class="cf"><span class="muted">${t}</span><input data-cf="${k}" maxlength="60" value="${esc(S.card[k] || '')}" placeholder="${esc(ph)}"></label>`).join('')}</div>
    <div class="btns"><button class="btn gold big" id="cardShow">🪪 Kartı göster</button></div>`;
  const s = d.sections.find(x => x.id === cur) || d.sections[0];
  let body;
  if (s.kind === 'steps') body = umreSteps(s, ui);
  else if (s.kind === 'check') body = umreCheck(s, S);
  else if (s.kind === 'dialogs') { const D = data.dia ? data.dia.dialogs : [];
    body = `<div class="lessons">${s.items.map(id => D.find(x => x.id === id)).filter(Boolean).map(x => { const r = S.dia && S.dia[x.id]; return `<button class="lesson ${r && r.pct >= 70 ? 'done' : ''}" data-dyu="${esc(x.id)}"><span class="no">${x.icon}</span><b>${esc(x.title)}</b><small>${esc(x.desc)} · ${x.lines.length} satır${r ? ` · en iyi %${r.pct}` : ''}</small></button>`; }).join('')}</div>`; }
  else if (s.kind === 'info') body = `<div class="card"><ul class="plain">${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  else if (s.kind === 'signs') body = `<div class="signs">${s.items.map((x, i) => `<button class="sign" data-show="${s.id}:${i}"><span class="ar">${esc(x.ar)}</span><small>${esc(x.tr)}</small></button>`).join('')}</div>`;
  else body = s.items.map((x, i) => `<div class="card word row"><div class="grow"><div class="ar" style="font-size:24px">${esc(x.ar)}</div><div class="tl">${esc(x.tl)}</div><div class="tr">${esc(x.tr)}</div></div>`
    + `<button class="ib ghost" data-say="${esc(x.ar)}" aria-label="Dinle">${I.spk}</button><button class="btn alt" data-show="${s.id}:${i}">Göster</button></div>`).join('');
  return head + chips + warn + (s.note ? `<p class="muted">${esc(s.note)}</p>` : '') + (s.kind === 'phrases' ? '<p class="muted" style="font-size:14px">“Göster”e basınca cümle büyük yazıyla ekranı kaplar; karşınızdakine telefonu gösterin.</p>' : '') + body;
}

/** Umre ve Hac: adım adım rehber (açılır kartlar; dualar "Göster"le büyütülür). Dualar telefonun yapay sesiyle okunmaz. */
function umreSteps(s, ui) {
  const open = ui.ust == null ? 0 : ui.ust;
  return (s.flow ? `<div class="uflow">${s.flow.map(([i, t]) => `<span><b>${esc(i)}</b>${esc(t)}</span>`).join('<i>›</i>')}</div>` : '')
    + s.items.map((st, i) => `<details class="card info ustep"${i === open ? ' open' : ''} data-ust="${i}"><summary><b>${esc(st.t)}</b></summary><ul>${st.p.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
      + (st.dua || []).map((x, j) => `<div class="udua"><div class="ar">${esc(x.ar)}</div><div class="tl">${esc(x.tl)}</div><div class="tr">${esc(x.tr)}</div>`
        + `<div class="btns"><button class="btn alt" data-show="${s.id}:${i}:${j}">Göster</button></div></div>`).join('')
      + (st.link ? `<div class="btns"><button class="btn alt" data-go="${esc(st.link)}">🤲 Dualar bölümüne git</button></div>` : '')
      + (st.sayac ? `<div class="btns"><button class="btn alt" data-turk="${esc(st.sayac)}">🔢 Sayacı aç</button></div>` : '')
      + (i < s.items.length - 1 ? `<div class="btns"><button class="btn" data-ustn="${i + 1}">Sonraki: ${esc(s.items[i + 1].t)} ›</button></div>` : '') + '</details>').join('');
}
/** Tavaf, sa'y ve şeytan taşlama sayacı: büyük düğme, telefon kapanıp açılsa da sayı kalır. */
function turSayac(S, yeni) {
  const t = S.tur, f = TUR.info(t), tas = t.k === 'tas', g = TUR.day(t);
  const big = tas ? f.inC : t.n, dotsOn = tas ? f.inC : t.n;
  const unit = tas ? 'taş' : 'tur';
  return `<div class="seg">${Object.entries(TUR.KINDS).map(([k, n]) => `<button data-turk="${k}" aria-pressed="${t.k === k}">${n}</button>`).join('')}</div>`
  + (tas ? `<div class="seg wrap4">${Object.entries(TUR.DAYS).map(([d, n]) => `<button data-turk="tas:${d}" aria-pressed="${g === +d}">${n}</button>`).join('')}</div>` : '')
  + `<div class="card tur${f.done ? ' bitti' : ''}">${tas ? `<div class="muted">${esc(f.done ? TUR.DAYS[g] : f.cemre)}</div>` : ''}<div class="turn" aria-live="polite"><b>${big}</b><span>/ ${TUR.TOTAL}</span></div>
  <div class="dots">${Array.from({ length: TUR.TOTAL }, (_, i) => `<i class="${i < dotsOn ? 'on' : ''}"></i>`).join('')}</div>
  ${tas && g > 1 ? `<div class="cemres">${f.per.map(c => `<span class="${c.n >= TUR.TOTAL ? 'on' : ''}">${c.n >= TUR.TOTAL ? '✓ ' : ''}${esc(c.name.replace(' (Akabe)', ''))} ${c.n}/${TUR.TOTAL}</span>`).join('')}</div><div class="muted" style="font-size:14px">Bugün: ${f.n} / ${f.all} taş</div>` : ''}
  <div class="turl">${esc(f.line)}</div><p class="muted" style="margin:6px 0 0">${esc(f.hint)}</p>${yeni && !tas ? `<p class="muted" style="margin:6px 0 0;font-size:14px">🚶 ${t.k === 'say' ? 'Sa’y: Safa ile Merve arası yaklaşık 450 m; 7 şavt yaklaşık 3,2 km yürüyüş.' : 'Tavaf: Kâbe’ye yakın yürürseniz 7 tur yaklaşık 1–2 km; üst katlarda 5–6 km’yi bulabilir.'} Yanınıza su alın, rahat ayakkabı giyin.</p>` : ''}</div>
  ${f.done ? `<div class="btns"><button class="btn gold big" id="turReset">Yeni sayım</button>${t.k === 'tavaf' ? `<button class="btn big" data-turk="say">Sa'y sayacına geç ›</button>` : ''}</div>`
    : `<button class="btn big turgo" id="turDone">✓ ${f.cur}. ${tas ? 'taşı attım' : 'turu bitirdim'}</button>`}
  <div class="btns">${t.n ? `<button class="btn alt" id="turBack">↶ Bir ${unit} geri</button>` : ''}${t.n && !f.done ? '<button class="btn alt" id="turReset">Sıfırla</button>' : ''}</div>
  <p class="muted" style="font-size:14px">${tas ? "Bayramın 1. günü yalnızca büyük (Akabe) cemreye 7 taş atılır. 2., 3. ve 4. günlerde öğleden (zeval) sonra sırasıyla küçük, orta ve büyük cemreye yedişer taş atılır. Başkası adına vekil olarak atıyorsanız önce kendi taşlarınızı sayın, sonra sayacı sıfırlayıp vekâlet edenin taşlarını sayın." : t.k === 'say' ? "Sa'y Safa'dan başlar, Merve'de biter: Safa'dan Merve'ye bir tur, Merve'den Safa'ya ikinci tur." : 'Her tur Hacerülesved hizasında (yeşil ışık) biter. Düğmeye o hizaya varınca basın.'} Sayı telefonda saklanır; uygulama kapansa da kaldığınız yerden devam eder. Şüpheye düşerseniz az olanı esas alın.</p>`;
}

/** Umre: hazırlık listesi (işaretler S.uchk içinde, yalnızca telefonda). */
function umreCheck(s, S) {
  const done = s.items.filter(x => S.uchk[x.id]).length, groups = [...new Set(s.items.map(x => x.g))];
  return `<div class="card"><div class="row"><b class="grow">${done} / ${s.items.length} hazır</b>${done === s.items.length ? '<span>🎉</span>' : ''}</div><div class="bar"><i style="width:${Math.round(done * 100 / s.items.length)}%"></i></div></div>`
    + groups.map(g => `<h2>${esc(g)}</h2><div class="card">${s.items.filter(x => x.g === g).map(x => `<label class="uchk"><input type="checkbox" data-uchk="${esc(x.id)}"${S.uchk[x.id] ? ' checked' : ''}><span>${esc(x.t)}</span></label>`).join('')}</div>`).join('')
    + (done ? '<div class="btns"><button class="btn alt" id="uchkClear">İşaretleri temizle</button></div>' : '');
}

const AR_DIGITS = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
// ۞ hizb (çeyrek) işareti: Mushaf'taki gibi yerinde durur ama okunmaz; altın renkte, dokununca açıklama çıkar. Metin değişmez.
const HIZB = '۞';
const qWords = (a, ai, f) => a.ar.split(' ').map((w, i) => w.startsWith(HIZB) && w.length > 1 ? `<button class="hizb" data-hizb="1" aria-label="Hizb işareti (okunmaz)">${HIZB}</button>` + f(w.slice(1), i) : f(w, i)).join(' ');

/* ---------- Kur'an okuma yolu (okuma.js): harf öğretimi yok, Kur'an metni sureler.json'dan birebir ---------- */
function okumaKart(c) {
  const { S, data } = c, d = data.okuma; if (!d) return '';
  const o = OK.get(S);
  if (!o.sev) return `<div class="card welcome" id="okKart"><h2 style="margin-top:0">📖 Kur'an okumaya başlıyorum</h2><p>Kur'an okumayı yeni öğreniyorsanız size adım adım bir yol hazırladık. Önce bir soru:</p><p><b>Kur'an okuyabiliyor musunuz?</b></p>
    <div class="btns okcol">${OK.SEVIYE.map(([k, t], i) => `<button class="btn${i ? ' alt' : ''}" data-oksev="${k}">${esc(t)}</button>`).join('')}</div></div>`;
  const p = OK.progress(S, d);
  return `<div class="btns" style="margin-top:0"><button class="btn alt" data-go="kuranoku" id="okYol">📖 Kur'an okuma yolu · İşaretler ${p.done}/${p.all} ›</button></div>`;
}
const okStep = (no, on, title, body) => `<div class="card"><div class="okstep"><div class="okno${on ? '' : ' off'}">${no}</div><div class="grow"><b>${title}</b>${body}</div></div></div>`;
export function kuranoku(c) {
  const { S, data } = c, d = data.okuma, su = data.sureler;
  const head = `${backBtn('sureler')}<h1>📖 Kur'an okuma yolu</h1>`;
  if (!d || !su) return head + '<p class="err">Okuma yolu yüklenemedi.</p>';
  const o = OK.get(S), p = OK.progress(S, d), name = n => (su.surahs.find(x => x.n === n) || {}).tr || n;
  const bar = (a, b) => `<div class="okbar"><i style="width:${b ? Math.round(100 * a / b) : 0}%"></i></div>`;
  return head + (d.reviewed ? '' : '<p class="muted" style="font-size:14px">ℹ️ Bu bölümün açıklama ve okunuşları kontrol aşamasındadır.</p>')
    + okStep(1, true, 'Harfler ve harekeler', `<p class="muted" style="margin:4px 0">Harfler ve harekeler, uygulamanın Harfler bölümünde öğrenilir.</p>
      <div class="btns" style="margin-top:6px"><button class="btn alt" data-go="harfler">Harfler bölümüne git</button><button class="btn${o.harf ? '' : ' alt'}" data-okharf aria-pressed="${o.harf}">${o.harf ? '✓ Harfleri biliyorum' : 'Harfleri biliyorum'}</button></div>`)
    + okStep(2, o.harf, "Mushaf'taki işaretler", `<p class="muted" style="margin:4px 0">Kur'an yazısına özgü işaretler</p>${bar(p.done, p.all)}<small class="muted">Anladım: ${p.done} / ${p.all} konu</small>
      <div class="oklist">${d.isaretler.map(t => `<button class="btn alt" data-okk="${esc(t.id)}"><span class="okis" dir="rtl">${esc(OK.lone(t.isaret))}</span> ${esc(t.ad)}${o.done[t.id] ? ' ✓' : ''}</button>`).join('')}</div>`)
    + okStep(3, false, 'Temel tecvid', '<p class="muted" style="margin:4px 0">Med, şedde, tenvin ve sakin nun, kalkale, Allah lafzı, ra harfi. Hoca kontrolünden sonra eklenecek.</p>')
    + okStep(4, false, 'Kelime kelime okuma', '<p class="muted" style="margin:4px 0">Fâtiha ve kısa surelerde heceleyerek okuma. Hoca kontrolünden sonra eklenecek.</p>')
    + okStep(5, o.harf, 'Sure sırası', `<p class="muted" style="margin:4px 0">Bu sırayla okuyun ve ezberleyin. Her surede okunuş, kelime anlamları ve ezber yardımı var.</p>
      <div class="oklist">${d.sira.map((n, i) => { const h = E.st(S, n); return `<button class="btn alt" data-sure="${n}">${i + 1}. ${esc(name(n))}${h && h.s === 'done' ? ' ✓' : ''}</button>`; }).join('')}</div>`)
    + `<div class="btns"><button class="btn alt" data-oksev="">Giriş sorusunu yeniden sor</button></div>`
    + '<p class="muted" style="font-size:13px">Örnekler, uygulamadaki Kur\'an metninden (Kral Fahd Kur\'an Basım Kompleksi metni) birebir alınır; renk yalnızca gösterim içindir. Telefonun yapay sesi Kur\'an\'da kullanılmaz.</p>';
}
function okOrnek(c, o) {
  const ex = OK.example(c.data.sureler, o);
  if (!ex) return '<p class="err">Örnek bulunamadı.</p>';
  const ar = ex.words.map((w, i) => i === ex.k ? `${esc(ex.parts[0])}<span class="okv">${esc(ex.parts[1])}</span>${esc(ex.parts[2])}` : esc(w)).join(' ');
  return `<p class="muted" style="margin:10px 0 0">${esc(ex.sure.tr)} suresi, ${o.a}. ayet:</p><div class="qtext" dir="rtl">${ar}</div><div class="tl">${esc(ex.ayah.tl)}</div>
    ${o.okunus ? `<p style="margin:6px 0 0">Okunuşu: <b>${esc(o.okunus)}</b></p>` : ''}${o.not ? `<p style="margin:6px 0 0">${esc(o.not)}</p>` : ''}${okHafiz(c, o)}`;
}
/* Okuma yolunda hafız sesi: ayetin tamamı gerçek hafız kaydıyla (telefon sesi yok). Hafız sesi açık olan sürümde (test APK'sı) görünür. */
export const okFiles = d => [...new Set(((d && d.isaretler) || []).flatMap(t => t.ornekler.map(o => HZ.file(o.s, o.a))))];
function okHafiz(c, o) {
  const f = HZ.file(o.s, o.a), z = c.ui.hz || {};
  if (!HZ.acik() || !z.have || !z.have.has(f)) return '';
  return `<div class="btns" style="margin-top:6px"><button class="btn alt" data-hzd="${f}">${z.cur === f ? '⏹ Durdur' : '▶ Ayeti hafızdan dinle'}</button></div>`;
}
function okHafizKutu(c) {
  const z = c.ui.hz || {}, files = okFiles(c.data.okuma).filter(HZ.mevcut);
  if (!HZ.acik() || !z.have) return '';
  const miss = files.filter(f => !z.have.has(f)).length;
  if (!miss) return '';
  return `<div class="card hzbox" style="padding:10px 12px"><b>🎧 Örnek ayetlerin hafız sesi</b>${HZ.deneme() ? ' <small class="muted">(test sürümü)</small>' : ''}<p class="muted" style="margin:4px 0 8px;font-size:14px">Örnek ayetleri ${esc(HZ.cur().name)} okuyuşuyla dinlemek için ${miss} küçük dosya bir kez indirilir.</p>`
    + (z.dl ? `<p style="margin:0">⏳ İndiriliyor: <b>${z.dl[0]}/${z.dl[1]}</b></p>` : '<button class="btn" id="hzDlOk">⬇️ İndir</button>') + '</div>';
}
export function kurankonu(c) {
  const { S, ui, data } = c, d = data.okuma, o0 = OK.get(S);
  // Konu seçilmeden açılırsa (ör. uygulama yeniden açıldığında) ilk bitmemiş konu gösterilir.
  const t = OK.byId(d, ui.okk) || (d && d.isaretler && (d.isaretler.find(x => !o0.done[x.id]) || d.isaretler[0]));
  if (!t) return `${backBtn('kuranoku')}<p class="err">Konu bulunamadı.</p>`;
  ui.okk = t.id;
  const o = o0, nx = OK.next(d, t.id), f = OK.sesOf(d, t.id), dk = 'ok:' + t.id;
  return `${backBtn('kuranoku')}<h1>${esc(t.ad)}</h1>` + (d.reviewed ? '' : '<p class="muted" style="font-size:14px">ℹ️ Bu bölümün açıklama ve okunuşları kontrol aşamasındadır.</p>')
    + okHafizKutu(c) + `<div class="card"><div class="okbig" dir="rtl">${esc(OK.lone(t.isaret))}</div>${t.aciklama.map(x => `<p>${esc(x)}</p>`).join('')}
    ${t.liste ? `<div class="oktab">${t.liste.map(([a, b]) => `<div><span class="okis" dir="rtl">${esc(OK.lone(a))}</span><span>${esc(b)}</span></div>`).join('')}</div>` : ''}
    ${t.ornekler.map(x => okOrnek(c, x)).join('')}
    ${f ? `<div class="btns"><button class="btn" data-dk="${esc(dk)}">${ui.dk === dk ? '⏹ Durdur' : '▶ Hocadan dinle'}</button></div>` : '<div class="okrec">🎧 <b>Hoca kaydı bekleniyor.</b> Hoca bu konuyu kaydedince buradan dinleyebileceksiniz.</div>'}
    <div class="btns"><button class="btn${o.done[t.id] ? ' alt' : ''}" data-okdone="${esc(t.id)}">${o.done[t.id] ? '✓ Anladım (geri al)' : '✓ Anladım'}</button>${nx ? `<button class="btn alt" data-okk="${esc(nx.id)}">Sonraki: ${esc(nx.ad)} ›</button>` : `<button class="btn alt" data-go="kuranoku">Okuma yoluna dön</button>`}</div></div>`;
}

export const kuran = c => sureler(c);
export function sureler(c) {
  const { S, data } = c, d = data.sureler, today = dayKey();
  const head = c.ui.cur === 'kuran' ? `<h1>Kur'an</h1><button class="rfb" data-go="hatim" style="width:100%;margin-bottom:8px"><span>📗</span><b>Hatim planı</b></button><h2 style="margin-bottom:4px">📖 Sureler</h2>`
    : `<button class="btn alt" data-go="${c.yeniGiris ? 'kuran' : 'rehber'}">‹ ${c.yeniGiris ? "Kur'an" : 'Rehber'}</button><h1>Sureler</h1>`;
  if (!d) return head + '<p class="err">Sureler yüklenemedi.</p>';
  const due = E.due(S, today), name = n => (d.surahs.find(s => s.n === n) || {}).tr;
  return head + (d.reviewed ? '' : '<p class="muted" style="font-size:14px">ℹ️ Okunuş ve kelime anlamları kontrol aşamasındadır.</p>')
    + okumaKart(c)
    + (due.length ? `<div class="card welcome"><b>🔁 Bugün tekrar edilecek</b><div class="btns">${due.map(n => `<button class="btn" data-sure="${n}">${esc(name(n))}</button>`).join('')}</div></div>` : '')
    + (() => { const kisa = x => x.n === 1 || x.n >= 93, g = c.ui.sg === 'diger' ? 'diger' : 'kisa';
      return `<div class="chips"><button data-sg="kisa" aria-pressed="${g === 'kisa'}">Kısa sureler (${d.surahs.filter(kisa).length})</button><button data-sg="diger" aria-pressed="${g === 'diger'}">Diğer sureler (${d.surahs.length - d.surahs.filter(kisa).length})</button></div>`; })()
    + (() => {
      const card = s => { const h = E.st(S, s.n); return `<button class="surah${h && h.s === 'done' ? ' done' : ''}" data-sure="${s.n}"><span class="qar">${esc(s.name)}</span><b>${esc(s.tr)}</b><small>${s.type ? esc(s.type) + ' · ' : ''}${s.ayahs.length} ayet${h ? ' · ' + E.phase(h) : ''}</small></button>`; };
      const grid = list => `<div class="surahs">${list.map(card).join('')}</div>`;
      if (c.ui.sg === 'diger') return grid(d.surahs.filter(x => x.n !== 1 && x.n < 93));
      const fil = d.surahs.filter(x => x.n === 1 || x.n >= 105), duha = d.surahs.filter(x => x.n >= 93 && x.n <= 104), k = c.ui.sk === 'duha' ? 'duha' : 'fil';
      return `<div class="chips sk"><button data-sk="fil" aria-pressed="${k === 'fil'}">Fâtiha ve Fil'den aşağı (${fil.length})</button><button data-sk="duha" aria-pressed="${k === 'duha'}">Duhâ – Hümeze (${duha.length})</button></div>${grid(k === 'duha' ? duha : fil)}`;
    })()
    + `<details class="card info"><summary><b>🧠 Ezber yöntemleri</b></summary><ul>
  <li><b>Kelime kelime:</b> Önce her kelimenin anlamını öğrenin; anlamını bildiğiniz söz daha kolay akılda kalır.</li>
  <li><b>Zincir:</b> 1. ayeti ezberleyin, sonra 2. ayeti; ardından 1 ve 2'yi birlikte okuyun. Her yeni ayeti öncekilere ekleyin.</li>
  <li><b>Tekrar sayısı:</b> Her adımı 3, 5 ya da 10 kez okuyun.</li>
  <li><b>Yavaş yavaş gizleme:</b> Kelimeleri adım adım gizleyip aklınızdan okuyun, takıldığınız kelimeye dokunup bakın.</li>
  <li><b>Yeni, yakın, uzak tekrar:</b> Ezberlediğiniz sureyi ertesi gün, 3 gün, 1 hafta, 2 hafta, 1 ay ve 2 ay sonra tekrar edin. Uygulama günü gelince hatırlatır.</li>
  <li><b>Namazda okuyun:</b> Ezberlediğiniz sureyi namazda okumak en güzel tekrardır.</li></ul></details>
  <p class="muted" style="font-size:13px">${esc(d.source)}</p>${hafizReady(c) ? `<p class="muted" style="font-size:13px">🎧 Hafız sesi telefonda (${esc(HZ.cur().name)}, ${esc(HZ.cur().source)}). <button class="btn alt" id="hzDel" style="padding:4px 10px">Sesi sil</button></p>` : ''}`;
}

export function dualar(c) {
  const { S, ui, data } = c, d = data.dualar, today = dayKey();
  const head = `<button class="btn alt" data-go="rehber">‹ Rehber</button><h1>Dualar</h1>`;
  if (!d) return head + '<p class="err">Dualar yüklenemedi.</p>';
  const cur = ui.dc || d.cats[0].id, cat = d.cats.find(x => x.id === cur) || d.cats[0], dh = ui.dh || {};
  const due = E.due(S, today).filter(x => typeof x === 'string' && x.startsWith('d:')).map(x => x.slice(2));
  const all = d.cats.flatMap(x => x.items);
  return head + (d.reviewed ? '' : '<p class="muted" style="font-size:14px">ℹ️ Bu bölümün metinleri kontrol aşamasındadır.</p>')
    + (due.length ? `<div class="card welcome"><b>🔁 Bugün tekrar edilecek dualar</b><p class="muted" style="margin:4px 0 0">${due.map(id => esc((all.find(x => x.id === id) || {}).title || id)).join(', ')}</p></div>` : '')
    + `<div class="chips">${d.cats.map(x => `<button data-dc="${x.id}" aria-pressed="${x.id === cat.id}">${x.icon} ${esc(x.title)}</button>`).join('')}</div>`
    + (cat.intro ? `<p class="muted" style="font-size:15px">${esc(cat.intro)}</p>` : '')
    + duaSesKutusu(c)
    + cat.items.map(it => {
      const lv = dh[it.id] || 0, h = E.st(S, 'd:' + it.id), q = it.parts.some(p => p.q);
      const txt = it.parts.map(p => { const ws = p.ar.split(' '), mask = E.hideMask(ws.length, lv);
        return `<div class="${p.q ? 'qtext' : 'dtext'}" dir="rtl">${ws.map((w, i) => mask[i] ? `<span class="qh">${'•'.repeat(3)}</span>` : esc(w)).join(' ')}${p.q ? ` <small class="qref">(${esc(p.q)})</small>` : ''}</div>`; }).join('');
      const done = h && h.s === 'done', isDue = done && h.due <= today;
      return `<div class="card dua" id="dua-${esc(it.id)}"><div class="row"><b class="grow">${esc(it.title)}</b>${done ? `<small class="ok">✅ ${esc(E.phase(h))}</small>` : ''}</div><div class="muted" style="font-size:14px">${esc(it.when)}</div>${txt}
      ${lv < 4 ? `<div class="tl">${esc(it.tl)}</div>` : ''}${it.tr && lv === 0 ? `<p style="margin:6px 0 0">${esc(it.tr)}</p>` : ''}
      ${lv === 0 ? duaSes(c, it) : ''}
      ${it.count ? tsbBtn(it.id, (c.ui.tsb || {})[it.id] || 0, it.count) : ''}
      <div class="btns"><button class="btn alt" data-dshow="${it.id}">Göster</button><button class="btn alt" data-dhide="${it.id}">${lv === 0 ? '👳 Ezberden oku' : lv < 4 ? '👳 Daha çok gizle' : '📖 Hepsini göster'}</button>
      ${!done ? `<button class="btn" data-ddone="${it.id}">✓ Ezberledim</button>` : isDue ? `<button class="btn" data-drev="${it.id}:1">Hatasız okudum</button><button class="btn alt" data-drev="${it.id}:0">Zorlandım</button>` : ''}</div></div>`;
    }).join('') + okuyanNot(c) + '<p class="muted" style="font-size:13px">Kur\'an ayeti içeren dualarda yalnızca Arapça metin ve okunuş verilir. Ayet metinleri Kral Fahd Kur\'an Basım Kompleksi metninden birebir alınmıştır.</p>';
}

export function sure(c) {
  const { S, ui, data } = c, d = data.sureler, s = d && d.surahs.find(x => x.n === ui.sure);
  if (!s) return '<button class="btn alt" data-go="sureler">‹ Sureler</button><p class="err">Sure bulunamadı.</p>';
  const m = ui.sm || 'oku', h = E.st(S, s.n), today = dayKey();
  const modes = [['oku', '📖 Oku'], ['gizle', '👳 Gizle'], ['zincir', '🔗 Zincir']];
  const basmala = s.n !== 1 && s.n !== 9 ? `<div class="qtext basmala">${esc(d.surahs[0].ayahs[0].ar)}</div>` : '';
  const hz = surahReady(c, s), cur = c.ui.hz && c.ui.hz.cur;
  const ayah = (a, ai, word) => `<div class="ayah${cur === HZ.file(s.n, ai + 1) ? ' playing' : ''}">${hz ? `<button class="ib ghost hza" data-hza="${ai}" aria-label="${ai + 1}. ayeti dinle">${I.spk}</button>` : ''}<div class="qtext" dir="rtl">${qWords(a, ai, word)} <span class="anum">﴿${AR_DIGITS(ai + 1)}﴾</span></div>${ui.stl !== false ? `<div class="tl">${ai + 1}. ${esc(a.tl)}</div>` : ''}</div>`;
  let body = '';
  if (m === 'oku') {
    body = `<div class="seg"><button id="sTl" aria-pressed="${ui.stl !== false}">Okunuş</button><button id="sW" aria-pressed="${!!ui.sw}">Kelime anlamı</button></div>${basmala}`
      + s.ayahs.map((a, ai) => ayah(a, ai, (w, i) => ui.sw ? `<span class="wb"><span class="qw">${esc(w)}</span><small>${esc(a.w[i])}</small></span>` : `<button class="qw" data-wm="${ai}:${i}">${esc(w)}</button>`)).join('')
      + (ui.sw ? '' : '<p class="muted" style="font-size:14px">Bir kelimeye dokunursanız anlamı görünür.</p>');
  } else if (m === 'gizle') {
    const lv = ui.lv || 0, rv = ui.rv || {};
    body = `<div class="seg wrap5">${E.LEVELS.map((t, i) => `<button data-lv="${i}" aria-pressed="${lv === i}">${i === 0 ? '📖' : '👳'.repeat(Math.min(i, 3))}<br><small>${t}</small></button>`).join('')}</div>${basmala}`
      + s.ayahs.map((a, ai) => { const mask = E.hideMask(a.w.length, lv); return ayah(a, ai, (w, i) => mask[i] && !rv[ai + ':' + i] ? `<button class="qh" data-rv="${ai}:${i}" aria-label="Gizli kelime, görmek için dokunun">${'•'.repeat(Math.min(5, Math.max(2, Math.round(w.length / 2))))}</button>` : `<span class="qw">${esc(w)}</span>`); }).join('')
      + '<p class="muted" style="font-size:14px">Aklınızdan okuyun. Takıldığınız kelimeye dokunun, görünür.</p>';
  } else {
    const steps = E.chain(s.ayahs.length), k = Math.min(ui.ck || 0, steps.length), rep = ui.rep || 5, cnt = ui.cc || 0;
    if (k >= steps.length) body = `<div class="card welcome" style="text-align:center"><div style="font-size:48px">🎉</div><h2 style="margin-top:0">Zincir tamam!</h2><p>Sureyi baştan sona okudunuz. Şimdi kitaba bakmadan okumayı deneyin; okuyabiliyorsanız “Ezberledim” deyin.</p><button class="btn alt" data-ck="0">Baştan başla</button></div>`;
    else {
      const st = steps[k];
      body = `<div class="seg">${[3, 5, 10].map(n => `<button data-rep="${n}" aria-pressed="${rep === n}">${n} tekrar</button>`).join('')}</div>
      <div class="muted" style="margin:8px 0">Adım ${k + 1}/${steps.length}: ${st.length === 1 ? st[0] + 1 + '. ayet' : '1–' + st.length + '. ayetler birlikte'}</div><div class="bar"><i style="width:${k / steps.length * 100}%"></i></div>
      ${st[0] === 0 ? basmala : ''}${st.map(ai => ayah(s.ayahs[ai], ai, w => `<span class="qw">${esc(w)}</span>`)).join('')}
      <div class="reps">${Array.from({ length: rep }, (_, i) => `<i class="${i < cnt ? 'on' : ''}"></i>`).join('')}</div>
      <div class="btns"><button class="btn gold big" id="chRead" style="flex:1">✓ Bir kez okudum (${cnt}/${rep})</button></div>`;
    }
  }
  const foot = !h || h.s !== 'done' ? `<div class="btns"><button class="btn" id="hifzDone">✓ Ezberledim</button></div>`
    : h.due <= today ? `<div class="card"><b>🔁 Tekrar zamanı</b><p class="muted" style="margin:4px 0 0">Kitaba bakmadan okuyun. Nasıldı?</p><div class="btns"><button class="btn" data-hrev="1">Hatasız okudum</button><button class="btn alt" data-hrev="0">Zorlandım</button></div></div>`
    : `<p class="muted">✅ Ezberlendi · ${E.phase(h)} · Sonraki tekrar: ${esc(h.due)}</p>`;
  return `<button class="btn alt" data-go="sureler">‹ Sureler</button><h1>${esc(s.tr)} suresi <span class="qar" style="font-size:26px">${esc(s.name)}</span></h1>${s.type ? `<p class="muted" style="margin:-6px 0 10px">${esc(s.type)} · ${s.ayahs.length} ayet</p>` : ''}
  <div class="seg">${modes.map(([k, t]) => `<button data-sm="${k}" aria-pressed="${m === k}">${t}</button>`).join('')}</div>${hafizBox(c, s)}${body}${foot}`;
}

/** Hafız sesi hazır mı (özellik açık ve bütün dosyalar telefonda) */
function hafizReady(c) {
  const z = c.ui.hz, d = c.data.sureler;
  return !!(HZ.acik() && z && z.have && d && HZ.files(d.surahs).filter(HZ.mevcut).every(f => z.have.has(f)));
}
/** Bu surenin sesi telefonda mı? (hepsi inmeden de inen sureler dinlenebilsin) */
function surahReady(c, s) {
  const z = c.ui.hz;
  return !!(HZ.acik() && z && z.have && s && HZ.surahFiles(s).every(f => z.have.has(f)));
}
/** Okuyucu seçimi (bu sürümde birden çok okuyucu varsa). İnen dosyası olan okuyucunun yanında ✓ görünür. */
function okuyucuSec(c) {
  const L = HZ.list(), z = c.ui.hz || {}, k = HZ.cur();
  if (L.length < 2) return '';
  return `<p class="muted" style="margin:0 0 4px">Okuyucu:</p><div class="seg hzok">${L.map(r => `<button data-hzo="${esc(r.id)}" aria-pressed="${r.id === k.id}"${z.dl ? ' disabled' : ''}>${esc(r.short || r.name)}${z.counts && z.counts[r.id] ? ' ✓' : ''}</button>`).join('')}</div>`
    + (k.note ? `<p class="muted" style="font-size:13px;margin:6px 0 0">${esc(k.note)}</p>` : '') + '<div style="height:10px"></div>';
}
function hafizBox(c, s) {
  if (!HZ.acik()) return '';
  const z = c.ui.hz || {}, total = HZ.files(c.data.sureler.surahs).filter(HZ.mevcut).length;
  if (!z.have) return '<p class="muted">🎧 Hafız sesi kontrol ediliyor…</p>';
  if (!HZ.surahFiles(s).every(HZ.mevcut)) return `<div class="card hzbox"><b>🎧 Hafız sesi: ${esc(HZ.cur().name)}</b>${HZ.deneme() ? ' <small class="muted">(test sürümü)</small>' : ''}
    <div style="margin-top:8px">${okuyucuSec(c)}</div><p class="muted" style="margin:0">Bu surenin ${esc(HZ.cur().name)} kaydı henüz yok. Yukarıdan başka bir okuyucu seçebilirsiniz.</p></div>`;
  const dl = z.dl ? `<p style="margin:0">⏳ İndiriliyor: <b>${z.dl[0]}/${z.dl[1]}</b></p><div class="bar"><i style="width:${z.dl[0] / z.dl[1] * 100}%"></i></div>`
    : `<button class="btn${surahReady(c, s) ? ' alt' : ''}" id="hzDl">⬇️ ${z.have.size ? `İndirmeye devam et (${Math.min(z.have.size, total)}/${total})` : 'Hafız sesini indir'}</button>`;
  if (!surahReady(c, s)) return `<div class="card hzbox"><b>🎧 Hafız sesi: ${esc(HZ.cur().name)}</b>${HZ.deneme() ? ' <small class="muted">(test sürümü)</small>' : ''}
    <div style="margin-top:8px">${okuyucuSec(c)}</div>
    <p class="muted" style="margin:0 0 10px">Bütün surelerin ayet ayet okunuşu bir kez indirilir (yaklaşık ${HZ.cur().sizeMB} MB, Wi-Fi önerilir). Sonra internetsiz dinlenir.</p>
    ${dl}${z.have.size && !z.dl ? '<p class="muted" style="font-size:13px;margin:8px 0 0">İnen surelerin sesi hemen dinlenebilir. İndirme yarıda kalırsa düğmeye tekrar basın; kaldığı yerden sürer.</p>' : ''}</div>`;
  const rep = z.rep || 1;
  const gnc = z.gnc && z.gnc.id === HZ.cur().id ? (z.dl ? `<div class="card gnc"><p style="margin:0">⏳ Düzeltmeler indiriliyor: <b>${z.dl[0]}/${z.dl[1]}</b></p><div class="bar"><i style="width:${z.dl[0] / z.dl[1] * 100}%"></i></div></div>`
    : `<div class="card gnc"><p style="margin:0 0 8px">🔄 Bu okuyuşta <b>${z.gnc.files.length} ayetin</b> sesi düzeltildi.</p><button class="btn" id="hzGnc">⬇️ Güncelle</button></div>`) : '';
  return gnc + `<div class="card hzbox">${okuyucuSec(c)}<div class="btns" style="margin-top:0">${z.cur ? (HZ.duraklatildi() ? '<button class="btn" id="hzDevam">▶ Devam et</button>' : '<button class="btn" id="hzDur">⏸ Duraklat</button>') + '<button class="btn alt" id="hzStop">⏹ Durdur</button>' : '<button class="btn" id="hzAll">▶ Sureyi dinle</button>'}</div>
    <p class="muted" style="margin:10px 0 4px">Her ayeti kaç kez okusun?</p><div class="seg">${[1, 3, 5].map(n => `<button data-hzr="${n}" aria-pressed="${rep === n}">${n} kez</button>`).join('')}</div>
    <p class="muted" style="font-size:13px;margin:8px 0 0">Okuyan: ${esc(HZ.cur().name)} · Kaynak: ${esc(HZ.cur().source)}. Ayetin yanındaki 🔊 ile tek ayet dinlenir.</p>
    ${hafizReady(c) ? '' : `<div style="margin-top:10px">${dl}</div>`}</div>`;
}

export function hatirlat(c) {
  const { S, ui } = c, R = S.remind, nat = NATIVE;
  const days = (sel, attr) => `<div class="wd">${N.DAY_NAMES.map((n, i) => `<button ${attr}="${i}" aria-pressed="${sel.includes(i)}">${n}</button>`).join('')}</div>`;
  const nd = ui.alDays || [0, 1, 2, 3, 4, 5, 6];
  return `<button class="btn alt" data-go="rehber">‹ Rehber</button><h1>Hatırlatmalar ve alarmlar</h1>
  ${nat ? '' : '<div class="card welcome"><p style="margin:0">Hatırlatma ve alarmlar yalnızca Android uygulamasında çalışır. Burada ayarlayabilirsiniz, telefonda etkin olur.</p></div>'}
  ${nat ? '<div class="card" id="nstat"><p class="muted" style="margin:0">Bildirim durumu kontrol ediliyor…</p></div>' : ''}
  <h2>Günlük çalışma hatırlatması</h2><div class="card">
  <div class="row"><div class="grow"><b>Her gün hatırlat</b><div class="muted" style="font-size:14px">O gün çalıştıysanız hatırlatma gelmez.</div></div>
  <button class="btn ${R.on ? '' : 'alt'}" id="remToggle" aria-pressed="${R.on}">${R.on ? 'Açık' : 'Kapalı'}</button></div>
  <label for="remTime" class="muted" style="display:block;margin-top:10px">Saat</label><input type="time" id="remTime" value="${esc(R.time)}"></div>
  <h2>Alarmlar</h2>
  ${nat ? '<p class="muted" style="margin-top:-4px">Alarm, siz Sustur\'a basana ya da bildirime dokunana kadar telefonun alarm sesiyle çalar (en fazla 10 dakika). Sessiz modda da çalması için yukarıdaki tam saat izni açık olmalı.</p>' : ''}
  ${S.alarms.length ? S.alarms.map(a => `<div class="card row alarm${a.on ? '' : ' off'}"><div class="grow"><div class="atime">${esc(a.time)}</div><div>${esc(a.label || 'Alarm')}</div><div class="muted" style="font-size:14px">${a.days.length === 7 ? 'Her gün' : a.days.map(d => N.DAY_NAMES[d]).join(', ')}</div></div>
    <button class="btn ${a.on ? '' : 'alt'}" data-alon="${a.id}">${a.on ? 'Açık' : 'Kapalı'}</button><button class="ib ghost" data-aldel="${a.id}" aria-label="Sil">✕</button></div>`).join('') : '<p class="muted">Henüz alarm yok. Ör. sabah kelime tekrarı, Cuma günü sure ezberi.</p>'}
  ${S.alarms.length < N.MAX_ALARMS ? `<div class="card"><b>Yeni alarm</b>
  <input id="alLabel" maxlength="40" placeholder="Ad (ör. Kelime tekrarı)" value="${esc(ui.alLabel)}" style="margin-top:8px">
  <input type="time" id="alTime" value="${esc(ui.alTime)}" style="margin-top:8px">
  ${days(nd, 'data-alday')}
  <div class="btns"><button class="btn" id="alAdd">Alarm kur</button></div></div>` : ''}
  <p class="muted">Alarmlar bildirim olarak gelir; telefonun sessiz modunu ve “Rahatsız etmeyin” ayarını dikkate alır. Bildirim izni sorulursa “İzin ver” deyin.</p>`;
}

export function ayarlar(c) {
  const { S } = c, ar = arVoices(), errs = errors(), snaps = snapshots();
  return `${backBtn(parentOf('ayarlar', null, c.ui.prev))}<h1>Ayarlar</h1>
  <h2>Görünüm</h2><div class="seg">${[['', 'Otomatik'], ['light', 'Açık'], ['dark', 'Koyu']].map(([k, t]) => `<button data-theme="${k}" aria-pressed="${S.theme === k}">${t}</button>`).join('')}</div>
  <p class="muted" style="margin:10px 0 6px">👵 Kolay mod <small>(büyükler için: büyük yazı, sade ana ekran)</small></p><div class="seg"><button data-kolay="1" aria-pressed="${!!S.kolay}">Açık</button><button data-kolay="0" aria-pressed="${!S.kolay}">Kapalı</button></div>
  <p class="muted" style="margin:10px 0 6px">Yazı boyutu</p><div class="seg">${[['m', 'Normal'], ['l', 'Büyük'], ['xl', 'Çok büyük']].map(([k, t]) => `<button data-fs="${k}" aria-pressed="${S.fs === k}">${t}</button>`).join('')}</div>
  <p class="muted" style="margin:10px 0 6px">Doğru cevapta ses ve titreşim</p><div class="seg"><button data-fxk="snd" data-v="${S.fx.snd ? 0 : 1}" aria-pressed="${S.fx.snd}">🔔 Ses ${S.fx.snd ? 'açık' : 'kapalı'}</button><button data-fxk="vib" data-v="${S.fx.vib ? 0 : 1}" aria-pressed="${S.fx.vib}">📳 Titreşim ${S.fx.vib ? 'açık' : 'kapalı'}</button></div>
  ${c.yeniGiris ? '<div class="btns"><button class="btn alt" data-ilkyeniden>🧪 İlk girişi yeniden göster (deneme)</button></div>' : ''}
  ${c.yeniGiris ? `<p class="muted" style="margin:10px 0 6px">🌦️ Ana sayfada hava durumu çizimi <small>(deneme; şehrin merkezi için Open-Meteo.com'dan alınır)</small></p><div class="seg"><button data-hava="1" aria-pressed="${S.hava !== false}">Açık</button><button data-hava="0" aria-pressed="${S.hava === false}">Kapalı</button></div>` : ''}
  <h2>Konuşma tarzı</h2><div class="seg">${Object.entries(STYLES).map(([k, v]) => `<button data-style="${k}" aria-pressed="${S.style === k}">${v}</button>`).join('')}</div>
  <p class="muted">Fasih: standart Arapça. Mısır ve Şam: günlük konuşma dili.</p>
  <h2>Profil</h2><label for="nameIn" class="muted">Adınız (tebriklerde kullanılır, yalnızca bu telefonda kalır)</label>
  <input id="nameIn" maxlength="${W.NAME_MAX}" value="${esc(S.name)}" placeholder="Adınız">
  <div class="btns"><button class="btn alt" data-go="profil">👨‍👩‍👧 Kardeş profilleri${profiles() ? ` (${profiles().list.length})` : ''}</button></div>
  <p class="muted" style="margin:12px 0 6px">Öğrenme amaçlarınız (birden fazla seçebilirsiniz)</p>${reasonChips(S)}
  <h2>Günlük hedef</h2><div class="seg">${GOALS.map(([g, t]) => `<button data-goal="${g}" aria-pressed="${S.goal === g}">${t} · ${g}</button>`).join('')}</div>
  <h2>Haftalık hedef</h2><div class="seg">${W.WEEK_DAYS.map(n => `<button data-week="${n}" aria-pressed="${S.weekDays === n}">${n} gün</button>`).join('')}</div>
  <p class="muted">Seri koruma hakkınız: ${S.freeze}/${W.MAX_FREEZE}. Haftalık hedefi tutturunca 1 hak kazanırsınız.</p>
  <p class="muted">Her doğru cevap ${XP.answer} puan, geçilen her ders ${XP.lesson} puan.</p>
  <h2>Ses</h2><div class="seg"><button data-gender="f" aria-pressed="${S.gender === 'f'}">Kadın</button><button data-gender="m" aria-pressed="${S.gender === 'm'}">Erkek</button></div>
  <p class="muted">Düğmeye basınca örnek cümle o sesle okunur. Telefonda ayrı kadın ve erkek Arapça sesi yoksa ses tonu inceltilip kalınlaştırılır. Daha doğal ses için aşağıdaki “Arapça ses verisini yükle” ile Google sesini indirin, sonra listeden “Kadın · …” ya da “Erkek · …” sesi seçin.</p>
  <label for="voiceSel" class="muted">Belirli bir ses seç</label>
  <select id="voiceSel"><option value="">Otomatik</option>${ar.map(v => `<option value="${esc(v.name)}" ${S.voice === v.name ? 'selected' : ''}>${esc(voiceLabelG(v))}</option>`).join('')}</select>
  <label for="rate" class="muted" style="display:block;margin-top:12px">Okuma hızı: <b id="rateV">${S.rate.toFixed(2)}</b></label>
  <input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="${S.rate}">

  <h2>📌 Sürekli vakit bildirimi</h2><div class="seg"><button data-vbar="1" aria-pressed="${!!S.vakitBar}">Açık</button><button data-vbar="0" aria-pressed="${!S.vakitBar}">Kapalı</button></div>
  <p class="muted">Bildirim panelinin üstünde sıradaki namaz vakti ve geri sayım sürekli durur; altında günün Arapça kelimesi. Sessizdir, internet kullanmaz, pili yormaz. ${NATIVE ? (S.city ? '' : 'Önce Rehber > Namaz vakitleri’nden şehrinizi seçin.') : 'Yalnızca Android uygulamasında çalışır.'}</p>
  ${S.vakitBar ? `<p style="margin:10px 0 6px"><b>📿 Bildirimden zikir</b></p><div class="seg"><button data-vzk="1" aria-pressed="${S.vakitZikir !== false}">Açık</button><button data-vzk="0" aria-pressed="${S.vakitZikir === false}">Kapalı</button></div>
  <p class="muted">Bildirimdeki “📿 +1” düğmesiyle uygulamayı açmadan zikir çekin. Zikirmatik’te seçili zikir ve hedef kullanılır; sayılar uygulamayı açınca Zikirmatik’e eklenir. Her basışta kısa, hedef dolunca uzun titrer.</p>` : ''}

  <h2>Cihaz testi</h2><div class="card"><div class="btns" style="margin-top:0"><button class="btn" id="testTts">Sesi test et</button><button class="btn alt" id="testMic">Mikrofonu test et</button><button class="btn alt" id="copyDiag">Tanıyı kopyala</button>${NATIVE ? '<button class="btn alt" id="installVoice">Arapça ses verisini yükle</button><button class="btn alt" id="sesAyar">Ses motoru ayarları</button>' : ''}</div>
  <p id="verdict" style="font-weight:600">${esc(verdict())}</p><div id="micRes" class="res"></div><div class="diag" id="diag"></div></div>

  <h2>Yedekleme</h2><div class="card backup">
  <p class="muted" style="margin-top:0">İlerlemeniz bu telefonda saklanır. Telefon değiştirirken ya da uygulamayı silmeden önce yedeği kopyalayıp güvenli bir yere (ör. kendinize e-posta) kaydedin.</p>
  <div class="btns" style="margin-top:0"><button class="btn" id="bkCopy">Yedeği kopyala</button><button class="btn alt" id="bkFile">Dosya olarak kaydet</button></div>
  <label for="bkText" class="muted" style="display:block;margin-top:12px">Geri yüklemek için yedek metnini yapıştırın ya da dosya seçin</label>
  <textarea id="bkText" spellcheck="false" placeholder='{"app":"arapca-ogretmenim", ...}'></textarea>
  <div class="btns"><button class="btn alt" id="bkRestore">Geri yükle</button><label class="btn alt" style="display:inline-flex;align-items:center">Dosya seç<input type="file" id="bkPick" accept=".json,application/json,text/plain" hidden></label></div>
  ${snaps.length ? `<p class="muted">Otomatik yedekler (son ${snaps.length} gün):</p><div class="btns" style="margin-top:0">${snaps.map((s, i) => `<button class="btn alt" data-snap="${i}">${esc(s.d)}</button>`).join('')}</div>` : ''}
  </div>

  <h2>Hata bildirimi</h2><div class="card">
  <p class="muted" style="margin-top:0">${errs.length ? errs.length + ' hata kaydı var. Son: <span class="err">' + esc(errs[0].msg) + '</span>' : 'Kayıtlı hata yok.'}</p>
  <div class="btns" style="margin-top:0"><button class="btn alt" id="copyReport">Hata raporunu kopyala</button>${errs.length ? '<button class="btn alt" id="clearErr">Kayıtları temizle</button>' : ''}</div></div>

  <h2>Gizlilik</h2><div class="card"><p style="margin-top:0">Hesap, reklam ve kullanım ölçümü yok. İlerlemeniz ve ayarlarınız yalnızca bu telefonda saklanır; bize ya da başka bir şirkete gönderilmez.</p>
  <p class="muted">Mikrofon yalnızca siz düğmeye basınca açılır. Söyledikleriniz telefonun konuşma tanıma hizmetiyle (çoğu telefonda Google) yazıya çevrilir. “🎙 Kaydet” ile aldığınız ses yalnızca uygulama açıkken telefonda durur, hiçbir yere gönderilmez. Çeviri telefonda yapılır; çevirdiğiniz metin gönderilmez. Dil paketleri bir kez Google'dan indirilir; Google'ın çeviri aracı, çalışmasıyla ilgili teknik bilgileri (cihaz modeli, uygulama sürümü, hata kodları) Google'a gönderir.</p>
  <p class="muted" style="margin-bottom:0">Soru, öneri ve hata bildirimi: <a href="mailto:arapcaogretmenim.destek@gmail.com">arapcaogretmenim.destek@gmail.com</a></p></div>

  <h2>İlerleme</h2><button class="btn alt" id="reset">İlerlemeyi sıfırla</button>
  ${c.yeniGiris ? destekKart() : ''}
  ${c.yeniGiris && c.data.duaKayit && c.data.duaKayit.kilit ? `<h2>🔐 Hoca kontrol kodu</h2><div class="card">${c.hocaKod
    ? `<p style="margin-top:0">✓ Hoca kayıtları bu telefonda açık. Dualar, Namaz ve Müezzinlik sayfalarında ▶ ile dinlenebilir.</p><button class="btn alt" data-hkodx>Kayıtları kapat</button>`
    : `<p class="muted" style="margin-top:0">Kontrol aşamasındaki hoca kayıtlarını açmak için size verilen kodu yazın.</p><div class="row"><input id="hkodIn" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Kod" aria-label="Kontrol kodu" class="grow"><button class="btn" data-hkod>Aç</button></div>`}</div>` : ''}
  <h2>Lisanslar ve kaynaklar</h2><button class="btn alt" data-go="lisans">📜 Açık kaynak lisansları ve içerik kaynakları</button>
  <p class="muted" style="margin-top:24px">Arapça Öğretmenim · sürüm ${esc(APP_VERSION)}${NATIVE ? ' · Android' : ' · web'}<br>${esc(LS.COPYRIGHT)}</p>`;
}

/** Harf biçimleri: [ad, metin] */
export const letterForms = h => { const j = !NOJOIN.includes(h); return [['Tek', h], ['Başta', j ? h + 'ـ' : h], ['Ortada', j ? 'ـ' + h + 'ـ' : 'ـ' + h], ['Sonda', 'ـ' + h]]; };

export function tahta(c) {
  const { S, ui, data } = c, t = ui.tb, b = BOARD;
  const modes = [['harf', '✍️ Harf'], ['kelime', '📝 Kelime'], ['serbest', '🎨 Serbest']];
  let top = '';
  if (t.mode === 'harf') {
    const L = data.letters[t.i], fm = letterForms(L.ch);
    top = `<div class="row tbhead"><button class="ib ghost" data-tbl="1" aria-label="Sonraki harf">‹</button><div class="grow" style="text-align:center"><b style="font-size:20px">${esc(L.tr)}</b> <span class="ar" style="font-size:22px">${esc(L.name)}</span><div class="muted" style="font-size:13px">${t.i + 1}/${data.letters.length} · ${esc(L.sound)}</div></div><button class="ib ghost" data-tbl="-1" aria-label="Önceki harf">›</button><button class="ib ghost" data-say="${esc(L.name)}" aria-label="Dinle">${I.spk}</button></div>
    <div class="seg">${fm.map(([n], i) => `<button data-tbf="${i}" aria-pressed="${t.f === i}">${n}</button>`).join('')}</div>`;
  } else if (t.mode === 'kelime') {
    const w = c.byId[t.w];
    top = w ? `<div class="row tbhead"><div class="grow"><b style="font-size:20px">${esc(w.tr)}</b> <span class="tl">${esc(say(w, S).tl)}</span></div><button class="ib ghost" data-say="${esc(say(w, S).ar)}" aria-label="Dinle">${I.spk}</button><button class="btn alt" id="tbWord">Başka kelime</button></div>`
      : '<p class="muted">Ders geçtikçe öğrendiğiniz kelimeler burada çıkar. Şimdilik harflerle başlayın.</p>';
  } else top = '<p class="muted" style="margin:4px 0 8px">İstediğinizi çizin ya da yazın.</p>';
  // Ekrana sığsın: başlık, araçlar ve düğmeler sıkı; tahtanın boyu açılınca ekrana göre ayarlanır (main.js fitBoard).
  const tb = (id, ic, lab, extra = '') => `<button class="tbb" id="${id}"${extra}><span>${ic}</span><small>${lab}</small></button>`;
  return `<div class="tbv"><h1 class="srh">Yaz-boz tahtası</h1><div class="row tbtop"><button class="ib ghost" data-go="alistirma" aria-label="Pratik'e dön">‹</button><div class="seg grow">${modes.map(([k, n]) => `<button data-tbm="${k}" aria-pressed="${t.mode === k}">${n}</button>`).join('')}</div></div>${top}
  <div class="board"><canvas id="tbBg" aria-hidden="true"></canvas><canvas id="tbCv" aria-label="Çizim alanı"></canvas></div>
  <div class="tbfoot"><div class="tools"><div class="colors">${COLORS.map(([col, n]) => `<button data-tbc="${col}" aria-label="${n}" aria-pressed="${!b.erase && b.color === col}" style="background:${col}"></button>`).join('')}</div>
  <div class="seg sizes">${SIZES.map(([s, n]) => `<button data-tbs="${s}" aria-pressed="${b.size === s && !b.erase}" aria-label="${n}"><i style="width:${s + 2}px;height:${s + 2}px"></i></button>`).join('')}</div></div>
  <div class="tbact">${tb('tbErase', '🧽', 'Silgi', ` aria-pressed="${b.erase}"`)}${tb('tbUndo', '↶', 'Geri al')}${tb('tbClear', '🗑️', 'Temizle')}${t.mode !== 'serbest' ? tb('tbHide', b.hide ? '📖' : '👳', b.hide ? 'Rehber' : 'Ezberden') : ''}${tb('tbShare', '📤', 'Paylaş')}<button class="tbb tbdone" id="tbDone"><span>✓</span><small>Bitti</small></button></div></div></div>
  <p class="muted" style="font-size:14px">İpucu: Arapça sağdan sola yazılır. Soluk harfin üzerinden geçin, sonra “Ezberden yaz” ile kendiniz deneyin. ${S.draws ? 'Bitirdiğiniz yazı: ' + S.draws : ''}</p>`;
}

export function oyun(c) {
  const { S } = c, G = c.G;
  if (!G) return '<p>Oyun bulunamadı.</p>';
  if (G.done.size === G.ids.length) return `<h1>Eşleştirme</h1><div class="card q"><div style="font-size:52px">🎉</div><p><b>${esc(W.cheer(S))}</b> ${G.ids.length} çifti ${G.secs} saniyede, ${G.miss} hatayla eşleştirdiniz. +${G.xp} puan.</p>
    <div class="btns" style="justify-content:center"><button class="btn" data-game>Yeniden oyna</button><button class="btn alt" data-go="alistirma">Alıştırmalar</button></div></div>`;
  const tile = (side, id) => { const w = c.byId[id], done = G.done.has(id), sel = G.sel && G.sel.side === side && G.sel.id === id, bad = G.bad && G.bad.includes(side + id);
    return `<button class="tile ${side === 'L' ? 'ar' : ''} ${done ? 'done' : ''} ${sel ? 'sel' : ''} ${bad ? 'bad' : ''}" data-mt="${side}:${esc(id)}" ${done ? 'disabled' : ''}>${esc(side === 'L' ? say(w, S).ar : w.tr)}</button>`; };
  return `${backBtn('alistirma')}<h1>Eşleştirme</h1><div class="muted">${G.done.size}/${G.ids.length} eşleşti · ${G.miss} hata</div><div class="bar"><i style="width:${G.done.size / G.ids.length * 100}%"></i></div>
  <div class="match"><div>${G.L.map(id => tile('L', id)).join('')}</div><div>${G.R.map(id => tile('R', id)).join('')}</div></div>`;
}

/* ---------- Konuşarak çevir (Dinle-Çevir) ---------- */
export function dinle(c) {
  const v = c.ui.cv, L = CV.LANGS;
  const head = `<button class="btn alt" data-go="cevir">‹ Çevir</button><h1>Konuşarak çevir</h1>`;
  if (!NATIVE || !CV.available()) return head + '<div class="card welcome"><p style="margin:0">Konuşarak çeviri yalnızca Android uygulamasında çalışır.</p></div>';
  const th = v.theirs || 'ar', pair = v.mode === 'konus' ? [v.mine, th] : [v.from, v.to];
  const miss = v.have ? CV.missing(v.have, pair[0], pair[1]) : [];
  const chips = (attr, sel, list) => `<div class="chips">${list.map(l => `<button ${attr}="${l}" aria-pressed="${l === sel}">${L[l].name}</button>`).join('')}</div>`;
  const txt = (t, l, cls = '') => `<div class="${l === 'ar' ? 'ar' : 'tr'} ${cls}" dir="${CV.rtl(l) ? 'rtl' : 'ltr'}">${esc(t)}</div>`;
  let h = head + `<div class="seg" style="margin-bottom:12px"><button data-cvm="tek" aria-pressed="${v.mode !== 'konus'}">Çeviri</button><button data-cvm="konus" aria-pressed="${v.mode === 'konus'}">Karşılıklı konuşma</button></div>`;
  if (!v.have) h += '<p class="muted">Dil paketleri kontrol ediliyor…</p>';
  else if (miss.length) h += `<div class="card"><b>Dil paketi gerekli: ${miss.map(l => L[l].name).join(', ')}</b>
    <p class="muted" style="margin:6px 0 10px">Her biri yaklaşık 30 MB. Yalnızca bir kez, <b>Wi-Fi bağlıyken</b> Google'dan indirilir; sonra çeviri internetsiz çalışır.</p>
    ${v.dl ? `<p style="margin:0">⏳ İndiriliyor: <b>${L[v.dl].name}</b>… Wi-Fi bağlı değilse indirme bekler.</p>` : '<button class="btn" id="cvDl">⬇️ Dil paketlerini indir</button>'}</div>`;
  if (v.mode === 'konus') {
    h += `<p class="muted">Siz kendi dilinizde, karşınızdaki kendi dilinde (Arapça ya da İngilizce) konuşur. Telefon her konuşmayı diğer dile çevirip sesli okur.</p>
    <label class="muted">Sizin diliniz</label>${chips('data-cvmine', v.mine, ['tr', 'en'])}
    <label class="muted">Karşı tarafın dili</label>${chips('data-cvtheirs', th, CV.theirsFor(v.mine))}
    <div class="btns" style="margin:12px 0"><button class="btn" data-cvwho="ben"${v.busy ? ' disabled' : ''}>🎙️ Ben konuşuyorum (${L[v.mine].name})</button>
    <button class="btn" data-cvwho="o"${v.busy ? ' disabled' : ''}>🎙️ Karşı taraf (${esc(L[th].self)})</button></div>
    ${v.busy ? '<p class="muted">Dinliyorum / çeviriyorum…</p>' : ''}
    ${v.conv.slice().reverse().map((m, i) => `<div class="card cvb ${m.who === 'ben' ? 'ben' : 'o'}"><div class="muted" style="font-size:14px">${m.who === 'ben' ? 'Siz' : 'Karşı taraf'}: ${esc(m.src)}</div>${txt(m.out || '—', m.to)}
      ${m.out ? `<div class="btns"><button class="ib ghost" data-cvsp="${v.conv.length - 1 - i}" aria-label="Dinle">${I.spk}</button>${DF.has(c.S, { from: m.from, to: m.to, src: m.src, out: m.out }) ? '<button class="btn alt" disabled>✓ Defterde</button>' : `<button class="btn alt" data-cvnote="${v.conv.length - 1 - i}">📒 Defterime ekle</button>`}</div>` : ''}</div>`).join('')}
    ${v.conv.length ? '<button class="btn alt" id="cvClear">Konuşmayı temizle</button>' : ''}`;
  } else {
    h += `<label class="muted">Konuşulan / yazılan dil</label>${chips('data-cvf', v.from, ['tr', 'ar', 'en'])}
    <div style="text-align:center;margin:4px 0"><button class="ib ghost" id="cvSwap" aria-label="Dilleri değiştir">⇅</button></div>
    <label class="muted">Çevrilecek dil</label>${chips('data-cvt', v.to, ['tr', 'ar', 'en'].filter(l => l !== v.from))}
    <textarea id="cvText" dir="auto" rows="3" placeholder="Yazın ya da mikrofona dokunup konuşun" style="width:100%;margin-top:12px">${esc(v.text)}</textarea>
    <div class="btns"><button class="btn alt" id="cvMic"${v.busy ? ' disabled' : ''}>🎙️ Konuş</button><button class="btn" id="cvGo"${v.busy ? ' disabled' : ''}>${v.busy ? 'Çevriliyor…' : 'Çevir'}</button></div>
    ${v.out ? `<div class="card" style="margin-top:12px">${txt(v.out, v.to, 'cvout')}<div class="btns"><button class="ib ghost" id="cvSay" aria-label="Dinle">${I.spk}</button>${v.to === 'ar' ? '<button class="btn alt" id="cvShow">Büyük göster</button>' : ''}${DF.has(c.S, { from: v.from, to: v.to, src: v.src || v.text, out: v.out }) ? '<button class="btn alt" disabled>✓ Defterde</button>' : '<button class="btn alt" id="cvNote">📒 Defterime ekle</button>'}</div></div>` : ''}`;
  }
  return h + '<p class="muted" style="font-size:14px;margin-top:14px">Makine çevirisidir, hatalı olabilir. Önemli konularda bir bilene danışın. Çeviri telefonunuzda yapılır, yazdıklarınız bir yere gönderilmez.</p>';
}

export function defter(c) {
  const { S, ui } = c, today = dayKey(), L = CV.LANGS, list = S.defter || [], due = DF.due(S, today);
  const t = (txt, l, cls = '') => `<div class="${l === 'ar' ? 'ar' : 'tr'} ${cls}" dir="${CV.rtl(l) ? 'rtl' : 'ltr'}">${esc(txt)}</div>`;
  const spk = (txt, l) => `<button class="ib ghost" data-nsay="${esc(l)}" data-ntxt="${esc(txt)}" aria-label="Dinle">${I.spk}</button>`;
  const m = ui.nm === 'tekrar' ? 'tekrar' : 'liste';
  let h = `<button class="btn alt" data-go="cevir">‹ Çevir</button><h1>📒 Defterim</h1>
  <div class="seg" style="margin-bottom:12px"><button data-nm="liste" aria-pressed="${m === 'liste'}">Liste (${list.length})</button><button data-nm="tekrar" aria-pressed="${m === 'tekrar'}">Tekrar et${due.length ? ' (' + due.length + ')' : ''}</button></div>`;
  if (!list.length) return h + `<div class="card welcome"><p style="margin:0">Defteriniz boş. <b>Konuşarak çevir</b>'de bir çeviri yaptıktan sonra <b>📒 Defterime ekle</b>'ye basın. Kaydettiğiniz cümleler burada durur; uygulama onları belli aralıklarla size tekrar sorar.</p></div>
    <div class="btns"><button class="btn" data-go="dinle">🎙️ Konuşarak çevir</button></div>`;
  if (m === 'liste') return h + list.map(e => `<div class="card nt">${t(e.src, e.from, 'nsrc')}${t(e.out, e.to, 'nout')}
    <div class="row" style="margin-top:6px"><small class="muted grow">${esc(L[e.from] ? L[e.from].name : e.from)} → ${esc(L[e.to] ? L[e.to].name : e.to)} · ${esc(e.d)}</small>${spk(e.out, e.to)}<button class="ib ghost" data-ndel="${esc(e.id)}" aria-label="Sil">🗑️</button></div></div>`).join('')
    + '<p class="muted" style="font-size:14px">Defter yalnızca bu telefonda saklanır. Ayarlar > Yedekleme ile yedeğinize dahil olur.</p>';
  const pool = due.length ? due : ui.nall ? list : [];
  if (!pool.length) return h + `<div class="card welcome"><p style="margin:0">🎉 Bugün tekrar edilecek cümle yok. Sıradaki tekrar: <b>${esc(list.map(e => e.due).sort()[0])}</b>.</p></div><div class="btns"><button class="btn alt" id="nAll">Yine de hepsini çalış</button></div>`;
  const e = pool.find(x => x.id === ui.nq) || pool[0], sd = DF.sides(e), open = ui.nq === e.id && ui.nopen;
  return h + `<p class="muted">${due.length ? 'Bugün ' + due.length + ' cümle tekrar bekliyor.' : 'Serbest çalışma (tekrar günleri değişmez).'} Önce aklınızdan söyleyin, sonra <b>Göster</b>'e basın.</p>
  <div class="card nt">${t(sd.ask, sd.askL, 'nsrc')}<small class="muted">${esc(L[sd.askL] ? L[sd.askL].name : '')} → ${esc(L[sd.ansL] ? L[sd.ansL].name : '')}</small>
  ${open ? `${t(sd.ans, sd.ansL, 'nout')}<div class="btns">${spk(sd.ans, sd.ansL)}<button class="btn" data-nrev="${esc(e.id)}:1">✓ Bildim</button><button class="btn alt" data-nrev="${esc(e.id)}:0">Bilemedim</button></div>`
    : `<div class="btns"><button class="btn" data-nshow="${esc(e.id)}">Göster</button></div>`}</div>`;
}

/** Dilbilgisi: konu listesi, konu anlatımı ve kısa alıştırma. */
export function dilbilgisi(c) {
  const { S, ui } = c, D = c.data.gram;
  const head = `${subnav('dilbilgisi')}<h1>Dilbilgisi</h1>`;
  if (!D) return head + '<p class="err">Dilbilgisi içeriği yüklenemedi. Uygulamayı yeniden açın.</p>';
  const t = D.topics.find(x => x.id === ui.gt);
  if (!t) return head + `<p class="muted" style="margin-top:-6px">Arapçanın temel kurallarını kısa anlatımlar ve örneklerle öğrenin. Her konunun sonunda 5 soruluk bir alıştırma var.</p>
  <div class="lessons">${D.topics.map((x, i) => { const g = S.gram && S.gram[x.id], ok = G.done(S, x.id);
    return `<button class="lesson ${ok ? 'done' : ''}" data-gt="${esc(x.id)}"><span class="no">${x.icon || i + 1}</span><b>${esc(x.title)}</b><small>${esc(x.desc)}</small><span class="stars">${g ? (ok ? '✓ ' : '') + g.ok + '/' + g.n : 'Yeni'}</span></button>`; }).join('')}</div>
  <p class="muted" style="font-size:14px">${esc(D.note)}</p>`;
  const row = r => `<div class="card sent row gr"><div class="grow"><div class="ar">${esc(r.ar)}</div><div class="tl">${esc(r.tl)}</div><div class="tr">${esc(r.tr)}</div></div><button class="ib ghost" data-say="${esc(G.sayText(r.ar))}" aria-label="Dinle">${I.spk}</button></div>`;
  const back = `<button class="btn alt" data-gt="">‹ Dilbilgisi</button>`;
  if (ui.gq == null) return `${back}<h1>${t.icon || ''} ${esc(t.title)}</h1>
  <div class="card welcome">${t.intro.map(p => `<p>${esc(p)}</p>`).join('')}</div>
  ${t.sections.map(s => `<h2>${esc(s.h)}</h2>${s.rows.map(row).join('')}`).join('')}
  ${t.tip ? `<div class="card"><p style="margin:0">💡 ${esc(t.tip)}</p>${t.tipAr ? `<div class="ar" dir="rtl" style="font-size:26px;text-align:center;word-spacing:6px">${esc(t.tipAr)}</div>` : ''}</div>` : ''}
  <div class="btns" style="justify-content:center"><button class="btn gold big" data-gq="0">Alıştırmaya başla<small>${t.quiz.length} soru</small></button></div>`;
  if (ui.gq >= t.quiz.length) {
    const ok = ui.gok || 0, n = t.quiz.length, pass = ok / n >= 0.8;
    return `${back}<h1>${t.icon || ''} ${esc(t.title)}</h1><div class="card" style="text-align:center"><div style="font-size:44px">${pass ? '🎉' : '💪'}</div>
    <h2 style="margin:6px 0">${ok} / ${n} doğru</h2><p class="muted">${pass ? 'Bu konuyu tamamladınız.' : 'Konuyu bir kez daha okuyup tekrar deneyin. Tamamlamak için en az ' + Math.ceil(n * 0.8) + ' doğru gerekir.'}</p></div>
    <div class="btns" style="justify-content:center"><button class="btn alt" data-gq="">Konuya dön</button><button class="btn" data-gq="0">Tekrar çöz</button>${pass ? '<button class="btn gold" data-gnext>Sonraki konu ›</button>' : ''}</div>`;
  }
  const q = t.quiz[ui.gq], done = ui.gp != null, right = done && q.options[ui.gp] === q.answer;
  const opt = (o, i) => `<button class="btn ${done && o === q.answer ? '' : 'alt'}${q.oar ? ' ar' : ''}" data-gans="${i}" ${done ? 'disabled' : ''}${q.oar ? ' dir="rtl"' : ''} style="${q.oar ? 'font-size:22px;' : ''}${done && i === ui.gp && !right ? 'border-color:var(--bad,#c0392b)' : ''}">${esc(o)}</button>`;
  return `${back}<h1>${t.icon || ''} ${esc(t.title)}</h1><div class="muted">Soru ${ui.gq + 1} / ${t.quiz.length} · ${ui.gok || 0} doğru</div><div class="bar"><i style="width:${ui.gq / t.quiz.length * 100}%"></i></div>
  <div class="card" style="text-align:center;margin-top:10px">${q.ar ? `<div class="ar hq" dir="rtl">${esc(q.ar)}</div><button class="ib ghost" style="margin:0 auto" data-say="${esc(q.ar)}" aria-label="Dinle">${I.spk}</button>` : ''}<p style="font-weight:600">${esc(q.q)}</p>
  <div class="gopts">${q.options.map(opt).join('')}</div>
  ${done ? `<p style="font-weight:700" class="${right ? '' : 'err'}">${right ? 'Doğru!' : 'Doğrusu: ' + esc(q.answer)}</p><div class="btns" style="justify-content:center"><button class="btn" data-gq="${ui.gq + 1}">${ui.gq + 1 < t.quiz.length ? 'Sonraki soru ›' : 'Sonucu gör'}</button></div>` : ''}</div>`;
}

/** Ana sayfa araması: kutu ve sonuçlar. */
const bulBox = c => `<div class="bul"><input type="search" id="bq" placeholder="🔍 Uygulamada ara: Yâsîn, namaz vakti, su…" value="${esc(c.ui.bq || '')}" aria-label="Uygulamada ara" autocomplete="off"><div id="bulRes">${bulRes(c.ui.bq, c.ui.bres)}</div></div>`;
export function bulRes(q, list) {
  if (!q || !String(q).trim()) return '';
  if (!list || !list.length) return `<p class="muted" style="margin:8px 4px">“${esc(q)}” için bir şey bulunamadı. Başka bir kelimeyle deneyin.</p>`;
  return `<div class="bulist">${list.map((r, i) => `<button class="bulrow" data-bul="${i}"><span class="bi" aria-hidden="true">${r.i}</span><span class="grow"><b>${esc(r.t)}</b>${r.ar ? ` <span class="qar">${esc(r.ar)}</span>` : ''}<small>${esc(r.type)} · ${esc(r.s || '')}</small></span><span aria-hidden="true">›</span></button>`).join('')}</div>`;
}

/** Tesbih sayacı düğmesi (sayı yalnızca bu oturumda tutulur). */
export const tsbBtn = (id, n, max) => `<div class="tsb"><button class="btn tsbn${n >= max ? ' full' : ''}" data-tsb="${esc(id)}" aria-label="Say">${n >= max ? '✓ ' : '📿 '}<b>${n}</b> / ${max}</button>${n ? `<button class="btn alt" data-tsb0="${esc(id)}">Sıfırla</button>` : ''}</div>`;

/** Kaydı okuyanın görünen adı (izin metnine göre; ad istenmediyse “bir hocamız”). */
const okuyanNot = c => { const K = c.data.duaKayit; if (!K || !K.okuyan) return '';
  const ok = Object.entries(K.okuyan).filter(([p]) => Object.values(K.files || {}).some(f => String(f).startsWith(p + '/'))).map(x => x[1]);
  return ok.length ? `<p class="muted" style="font-size:13px">🎙️ Sesli okuyan: ${ok.map(esc).join(', ')}</p>` : ''; };
const satirSes = (c, id) => { const K = c.data.duaKayit && c.data.duaKayit.files || {}; return K[id] ? `<button class="btn alt mzp" data-dk="${esc(id)}" aria-label="Bu satırı dinle">${c.ui.dk === id ? '⏹' : '▶'}</button>` : ''; };

/* ---------- Dualarda ses: telefon sesi yok; ayetler yalnızca hafız sesiyle (test sürümünde, izin gelene kadar) ---------- */
const hzHas = (c, files) => !!(HZ.acik() && c.ui.hz && c.ui.hz.have && files.every(f => c.ui.hz.have.has(f)));
function duaSesKutusu(c) {
  const files = DS.files(c.data.dualar).filter(HZ.mevcut), z = c.ui.hz || {};
  const note = '';   // Dualar telefonun yapay sesiyle okunmaz (kullanıcı kararı); ayetler yalnızca hafız sesiyle.
  if (!HZ.acik() || !z.have || hzHas(c, files)) return note;
  const miss = files.filter(f => !z.have.has(f)).length;
  return note + `<div class="card hzbox" style="padding:10px 12px"><b>🎧 Ayetlerin hafız sesi</b>${HZ.deneme() ? ' <small class="muted">(test sürümü)</small>' : ''}<p class="muted" style="margin:4px 0 8px;font-size:14px">Dualardaki ayetleri ${esc(HZ.cur().name)} okuyuşuyla dinlemek için ${miss} küçük dosya bir kez indirilir.</p>`
    + (z.dl ? `<p style="margin:0">⏳ İndiriliyor: <b>${z.dl[0]}/${z.dl[1]}</b></p>` : '<button class="btn" id="hzDlDua">⬇️ İndir</button>') + '</div>';
}
function duaSes(c, it) {
  const segs = DS.segments(it), cur = c.ui.hz && c.ui.hz.cur;
  const kf = c.data.duaKayit && c.data.duaKayit.files[it.id];
  const kb = kf ? `<button class="btn" data-dk="${esc(it.id)}">${c.ui.dk === it.id ? '⏹ Durdur' : '▶ Dinle'}</button>` : '';
  const b = kb + segs.map(g => {
    if (g.kind === 'tts') return '';   // ayetsiz kısımlar için hafız kaydı yok; telefon sesi kullanılmaz
    if (!hzHas(c, g.files)) return '';
    const on = cur && g.files.includes(cur);
    return `<button class="btn alt" data-hzd="${esc(g.files.join(','))}">${on ? '⏹ Durdur' : '▶ ' + (g.partial ? 'Ayetin tamamını hafızdan dinle' : g.files.length > 1 ? 'Ayetleri hafızdan dinle' : 'Ayeti hafızdan dinle')}</button>`
      + (g.partial ? '<small class="muted" style="flex-basis:100%">Hafız kaydı ayetin tamamını okur; duadan önceki kelimeler de duyulur.</small>' : '');
  }).join('');
  return b ? `<div class="btns dses">${b}</div>` : '';
}

/* ---------- Diyaloglar ---------- */
function diyaloglar(c) {
  const { S, ui, data } = c, D = data.dia;
  if (!D) return '<p class="err">Diyaloglar yüklenemedi.</p>';
  const open = D.dialogs.filter(d => DY.isOpen(d, data.topics, c.open.sentences)), locked = D.dialogs.length - open.length;
  const d = open.find(x => x.id === ui.dy);
  if (!d) return `<p class="muted" style="margin-top:-6px">Kısa günlük konuşmalar. Önce dinleyin, sonra <b>Rol yap</b> ile bir tarafı siz söyleyin; uygulama öbür tarafı okur.</p>
  <div class="lessons">${open.map(x => { const r = S.dia && S.dia[x.id]; return `<button class="lesson ${r && r.pct >= 70 ? 'done' : ''}" data-dy="${esc(x.id)}"><span class="no">${x.icon}</span><b>${esc(x.title)}</b><small>${esc(x.desc)} · ${x.lines.length} satır</small><span class="stars">${r ? '%' + r.pct : 'Yeni'}</span></button>`; }).join('')}</div>
  ${locked ? `<div class="card level future" style="text-align:center"><b>🔒 ${locked} diyalog daha</b><p class="muted" style="margin-bottom:0">Dersler bölümünde ilerledikçe yeni konuşma konularıyla birlikte açılır.</p></div>` : ''}
  <p class="muted" style="font-size:13px">${esc(D.note)}</p>`;
  const L = DY.lines(d, c.sById), names = { a: d.roles.a, b: d.roles.b }, m = ui.dym === 'rol' ? 'rol' : 'dinle';
  const bubble = (l, i, cls = '') => `<div class="dyb ${l.who === 'a' ? 'me' : 'you'} ${ui.dyi === i ? 'playing' : ''} ${cls}"><div class="grow"><small>${esc(names[l.who])}</small><div class="ar" dir="rtl">${esc(l.ar)}</div><div class="tl">${esc(l.tl)}</div><div class="tr">${esc(l.tr)}</div></div>${m === 'dinle' ? `<button class="ib ghost" data-say="${esc(l.ar)}" aria-label="Dinle">${I.spk}</button>` : ''}</div>`;
  let h = `<button class="btn alt" data-dy="">‹ Diyaloglar</button><h2 style="margin:8px 0">${d.icon} ${esc(d.title)}</h2>
  <div class="seg" style="margin-bottom:10px"><button data-dym="dinle" aria-pressed="${m === 'dinle'}">👂 Dinle</button><button data-dym="rol" aria-pressed="${m === 'rol'}">🎭 Rol yap</button></div>`;
  if (m === 'dinle') return h + `<div class="btns" style="margin-top:0">${ui.dyplay ? '<button class="btn" id="dyStop">⏹ Durdur</button>' : '<button class="btn" id="dyAll">▶ Hepsini dinle</button>'}<button class="btn alt" id="dySlow">🐢 Yavaş dinle</button></div>`
    + `<div class="dyl">${L.map((l, i) => bubble(l, i)).join('')}</div>`;
  const P = ui.dyp;
  if (!P) return h + `<p>Hangi tarafı siz söyleyeceksiniz?</p><div class="btns" style="margin-top:0">${['a', 'b'].map(r => `<button class="btn ${r === 'a' ? '' : 'alt'}" data-dyrole="${r}">${r === 'a' ? '🙋 ' : '🧑 '}${esc(names[r])}</button>`).join('')}</div>
    <p class="muted" style="font-size:14px">Sıra size gelince Türkçesi gösterilir; Arapçasını söyleyin. Takılırsanız <b>İpucu</b>'na basın.</p>`;
  const mine = L.filter(l => l.who === P.role).length;
  if (P.i >= L.length) {
    const avg = DY.average(P.sc, mine);
    return h + `<div class="card" style="text-align:center"><div style="font-size:44px">${avg >= 70 ? '🎉' : '💪'}</div><h2 style="margin:6px 0">Ortalama %${avg}</h2><p class="muted">${avg >= 70 ? 'Diyaloğu başarıyla tamamladınız.' : 'Satırları dinleyip bir kez daha deneyin.'}</p></div>
      <div class="btns" style="justify-content:center"><button class="btn" data-dyrole="${P.role}">Tekrar</button><button class="btn alt" data-dyrole="${P.role === 'a' ? 'b' : 'a'}">Öbür rolü dene</button><button class="btn alt" data-dym="dinle">Dinle</button></div>`;
  }
  const cur = L[P.i], my = cur.who === P.role;
  h += `<div class="dyl">${L.slice(0, P.i).map((l, i) => bubble(l, i, 'past')).join('')}</div>`;
  if (!my) return h + `<div class="dyb you playing"><small>${esc(names[cur.who])}</small><div class="ar" dir="rtl">${esc(cur.ar)}</div><div class="tl">${esc(cur.tl)}</div><div class="tr">${esc(cur.tr)}</div></div><p class="muted">🔊 ${esc(names[cur.who])} konuşuyor…</p>`;
  const res = P.res;
  return h + `<div class="card dyturn"><b>Sıra sizde (${esc(names[P.role])}):</b><p style="font-size:19px;margin:6px 0">${esc(cur.tr)}</p>
    ${P.hint || res ? `<div class="ar" dir="rtl" style="font-size:24px">${esc(cur.ar)}</div><div class="tl">${esc(cur.tl)}</div>` : ''}
    <div class="btns">${res ? '<button class="btn gold" id="dyNext">Devam ›</button>' : ''}<button class="btn${res ? ' alt' : ''}" id="dyRec">${I.mic}${res ? 'Tekrar söyle' : 'Söyle'}</button>${P.hint || res ? `<button class="ib ghost" data-say="${esc(cur.ar)}" aria-label="Dinle">${I.spk}</button>` : '<button class="btn alt" id="dyHint">İpucu</button>'}${res ? '' : '<button class="btn alt" id="dyNext">Geç</button>'}</div>
    <div class="res" id="dyRes">${res ? scoreHtml(res) : ''}</div></div>`;
}

/* ---------- Kısa hikâyeler ---------- */
function hikayeler(c) {
  const { S, ui, data } = c, H = data.hik;
  if (!H) return '<p class="err">Hikâyeler yüklenemedi.</p>';
  const open = H.stories.filter(h => HK.isOpen(h, data.topics, c.open.sentences)), locked = H.stories.length - open.length;
  const h = open.find(x => x.id === ui.hky);
  if (!h) return `<p class="muted" style="margin-top:-6px">Kısa, kolay hikâyeler. Dinleyin, okuyun, sonra <b>Anladım mı?</b> sorularını cevaplayın.</p>
  <div class="lessons">${open.map(x => { const r = S.hik && S.hik[x.id]; return `<button class="lesson ${HK.done(S, x.id) ? 'done' : ''}" data-hky="${esc(x.id)}"><span class="no">${x.icon}</span><b>${esc(x.title)}</b><small>${esc(x.desc)} · ${x.lines.length} cümle</small><span class="stars">${r ? r.ok + '/' + r.n : 'Yeni'}</span></button>`; }).join('')}</div>
  ${locked ? `<div class="card level future" style="text-align:center"><b>🔒 ${locked} hikâye daha</b><p class="muted" style="margin-bottom:0">Dersler bölümünde ilerledikçe yeni konuşma konularıyla birlikte açılır.</p></div>` : ''}
  <p class="muted" style="font-size:13px">${esc(H.note)}</p>`;
  let out = `<button class="btn alt" data-hky="">‹ Hikâyeler</button><h2 style="margin:8px 0">${h.icon} ${esc(h.title)}</h2>`;
  if (ui.hkq == null) {
    const tr = !!ui.hktr;
    return out + `<div class="btns" style="margin-top:0">${ui.dyplay ? '<button class="btn" id="dyStop">⏹ Durdur</button>' : '<button class="btn" id="hkAll">▶ Dinle</button>'}<button class="btn alt" id="hkSlow">🐢 Yavaş</button><button class="btn alt" id="hkTr" aria-pressed="${tr}">${tr ? 'Türkçeyi gizle' : 'Türkçeyi göster'}</button></div>
    <div class="hkl">${h.lines.map((l, i) => `<div class="hkline ${ui.dyi === i ? 'playing' : ''}"><div class="grow"><div class="ar" dir="rtl">${esc(l.ar)}</div><div class="tl">${esc(l.tl)}</div>${tr ? `<div class="tr">${esc(l.tr)}</div>` : ''}</div><button class="ib ghost" data-say="${esc(l.ar)}" aria-label="Dinle">${I.spk}</button></div>`).join('')}</div>
    <div class="btns" style="justify-content:center"><button class="btn gold" data-hkq="0">❓ Anladım mı? (${h.quiz.length} soru)</button></div>`;
  }
  const n = h.quiz.length;
  if (ui.hkq >= n) {
    const ok = ui.hkok || 0, pass = HK.passed(ok, n);
    return out + `<div class="card" style="text-align:center"><div style="font-size:44px">${pass ? '🎉' : '💪'}</div><h2 style="margin:6px 0">${ok} / ${n} doğru</h2><p class="muted">${pass ? 'Hikâyeyi anladınız.' : 'Hikâyeyi bir kez daha dinleyip okuyun, sonra tekrar deneyin.'}</p></div>
      <div class="btns" style="justify-content:center"><button class="btn" data-hkq="0">Tekrar</button><button class="btn alt" data-hkq="">Hikâyeye dön</button><button class="btn alt" data-hky="">Diğer hikâyeler</button></div>`;
  }
  const q = h.quiz[ui.hkq], ans = ui.hkp != null, right = ans && q.options[ui.hkp] === q.answer;
  const opt = (o, i) => `<button class="btn ${ans && o === q.answer ? '' : 'alt'}" data-hkans="${i}" ${ans ? 'disabled' : ''} style="${ans && i === ui.hkp && !right ? 'border-color:var(--bad,#c0392b)' : ''}">${esc(o)}</button>`;
  return out + `<div class="card"><small class="muted">Soru ${ui.hkq + 1} / ${n}</small><p style="font-size:19px;margin:6px 0 12px">${esc(q.q)}</p>
    <div class="gopts">${q.options.map(opt).join('')}</div>
    ${ans ? `<p style="margin:10px 0 0"><b>${right ? '✅ Doğru' : '❌ Doğrusu: ' + esc(q.answer)}</b></p><div class="btns"><button class="btn gold" data-hkq="${ui.hkq + 1}">${ui.hkq + 1 < n ? 'Sonraki ›' : 'Sonucu gör'}</button></div>` : ''}</div>`;
}

/* ---------- Hızlı tur oyunları (60 saniye) ---------- */
export function hizli(c) {
  const { S } = c, Z = c.Z;
  if (!Z) return '<p>Oyun bulunamadı.</p>';
  const g = HZL.byId(Z.id), head = `${backBtn('alistirma')}<h1>${g.icon} ${esc(g.title)}</h1>`;
  if (Z.end) {
    return head + `<div class="card q"><div style="font-size:52px">${Z.res.rec ? '🏆' : Z.score ? '🎉' : '💪'}</div>
    <h2 style="margin:4px 0">${Z.score} puan</h2><p>${Z.ok} doğru · ${Z.miss} yanlış${Z.res.rec ? '<br><b>Yeni rekor!</b>' : `<br><span class="muted">Rekorunuz: ${Z.res.best}</span>`}${Z.xp ? `<br>+${Z.xp} günlük puan` : ''}</p>
    <div class="btns" style="justify-content:center"><button class="btn" data-hzl="${g.id}">Yeniden oyna</button><button class="btn alt" data-go="alistirma">Pratik</button></div></div>`;
  }
  const q = Z.q, fb = Z.fb, dis = fb ? 'disabled' : '', ar = say(q.w, S).ar;
  const cls = (val, i) => fb ? (val === q.answer ? '' : fb.i === i ? ' bad' : ' alt') : ' alt';
  let body;
  if (Z.id === 'dy') body = `<div class="ar" dir="rtl" style="font-size:40px">${esc(ar)}</div><p style="font-size:22px;margin:6px 0 14px"><span class="muted" style="font-size:16px">Anlamı:</span> <b>${esc(q.shown)}</b></p>
    <div class="gopts hzlo"><button class="btn${cls(true, 1)}" data-hzc="1" ${dis}>✅ Doğru</button><button class="btn${cls(false, 0)}" data-hzc="0" ${dis}>❌ Yanlış</button></div>`;
  else if (Z.id === 'kulak') body = `<button class="btn alt" data-say="${esc(ar)}" style="margin-bottom:12px">${I.spk} Tekrar dinle</button>
    <div class="gopts hzlo img">${q.options.map((o, i) => `<button class="btn${cls(o, i)}" data-hzc="${i}" ${dis}>${esc(o)}</button>`).join('')}</div>`;
  else body = `<div class="ar" dir="rtl" style="font-size:40px;margin-bottom:12px">${esc(ar)}</div>
    <div class="gopts hzlo">${q.options.map((o, i) => `<button class="btn${cls(o, i)}" data-hzc="${i}" ${dis}>${esc(o)}</button>`).join('')}</div>`;
  return head + `<div class="hzlbar"><span>⏱ <b id="hzlT">${Math.max(0, Math.ceil((Z.endAt - Date.now()) / 1000))}</b> sn</span><span>Puan <b>${Z.score}</b></span>${Z.streak >= 3 ? `<span>🔥 ${Z.streak}</span>` : ''}</div>
  <div class="card q" style="text-align:center">${body}</div>`;
}

/* ---------- Lisanslar ve kaynaklar ---------- */
export function lisans(c) {
  const a = u => `<span style="user-select:text;word-break:break-all">${esc(u)}</span>`;   // düz yazı: uygulama dış sayfa açmaz
  const row = (title, sub) => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>${title}</b><div class="muted" style="font-size:14px">${sub}</div></div>`;
  return `${backBtn('ayarlar')}<h1>Lisanslar ve kaynaklar</h1>
  <p class="muted">${esc(LS.COPYRIGHT)} Uygulama aşağıdaki açık kaynak yazılımları, yazı tiplerini ve kaynakları kullanır; hepsine teşekkür ederiz.</p>
  <h2>İçerik kaynakları</h2><div class="card">${LS.CONTENT.map(x => row(esc(x.t), esc(x.d) + (x.l ? ' · <b>' + esc(x.l) + '</b>' : '') + (x.u ? '<br>' + a(x.u) : ''))).join('')}${row(esc(LS.HAFIZ.t), esc(LS.HAFIZ.d))}</div>
  <h2>Yazılım kütüphaneleri</h2><div class="card">${LS.LIBS.map(([p, v, l, by, u]) => row(esc(p) + ' <span class="muted">' + esc(v) + '</span>', esc(l) + ' · © ' + esc(by) + '<br>' + a(u))).join('')}
  ${LS.PLATFORM.map(([n, l, by, u]) => row(esc(n), esc(l) + ' · © ' + esc(by) + '<br>' + a(u))).join('')}</div>
  <h2>Yazı tipleri</h2><div class="card">${LS.FONTS.map(([n, , l, cp]) => row(esc(n), esc(l) + ' · ' + esc(cp))).join('')}</div>
  <h2>Lisans metinleri</h2>
  <details class="card"><summary><b>MIT License</b></summary><p class="muted" style="white-space:pre-wrap;font-size:13px">${esc(LS.MIT)}</p></details>
  <details class="card"><summary><b>Apache License 2.0</b></summary><p class="muted" style="font-size:13px">${esc(LS.APACHE)}</p></details>
  <details class="card"><summary><b>SIL Open Font License 1.1</b></summary><p class="muted" style="font-size:13px">${esc(LS.OFL)}</p></details>
  <details class="card"><summary><b>CC BY 4.0</b></summary><p class="muted" style="font-size:13px">${esc(LS.CCBY)}</p></details>`;
}

/* ---------- Dini eğitim etkinlikleri (dini.js) ---------- */
export function dini(c) {
  const { S, ui, data } = c, D = data.dini, z = ui.dn;
  if (!D) return `${backBtn('rehber')}<p class="err">Dini eğitim içeriği yüklenemedi.</p>`;
  const warn = D.reviewed ? '' : `<p class="muted" style="font-size:14px">ℹ️ ${esc(D.note)}</p>`;
  if (!z) return `${backBtn('rehber')}<h1>🌙 Dini eğitim</h1><p class="muted" style="margin-top:-6px">Kısa etkinliklerle temel dini bilgiler. Her tur birkaç dakika sürer.</p>
    <div class="modes"><button class="mode" data-go="peygamber"><b>🌴 Peygamberler soy ağacı</b><small>Kur'an'da adı geçen 25 peygamber: kim kimin oğlu, kardeşi, soyundan? Dokunun, kısaca tanıyın.</small></button><button class="mode" data-go="aile"><b>👨‍👩‍👧 Aile yarışması</b><small>Aynı telefonda 2-6 kişi sırayla soru cevaplar; en çok bilen kazanır.${S.aile && S.aile.n ? ` · ${S.aile.n} oyun oynandı` : ''}</small></button><button class="mode" data-go="etkinlik"><b>🎨 El işi ve etkinlik</b><small>Evde yapılacak dini el işleri ve etkinlikler, adım adım.</small></button>${DN.GAMES.map(g => { const r = S.dini && S.dini[g.id]; return `<button class="mode" data-dng="${g.id}"><b>${g.icon} ${esc(g.title)}</b><small>${esc(g.hint)} ${DN.TUR[g.id]} ${g.id === 'sir' ? 'etkinlik' : DN.PAIRS.includes(g.id) ? 'çift' : 'soru'}.${r ? ` · Rekor: ${r.best} puan` : ''}</small></button>`; }).join('')}</div>${warn}`;
  const g = DN.byId(z.id), n = z.ids.length, head = `<button class="btn alt" data-dng="">‹ Dini eğitim</button><h1 style="margin-bottom:0">${g.icon} ${esc(g.title)}</h1>`;
  if (z.end) return head + `<div class="card q"><div style="font-size:52px">${z.out.rec ? '🏆' : z.score ? '🎉' : '💪'}</div>
    <h2 style="margin:4px 0">${z.score} puan</h2><p>${z.id === 'yar' ? (z.over === 'win' ? `${n} sorunun hepsini bildiniz!` : z.over === 'quit' ? `${z.ok} soruyu bildiniz ve kazancınızla çekildiniz.` : `${z.ok} soruyu bildiniz. Yanlış cevapla yarışma bitti${z.score ? ', baraj puanınız kaldı' : ''}.`) : z.id === 'haf' ? `${n} çifti ${z.moves} hamlede buldunuz` : z.id === 'esl' ? `${n} çifti ${z.miss ? z.miss + ' yanlışla' : 'hiç yanlış yapmadan'} eşleştirdiniz` : `${z.ok} / ${n} doğru`}${z.out.rec ? '<br><b>Yeni rekor!</b>' : `<br><span class="muted">Rekorunuz: ${z.out.best}</span>`}${z.xp ? `<br>+${z.xp} günlük puan` : ''}</p>
    <div class="btns" style="justify-content:center"><button class="btn" data-dng="${g.id}">Yeniden oyna</button><button class="btn alt" data-dng="">Diğer etkinlikler</button></div></div>`;
  if (z.id === 'haf') {
    const H = DN.itemsOf(D, 'haf'), card = (id, k) => { const x = H.find(h => h.id === id), up = z.open.includes(k) || z.got.includes(k);
      return `<button class="hfk${z.got.includes(k) ? ' ok' : up ? ' up' : ''}" data-dnh="${k}"${up ? ' disabled' : ''} aria-label="${up ? esc(x.tr) : 'Kapalı kart'}">${up ? `<span class="ic">${x.icon}</span><b>${esc(x.tr)}</b><span class="ar" dir="rtl">${esc(x.ar)}</span>` : '<span class="q">?</span>'}</button>`; };
    return head + `<p class="muted" style="margin:2px 0 10px">${z.moves} hamle · ${z.got.length / 2} / ${n} çift</p><div class="hfg">${z.deck.map(card).join('')}</div>` + warn;
  }
  if (z.id === 'yar') {
    const it = DN.itemsOf(D, 'yar').find(x => x.id === z.ids[z.i]), q = z.q, right = it.o[0], done = q.pick != null, ok = done && q.opts[q.pick] === right;
    const lv = ['', 'Kolay', 'Orta', 'Zor'][it.lv] || '';
    const lad = DN.LADDER.map((p, k) => `<span class="ylp${k < z.c ? ' ok' : ''}${k === z.i && !z.over ? ' on' : ''}${DN.BARAJ.includes(k + 1) ? ' bj' : ''}">${p}</span>`).join('');
    const opts = q.opts.map((o, k) => q.hide === k ? '<button class="btn alt" disabled style="visibility:hidden">—</button>'
      : `<button class="btn${done ? (o === right ? '' : k === q.pick ? ' bad' : ' alt') : ' alt'}" data-ynb="${k}"${done ? ' disabled' : ''}>${esc(o)}</button>`).join('');
    const jk = done ? '' : `<div class="btns" style="justify-content:center"><button class="btn alt" id="yJ50"${z.j50 ? ' disabled' : ''}>½ Yarı yarıya</button><button class="btn alt" id="yPas"${z.jpas ? ' disabled' : ''}>⏭ Pas</button>${z.c ? `<button class="btn alt" id="yQuit">🏳️ Çekil (${DN.prize(z.c)} puan)</button>` : ''}</div>`;
    const after = !done ? '' : ok ? `<div class="card" style="margin-top:10px"><b>✅ Doğru! Kazancınız: ${z.score} puan</b>${z.over === 'win' ? '<p style="margin:6px 0 0">Tebrikler, bütün soruları bildiniz!</p>' : DN.BARAJ.includes(z.c) ? '<p style="margin:6px 0 0">🛡️ Barajı geçtiniz: bu puan artık güvende.</p>' : ''}</div>
      <div class="btns" style="justify-content:center">${z.over ? '<button class="btn gold" id="dnNext">Sonucu gör</button>' : `<button class="btn gold" id="dnNext">Sonraki soru › (${DN.LADDER[z.c]} puan)</button><button class="btn alt" id="yQuit">🏳️ Çekil</button>`}</div>`
      : `<div class="card" style="margin-top:10px"><b>💡 Doğrusu: ${esc(right)}</b><p style="margin:6px 0 0">Yarışma bitti. ${z.score ? `Baraj puanınız: ${z.score}` : 'Baraja ulaşılmadığı için puan kalmadı.'}</p></div><div class="btns" style="justify-content:center"><button class="btn gold" id="dnNext">Sonucu gör</button></div>`;
    return head + `<div class="yld" aria-label="Puan basamakları">${lad}</div>
      <p class="muted" style="margin:6px 0 10px">Soru ${z.i + 1} / ${n} · ${lv} · Kazancınız: <b>${DN.prize(z.c)}</b> puan${z.i === 0 && !done ? '<br>Çerçeveli basamaklar barajdır: oraya ulaşınca, yanlış cevapta bile o puan kalır.' : ''}</p>
      <p style="font-size:20px;margin:0 0 12px"><b>${esc(it.q)}</b></p><div class="gopts hzlo" style="grid-template-columns:1fr">${opts}</div>${jk}${after}` + warn;
  }
  if (z.id === 'esl') {
    const E = DN.itemsOf(D, 'esl'), x = id => E.find(e => e.id === id) || {}, bad = z.bad || [];
    const b = (id, side) => { const ok = z.got.includes(id), on = side === 'l' && z.sel === id, wr = bad[side === 'l' ? 0 : 1] === id;
      return `<button class="esb${ok ? ' ok' : wr ? ' bad' : on ? ' on' : ''}" data-dne${side}="${id}"${ok ? ' disabled' : ''} aria-pressed="${on}">${esc(x(id)[side])}</button>`; };
    return head + `<p class="muted" style="margin:2px 0 10px">${z.got.length} / ${n} eşleşti${z.miss ? ` · ${z.miss} yanlış` : ''}</p>
      <p style="margin:0 0 10px${z.need || z.bad ? ';color:var(--bad,#c0392b)' : ''}">${z.bad ? 'Olmadı, bunlar eş değil. Tekrar deneyin.' : z.need ? 'Önce soldan birini seçin.' : z.sel ? 'Şimdi sağdaki eşine dokunun.' : 'Soldan birini seçin, sonra sağdaki eşine dokunun.'}</p>
      <div class="esg"><div>${z.L.map(id => b(id, 'l')).join('')}</div><div>${z.R.map(id => b(id, 'r')).join('')}</div></div>` + warn;
  }
  const it = DN.itemsOf(D, z.id).find(x => x.id === z.ids[z.i]), q = z.q;
  const step = `<p class="muted" style="margin:2px 0 10px">${g.id === 'sir' ? 'Etkinlik' : 'Soru'} ${z.i + 1} / ${n} · ${z.score} puan</p>`;
  const next = `<div class="btns" style="justify-content:center"><button class="btn gold" id="dnNext">${z.i + 1 < n ? 'Sonraki ›' : 'Sonucu gör'}</button></div>`;
  const info = (ok, txt, extra = '') => `<div class="card" style="margin-top:10px"><b>${ok ? '✅ Doğru!' : '💡 Doğrusu:'}</b>${extra}${txt ? `<p class="muted" style="margin:6px 0 0">${esc(txt)}</p>` : ''}</div>`;
  let body = '';
  if (z.id === 'bilgi') {
    const done = q.pick != null, right = it.o[0];
    body = `<p style="font-size:20px;margin:0 0 12px"><b>${esc(it.q)}</b></p><div class="gopts hzlo" style="grid-template-columns:1fr">${q.opts.map((o, i) => `<button class="btn${done ? (o === right ? '' : i === q.pick ? ' bad' : ' alt') : ' alt'}" data-dnb="${i}"${done ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div>`
      + (done ? info(q.opts[q.pick] === right, '', q.opts[q.pick] === right ? '' : ' ' + esc(right)) + next : '');
  } else if (z.id === 'dy') {
    const done = q.pick != null, cls = v => done ? (v === it.a ? '' : v === q.pick ? ' bad' : ' alt') : ' alt';
    body = `<p style="font-size:21px;margin:0 0 12px"><b>${esc(it.q)}</b></p><div class="gopts hzlo" style="grid-template-columns:1fr"><button class="btn${cls(true)}" data-dnd="1"${done ? ' disabled' : ''}>Doğru</button><button class="btn${cls(false)}" data-dnd="0"${done ? ' disabled' : ''}>Yanlış</button></div>`
      + (done ? info(q.pick === it.a, it.info, q.pick === it.a ? '' : ` Bu cümle ${it.a ? 'doğrudur' : 'yanlıştır'}.`) + next : '');
  } else if (z.id === 'bul') {
    const L = DN.letters(it.a), done = q.res === 'ok' || q.res === 'show', shown = q.res === 'show' ? L.map((_, k) => k) : null;
    const box = k => { const ch = shown ? L[k] : q.fill[k] != null ? q.t[q.fill[k]] : ''; return `<button class="bmk${q.res === 'bad' ? ' bad' : done ? ' ok' : ''}" data-dnf="${k}"${done || q.fill[k] == null ? ' disabled' : ''} aria-label="${ch ? ch + ' harfini kaldır' : 'Boş kutu'}">${esc(ch)}</button>`; };
    body = `<p style="font-size:20px;margin:0 0 12px"><b>${esc(it.q)}</b></p><div class="bmrow">${L.map((_, k) => box(k)).join('')}</div>
      ${q.res === 'bad' ? '<p style="text-align:center;margin:6px 0 0;color:var(--bad,#c0392b)">Olmadı. Harfe dokunup kaldırın ya da Sil ile düzeltin.</p>' : ''}
      ${done ? '' : `<div class="bmrow tiles">${q.t.map((ch, i) => `<button class="bmt" data-dnt="${i}"${q.fill.includes(i) ? ' disabled' : ''}>${esc(ch)}</button>`).join('')}</div>
      <div class="btns" style="justify-content:center"><button class="btn alt" id="dnDel"${q.fill.length ? '' : ' disabled'}>⌫ Sil</button><button class="btn alt" id="dnHint">💡 İpucu</button><button class="btn alt" id="dnSkip">Geç</button></div>`}`
      + (done ? info(q.res === 'ok', it.info, ` <span class="ar" dir="rtl" style="font-size:24px;display:block;margin-top:4px">${esc(it.ar)}</span>`) + next : '');
  } else if (z.id === 'sir') {
    const done = q.res === 'ok' || q.res === 'show', ord = q.res === 'show' ? it.items.map((_, k) => k) : q.order, mk = q.res === 'bad' ? DN.marks(ord) : null;
    body = `<p style="font-size:20px;margin:0 0 4px"><b>${esc(it.q)}</b></p><p class="muted" style="margin:0 0 10px">${done ? '' : 'Maddelere doğru sırayla dokunun. Dizdiğiniz maddeye dokunursanız geri alınır.'}</p>
      <div class="srl">${ord.map((x, k) => `<button class="srm on${mk ? (mk[k] ? ' ok' : ' bad') : done ? ' ok' : ''}" data-dsx="${k}"${done || mk ? ' disabled' : ''}><span class="no">${k + 1}</span>${esc(it.items[x])}</button>`).join('')}</div>
      ${done || mk ? '' : `<div class="srl">${q.mix.filter(x => !q.order.includes(x)).map(x => `<button class="srm" data-dsp="${x}"><span class="no">·</span>${esc(it.items[x])}</button>`).join('')}</div>`}
      ${mk ? `<p style="color:var(--bad,#c0392b);margin:8px 0 0">${mk.filter(Boolean).length} / ${mk.length} madde yerinde. Kırmızılar yanlış yerde.</p><div class="btns" style="justify-content:center"><button class="btn" id="dsRetry">Tekrar dene</button><button class="btn alt" id="dnSkip">Doğrusunu göster</button></div>`
        : done ? info(q.res === 'ok', it.info) + next
        : `<div class="btns" style="justify-content:center"><button class="btn gold" id="dsChk"${q.order.length === it.items.length ? '' : ' disabled'}>Kontrol et</button>${q.order.length ? '<button class="btn alt" id="dsClr">Temizle</button>' : ''}</div>`}`;
  }
  return head + step + `<div class="card">${body}</div>` + warn;
}

/* ---------- Namaz nasıl kılınır? (namaz.js) ---------- */
export function namaz(c) {
  const { S, ui, data } = c, N = data.namaz, z = ui.nz;
  const head = `${backBtn('rehber')}<h1>Namaz nasıl kılınır?</h1>`;
  if (!N) return head + '<p class="err">Namaz rehberi yüklenemedi.</p>';
  const mz = N.mezhepler.some(m => m.id === S.mezhep) ? S.mezhep : 'hanefi', mName = N.mezhepler.find(m => m.id === mz).name;
  const L = NZ.steps(N, mz, z.r), i = Math.min(z.i, L.length - 1), st = L[i];
  const duas = c.data.dualar ? c.data.dualar.cats.flatMap(x => x.items) : [];
  const dua = id => { const it = duas.find(x => x.id === id); if (!it) return '';
    return `<details class="nzd"><summary><b>${esc(it.title)}</b></summary>${it.parts.map(p => `<div class="dtext" dir="rtl">${esc(p.ar)}</div>`).join('')}<div class="tl">${esc(it.tl)}</div>${it.tr ? `<p style="margin:6px 0 0">${esc(it.tr)}</p>` : ''}${c.data.duaKayit && c.data.duaKayit.files && c.data.duaKayit.files[id] ? `<div class="btns"><button class="btn" data-dk="${esc(id)}">${c.ui.dk === id ? '⏹ Durdur' : '▶ Dinle'}</button></div>` : ''}</details>`; };
  return head + `<div class="seg sub">${N.mezhepler.map(m => `<button data-nzm="${m.id}" aria-pressed="${m.id === mz}">${esc(m.name)}</button>`).join('')}</div>
    <div class="chips">${N.namazlar.map(n => `<button data-nzr="${n.r}" aria-pressed="${n.r === z.r}">${esc(n.title)}</button>`).join('')}</div>
    <p class="muted" style="text-align:center;margin:4px 0 8px">— ${esc(mName)} mezhebine göre —</p>
    <div class="card nzs"><div class="row"><span class="nzno">${i + 1}</span><b class="grow" style="font-size:20px">${esc(st.title)}</b><span style="font-size:30px">${st.icon}</span></div>
      <p style="font-size:17px;line-height:1.55">${esc(st.text)}</p>
      ${st.ar.map(([a, t], ai) => `<div class="nzar">${satirSes(c, 'nz:' + st.id + '.' + ai)}<div class="ar" dir="rtl">${esc(a)}</div><div class="tl">${esc(t)}</div></div>`).join('')}
      ${st.fatiha ? '<div class="btns"><button class="btn alt" data-sure="1">📖 Fâtiha suresini aç</button></div>' : ''}
      ${st.dua.map(dua).join('')}${st.dua.includes('tehiyyat') && mz !== 'hanefi' && mz !== 'hanbeli' ? `<p class="muted" style="font-size:13px">${esc(N.notes.tehiyyat)}</p>` : ''}
      ${st.id === 'selam' ? '<div class="btns"><button class="btn alt" data-nzt>📿 Namaz tesbihatı</button></div>' : ''}</div>
    <div class="nzbar"><button class="btn alt" id="nzPrev"${i === 0 ? ' disabled' : ''}>‹ Geri</button><b>${i + 1} / ${L.length}</b><button class="btn gold" id="nzNext"${i === L.length - 1 ? ' disabled' : ''}>İleri ›</button></div>
    <div class="btns" style="justify-content:center"><button class="btn alt" data-go="anlam">💬 Namazda ne diyorum? Kelime kelime anlamı</button></div>
    ${okuyanNot(c)}${N.reviewed ? '' : `<p class="muted" style="font-size:14px">ℹ️ ${esc(N.note)}</p>`}`;
}

/* ---------- Kıble yönü (kible.js) ---------- */
export function kible(c) {
  const { S, data } = c, ct = S.city && P.city(data.cities, S.city);
  const sel = `<label for="citySel" class="muted">Şehir</label><select id="citySel"><option value="">Şehir seçin</option>${data.cities.map(x => `<option value="${x[0]}" ${S.city === x[0] ? 'selected' : ''}>${esc(x[1])}</option>`).join('')}</select>`;
  const head = `${backBtn('rehber')}<h1>Kıble yönü</h1>`;
  if (!ct) return head + sel + '<p class="muted">Kıble yönünü hesaplamak için şehrinizi seçin. Konum izni gerekmez.</p>';
  const q = Math.round(KB.bearing(ct.lat, ct.lon)), km = Math.round(KB.distance(ct.lat, ct.lon));
  if (km < 25) return head + sel + `<div class="card"><b>🕋 ${esc(ct.name)}</b><p style="margin:6px 0 0">Kâbe'ye çok yakınsınız. Burada pusula yerine Kâbe'yi ya da Mescid-i Haram'ın yönünü görerek yönelin; şehir içindeki her noktada kıble yönü farklıdır.</p></div>`;
  const ticks = [['K', 0], ['D', 90], ['G', 180], ['B', 270]].map(([t, a]) => `<text x="${100 + 78 * Math.sin(a * Math.PI / 180)}" y="${100 - 78 * Math.cos(a * Math.PI / 180) + 6}" text-anchor="middle" class="kbt${t === 'K' ? ' n' : ''}">${t}</text>`).join('');
  // iPhone/iPad: pusula izni düğmesi, kaydırmadan görünsün diye pusulanın üstünde.
  const perm = KB.needsPermission() && c.ui.kbPerm !== 'granted';
  const permBox = perm ? `<div class="card welcome" style="text-align:center"><button class="btn" id="kbPerm">🧭 Pusulayı başlat</button>
    <p class="muted" id="kbHint" style="margin:8px 0 0">${c.ui.kbPerm ? 'Pusula izni verilmedi. Uygulamayı (Safari sekmesini) kapatıp yeniden açın, “Pusulayı başlat”a basın ve çıkan soruda <b>İzin ver</b>’i seçin. İzin olmadan da aşağıdaki açıyı kullanabilirsiniz.' : 'iPhone ve iPad’de pusula için izin gerekir. Düğmeye basın ve çıkan soruda <b>İzin ver</b>’i seçin.'}</p></div>` : '';
  return head + sel + permBox + `<div class="kbbox"><div class="kbwrap">
    <svg id="kbDial" viewBox="0 0 200 200" class="kbdial"><circle cx="100" cy="100" r="94" class="kbring"/>${ticks}
      <g transform="rotate(${q} 100 100)"><line x1="100" y1="100" x2="100" y2="22" class="kbq"/><text x="100" y="20" text-anchor="middle" font-size="22">🕋</text></g></svg>
    <svg viewBox="0 0 200 200" class="kbneedle"><polygon points="100,30 106,100 94,100" /><circle cx="100" cy="100" r="6"/></svg></div>
    <p class="kbdeg"><b id="kbHead">–</b><br><small class="muted">Telefonun yönü</small></p>
    ${perm ? '</div>' : `<h2 id="kbMsg" class="kbmsg">Pusula bekleniyor…</h2>
    <p class="muted" id="kbHint" style="text-align:center;margin-top:0">Telefonu düz tutun ve yavaşça kendi çevrenizde dönün.</p></div>`}
    <div class="card"><b>🕋 ${esc(ct.name)} için kıble: ${q}°</b><p class="muted" style="margin:4px 0 0">Kuzeyden saat yönünde ${q} derece · Kâbe'ye kuş uçuşu ${km.toLocaleString('tr-TR')} km</p></div>
    <p class="muted" style="font-size:14px">Yön, seçtiğiniz il merkezinin koordinatına göre hesaplanır; aynı il içinde fark çok küçüktür. Pusula metal eşyalardan, mıknatıslardan ve elektronik cihazlardan etkilenir. Yön tutarsız görünürse telefonu havada birkaç kez 8 çizerek hareket ettirin. Kesin yön için caminin kıblesini esas alın.</p>`;
}

/* ---------- Müezzinlik: ezan, kamet, tesbihat ---------- */
/* ---------- Hatim planı (hatim.js): Kur'an metni yok, yalnızca takip ---------- */
/* ---------- Haftalık aile raporu (haftalik.js) ---------- */
export function haftalik(c) {
  const { S } = c, today = dayKey(), L = allProfiles(S), r = HF.report(L, today), many = L.length > 1;
  const row = (p, i) => `<div class="card hfr${r.top.includes(p.name) ? ' star' : ''}"><div class="row"><span class="pri">${r.top.includes(p.name) ? '⭐' : p.icon}</span>
    <div class="grow"><b>${esc(p.name)}</b>${p.id === (profiles() || { active: 'p1' }).active ? ' <span class="muted" style="font-size:13px">(açık profil)</span>' : ''}
    <div class="muted" style="font-size:14px">${p.days}/7 gün · ${p.words} yeni kelime · ${p.lessons} ders · ${p.answers ? 'doğruluk %' + p.pct : 'soru yok'}${p.cuz ? ` · 📗 ${p.cuz} cüz` : ''}${p.streak >= 2 ? ` · 🔥 ${p.streak} gün seri` : ''}</div></div>
    <div class="hfp"><b>${p.xp}</b><small>puan</small></div></div></div>`;
  return `${backBtn('rapor')}<h1>📊 Haftalık aile raporu</h1><p class="muted" style="margin-top:-6px">${esc(HF.aralik(r))} · son 7 gün</p>
    ${r.top.length ? `<div class="card q"><div style="font-size:44px">🏆</div><b style="font-size:20px">Haftanın yıldızı: ${esc(r.top.join(', '))}</b>${many ? `<p class="muted" style="margin:6px 0 0">Ailece ${r.total.xp} puan, ${r.total.words} yeni kelime${r.total.cuz ? `, ${r.total.cuz} cüz` : ''}.</p>` : ''}</div>`
      : '<div class="card q"><b>Bu hafta henüz çalışılmadı.</b><p class="muted" style="margin:6px 0 0">Bugün birkaç dakikalık bir dersle başlayın!</p></div>'}
    ${r.rows.map(row).join('')}
    <div class="btns" style="justify-content:center"><button class="btn gold" id="hfShare">📤 Resim olarak paylaş</button><button class="btn alt" id="hfCopy">📋 Metni kopyala</button></div>
    ${many ? '' : '<p class="muted" style="font-size:14px">Ailede başkaları da aynı telefonu kullanıyorsa Ayarlar > Kardeş profilleri ile profil ekleyin; rapor herkesi yan yana gösterir.</p>'}
    <p class="muted" style="font-size:14px">Rapor yalnızca bu telefondaki profillerden hazırlanır; siz paylaşmadıkça hiçbir yere gönderilmez.</p>`;
}

/* ---------- Kardeş profilleri (state.js) ---------- */
export function profil(c) {
  const { S, ui } = c, P = profiles(), f = ui.pr;
  const list = P ? P.list : [{ id: 'p1', name: S.name || 'Ben', icon: ICONS[3] }], act = P ? P.active : 'p1';
  const row = p => `<div class="card row prr"><span class="pri">${p.icon}</span><b class="grow">${esc(p.name)}</b>${p.id === act ? '<span class="prk">Açık</span>'
    : `<button class="btn" data-prg="${p.id}">Geç</button>${p.id !== 'p1' ? `<button class="btn alt" data-prd="${p.id}" aria-label="${esc(p.name)} profilini sil">🗑</button>` : ''}`}</div>`;
  return `${backBtn('ayarlar')}<h1>👨‍👩‍👧 Kardeş profilleri</h1>
    <p class="muted" style="margin-top:-6px">Aynı telefonu birden çok kişi kullanıyorsa her biri kendi profilinde çalışsın. Dersler, kelimeler, puanlar, seri, rozetler ve oyun rekorları her profilde ayrı tutulur.</p>
    ${list.map(row).join('')}
    <div class="btns"><button class="btn alt" data-go="haftalik">📊 Haftalık aile raporu</button></div>
    ${list.length < PROF_MAX ? `<div class="card"><b>＋ Yeni profil</b>
      <input id="prName" class="prin" maxlength="20" placeholder="Adı (ör. Zeynep)" value="${esc(f.name)}" style="width:100%;margin-top:8px">
      <div class="prics">${ICONS.map(i => `<button data-pri="${i}" aria-pressed="${f.icon === i}" aria-label="Simge ${i}">${i}</button>`).join('')}</div>
      <div class="btns"><button class="btn gold" id="prAdd">Profili ekle</button></div></div>` : `<p class="muted">En fazla ${PROF_MAX} profil olabilir.</p>`}
    <p class="muted" style="font-size:14px">Şehir, alarmlar ve hatırlatmalar, ses ve görünüm ayarları bütün profillerde ortaktır. Yedek alırken (Ayarlar > Yedekleme) yalnızca açık olan profil yedeklenir; her profil için ayrı yedek alın. Bilgiler yalnızca bu telefonda saklanır.</p>`;
}

export function aile(c) {
  const { S, ui, data } = c, D = data.dini, f = ui.af, z = f.z, head = `${backBtn('dini')}<h1>👨‍👩‍👧 Aile yarışması</h1>`;
  if (!D) return head + '<p class="err">Sorular yüklenemedi.</p>';
  if (!f.names) f.names = S.aile && S.aile.names && S.aile.names.length >= AF.MIN ? S.aile.names.slice(0, AF.MAX) : ['', ''];
  const warn = D.reviewed ? '' : `<p class="muted" style="font-size:14px">ℹ️ ${esc(D.note)}</p>`;
  const board = (P, on) => `<div class="afb">${P.map((p, k) => `<span class="afp${k === on ? ' on' : ''}"><b>${esc(p.name)}</b> ${p.score}</span>`).join('')}</div>`;
  if (!z) return head + `<p class="muted" style="margin-top:-6px">Telefon elden ele dolaşır: herkes sırası gelince kendi sorusunu cevaplar. Her doğru cevap 1 puan.</p>
    <div class="card"><b>Oyuncular</b>${f.names.map((n, k) => `<div class="row afr"><span class="afno">${k + 1}</span><input class="grow" data-afn="${k}" value="${esc(n)}" maxlength="${AF.AD}" placeholder="${k + 1}. oyuncunun adı" aria-label="${k + 1}. oyuncunun adı">${f.names.length > AF.MIN ? `<button class="btn alt" data-afx="${k}" aria-label="${k + 1}. oyuncuyu çıkar">✕</button>` : ''}</div>`).join('')}
      ${f.names.length < AF.MAX ? '<div class="btns"><button class="btn alt" id="afAdd">＋ Oyuncu ekle</button></div>' : ''}</div>
    <div class="card"><b>Kişi başı soru</b><div class="seg sub" style="margin-top:8px">${AF.TURLAR.map(t => `<button data-aft="${t}" aria-pressed="${t === f.tur}">${t} soru</button>`).join('')}</div>
      <p class="muted" style="margin:8px 0 0">Toplam ${f.names.length * f.tur} soru.</p></div>
    <div class="btns" style="justify-content:center"><button class="btn gold big" id="afStart">Yarışmayı başlat</button></div>${warn}`;
  if (z.end) {
    const R = AF.ranking(z.players), W = AF.winners(z.players), md = ['🥇', '🥈', '🥉'];
    return head + `<div class="card q"><div style="font-size:52px">🏆</div><h2 style="margin:4px 0">${W.length === 0 ? 'Bu sefer kimse bilemedi' : W.length === 1 ? `Kazanan: ${esc(W[0])}` : `Berabere: ${W.map(esc).join(', ')}`}</h2><p class="muted">Tebrikler, hepiniz kazandınız; birlikte öğrendiniz!</p></div>
      <div class="card">${R.map(p => `<div class="row afs"><span class="afm">${md[p.rank - 1] || p.rank + '.'}</span><b class="grow">${esc(p.name)}</b><b>${p.score} / ${z.tur}</b></div>`).join('')}</div>
      <div class="btns" style="justify-content:center"><button class="btn gold" id="afAgain">Aynı kişilerle yeniden</button><button class="btn alt" id="afSetup">Oyuncuları değiştir</button></div>`;
  }
  const it = AF.pool(D).find(x => x.id === z.ids[z.i]), q = z.q, who = AF.turnOf(z), done = q.pick != null, ok = done && q.pick === q.right, nx = z.players[(who + 1) % z.players.length];
  const opts = q.opts.map((o, k) => `<button class="btn${done ? (k === q.right ? '' : k === q.pick ? ' bad' : ' alt') : ' alt'}" data-afa="${k}"${done ? ' disabled' : ''}>${esc(o)}</button>`).join('');
  return head + board(z.players, who) + `<p class="muted" style="margin:8px 0 4px">${AF.roundOf(z)}. tur / ${z.tur} · Soru ${z.i + 1} / ${z.ids.length}</p>
    <div class="card"><p class="afw">Sıra: <b>${esc(z.players[who].name)}</b></p><p style="font-size:20px;margin:0 0 12px"><b>${esc(it.q)}</b></p><div class="gopts hzlo" style="grid-template-columns:1fr">${opts}</div>
    ${done ? `<div class="card" style="margin-top:10px"><b>${ok ? `✅ Doğru! ${esc(z.players[who].name)} 1 puan aldı.` : `💡 Doğrusu: ${esc(q.opts[q.right])}`}</b>${it.info ? `<p class="muted" style="margin:6px 0 0">${esc(it.info)}</p>` : ''}</div>
      <div class="btns" style="justify-content:center"><button class="btn gold" id="afNext">${z.i + 1 < z.ids.length ? `Sıradaki: ${esc(nx.name)} ›` : 'Sonucu gör'}</button></div>` : ''}</div>
    <div class="btns" style="justify-content:center"><button class="btn alt" id="afQuit">Yarışmayı bitir</button></div>${warn}`;
}

export function hatim(c) {
  const { S, ui } = c, today = dayKey(), H = HT.get(S), head = `${backBtn('rehber')}<h1>📗 Hatim planı</h1>`;
  const alarm = (S.alarms || []).find(a => a.label === HT_ALARM);
  const plans = sel => `<div class="hpl">${HT.PLANS.map(d => `<button class="btn ${sel === d ? '' : 'alt'}" data-hpl="${d}"><b>${d} gün</b><small>${HT.perDay(d)}</small></button>`).join('')}</div>`;
  if (!HT.active(S) || ui.ht.plan) return head + `<p class="muted" style="margin-top:-6px">Kur’an-ı Kerim’i kaç günde bitirmek istiyorsunuz? Okuduğunuz cüzleri işaretleyin; uygulama plana göre nerede olduğunuzu gösterir.${H.n ? ` Şimdiye kadar <b>${H.n}</b> hatim tamamladınız.` : ''}</p>
    ${plans(HT.active(S) ? H.days : 0)}${HT.active(S) ? `<p class="muted" style="font-size:14px">Süreyi değiştirince işaretlediğiniz cüzler kalır.</p><div class="btns"><button class="btn alt" id="htCancel">Vazgeç</button></div>` : ''}
    <p class="muted" style="font-size:14px">📖 Okumak için kendi Mushaf’ınızı kullanın. Bir cüz yaklaşık 20 sayfadır.</p>`;
  const st = HT.status(S, today), nx = HT.next(S);
  const msg = st.finished ? '🎉 Hatim tamamlandı! Allah kabul etsin.' : st.over ? `⏳ Plan süresi doldu; ${30 - st.done} cüz kaldı. Süreyi uzatabilirsiniz.` : st.diff >= 0 ? (st.diff ? `🌟 Plandan ${st.diff} cüz ilerdesiniz.` : '✅ Plana göre gidiyorsunuz.') : `📌 Plana göre ${-st.diff} cüz geridesiniz.`;
  return head + `<div class="card"><div class="row"><b class="grow">${H.days} günlük plan · ${HT.perDay(H.days)}</b><span class="muted">${st.day}. gün</span></div>
      <div class="bar" style="margin:8px 0"><i style="width:${st.done / 30 * 100}%"></i></div><div class="row"><b class="grow">${st.done} / 30 cüz</b>${st.finished ? '' : `<span class="muted">${st.left} gün kaldı</span>`}</div>
      <p style="margin:8px 0 0">${msg}${!st.finished && nx ? `<br>Sıradaki: <b>${nx}. cüz</b>` : ''}</p></div>
    ${st.finished ? `<div class="card" style="text-align:center"><div style="font-size:48px">🎉</div><b>${H.n}. hatminiz tamamlandı.</b><div class="btns" style="justify-content:center"><button class="btn gold" id="htDua">🤲 Hatim duaları</button><button class="btn alt" id="htYeni">Yeni hatim başlat</button></div></div>` : ''}
    <div class="card"><b>Okuduğunuz cüze dokunun</b><div class="htg">${Array.from({ length: 30 }, (_, k) => k + 1).map(k => `<button class="htc${H.done[k] ? ' ok' : k <= st.expected && !st.finished ? ' due' : ''}" data-hcz="${k}" aria-pressed="${!!H.done[k]}">${k}${H.done[k] ? '<span>✓</span>' : ''}</button>`).join('')}</div>
      <p class="muted" style="font-size:13px;margin:8px 0 0">Sarı çerçeveli cüzler plana göre bugüne kadar okunmuş olmalı.</p></div>
    <div class="btns"><button class="btn alt" id="htAlarm">${alarm ? `⏰ Hatırlatma: ${alarm.time}${alarm.on ? '' : ' (kapalı)'}` : '⏰ Her gün hatırlat'}</button><button class="btn alt" id="htPlan">Süreyi değiştir</button>${st.finished ? '' : '<button class="btn alt" id="htYeni">Baştan başla</button>'}</div>
    ${H.n ? `<p class="muted">Tamamlanan hatim: <b>${H.n}</b></p>` : ''}<p class="muted" style="font-size:14px">📖 Okumak için kendi Mushaf’ınızı kullanın. Bilgiler yalnızca telefonunuzda saklanır.</p>`;
}
export const HT_ALARM = 'Kur’an okuma (hatim)';

/* ---------- Kaza takibi (kaza.js): yalnızca telefonda saklanır ---------- */
export function kaza(c) {
  const { S, ui } = c, z = ui.kz, K = KZ.get(S), today = dayKey();
  const head = `${backBtn('rehber')}<h1>📋 Kaza takibi</h1><div class="seg"><button data-kzm="namaz" aria-pressed="${z.m === 'namaz'}">🧎 Kaza namazı</button><button data-kzm="oruc" aria-pressed="${z.m === 'oruc'}">🌙 Oruç</button></div>`;
  const foot = '<p class="muted" style="font-size:14px">🔒 Bu bilgiler yalnızca telefonunuzda saklanır. Kaza borcunun hesabı ve kılınış sırası mezhebe göre değişebilir; emin olmadığınız durumda hocanıza danışın.</p>';
  if (z.m === 'oruc') {
    const y = z.y, R = KZ.ram(S, y), n = KZ.ramSay(S, y), yeni = n.kaza - ((K.ramEk || {})[y] || 0);
    return head + `<div class="card kzo"><div class="grow"><b>Kaza orucu borcu</b><div class="kzn">${K.oruc}</div><small class="muted">gün</small></div>
        <div class="btns" style="justify-content:center"><button class="btn alt" id="kzOrucEksi"${K.oruc ? '' : ' disabled'}>✓ Bir gün tuttum</button><button class="btn alt" id="kzOrucArti">＋ Borç ekle</button></div></div>
      <div class="card"><div class="row"><button class="ib ghost" id="kzYPrev" aria-label="Önceki yıl">‹</button><b class="grow" style="text-align:center">Ramazan ${y}</b><button class="ib ghost" id="kzYNext" aria-label="Sonraki yıl">›</button></div>
        <p class="muted" style="margin:4px 0 8px;font-size:14px">Güne dokunun: bir kez ✓ tuttum, iki kez ✗ tutamadım, üç kez boş.</p>
        <div class="kzg">${R.map((v, d) => `<button class="kzd${v === 1 ? ' ok' : v === 2 ? ' bad' : ''}" data-kzd="${d}" aria-label="${d + 1}. gün">${d + 1}<span>${v === 1 ? '✓' : v === 2 ? '✗' : ''}</span></button>`).join('')}</div>
        <p style="margin:8px 0 0">✓ ${n.tuttu} gün tuttunuz${n.kaza ? ` · ✗ ${n.kaza} gün tutamadınız` : ''}</p>
        ${yeni > 0 ? `<div class="btns"><button class="btn gold" id="kzRamEkle">Tutamadığım ${yeni} günü kaza borcuma ekle</button></div>` : ''}</div>` + foot;
  }
  const rows = KZ.VAKIT.map(([v, t]) => `<div class="kzr"><b class="grow">${t}${v === 'vitir' ? ' <small class="muted">(Hanefî)</small>' : ''}</b><span class="kzn">${K.n[v]}</span>
    <button class="ib ghost" data-kzp="${v}" aria-label="${t} borcunu bir artır">＋</button><button class="btn" data-kzk="${v}"${K.n[v] ? '' : ' disabled'}>✓ Kıldım</button></div>`).join('');
  const cf = z.conf;
  const toplu = cf ? `<div class="card" style="border-color:#c8901e"><b>Emin misiniz?</b><p style="margin:6px 0">${KZ.VAKIT.filter(([v]) => v !== 'vitir' || cf.vitir).map(x => x[1]).join(', ')} vakitlerinin her birine <b>${cf.d}</b> kaza eklenecek.</p>
      <div class="btns"><button class="btn gold" id="kzOnay">Evet, ekle</button><button class="btn alt" id="kzVaz">Vazgeç</button></div></div>`
    : `<details class="card"${K.n.sabah || K.n.ogle ? '' : ' open'}><summary><b>Toplu ekle</b> <small class="muted">(ör. kılınmayan yıllar)</small></summary>
      <div class="row" style="margin-top:8px;gap:8px"><input id="kzMiktar" type="number" min="1" inputmode="numeric" value="${esc(z.miktar || '')}" placeholder="Sayı" style="width:90px"><div class="seg" style="flex:1;margin:0">${[['gun', 'gün'], ['ay', 'ay'], ['yil', 'yıl']].map(([k, t]) => `<button data-kzb="${k}" aria-pressed="${z.birim === k}">${t}</button>`).join('')}</div></div>
      <label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" id="kzVitir"${z.vitir ? ' checked' : ''}> Vitir namazını da ekle (Hanefî)</label>
      <p class="muted" style="font-size:13px;margin:6px 0 0">1 ay 30 gün, 1 yıl 365 gün sayılır.</p><div class="btns"><button class="btn" id="kzEkle">Ekle</button></div></details>`;
  return head + `<div class="card"><div style="display:flex;align-items:center;gap:12px"><div style="flex:1;min-width:0"><b>Kalan kaza namazı</b><div class="muted" style="font-size:14px">Bugün ${KZ.bugun(S, today)} kaza kıldınız</div></div><span class="kzn kzbig">${KZ.toplam(S)}</span></div></div>
    <div class="card kzl">${rows}${z.last ? `<div class="btns"><button class="btn alt" id="kzGeri">↶ Son “Kıldım”ı geri al (${esc((KZ.VAKIT.find(x => x[0] === z.last) || [])[1] || '')})</button></div>` : ''}</div>${toplu}` + foot;
}

/* ---------- Namazda ne diyorum? (anlam.js) ---------- */
export function anlam(c) {
  const { S, ui, data } = c, A = data.anlam, head = `${backBtn('rehber')}<h1>💬 Namazda ne diyorum?</h1>`;
  if (!A) return head + '<p class="err">Bu bölüm yüklenemedi.</p>';
  const z = ui.an, t = A.items.find(x => x.id === z.id) || A.items[0], W = t.words, rec = S.anlam || {};
  const src = t.src && data.dualar ? data.dualar.cats.flatMap(x => x.items).find(x => x.id === t.src) : null, full = t.tr || (src && src.tr) || '';
  const chips = `<div class="chips">${A.items.map(x => { const p = AN.cover(S, [x]).pct; return `<button data-anx="${x.id}" aria-pressed="${x.id === t.id}">${esc(x.title)}${p ? ` · %${p}` : ''}${p === 100 ? ' ✓' : ''}</button>`; }).join('')}</div>`;
  const seg = `<div class="seg"><button data-anm="oku" aria-pressed="${z.m === 'oku'}">📖 Anlamıyla</button><button data-anm="gizli" aria-pressed="${z.m === 'gizli'}">👳 Gizli</button><button data-anm="test" aria-pressed="${z.m === 'test'}">🎯 Kendini dene</button></div>`;
  const top = head + `<p class="muted" style="margin-top:-6px">Her gün söylediğimiz sözlerin her kelimesi ne demek? Bir söz seçin.</p>${anlaGauge(S, A)}${chips}
    <div class="card" style="padding:10px 14px"><b style="font-size:19px">${esc(t.title)}</b><div class="muted" style="font-size:14px">🕐 ${esc(t.when)}</div></div>${seg}`;
  const warn = A.reviewed ? '' : `<p class="muted" style="font-size:14px">ℹ️ ${esc(A.note)}</p>`;
  if (z.m === 'test') {
    const q = z.q;
    if (q.done) return top + `<div class="card q"><div style="font-size:48px">${q.ok === q.ks.length ? '🏆' : '💪'}</div><h2 style="margin:4px 0">${q.ok} / ${q.ks.length}</h2><p>${q.ok === q.ks.length ? 'Hepsini bildiniz!' : 'Yanlış olanlara “Anlamıyla” bölümünden tekrar bakabilirsiniz.'}${q.rec ? '<br><b>Yeni rekor!</b>' : ''}</p>
      <div class="btns" style="justify-content:center"><button class="btn" id="anAgain">Yeniden dene</button><button class="btn alt" data-anm="oku">📖 Anlamıyla</button></div></div>` + warn;
    const w = W[q.ks[q.i]], picked = q.pick != null, right = w.tr;
    return top + `<p class="muted" style="margin:2px 0 8px">Soru ${q.i + 1} / ${q.ks.length} · ${q.ok} doğru</p>
      <div class="card" style="text-align:center"><div class="ar" dir="rtl" style="font-size:40px;line-height:1.7">${esc(w.ar)}</div><i class="tl">${esc(w.tl)}</i><p class="muted" style="margin:6px 0 0">Bu ne demek?</p></div>
      <div class="gopts hzlo" style="grid-template-columns:1fr">${q.opts.map((o, k) => `<button class="btn${picked ? (o === right ? '' : k === q.pick ? ' bad' : ' alt') : ' alt'}" data-ant="${k}"${picked ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div>
      ${picked ? `<div class="btns" style="justify-content:center"><button class="btn gold" id="anNext">${q.i + 1 < q.ks.length ? 'Sonraki ›' : 'Sonucu gör'}</button></div>` : ''}` + warn;
  }
  const hide = z.m === 'gizli';
  return top + `${hide ? '<p class="muted" style="margin:0 0 8px">Anlamını tahmin edin, sonra kelimeye dokunup bakın.</p>' : ''}
    <div class="anl" dir="rtl">${W.map((w, k) => { const show = !hide || z.open.includes(k); return `<button class="anw${show ? '' : ' kapali'}${AN.knows(S, w) ? ' bil' : ''}" data-anw="${k}" dir="ltr"><span class="ar" dir="rtl">${esc(w.ar)}</span><i>${esc(w.tl)}</i><b>${show ? esc(w.tr) : '?'}</b></button>`; }).join('')}</div>
    ${full ? `<div class="card"><b>Tamamının anlamı</b><p style="margin:6px 0 0">${hide && z.open.length < W.length ? '<span class="muted">Bütün kelimeleri açınca görünür.</span>' : esc(full)}</p></div>` : ''}` + warn;
}

/* ---------- El işi ve etkinlik ---------- */
export function etkinlik(c) {
  const { S, ui, data } = c, A = data.etkinlik, done = S.etkinlik || {};
  if (!A) return `${backBtn('rehber')}<p class="err">El işi ve etkinlikler yüklenemedi.</p>`;
  const z = ui.et, it = z.id && A.items.find(x => x.id === z.id);
  if (!it) return `${backBtn('rehber')}<h1>🎨 El işi ve etkinlik</h1><p class="muted" style="margin-top:-6px">Evde ailece yapılacak el işleri. Birini seçin, malzemeleri hazırlayın ve adımları tek tek işaretleyin.</p>
    <div class="etl">${A.items.map(x => `<button class="eti" data-eti="${x.id}"><span class="ic">${x.icon}</span><b>${esc(x.title)}</b><small>${esc(x.time)} · ${esc(x.level)}${done[x.id] ? ' · ✓ Yapıldı' : ''}</small></button>`).join('')}</div>
    <p class="muted" style="font-size:14px">⚠️ ${esc(A.note)}</p>`;
  const st = z.steps || [], all = st.length === it.steps.length;
  return `<button class="btn alt" data-eti="">‹ Etkinlikler</button><h1 style="margin-bottom:2px">${it.icon} ${esc(it.title)}</h1><p class="muted" style="margin-top:0">${esc(it.time)} · ${esc(it.level)}${done[it.id] ? ` · ✓ ${esc(String(done[it.id]).split('-').reverse().join('.'))} tarihinde yapıldı` : ''}</p>
    <div class="card"><h2 style="margin-top:0">🧺 Malzemeler</h2><ul class="etm">${it.mat.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>
    <div class="card"><h2 style="margin-top:0">📝 Adımlar</h2><p class="muted" style="margin-top:-6px">Bitirdiğiniz adıma dokunun.</p>
      <div class="ets">${it.steps.map((s, k) => `<button class="ets-i${st.includes(k) ? ' ok' : ''}" data-ets="${k}" aria-pressed="${st.includes(k)}"><span class="no">${st.includes(k) ? '✓' : k + 1}</span><span>${esc(s)}</span></button>`).join('')}</div></div>
    <div class="card row"><div class="grow"><small class="muted">Arapça kelime</small><div class="ar" dir="rtl" style="font-size:34px">${esc(it.ar)}</div><b>${esc(it.tl)}</b> · ${esc(it.tr)}</div><button class="ib ghost" data-say="${esc(it.ar)}" aria-label="Arapça kelimeyi dinle">${I.spk}</button></div>
    <div class="card"><b>💡 Biliyor musunuz?</b><p style="margin:6px 0 0">${esc(it.tip)}</p>${it.go ? `<div class="btns"><button class="btn alt" data-go="${esc(it.go)}">${it.go === 'kible' ? '🧭 Kıble yönünü aç' : '📢 Müezzinlik bölümünü aç'}</button></div>` : ''}</div>
    <div class="btns" style="justify-content:center"><button class="btn ${all ? 'gold' : 'alt'}" id="etDone">${done[it.id] && !all ? '✓ Yine yaptım' : '🎉 Yaptım!'}</button></div>
    <p class="muted" style="font-size:14px">⚠️ ${esc(A.note)}</p>`;
}

/* ---------- Esmâ-ül Hüsnâ: insan sesi kaydı (www/ses/dua/esma-N.mp3, hepsi: esma.mp3); telefon sesi yok ---------- */
export function esma(c) {
  const { ui, data } = c, E = data.esma, head = `${backBtn('rehber')}<h1>✨ Esmâ-ül Hüsnâ</h1>`;
  if (!E) return head + '<p class="err">Esmâ-ül Hüsnâ yüklenemedi.</p>';
  const K = data.duaKayit && data.duaKayit.files || {}, z = ui.es, L = E.names;
  const play = (id, t) => K[id] ? `<button class="btn" data-dk="${id}">${ui.dk === id ? '⏹ Durdur' : '▶ ' + t}</button>` : '';
  const anyRec = L.some(x => K['esma-' + x.n]);
  const note = K.esma || anyRec ? '' : '<p class="muted" style="font-size:14px">🔈 İsimler telefonun yapay sesiyle okunmaz. Bir hocanın sesiyle kaydı eklenince burada dinlenebilecek.</p>';
  const seg = `<div class="seg"><button data-esm="liste" aria-pressed="${z.m === 'liste'}">📋 Liste</button><button data-esm="kart" aria-pressed="${z.m === 'kart'}">👳 Tek tek</button></div>`;
  const warn = E.reviewed ? '' : `<p class="muted" style="font-size:14px">ℹ️ ${esc(E.note)}</p>`;
  if (z.m === 'kart') {
    const i = Math.max(0, Math.min(z.i, L.length - 1)), x = L[i];
    return head + seg + `<div class="card esk"><div class="muted">${x.n} / ${L.length}</div><div class="ar" dir="rtl">${esc(x.ar)}</div><b class="tl">${esc(x.tl)}</b><p>${esc(x.tr)}</p>
      ${K['esma-' + x.n] ? `<div class="btns" style="justify-content:center">${play('esma-' + x.n, 'Dinle')}</div>` : ''}</div>
      <div class="nzbar"><button class="btn alt" id="esPrev"${i === 0 ? ' disabled' : ''}>‹ Önceki</button><b>${x.n}</b><button class="btn gold" id="esNext"${i === L.length - 1 ? ' disabled' : ''}>Sonraki ›</button></div>${note}${warn}`;
  }
  return head + `<p class="muted" style="margin-top:-6px">${esc(E.info)}</p>${K.esma ? `<div class="btns">${play('esma', 'Hepsini dinle')}</div>` : ''}${seg}
    <div class="esl">${L.map((x, k) => `<button class="esi" data-esi="${k}"><span class="no">${x.n}</span><span class="ar" dir="rtl">${esc(x.ar)}</span><b>${esc(x.tl)}</b><small>${esc(x.tr)}</small></button>`).join('')}</div>${note}${warn}`;
}

export function muezzin(c) {
  const { ui, data } = c, M = data.muezzin, head = `${backBtn('rehber')}<h1>Müezzinlik</h1>`;
  if (!M) return head + '<p class="err">Müezzinlik bölümü yüklenemedi.</p>';
  const L = M.steps, i = Math.min(ui.mz.i, L.length - 1), st = L[i], K = data.duaKayit && data.duaKayit.files || {};
  const items = data.dualar ? data.dualar.cats.flatMap(x => x.items) : [];
  const rec = id => K[id] ? `<div class="btns"><button class="btn" data-dk="${esc(id)}">${c.ui.dk === id ? '⏹ Durdur' : '▶ Dinle'}</button></div>` : '';
  const dua = id => { const it = items.find(x => x.id === id); if (!it) return '';
    return `<div class="mzd"><b>${esc(it.title)}</b>${it.parts.map(p => `<div class="${p.q ? 'qtext' : 'dtext'}" dir="rtl">${esc(p.ar)}${p.q ? ` <small class="qref">(${esc(p.q)})</small>` : ''}</div>`).join('')}
      <div class="tl">${esc(it.tl)}</div>${it.tr ? `<p style="margin:6px 0 0">${esc(it.tr)}</p>` : ''}${duaSes(c, it)}${it.count ? tsbBtn(it.id, (c.ui.tsb || {})[it.id] || 0, it.count) : ''}</div>`; };
  const lines = st.lines ? `<div class="mzl">${st.lines.map((l, li) => `<div class="mzline">${satirSes(c, 'mz:' + st.id + '.' + li)}<div class="ar" dir="rtl">${esc(l.ar)}</div><div class="tl">${esc(l.tl)}${l.n > 1 ? ` <b>(${l.n} kez)</b>` : ''}${l.note ? ` <small class="muted">· ${esc(l.note)}</small>` : ''}</div><div class="tr">${esc(l.tr)}</div></div>`).join('')}</div>` : '';
  const ex = st.extra ? `<div class="mzd"><b>${esc(st.extra.title)}</b><div class="dtext" dir="rtl">${esc(st.extra.ar)}</div><div class="tl">${esc(st.extra.tl)}</div><p style="margin:6px 0 0">${esc(st.extra.tr)}</p>${rec('ezan-dua')}</div>` : '';
  return head + `<div class="card nzs"><div class="row"><span class="nzno">${i + 1}</span><b class="grow" style="font-size:20px">${esc(st.title)}</b><span style="font-size:30px">${st.icon}</span></div>
      <p style="font-size:17px;line-height:1.55">${esc(st.t)}</p>${[st.id, st.id + '-sabah'].map(id => K[id] ? rec(id) + (data.duaKayit.etiket && data.duaKayit.etiket[id] ? `<p class="muted" style="font-size:13px;margin-top:-4px">${esc(data.duaKayit.etiket[id])}</p>` : '') : '').join('')}${lines}${ex}${(st.dua || []).map(dua).join('')}
      ${st.fatiha ? '<div class="btns"><button class="btn alt" data-sure="1">📖 Fâtiha suresini aç</button></div>' : ''}</div>
    <div class="nzbar"><button class="btn alt" id="mzPrev"${i === 0 ? ' disabled' : ''}>‹ Geri</button><b>${i + 1} / ${L.length}</b><button class="btn gold" id="mzNext"${i === L.length - 1 ? ' disabled' : ''}>İleri ›</button></div>
    ${(st.id === 'ezan' || st.id === 'kamet') && !K[st.id] ? '<p class="muted" style="font-size:14px">🔈 Ezan ve kamet telefonun yapay sesiyle okunmaz. Bir müezzinin kaydı eklenince burada dinlenebilecek.</p>' : ''}
    ${okuyanNot(c)}${M.reviewed ? '' : `<p class="muted" style="font-size:14px">ℹ️ ${esc(M.note)}</p>`}`;
}
