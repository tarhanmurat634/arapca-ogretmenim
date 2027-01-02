// Uygulamanın başlangıç noktası: veri yükleme, ekran yönetimi ve tüm düğme olayları.

import { $, esc, dayKey, seeded, shuffle, scoreSpeech, toast } from './util.js';
import * as store from './state.js';
import * as speech from './speech.js';
import * as V from './views.js';
import * as CV from './ceviri.js';
import * as H from './harf.js';
import * as GN from './guncel.js';
import * as HZ from './hafiz.js';
import * as HV from './hava.js';
import * as VB from './vakitbil.js';
import * as KLV from './kilavuz.js';
import * as AN from './anlam.js';
import * as KZ from './kaza.js';
import * as ZKT from './zekat.js';
import * as HT from './hatim.js';
import * as AF from './aile.js';
import * as KR from './kayit.js';
import * as WG from './widget.js';
import { APP_VERSION } from './version.js';
import { buildQuiz, checkTyped, KINDS, MIXED } from './quiz.js';
import * as C from './course.js';
import * as R from './srs.js';
import * as W from './rewards.js';
import * as FX from './fx.js';
import { shareCard, sharePng, drawReport, drawImsakiye } from './share.js';
import * as HF from './haftalik.js';
import * as Board from './board.js';
import * as E from './ezber.js';
import * as TUR from './tur.js';
import * as N from './reminders.js';
import * as notify from './notify.js';
import * as DF from './defter.js';
import * as GR from './gram.js';
import * as BUL from './bul.js';
import * as DS from './duases.js';
import * as DY from './diyalog.js';
import * as HK from './hikaye.js';
import * as HZL from './hizli.js';
import * as DN from './dini.js';
import * as NZ from './namaz.js';
import * as KK from './kok.js';
import * as HD from './hadis.js';
import * as ZK from './zikir.js';
import * as IM from './imsakiye.js';
import * as KB from './kible.js';
import * as OK from './okuma.js';
import * as P from './prayer.js';
import * as AS from './anasayfa.js';

/* ---------- Hata yakalama: her beklenmeyen hata kaydedilir ---------- */
window.addEventListener('error', e => store.logError(e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
window.addEventListener('unhandledrejection', e => store.logError('Promise: ' + ((e.reason && e.reason.message) || e.reason)));

let S = store.load();
const save = () => store.save(S);
// Dün çalışılmadıysa ve seri koruma hakkı varsa seri korunur (gün, cevap verilince işaretlenir).
const frozeToday = W.applyFreeze(S, dayKey()); save();

const data = { words: [], letters: [], topics: [], course: { levels: [], lessons: [] }, cities: [] };
let byId = {}, sById = {}, sentences = [];
const ui = { pr: { name: '', icon: '🧒' }, af: { names: null, tur: 5, z: null }, ht: { plan: false }, kz: { m: 'namaz', y: new Date().getFullYear(), birim: 'yil', vitir: true, miktar: '', conf: null, last: null }, an: { id: 'tekbir', m: 'oku', open: [], q: null }, kk: { id: '', q: '', t: null }, hd: { n: 0, gizle: false }, im: { hy: 0 }, et: { id: '', steps: [] }, es: { m: 'liste', i: 0 }, mz: { i: 0 }, nz: { r: 2, i: 0 }, hz: { have: null, checking: false, dl: null, cur: null, rep: 1 }, cur: 'home', learn: 'dersler', lesson: '', letter: 0, cat: 'Tümü', q: '', topic: '', xcat: 'Tümü', tq: '', tb: { mode: 'harf', i: 0, f: 0, w: '' }, alDays: [0, 1, 2, 3, 4, 5, 6], alLabel: '', alTime: '08:00',
  cv: { mode: 'tek', from: 'tr', to: 'ar', mine: 'tr', theirs: 'ar', text: '', out: '', have: null, checking: false, dl: '', conv: [], busy: false } };
let T = null, G = null, Z = null;
const queue = [];   // Sırada bekleyen tebrikler (rozet, hedef...)

/* ---------- Hesaplamalar ---------- */
const U = () => C.unlocked(data.course, S);
const openWords = () => { const u = U().words; return data.words.filter(w => u.has(w.id)); };
const openSentences = () => { const u = U().sentences; return sentences.filter(s => u.has(s.id)); };
const daily = () => shuffle(openWords().map(w => w.id), seeded(+dayKey().replace(/-/g, ''))).slice(0, 10);
const streak = () => W.streak(S, dayKey());
const item = (src, id) => (src === 'sentences' ? sById : byId)[id];
const toReview = () => [...new Set(R.dueList(S, dayKey()).concat(Object.keys(S.wrong)))].filter(id => byId[id]);
// Deneme'de denenen yenilikler (alt menü, düzenlenebilir ana sayfa, hoca kayıtları...) Play sürümüne geçti: herkese açık.
// Hafız sesi bu anahtardan bağımsızdır (HZ.testApk) ve Play'de kapalı kalır.
const yeniGiris = () => true;
const havaAcik = () => yeniGiris() && S.hava !== false && !S.kolay;
/** Deneme: ana sayfa düzeni. Saklananı uygulamanın bugünkü bölümleriyle birleştirir; değiştiyse (ilk açılış, yeni özellik, kaldırılmış özellik) saklar. */
function anaDuzen() {
  if (!yeniGiris()) return null;
  const b = AS.birlestir(S.ana);
  if (b.degisti) { S.ana = { on: b.on, off: b.off, yeni: b.yeni }; save(); }
  return { on: b.on, off: b.off, yeni: b.yeni };
}
const ctx = () => ({ notifPerm, hocaKod: hocaKoduAcik(), ana: ui.cur === 'home' ? anaDuzen() : null, yeniGiris: yeniGiris(), havaAcik: havaAcik(), S, data, ui, T, G, Z, byId, sById, noVoice: speech.NATIVE && speech.D.voicesWait !== 'bekleniyor' && !speech.D.ar.length, motor: speech.D.motor, motorDegisti: speech.motorDegisti(), item, open: U(), review: toReview(), daily: daily(), streak: streak(), status: C.lessonStatus(data.course, S), next: C.nextLesson(data.course, S) });

/* ---------- Ekran ---------- */
/** Vakit bildirimleri (deneme): seçili vakitler için önümüzdeki günlerin bildirimleri kurulur. */
let notifPerm = null;
function vakitSync() {
  if (!yeniGiris()) return;
  const ct = S.city && data.cities && P.city(data.cities, S.city);
  return notify.syncVakit(ct ? VB.plan(ct, S.vb) : [], VB.ids());
}
/** Hava durumu (deneme): gerekiyorsa ister; yeni bilgi gelince ana sayfa yenilenir. */
function havaYenile() {
  if (!havaAcik() || !S.city || !data.cities) return;
  const ct = P.city(data.cities, S.city);
  HV.yenile(ct).then(y => { if (y && ui.cur === 'home' && !document.querySelector('.modal') && !kaydiriliyor()) render(); });
}
function render() {
  const view = V[ui.cur] || V.home;
  try { $('#view').innerHTML = view(ctx()); }
  catch (e) { store.logError('Ekran çizilemedi (' + ui.cur + '): ' + e.message, e.stack); $('#view').innerHTML = '<div class="card"><p class="err">Bu ekran açılırken bir hata oldu. Ayarlar > Hata bildirimi bölümünden raporu kopyalayıp paylaşın.</p><button class="btn" data-go="home">Ana sayfa</button></div>'; }
  V.setYeni(yeniGiris()); const aktif = V.sekmeOf(ui.cur, T, yeniGiris());
  $('#tabs').innerHTML = V.sekmeler(yeniGiris()).map(t => `<button data-go="${t[0]}"${t[2] === 'logo' ? ' class="orta"' : ''} ${aktif === t[0] ? 'aria-current="page"' : ''}>${t[2] === 'logo' ? `<i class="ortal">${V.LOGO(40)}</i>` : V.I[t[2]]}<span>${t[1]}</span></button>`).join('');
  $('#styleChip').textContent = V.STYLES[S.style];
  keepAwake(ui.cur === 'umre' && ui.us === 'sayac');
  if (ui.cur === 'ayarlar') $('#gear').setAttribute('aria-current', 'page'); else $('#gear').removeAttribute('aria-current');
  const root = document.documentElement;
  if (S.theme) root.dataset.theme = S.theme; else delete root.dataset.theme;
  if (S.fs !== 'm') root.dataset.fs = S.fs; else delete root.dataset.fs;
  if (S.kolay) root.dataset.kolay = '1'; else delete root.dataset.kolay;
  if (yeniGiris()) root.dataset.yeni = '1'; else delete root.dataset.yeni;
  if (ui.cur === 'home') FX.countUp($('#view'));
  // Kısa sureler şeridi: sona gelince ok kalkar; ilk birkaç açılışta şerit kendiliğinden biraz kayıp geri gelir (kayan şerit olduğu anlaşılsın).
  const ksl = document.querySelector('.ksl');
  if (ksl) {
    const w = ksl.parentElement, bak = () => w.classList.toggle('son', ksl.scrollLeft + ksl.clientWidth >= ksl.scrollWidth - 4);
    ksl.addEventListener('scroll', () => { bak(); if (!S.ksKaydi && ksl.scrollLeft > 20 && !ksl.dataset.oto) { S.ksKaydi = true; save(); } }, { passive: true }); bak();
    if (!S.ksKaydi && (S.ksGoster || 0) < 3 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      S.ksGoster = (S.ksGoster || 0) + 1; save();
      const k = () => document.querySelector('.ksl');  // ekran bu arada yeniden çizilmiş olabilir
      setTimeout(() => { const a = k(); if (!a) return; a.dataset.oto = '1'; a.scrollTo({ left: 90, behavior: 'smooth' }); setTimeout(() => { const b = k(); if (!b) return; b.dataset.oto = '1'; b.scrollTo({ left: 0, behavior: 'smooth' }); setTimeout(() => { const c2 = k(); if (c2) delete c2.dataset.oto; }, 700); }, 800); }, 900);
    }
  }
  if (ui.cur === 'tahta') { fitBoard(); Board.mount($('#tbCv'), $('#tbBg')); }
  if (ui.cur === 'hatirlat') setTimeout(showNotifStatus, 700);
  if (ui.cur === 'kible') kbStart(); else KB.stop();  // kurma işlemi bitsin diye kısa bekleme
  if (['sure', 'sureler', 'dualar', 'muezzin', 'kurankonu'].includes(ui.cur) && HZ.acik() && !ui.hz.have && !ui.hz.checking) { ui.hz.checking = true; const kim = HZ.cur().id; Promise.all([HZ.have(), ...HZ.list().map(r => HZ.have(r.id))]).then(([h, ...all]) => { ui.hz.checking = false; if (kim !== HZ.cur().id) return render(); ui.hz.have = h; ui.hz.counts = Object.fromEntries(HZ.list().map((r, i) => [r.id, all[i].size])); if (ui.hz.gncBak !== kim) { ui.hz.gncBak = kim; ui.hz.gnc = null; HZ.guncellemeVar(h).then(g => { if (kim !== HZ.cur().id) return; ui.hz.gnc = g; if (g && ['sure', 'dualar', 'muezzin', 'kurankonu'].includes(ui.cur)) render(); }); } if (['sure', 'sureler', 'dualar', 'muezzin', 'kurankonu'].includes(ui.cur)) render(); }); }
  if (ui.cur === 'dinle' && !ui.cv.have && !ui.cv.checking && CV.available()) { ui.cv.checking = true; CV.models().then(h => { ui.cv.have = h; ui.cv.checking = false; if (ui.cur === 'dinle') render(); }); }
  // Uzun konu/kategori şeridinde seçili düğme görünür alana kaydırılır.
  document.querySelectorAll('.chips [aria-pressed="true"]').forEach(c => { const row = c.parentElement; row.scrollLeft = c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2; });
  diag();
}
function diag() {
  const el = $('#diag'); if (el) el.textContent = speech.diagText();
  const vd = $('#verdict'); if (vd) vd.textContent = speech.verdict();
}
/* ---------- Ana sekmeler arasında parmakla kaydırma (yalnızca Deneme uygulaması) ---------- */
// Yalnızca sekmelerin kendi sayfalarında çalışır (ders, test gibi iç sayfalarda değil). Gerçekten yana kayan şeritler,
// yazı alanları, yaz-boz tahtası ve kenardaki telefon geri hareketi (ilk/son 24 px) etkilenmez.
const SEKME = () => { const t = V.sekmeOf(ui.cur, T, yeniGiris()); return ['home', 'alistirma', 'cevir', 'rehber', 'kuran'].includes(ui.cur) || V.LEARN.some(l => l[0] === ui.cur) ? t : null; };
let sw = null;
/** Parmağın altındaki öğe yana kayabiliyorsa (kısa sureler şeridi gibi) ya da yazı alanıysa sekme kaydırması yapılmaz. */
function yanaKayar(el) {
  if (el.closest('input,textarea,select,canvas,[data-noswipe]')) return true;
  for (let x = el; x && x.id !== 'view' && x !== document.body; x = x.parentElement) {
    if (x.scrollWidth > x.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(x).overflowX)) return true;
  }
  return false;
}
const VIEW = () => document.getElementById('view');
/** Sayfayı yerine yumuşakça oturtur (yalnızca transform: telefonda akıcı). */
function swYerine(el, from) {
  if (!el) return;
  el.style.transition = 'none'; el.style.transform = from ? `translate3d(${from}px,0,0)` : ''; el.style.opacity = from ? '.55' : '';
  if (!from) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    el.style.transition = 'transform .22s cubic-bezier(.2,.8,.3,1), opacity .22s ease-out'; el.style.transform = 'translate3d(0,0,0)'; el.style.opacity = '1';
    setTimeout(() => { el.style.transition = ''; el.style.transform = ''; el.style.opacity = ''; el.style.willChange = ''; }, 260);
  }));
}
function swGeri(el) {
  if (!el) return;
  el.style.transition = 'transform .18s ease-out'; el.style.transform = 'translate3d(0,0,0)';
  setTimeout(() => { el.style.transition = ''; el.style.transform = ''; el.style.willChange = ''; }, 200);
}
function swBit(t) {
  const s0 = sw; sw = null; if (!s0 || !t) return;
  const el = VIEW(), dx = t.clientX - s0.x, dy = t.clientY - s0.y;
  const TB = V.sekmeler(yeniGiris()), i = TB.findIndex(x => x[0] === s0.tab), j = i + (dx < 0 ? 1 : -1);
  const gec = !s0.dikey && Date.now() - s0.at < 1200 && Math.abs(dx) >= 60 && Math.abs(dy) <= Math.abs(dx) * 0.7 && i >= 0 && j >= 0 && j < TB.length;
  if (!gec) { if (s0.yatay) swGeri(el); return; }
  document.documentElement.dataset.kay = '1';
  go(TB[j][0]); window.scrollTo(0, 0);
  swYerine(VIEW(), dx < 0 ? 70 : -70);
  setTimeout(() => { delete document.documentElement.dataset.kay; }, 300);
}
document.addEventListener('touchstart', e => {
  sw = null;
  if (!yeniGiris() || S.kolay || e.touches.length !== 1 || document.querySelector('.modal,.klv')) return;
  const tab = SEKME(); if (!tab) return;
  const t = e.touches[0], el = e.target;
  if (t.clientX < 24 || t.clientX > window.innerWidth - 24) return;
  if (!el.closest || !el.closest('#view') || yanaKayar(el)) return;
  sw = { x: t.clientX, y: t.clientY, at: Date.now(), tab, son: { clientX: t.clientX, clientY: t.clientY } };
  // Sayaç her saniye ekranı yenilerken dokunulan öğe sayfadan kalkabilir; o zaman olay belgeye ulaşmaz, öğenin kendisinden de dinlenir.
  const bitir = ev => swBit(ev.type === 'touchcancel' ? sw && sw.son : ev.changedTouches[0]);
  el.addEventListener('touchend', bitir, { once: true, passive: true });
  el.addEventListener('touchcancel', bitir, { once: true, passive: true });
}, { passive: true });
// Parmak yana giderken sayfa da biraz onunla kayar (dikey kaydırmada hiç oynamaz).
document.addEventListener('touchmove', e => {
  if (!sw || !e.touches[0]) return;
  const t = e.touches[0]; sw.son = { clientX: t.clientX, clientY: t.clientY };
  const dx = t.clientX - sw.x, dy = t.clientY - sw.y;
  if (!sw.yatay && !sw.dikey && (Math.abs(dx) > 12 || Math.abs(dy) > 12)) { if (Math.abs(dx) > Math.abs(dy) * 1.3) sw.yatay = true; else sw.dikey = true; }
  if (sw.yatay) {
    const TB = V.sekmeler(yeniGiris()), el = VIEW(), i = TB.findIndex(x => x[0] === sw.tab), uc = (dx > 0 && i === 0) || (dx < 0 && i === TB.length - 1);
    if (el) { el.style.willChange = 'transform'; el.style.transition = 'none'; el.style.transform = `translate3d(${Math.round(dx * (uc ? 0.12 : 0.35))}px,0,0)`; }
  }
}, { passive: true, capture: true });
document.addEventListener('touchend', e => { if (sw) swBit(e.changedTouches[0]); }, { passive: true });
/** Kaydırma sürerken saniyelik yenileme ekranı yeniden çizmesin (takılma olmasın). */
const kaydiriliyor = () => !!((sw && sw.yatay) || surukle);

/* Deneme: bir sayfadaki düğmeye basılı tutunca "Ana ekrana ekle" menüsü. */
let uzun = null, uzunOldu = false, surukle = null;
function anaMenuKapat() { const m = document.getElementById('anaMenu'); if (m) m.remove(); }
function anaMenuAc(id) {
  anaMenuKapat();
  const a = AS.birlestir(S.ana), var_ = a.on.includes(id), [ic, ad] = AS.KISAYOL[id];
  const m = document.createElement('div'); m.id = 'anaMenu'; m.className = 'anamenu'; m.setAttribute('role', 'dialog');
  m.innerHTML = `<b>${ic} ${esc(ad)}</b>${var_ ? '<span class="muted">✓ Zaten ana sayfada</span>' : `<button class="btn" data-anaekle="${id}">➕ Ana ekrana ekle</button>`}<button class="btn alt" data-anakapat>Kapat</button>`;
  document.body.appendChild(m); menuAt = Date.now();
}
document.addEventListener('pointerdown', e => {
  if (!yeniGiris() || e.button > 0) return;
  const b = e.target.closest && e.target.closest('#view button[data-go]'); if (!b || ui.ad) return;
  const id = AS.sayfaKimligi(b.dataset.go); if (!id || ui.cur === 'home') return;
  const x = e.clientX, y = e.clientY;
  uzun = { x, y, t: setTimeout(() => { uzun = null; uzunOldu = true; if (navigator.vibrate) try { navigator.vibrate(20); } catch (er) { /* yok */ } anaMenuAc(id); }, 550) };
}, true);
const uzunIptal = () => { if (uzun) { clearTimeout(uzun.t); uzun = null; } };
document.addEventListener('pointermove', e => { if (uzun && Math.hypot(e.clientX - uzun.x, e.clientY - uzun.y) > 10) uzunIptal(); }, true);
document.addEventListener('pointerup', uzunIptal, true); document.addEventListener('pointercancel', uzunIptal, true);
document.addEventListener('contextmenu', e => { if (yeniGiris() && e.target.closest && e.target.closest('#view button[data-go], .adt')) e.preventDefault(); });
let menuAt = 0;
// Uzun basıştan sonra parmak kalkınca gelen tıklama (nereye düşerse düşsün) yok sayılır; menü yeni açıldıysa menü düğmeleri de bir an korunur.
document.addEventListener('click', e => {
  const menude = e.target.closest && e.target.closest('#anaMenu');
  if (uzunOldu || (menude && Date.now() - menuAt < 400)) { uzunOldu = false; e.preventDefault(); e.stopPropagation(); }
}, true);

/* Deneme: düzenleme ekranında ☰ tutamağından sürükleyerek sıralama. */
document.addEventListener('pointerdown', e => {
  const h = e.target.closest && e.target.closest('.adl .adt'); if (!h || !ui.ad) return;
  const el = h.closest('.adi'); e.preventDefault();
  try { h.setPointerCapture(e.pointerId); } catch (er) { /* yok */ }
  surukle = { el, h, id: e.pointerId }; el.classList.add('drag');
});
document.addEventListener('pointermove', e => {
  if (!surukle || e.pointerId !== surukle.id) return;
  e.preventDefault();
  const { el } = surukle, list = el.parentElement, y = e.clientY;
  const diger = [...list.children].filter(x => x !== el);
  const once = diger.find(x => { const r = x.getBoundingClientRect(); return y < r.top + r.height / 2; });
  if (once) { if (el.nextElementSibling !== once) list.insertBefore(el, once); } else if (list.lastElementChild !== el) list.appendChild(el);
  if (y < 70) window.scrollBy(0, -12); else if (y > innerHeight - 120) window.scrollBy(0, 12);
}, { passive: false });
const surukleBitir = e => {
  if (!surukle || (e && e.pointerId !== surukle.id)) return;
  const list = surukle.el.parentElement, sira = [...list.children].map(x => x.dataset.adid);
  surukle.el.classList.remove('drag'); surukle = null;
  const y = window.scrollY; ui.ad = AS.sirala(ui.ad, sira); render(); window.scrollTo(0, y);
};
document.addEventListener('pointerup', surukleBitir); document.addEventListener('pointercancel', surukleBitir);
const hist = [];   // Gezilen sayfalar: telefonun geri tuşu buradan bir önceki sayfaya döner
function go(v, back = false) {
  if (v === 'ogren') v = ui.learn;
  anaMenuKapat(); if (v !== 'home' && ui.ad) { ui.ad = null; ui.adOnay = false; }  // düzenlemeden kaydetmeden çıkmak = Vazgeç
  if (v === 'sureler' && yeniGiris()) v = 'kuran';
  if (v === 'kuran' && !yeniGiris()) v = 'sureler';
  if (ui.cur === 'rehber' && V.REHBER_IDS.includes(v) && yeniGiris()) { S.rsay = S.rsay || {}; S.rsay[v] = (S.rsay[v] || 0) + 1; save(); }
  if (V.LEARN.some(l => l[0] === v)) ui.learn = v;
  if (v === 'alistirma' && yeniGiris()) ui.learn = v;
  if (['sure', 'dualar', 'namaz', 'muezzin', 'esma', 'kurankonu'].includes(ui.cur) && v !== ui.cur) { HZ.stop(); dkStop(); }
  if (ui.cur === 'cumleler' && v !== ui.cur) dyStop();
  if (ui.cur === 'hizli' && v !== ui.cur) hzlStop();
  if (v !== ui.cur) { KR.stop(); KR.stopPlay(); }
  if (v !== ui.cur) { ui.prev = ui.cur; if (!back) { hist.push(ui.cur); if (hist.length > 40) hist.shift(); } }
  if (v === 'home') hist.length = 0;
  ui.cur = v; render(); window.scrollTo(0, 0);
  try { history.replaceState(null, '', '#' + v); } catch (e) { }
}

/** Telefonun geri tuşu: açık pencereyi kapatır ya da bir önceki sayfaya döner. Yarım kalan alıştırma silinmez, "Devam et" ile sürer. Ana sayfada iki kez basınca false (uygulama arka plana geçer). */
window.aoBack = () => {
  const m = document.querySelector('.modal'); if (m) { m.remove(); showQueue(); return true; }
  if (ui.cur === 'dilbilgisi' && ui.gt) { if (ui.gq != null) ui.gq = null; else ui.gt = ''; ui.gp = null; render(); window.scrollTo(0, 0); return true; }
  if (ui.cur === 'cumleler' && ui.km === 'hikaye' && ui.hky) { dyStop(); if (ui.hkq != null) ui.hkq = null; else ui.hky = ''; ui.hkp = null; render(); window.scrollTo(0, 0); return true; }
  if (ui.cur === 'cumleler' && ui.km === 'diyalog' && ui.dy && ui.dyUmre) { dyStop(); ui.dy = ''; ui.dyp = null; ui.dyUmre = false; ui.km = 'cumle'; go('umre', true); return true; }
  if (ui.cur === 'cumleler' && ui.km === 'diyalog' && ui.dy) { dyStop(); ui.dy = ''; ui.dyp = null; render(); window.scrollTo(0, 0); return true; }
  if (ui.cur === 'aile' && ui.af.z) { if (ui.af.z.end) actions.afSetup(); else actions.afQuit(); return true; }
  if (ui.cur === 'hadis' && ui.hd.sr) { ui.hd.sr = null; render(); window.scrollTo(0, 0); return true; }
  if (ui.cur === 'hadis' && ui.hd.n) { ui.hd = { n: 0, gizle: false, srm: ui.hd.srm }; render(); window.scrollTo(0, 0); return true; }
  if (ui.cur === 'kok' && (ui.kk.t || ui.kk.id)) { if (ui.kk.t) ui.kk.t = null; else ui.kk.id = ''; render(); window.scrollTo(0, 0); return true; }
  if (ui.cur === 'dini' && ui.dn) { ui.dn = null; render(); window.scrollTo(0, 0); return true; }
  if (ui.cur === 'harfler' && ui.hm && ui.hm !== 'harf') { ui.hm = 'harf'; render(); window.scrollTo(0, 0); return true; }
  if (ui.cur === 'home') {   // ana sayfada yanlışlıkla çıkılmasın: iki kez basınca çıkılır
    if (Date.now() - lastBack < 2500) return false;
    lastBack = Date.now(); toast('Çıkmak için geri tuşuna bir kez daha basın.'); return true;
  }
  while (hist.length && hist[hist.length - 1] === ui.cur) hist.pop();
  go(hist.length ? hist.pop() : V.parentOf(ui.cur, T, ui.prev) || 'home', true); return true;
};
let lastBack = 0;

/* ---------- Hafız sesi (izin alınana kadar kapalı: hafiz.js ACIK) ---------- */
async function hzDownload(list) {
  const z = ui.hz; if (z.dl) return;
  list = list || HZ.files(data.sureler.surahs);
  z.dl = [0, list.length]; render();
  try { await HZ.download(list, (a, t, f) => { z.dl = [a, t]; if (f && z.have && z.have.add) z.have.add(f); if (['sure', 'dualar', 'muezzin', 'kurankonu'].includes(ui.cur)) render(); }); toast('Hafız sesi indirildi. Artık internetsiz dinleyebilirsiniz.'); }
  catch (e) { store.logError('Hafız sesi indirilemedi: ' + (e && e.message)); toast('İndirme yarıda kaldı. İnternet bağlantısını kontrol edip tekrar deneyin; kaldığı yerden sürer.'); }
  z.dl = null; z.have = null; render();   // render yeniden sayar (okuyucuların inen dosya sayıları da)
}
/** ai'den başlayarak çalar; tek: yalnızca o ayet. Sure başında besmele (Fâtiha ve Tevbe hariç). */
function hzPlay(ai, tek) {
  const s = data.sureler.surahs.find(x => x.n === ui.sure); if (!s) return;
  // Tekrar sayısı her ayetin sonunda o anki seçimden okunur: okurken değiştirilebilir.
  let list = tek ? HZ.playlist(s.n, ai + 1, 1, ai + 1) : HZ.playlist(s.n, s.ayahs.length, 1, ai + 1), once = 0;
  if (!tek && ai === 0 && s.n !== 1 && s.n !== 9) { list = [HZ.file(1, 1), ...list]; once = 1; }   // besmele bir kez
  HZ.play(list, f => { const yeni = f && f !== ui.hz.cur; ui.hz.cur = f; if (ui.cur === 'sure') { render(); if (yeni) follow(); } }, () => ui.hz.rep || 1, once);
}
/** Okunan ayeti ekranın ortasına getirir (sure dinlerken takip). */
function follow() {
  const el = document.querySelector('.ayah.playing'); if (!el) return;
  const r = el.getBoundingClientRect(), top = window.scrollY + r.top - Math.max(80, (window.innerHeight - r.height) / 2);
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

/* ---------- Test ve alıştırmalar (tek soru motoru: quiz.js) ---------- */
function startTest(mode) {
  const wrong = Object.keys(S.wrong).filter(id => byId[id]);
  let ids;
  if (mode === 'wrong') ids = toReview().slice(0, R.MAX_REVIEW);
  else {
    const d = daily();
    ids = d.slice(0, 7).concat(wrong.filter(id => !d.includes(id)).slice(0, 3));
    const extra = shuffle(openWords().map(w => w.id).filter(id => !ids.includes(id)));
    while (ids.length < 10 && extra.length) ids.push(extra.pop());
  }
  run({ title: mode === 'wrong' ? 'Bugünün tekrarı' : 'Günlük test', from: 'home', src: 'words', kinds: MIXED, items: ids.map(id => byId[id]), n: mode === 'wrong' ? R.MAX_REVIEW : 10, again: () => startTest(mode) });
}
function startExercise(kind) {
  const kinds = kind === 'mixed' ? MIXED.concat('write') : [kind];
  const src = KINDS[kinds[0]].src;
  const items = src === 'sentences' ? openSentences() : openWords().filter(w => ui.xcat === 'Tümü' || w.cat === ui.xcat);
  run({ title: kind === 'mixed' ? 'Karışık alıştırma' : KINDS[kind].title, from: 'alistirma', src, kinds, items, again: () => startExercise(kind) });
}
function startLesson(id) {
  const l = data.course.lessons.find(x => x.id === id); if (!l) return;
  run({ title: l.title, from: 'ogren', src: l.words ? 'words' : 'sentences', lesson: l, qs: C.lessonQuiz(l, data.words, sentences), again: () => startLesson(id) });
}
function startPlacement() {
  run({ title: 'Seviye sınavı', from: 'home', src: 'words', placement: true, qs: C.placementQuiz(data.course, data.words, sentences), again: startPlacement });
}
function run(o) {
  // Yanlış şıklar da mümkünse açılmış içerikten seçilir (henüz görülmemiş kelimeler ortaya çıkmasın).
  const open = o.src === 'sentences' ? openSentences() : openWords();
  const pool = open.length >= 8 ? open : o.src === 'sentences' ? sentences : data.words;
  const qs = o.qs || buildQuiz(o.items, pool, o.kinds, o.n || 10);
  if (!qs.length) { toast(o.kinds.includes('img-ar') ? 'Bu kategoride resimli kelime yok. Başka bir kategori seçin.' : 'Bu bölümde soru yok.'); return; }
  T = { title: o.title, from: o.from, src: o.src, again: o.again, lesson: o.lesson, placement: o.placement, i: 0, ok: 0, picked: null, typed: '', qs, result: null };
  go('test'); autoPlay();
}
function autoPlay() {
  const Q = T && T.qs[T.i];
  if (Q && (Q.kind === 'listen-tr' || Q.kind === 'sent-listen')) speech.speak(V.say(item(Q.src || T.src, Q.id), S).ar);
}
/* ---------- Hedef ve ödüller ---------- */
/** Her ilerlemeden sonra: günü işaretle, hedefleri ve rozetleri denetle, tebrikleri sıraya koy. */
function progress(xpBefore) {
  const today = dayKey(), cheer = W.cheer(S), first = !S.days[today];
  W.markDay(S, today);
  if (first) notify.syncStudy(S);  // bugün çalışıldı: bugünkü hatırlatma kalkar
  if (xpBefore < S.goal && C.xpOn(S, today) >= S.goal) queue.push({ icon: '🎯', title: cheer + ' Bugünkü hedefinizi tutturdunuz.', text: W.reasonLine(S) || 'Yarın görüşmek üzere!' });
  if (W.checkWeek(S, today)) queue.push({ icon: '📅', title: cheer + ' Haftalık hedef tamam!', text: '+' + W.WEEK_XP + ' puan ve 1 seri koruma hakkı kazandınız.', share: { icon: '📅', title: 'Haftalık hedefimi tutturdum!', sub: S.weekDays + ' gün Arapça çalıştım.' } });
  W.evaluate(S, data.course, today).forEach(b => queue.push({ icon: b.icon, title: cheer + ' Yeni rozet: ' + b.title, text: b.hint + '.', share: { icon: b.icon, title: '“' + b.title + '” rozetini kazandım!', sub: b.hint + '.' } }));
}
async function doShare(o) {
  try { toast('Paylaşım kartı hazırlanıyor…'); const ok = await shareCard(Object.assign({ name: S.name }, o)); if (!ok) toast('Paylaşılamadı. Uygulamayı güncelleyip tekrar deneyin.'); }
  catch (e) { if (!/cancel|abort/i.test(String(e && e.message))) { store.logError('Paylaşım: ' + (e && e.message)); toast('Paylaşılamadı.'); } }
}
function showQueue() {
  const m0 = document.querySelector('.modal.cele'); if (m0 || !queue.length) return;
  const x = queue.shift(), m = document.createElement('div'); m.className = 'modal cele';
  m.innerHTML = `<div class="card" role="dialog" aria-modal="true" style="text-align:center"><div style="font-size:64px">${x.icon}</div><h2 style="margin-top:0">${esc(x.title)}</h2><p>${esc(x.text)}</p><div class="btns" style="justify-content:center"><button class="btn gold" data-ok>Devam</button>${x.share ? '<button class="btn alt" data-sh>Paylaş</button>' : ''}</div></div>`;
  m.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-sh]')) doShare(x.share); else if (e.target.closest('[data-ok]') || e.target === m) { m.remove(); showQueue(); } });
  FX.celebrate(S);
  document.body.appendChild(m);
}

function finishQ(ok) {
  const Q = T.qs[T.i];
  Q.ok = ok;
  FX.feedback(S, ok);
  const today = dayKey(), xpBefore = C.xpOn(S, today);
  if (!T.placement) { R.stat(S, today, 'a'); if (ok) R.stat(S, today, 'ok'); if ((Q.src || T.src) === 'words') R.review(S, Q.id, ok, today); }
  if (ok) { T.ok++; if (!T.placement) C.addXp(S, C.XP.answer, dayKey()); }
  if (T.src === 'words' && !T.placement) {
    if (ok) { if (S.wrong[Q.id]) { S.wrong[Q.id]--; if (S.wrong[Q.id] <= 0) delete S.wrong[Q.id]; } }
    else S.wrong[Q.id] = 2;
  }
  if (T.i === T.qs.length - 1) {
    S.tests.push({ d: dayKey(), m: T.title, ok: T.ok, n: T.qs.length });
    if (T.lesson) {
      const was = (S.lessons[T.lesson.id] || {}).stars > 0;
      const passed = C.recordLesson(S, T.lesson.id, T.ok, T.qs.length, dayKey());
      if (passed && !was) { C.addXp(S, C.XP.lesson, today); R.stat(S, today, 'l'); }
      if (passed && T.lesson.words) T.lesson.words.forEach(id => { if (!S.learned[id]) S.learned[id] = today; R.enroll(S, id, today); });
      const i = data.course.lessons.indexOf(T.lesson);
      const nextL = data.course.lessons[i + 1] || null;
      const lvUp = passed && !was && nextL && nextL.level !== T.lesson.level;
      T.result = { kind: 'lesson', stars: C.stars(T.ok, T.qs.length), nextL, levelUp: lvUp ? data.course.levels.find(l => l.id === nextL.level).title : '' };
    } else if (T.placement) {
      const r = {};
      T.qs.forEach(q => { r[q.lv] = r[q.lv] || [0, 0]; r[q.lv][1]++; if (q.ok) r[q.lv][0]++; });
      S.level = C.placementLevel(r, data.course.levels.map(l => l.id)); S.placed = dayKey();
      T.result = { kind: 'placement', level: S.level, r };
    }
  }
  if (!T.placement) progress(xpBefore);
  save(); render();
}
/* ---------- Eşleştirme oyunu ---------- */
function startGame() {
  const ids = shuffle(openWords().map(w => w.id)).filter((id, i, a) => a.findIndex(x => byId[x].tr === byId[id].tr) === i).slice(0, 6);
  if (ids.length < 4) { toast('Oyun için daha fazla kelime açmalısınız.'); return; }
  G = { ids, L: shuffle(ids), R: shuffle(ids), sel: null, done: new Set(), miss: 0, bad: null, t0: Date.now() };
  go('oyun');
}
function matchTap(side, id) {
  if (!G || G.done.has(id) || G.bad) return;
  if (side === 'L') speech.speak(V.say(byId[id], S).ar);
  if (!G.sel || G.sel.side === side) { G.sel = { side, id }; render(); return; }
  const a = G.sel; G.sel = null;
  if (a.id === id) {
    G.done.add(id);
    if (G.done.size === G.ids.length) {
      const today = dayKey(), before = C.xpOn(S, today);
      G.secs = Math.round((Date.now() - G.t0) / 1000);
      G.xp = G.ids.length + (G.miss === 0 ? 5 : 0);
      C.addXp(S, G.xp, today); S.games = (S.games || 0) + 1;
      progress(before); save(); render(); FX.celebrate(S); showQueue(); return;
    }
    render();
  } else {
    G.miss++; G.bad = [a.side + a.id, side + id]; render();
    setTimeout(() => { if (G) { G.bad = null; render(); } }, 600);
  }
}

/* ---------- Hızlı tur oyunları (ödül; hizli.js) ---------- */
let hzlTimer = null;
function hzlStop() { clearInterval(hzlTimer); hzlTimer = null; if (Z && !Z.end) Z = null; }
function hzlStart(id) {
  const g = HZL.byId(id); if (!g || !HZL.isOpen(S, g)) return;
  const words = openWords();
  if (!HZL.canPlay(words, id)) { toast('Bu oyun için daha fazla kelime açmalısınız.'); return; }
  hzlStop();
  Z = { id, words, score: 0, ok: 0, miss: 0, streak: 0, fb: null, end: false, endAt: Date.now() + HZL.SURE * 1000 };
  Z.q = HZL.question(id, words);
  go('hizli'); hzlAsk();
  hzlTimer = setInterval(() => {
    if (!Z || Z.end) return hzlStop();
    const left = Math.max(0, Math.ceil((Z.endAt - Date.now()) / 1000)), el = $('#hzlT');
    if (el) el.textContent = left;
    if (left <= 0 && !Z.fb) hzlEnd();
  }, 250);
}
function hzlAsk() { if (Z && Z.id === 'kulak' && ui.cur === 'hizli') speech.speak(V.say(Z.q.w, S).ar); }
function hzlAnswer(i) {
  if (!Z || Z.end || Z.fb) return;
  const q = Z.q, val = Z.id === 'dy' ? i === 1 : q.options[i], ok = val === q.answer;
  Z.streak = ok ? Z.streak + 1 : 0; Z.score += HZL.points(ok, Z.streak); ok ? Z.ok++ : Z.miss++;
  Z.fb = { i, ok }; FX.feedback(S, ok); render();
  if (Z.id !== 'kulak' && ok) speech.speak(V.say(q.w, S).ar);
  setTimeout(() => {
    if (!Z || Z.end) return;
    if (Date.now() >= Z.endAt) return hzlEnd();
    Z.fb = null; Z.q = HZL.question(Z.id, Z.words, Math.random, q.w.id); render(); hzlAsk();
  }, ok ? 450 : 1100);
}
function hzlEnd() {
  if (!Z || Z.end) return;
  clearInterval(hzlTimer); hzlTimer = null;
  const today = dayKey(), before = C.xpOn(S, today);
  Z.end = true; Z.fb = null; Z.res = HZL.finish(S, Z.id, Z.score, today); Z.xp = HZL.xpFor(Z.score);
  if (Z.xp) { C.addXp(S, Z.xp, today); progress(before); }
  save(); render(); if (Z.score) FX.celebrate(S); showQueue();
}

/* ---------- Kıble pusulası (kible.js): ekranın tamamı yenilenmez, yalnızca ibre ve yazı ---------- */
function kbStart() {
  const ct = S.city && P.city(data.cities, S.city); if (!ct) return KB.stop();
  if (KB.needsPermission() && ui.kbPerm !== 'granted') return KB.stop();   // iPhone: önce “Pusulayı başlat”
  const q = KB.bearing(ct.lat, ct.lon);
  KB.start(h => {
    const dial = $('#kbDial'); if (!dial) return;
    dial.style.transform = `rotate(${-h}deg)`;
    const t = KB.turn(h, q), ok = KB.aligned(h, q), msg = $('#kbMsg');
    $('#kbHead').textContent = Math.round(h) + '°';
    msg.textContent = ok ? 'Kıbleye dönüksünüz' : Math.round(Math.abs(t)) + '° ' + (t > 0 ? 'sağa' : 'sola') + ' dönün';
    msg.classList.toggle('ok', ok); dial.classList.toggle('ok', ok);
    $('#kbHint').textContent = ok ? 'Kâbe tam karşınızda.' : 'Telefonu düz tutun ve yavaşça kendi çevrenizde dönün.';
  }, () => { const m = $('#kbMsg'); if (m && m.textContent.startsWith('Pusula bekleniyor')) { m.textContent = 'Pusula bulunamadı'; $('#kbHint').textContent = 'Telefonunuzda yön algılayıcı (pusula) yok ya da çalışmıyor. Aşağıdaki açıyı, bildiğiniz bir yönden (ör. güneşin doğduğu taraf doğudur) yararlanarak kullanabilirsiniz.'; } });
}

/* ---------- Dini eğitim (dini.js) ---------- */
function dnStart(id) {
  const g = DN.byId(id); if (!g) { ui.dn = null; render(); window.scrollTo(0, 0); return; }
  const items = DN.itemsOf(data.dini, id), seen = (S.dini && S.dini[id] && S.dini[id].seen) || {};
  ui.dn = { id, ids: id === 'yar' ? DN.yarRound(items, seen) : DN.round(items, seen, Math.random, DN.TUR[id]), i: 0, score: 0, ok: 0, end: false };
  if (id === 'yar') Object.assign(ui.dn, { c: 0, j50: false, jpas: false, over: null });
  if (id === 'haf') Object.assign(ui.dn, { deck: DN.deck(ui.dn.ids), open: [], got: [], moves: 0 });
  else if (id === 'esl') Object.assign(ui.dn, DN.sides(ui.dn.ids), { sel: null, got: [], miss: 0, bad: null }); else dnQ(); if (ui.cur !== 'dini') go('dini'); else { render(); window.scrollTo(0, 0); }
}
const dnItem = () => { const z = ui.dn; return DN.itemsOf(data.dini, z.id).find(x => x.id === z.ids[z.i]); };
function dnQ() {
  const z = ui.dn, it = dnItem();
  z.q = z.id === 'bilgi' || z.id === 'yar' ? { opts: DN.options(it.o), pick: null, hide: null } : z.id === 'dy' ? { pick: null }
    : z.id === 'bul' ? { t: DN.tiles(it.a), fill: [], hints: 0, res: null } : { mix: DN.mix(it.items.length), order: [], tries: 0, res: null };
}
/** Bir soru bitti: puan ekle, ses/titreşim geri bildirimi */
function dnDone(ok, pts) { const z = ui.dn; if (ok) z.ok++; z.score += pts; FX.feedback(S, ok); render(); }
/** Hafıza oyunu: kart çevir. İki kart açıkken eşleşmezse kısa süre sonra kapanır. */
function dnFlip(k) {
  const z = ui.dn; if (!z || z.end || z.id !== 'haf' || z.open.length >= 2 || z.open.includes(k) || z.got.includes(k)) return;
  z.open.push(k);
  if (z.open.length < 2) return render();
  z.moves++;
  const [a, b] = z.open;
  if (z.deck[a] === z.deck[b]) {
    z.got.push(a, b); z.open = []; z.ok++; FX.feedback(S, true); render();
    if (z.got.length === z.deck.length) setTimeout(() => { if (ui.dn === z) { z.score = DN.hafScore(z.moves, z.ids.length); z.i = z.ids.length - 1; dnNext(); } }, 600);
    return;
  }
  render();
  setTimeout(() => { if (ui.dn === z) { z.open = []; if (ui.cur === 'dini') render(); } }, 900);
}
/** Eşleştirme: sağdaki karta dokunuldu. Seçili soldakiyle eşse ikisi yeşil kalır, değilse kısa süre kırmızı yanar. */
function dnPair(id) {
  const z = ui.dn; if (!z || z.end || z.id !== 'esl' || z.bad || z.got.includes(id)) return;
  if (!z.sel) { z.need = true; return render(); }
  if (z.sel === id) {
    z.got.push(id); z.sel = null; z.ok++; FX.feedback(S, true); render();
    if (z.got.length === z.ids.length) setTimeout(() => { if (ui.dn === z) { z.score = DN.eslScore(z.miss, z.ids.length); z.i = z.ids.length - 1; dnNext(); } }, 600);
    return;
  }
  z.miss++; z.bad = [z.sel, id]; FX.feedback(S, false); render();
  setTimeout(() => { if (ui.dn === z) { z.bad = null; z.sel = null; if (ui.cur === 'dini') render(); } }, 800);
}
/** Yarışma: şık seçildi. Doğruysa puan basamağı çıkar; yanlışsa yarışma biter, baraj puanı kalır. */
function yarPick(k) {
  const z = ui.dn; if (!z || z.id !== 'yar' || z.end || z.over || z.q.pick != null || z.q.hide === k) return;
  z.q.pick = k; const ok = z.q.opts[k] === dnItem().o[0];
  if (ok) { z.c++; z.ok++; z.score = DN.prize(z.c); if (z.c === z.ids.length) z.over = 'win'; }
  else { z.score = DN.kept(z.c); z.over = 'lost'; }
  FX.feedback(S, ok); render();
}
/* ---------- Namazda ne diyorum? ---------- */
const anWords = () => { const A = data.anlam; return ((A && (A.items.find(x => x.id === ui.an.id) || A.items[0])) || { words: [] }).words; };
function anQ() { const q = ui.an.q, A = data.anlam; q.pick = null; q.opts = AN.options(anWords(), q.ks[q.i], A.items.flatMap(x => x.words.map(w => w.tr))); }
/** Zikirmatik: her dokunuşta sayfayı baştan çizmeden yalnızca sayıları günceller (hızlı dokunuşta takılmasın). */
function zrPaint() {
  const { z, n } = ZK.cur(S), h = z.hedef, b = $('#zrTap'); if (!b) return render();
  $('#zrN').textContent = ZK.sayi(n); $('#zrT').textContent = V.zikirTur(h, n);
  b.style.setProperty('--p', h ? Math.round((n % h || (n ? h : 0)) * 100 / h) : 0); b.classList.toggle('tamam', !!(h && n && n % h === 0));
  $('#zrBugun').textContent = ZK.sayi(ZK.bugun(S, dayKey())); $('#zrTop').textContent = ZK.sayi(z.top[z.id] || 0); $('#zrHep').textContent = ZK.sayi(ZK.toplam(S));
}
function imData() {
  const ct = S.city && P.city(data.cities, S.city); if (!ct) return null;
  const [y, m, d] = P.cityDay(ct), today = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, def = IM.current(S, today), r = IM.ramazan(S, ui.im.hy || (def && def.hy));
  return r && { ct, r, today, rows: IM.rows(ct, r) };
}
const hdItem = () => data.hadis && data.hadis.items.find(x => x.n === ui.hd.n);
function kkQ(fresh) {
  const K = data.kok && data.kok.items; if (!K) return;
  if (fresh) ui.kk.t = { i: 0, n: 8, ok: 0, done: false, asked: [] };
  const t = ui.kk.t, q = KK.question(K, Math.random, t.asked); t.asked.push(q.w.w); t.q = q; t.pick = null;
}
function anTest() { if (!data.anlam) return; ui.an.q = { ks: AN.order(anWords()), i: 0, ok: 0, done: false }; anQ(); }
function dnNext() {
  const z = ui.dn; if (!z) return;
  if (!DN.PAIRS.includes(z.id) && !z.over && z.i + 1 < z.ids.length) { z.i++; dnQ(); render(); window.scrollTo(0, 0); return; }
  const today = dayKey(), before = C.xpOn(S, today);
  z.end = true; z.out = DN.finish(S, z.id, z.id === 'yar' ? z.ids.slice(0, z.i + 1) : z.ids, z.score, today); z.xp = DN.xpFor(z.score);
  if (z.xp) { C.addXp(S, z.xp, today); progress(before); }
  save(); render(); window.scrollTo(0, 0); if (z.score) FX.celebrate(S); showQueue();
}
function dnFill() {   // bulmacada kutular dolunca kontrol
  const z = ui.dn, q = z.q, it = dnItem(), L = DN.letters(it.a);
  if (q.fill.length < L.length) { q.res = null; return render(); }
  if (DN.isRight(q.fill, q.t, it.a)) { q.res = 'ok'; dnDone(true, DN.points(true, q.hints)); } else { q.res = 'bad'; FX.feedback(S, false); render(); }
}

function answer(o) { T.picked = o; finishQ(o === T.qs[T.i].id); }  // '?' = Bilmiyorum
function check(skip) {
  const w = byId[T.qs[T.i].id], el = $('#typed');
  if (el) T.typed = el.value;
  if (!skip && !T.typed.trim()) { toast('Önce cevabı yazın.'); return; }
  T.picked = skip ? 'bad' : checkTyped(T.typed, [V.say(w, S).ar, w.fasih.ar]);
  finishQ(T.picked !== 'bad');
}
function typeKey(k) {
  const el = $('#typed'); if (!el) return;
  el.value = k === '⌫' ? [...el.value].slice(0, -1).join('') : el.value + k;
  T.typed = el.value;
}

/* ---------- Diyalog ---------- */
/** Başka profile geçer: veriler state.js'te güvenle değiştirilir, sonra uygulama baştan yüklenir. */
function prSwitch(id) {
  try {
    KR.stop(); KR.stopPlay();
    const next = store.switchProfile(S, id), p = store.profiles().list.find(x => x.id === id);
    try { sessionStorage.setItem('ao.prmsg', p.icon + ' ' + p.name + ' profili açıldı.'); } catch (e) { }
    S = next; location.hash = '#home'; location.reload();
  } catch (e) { toast(e.message); store.logError('Profil geçişi: ' + e.message); }
}
function afQ() { const z = ui.af.z; z.q = AF.ask(AF.pool(data.dini).find(x => x.id === z.ids[z.i])); }
function afStart(list) {
  const f = ui.af; f.names = AF.names(list); f.z = AF.start(f.names, f.tur, AF.pool(data.dini), (S.aile && S.aile.seen) || {}); afQ(); render(); window.scrollTo(0, 0);
}
function confirmBox(msg, yes) {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="card" role="dialog" aria-modal="true"><p>${esc(msg)}</p><div class="btns"><button class="btn" data-y>Evet</button><button class="btn alt" data-n>Vazgeç</button></div></div>`;
  m.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-y]')) { yes(); m.remove(); } else if (e.target.closest('[data-n]') || e.target === m) m.remove(); });
  document.body.appendChild(m);
}
function restoreFrom(newS, label) {
  confirmBox(label + ' geri yüklensin mi? Şu anki ilerlemenin yerine geçer.', () => { S = newS; save(); render(); toast('Yedek geri yüklendi.'); });
}
const copy = (text, okMsg) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
  .then(() => toast(okMsg), () => toast('Kopyalanamadı. Metni seçip elle kopyalayın.'));
/** Sorun bildirimi e-postası: kısa rapor (sürüm, cihaz, son 5 hata); mailto uzunluğu sınırlı olduğu için kısaltılır. */
const sorunMail = () => {
  const govde = ['Sorununuzu buraya yazın:', '', '', '', '— Aşağıdaki bilgiler sorunu bulmamıza yardım eder, silmeyin —', 'Sürüm: ' + APP_VERSION + (speech.NATIVE ? ' · Android' : ' · web') + (HZ.testApk() ? ' · Deneme' : ''),
    'Cihaz: ' + navigator.userAgent.slice(0, 160), ...store.errors().slice(0, 5).map(e => '- ' + e.t + ' [' + e.v + '] ' + String(e.msg).slice(0, 160))].join('\n').slice(0, 1600);
  return `mailto:${V.DESTEK_MAIL}?subject=${encodeURIComponent('Arapça Öğretmenim sorun bildirimi (' + APP_VERSION + ')')}&body=${encodeURIComponent(govde)}`;
};
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.arapcaogretmenim.app';
async function uygulamaPaylas() {
  const text = 'Arapça Öğretmenim: konuşarak Arapça, sureler, dualar ve namaz vakitleri. Ücretsiz ve reklamsız.';
  try {
    const SH = speech.NATIVE && speech.plugin('Share');
    if (SH) { await SH.share({ title: 'Arapça Öğretmenim', text, url: PLAY_URL, dialogTitle: 'Paylaş' }); return; }
    if (navigator.share) { await navigator.share({ title: 'Arapça Öğretmenim', text, url: PLAY_URL }); return; }
    copy(text + ' ' + PLAY_URL, 'Link kopyalandı; istediğiniz yere yapıştırın.');
  } catch (e) { if (!/cancel|abort/i.test(String(e && (e.message || e.name)))) { store.logError('Uygulama paylaşımı: ' + (e && e.message)); toast('Paylaşılamadı.'); } }
}
const report = () => ['Arapça Öğretmenim hata raporu · sürüm ' + APP_VERSION + ' · ' + new Date().toLocaleString('tr-TR'), '', speech.diagText(), '', 'Hatalar:',
  ...store.errors().map(e => '- ' + e.t + ' [' + e.v + '] ' + e.msg + (e.extra ? ' (' + e.extra + ')' : ''))].join('\n');

/* ---------- Olaylar ---------- */
const actions = {
  testTts() { speech.speak(S.style === 'eg' ? 'أهلاً، إزيّك؟ أنا مدرّس العربي بتاعك.' : S.style === 'lev' ? 'مرحبا، كيفك؟ أنا أستاذ العربي تبعك.' : 'مَرْحَبًا، أَنَا مُعَلِّمُ اللُّغَةِ الْعَرَبِيَّةِ.'); setTimeout(diag, 3300); },
  testMic() { practice('مرحبا', $('#micRes')); },
  installVoice() { speech.openInstall().catch(() => toast('Ses ayarları açılamadı. Telefon Ayarlar > Metin okuma çıkışı bölümüne gidin.')); },
  sesYeniden() { save(); toast('Uygulama yeniden başlıyor…'); speech.yenidenBaslat().catch(() => toast('Yeniden başlatılamadı. Uygulamayı son kullanılanlardan kaydırıp kapatın, sonra açın.')); },
  sesAyar() { speech.openTtsSettings().catch(() => toast('Ayarlar açılamadı. Telefon Ayarlar\'da “metin okuma” diye aratın.')); },
  sesMagaza() { speech.openGoogleTts().catch(() => toast('Play Store açılamadı. Play Store\'da “Google Ses Tanıma ve Sentez” diye aratın.')); },
  copyDiag() { copy(speech.diagText(), 'Tanı metni kopyalandı.'); },
  copyReport() { copy(report(), 'Hata raporu kopyalandı.'); },
  clearErr() { store.clearErrors(); render(); },
  styleChip() { const k = Object.keys(V.STYLES); S.style = k[(k.indexOf(S.style) + 1) % k.length]; save(); render(); widgetSync(); toast('Konuşma tarzı: ' + V.STYLES[S.style]); },
  bkCopy() { S.lastBackup = dayKey(); save(); copy(store.exportBackup(S), 'Yedek kopyalandı. Güvenli bir yere yapıştırın.'); },
  bkFile() {
    S.lastBackup = dayKey(); save();
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([store.exportBackup(S)], { type: 'application/json' }));
      a.download = 'arapca-ogretmenim-yedek-' + dayKey() + '.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      toast('Dosya indirilmediyse "Yedeği kopyala" düğmesini kullanın.');
    } catch (e) { toast('Dosya kaydedilemedi. "Yedeği kopyala" düğmesini kullanın.'); }
  },
  bkRestore() {
    const t = $('#bkText').value.trim(); if (!t) { toast('Önce yedek metnini yapıştırın.'); return; }
    try { restoreFrom(store.parseBackup(t), 'Yapıştırılan yedek'); } catch (e) { toast(e.message); }
  },
  gear() { go('ayarlar'); },
  sTl() { ui.stl = ui.stl === false; render(); },
  sW() { ui.sw = !ui.sw; render(); },
  chRead() {
    const s = data.sureler.surahs.find(x => x.n === ui.sure), steps = E.chain(s.ayahs.length), rep = ui.rep || 5;
    ui.cc = (ui.cc || 0) + 1; FX.feedback(S, true);
    if (ui.cc >= rep) { ui.ck = (ui.ck || 0) + 1; ui.cc = 0; if (ui.ck >= steps.length) FX.celebrate(S); }
    render();
  },
  hifzDone() {
    confirmBox('“' + data.sureler.surahs.find(x => x.n === ui.sure).tr + '” suresini kitaba bakmadan okuyabiliyor musunuz? Ezberlendi olarak işaretlenecek ve tekrar programına girecek.', () => {
      E.memorized(S, ui.sure, dayKey()); progress(C.xpOn(S, dayKey())); save(); render(); FX.celebrate(S); toast(W.cheer(S) + ' Yarın ilk tekrarınız var.'); showQueue();
    });
  },
  async nTest() { if (await notify.test(S.name)) toast('Şimdi bir bildirim gelmeli; 1 dakika sonra da ikincisi. Gelmezse bana yazın.'); else toast('Bildirim izni yok. Telefon Ayarlar > Uygulamalar > Arapça Öğretmenim > Bildirimler bölümünden açın.'); },
  async nRing() { if (await notify.ringTest()) toast('Alarm çalıyor. Susturmak için bildirimdeki Sustur\'a dokunun.'); else toast('Alarm denenemedi. Bildirim iznini kontrol edin.'); },
  cvDl() { cvDownload(); },
  hzDl() { hzDownload(); },
  hzDlDua() { hzDownload(DS.files(data.dualar)); },
  hzDlOk() { hzDownload(V.okFiles(data.okuma)); },
  dyAll() { dyPlayAll(); },
  dySlow() { dyPlayAll(0.6); },
  dyStop() { dyStop(); render(); },
  dyHint() { if (ui.dyp) { ui.dyp.hint = true; render(); } },
  dyRec() { dyRec(); },
  hkAll() { hkPlayAll(); },
  hkSlow() { hkPlayAll(0.6); },
  dnNext() { dnNext(); },
  hfCopy() { copy(HF.text(HF.report(store.allProfiles(S), dayKey())), 'Rapor kopyalandı. WhatsApp\'a yapıştırabilirsiniz.'); },
  async hfShare() {
    const r = HF.report(store.allProfiles(S), dayKey());
    try { toast('Rapor resmi hazırlanıyor…'); const ok = await sharePng(await drawReport(r, HF.aralik(r)), HF.text(r)); if (!ok) toast('Paylaşılamadı. “Metni kopyala”yı deneyin.'); }
    catch (e) { if (!/cancel|abort/i.test(e && e.message || '')) { store.logError('Haftalık rapor paylaşımı: ' + (e && e.message)); toast('Paylaşılamadı. “Metni kopyala”yı deneyin.'); } }
  },
  prAdd() {
    try { const p = store.addProfile(S, ui.pr.name, ui.pr.icon); ui.pr.name = ''; render(); toast(p.icon + ' ' + p.name + ' eklendi. Geçmek için “Geç”e dokunun.'); }
    catch (e) { toast(e.message); }
  },
  afAdd() { const f = ui.af; if (f.names.length < AF.MAX) { f.names.push(''); render(); const n = $(`[data-afn="${f.names.length - 1}"]`); if (n) n.focus(); } },
  afStart() { afStart(ui.af.names); },
  afAgain() { afStart(ui.af.z.players.map(p => p.name)); },
  afSetup() { ui.af.z = null; render(); window.scrollTo(0, 0); },
  afNext() { const z = ui.af.z; if (!z || !z.q || z.q.pick == null) return; if (AF.next(z)) { AF.finish(S, z); save(); if (AF.winners(z.players).length) FX.celebrate(S); } else afQ(); render(); window.scrollTo(0, 0); },
  afQuit() { confirmBox('Yarışma bitirilsin mi? Puanlar kaydedilmez.', () => { ui.af.z = null; render(); window.scrollTo(0, 0); }); },
  yJ50() { const z = ui.dn; if (!z || z.id !== 'yar' || z.j50 || z.q.pick != null) return; z.j50 = true; z.q.hide = DN.half(z.q.opts, dnItem().o[0]); render(); },
  yPas() { const z = ui.dn; if (!z || z.id !== 'yar' || z.jpas || z.q.pick != null) return;
    const items = DN.itemsOf(data.dini, 'yar'), nid = DN.swap(items, z.ids, z.ids[z.i], (S.dini && S.dini.yar && S.dini.yar.seen) || {});
    if (!nid) return toast('Bu zorlukta başka soru kalmadı.'); z.ids[z.i] = nid; z.jpas = true; dnQ(); render(); },
  yQuit() { const z = ui.dn; if (!z || z.id !== 'yar' || z.over || z.q.pick != null && z.q.opts[z.q.pick] !== dnItem().o[0]) return; z.over = 'quit'; z.score = DN.prize(z.c); dnNext(); },
  mzPrev() { if (ui.mz.i > 0) { dkStop(); HZ.stop(); ui.mz.i--; render(); window.scrollTo(0, 0); } },
  htPlan() { ui.ht.plan = true; render(); window.scrollTo(0, 0); },
  htCancel() { ui.ht.plan = false; render(); },
  htYeni() { const go2 = () => { HT.start(S, HT.get(S).days || 30, dayKey()); save(); render(); window.scrollTo(0, 0); }; if (HT.status(S, dayKey()).finished || !HT.doneCount(S)) go2(); else confirmBox('İşaretlediğiniz cüzler silinip yeni hatime başlansın mı?', go2); },
  htDua() { ui.dc = 'hatim'; go('dualar'); window.scrollTo(0, 0); },
  htAlarm() { if ((S.alarms || []).some(a => a.label === V.HT_ALARM)) { go('hatirlat'); return; }
    const a = N.newAlarm(S.alarms, V.HT_ALARM, '20:00', [0, 1, 2, 3, 4, 5, 6]); if (!a) { toast('Daha fazla alarm kurulamıyor.'); return; }
    S.alarms.push(a); save(); render(); alarmsOn(); toast('Her gün 20:00’de hatırlatacağım. Saati Hatırlatmalar bölümünden değiştirebilirsiniz.'); },
  kzGeri() { if (!ui.kz.last) return; KZ.geri(S, ui.kz.last, dayKey()); ui.kz.last = null; save(); render(); },
  kzEkle() { const m = $('#kzMiktar'), v = $('#kzVitir'); ui.kz.miktar = m ? m.value : ''; ui.kz.vitir = v ? v.checked : true;
    const n = Math.floor(Number(ui.kz.miktar)); if (!(n > 0)) return toast('Önce bir sayı yazın.'); ui.kz.conf = { d: n * KZ.BIRIM[ui.kz.birim], vitir: ui.kz.vitir, n }; render(); },
  kzOnay() { const f = ui.kz.conf; if (!f) return; KZ.toplu(S, f.n, ui.kz.birim, f.vitir); ui.kz.conf = null; ui.kz.miktar = ''; ui.kz.last = null; save(); toast('Kaza borcu eklendi.'); render(); },
  kzVaz() { ui.kz.conf = null; render(); },
  kzOrucEksi() { if (KZ.oruc(S, -1)) { FX.feedback(S, true); save(); } render(); },
  kzOrucArti() { KZ.oruc(S, 1); save(); render(); },
  kzYPrev() { ui.kz.y--; render(); },
  kzYNext() { ui.kz.y++; render(); },
  imRamEkle() { const x = imData(); if (!x) return; const n = KZ.ramEkle(S, IM.kazaYil(x.r)); save(); if (n) toast(n + ' gün kaza orucu borcunuza eklendi.'); render(); },
  kzRamEkle() { const n = KZ.ramEkle(S, ui.kz.y); save(); if (n) toast(n + ' gün kaza orucu borcunuza eklendi.'); render(); },
  anNext() { const q = ui.an.q; if (!q) return; if (q.i + 1 < q.ks.length) { q.i++; anQ(); render(); return; }
    q.done = true; q.rec = AN.finish(S, ui.an.id, q.ok, q.ks.length); save(); if (q.ok === q.ks.length) FX.celebrate(S); render(); },
  anAgain() { anTest(); render(); },
  zrTap() { const day = dayKey(), r = ZK.tap(S, day); save(); zrPaint();
    if (r.tamam) { FX.buzz(S, [80, 60, 80]); toast(`✓ ${ZK.cur(S).z.hedef} tamam! (${r.tur}. tur)`); } else FX.buzz(S, 15);
    clearTimeout(zkT); zkT = setTimeout(zikirSync, 1500); },
  zrUndo() { ZK.undo(S, dayKey()); save(); zrPaint(); zikirSync(); },
  zrReset() { if (!ZK.cur(S).n) return; confirmBox('Sayaç sıfırlansın mı? Toplamlar silinmez.', () => { ZK.reset(S); save(); render(); zikirSync(); }); },
  async imShare() {
    const x = imData(); if (!x) return;
    try { toast('İmsakiye resmi hazırlanıyor…'); const ok = await sharePng(await drawImsakiye(x), `Ramazan ${x.r.hy} imsakiyesi · ${x.ct.name} · Arapça Öğretmenim`); if (!ok) toast('Paylaşılamadı. “Metni kopyala”yı deneyin.'); }
    catch (e) { if (!/cancel|abort/i.test(e && e.message || '')) { store.logError('İmsakiye paylaşımı: ' + (e && e.message)); toast('Paylaşılamadı. “Metni kopyala”yı deneyin.'); } }
  },
  imCopy() { const x = imData(); if (!x) return;
    copy(`Ramazan ${x.r.hy} imsakiyesi · ${x.ct.name}\nGün | Tarih | İmsak | Akşam (iftar)\n` + x.rows.map(o => `${o.n} | ${IM.tarih(o.d, { day: 'numeric', month: 'short', weekday: 'short' })} | ${P.hm(x.ct, o.t[0].at)} | ${P.hm(x.ct, o.t[4].at)}`).join('\n') + '\n(Arapça Öğretmenim, vakitler telefonda hesaplanmıştır)', 'İmsakiye kopyalandı.'); },
  // iPhone/iPad: izin, düğmeye basma anında istenmeli (Safari başka türlü sormaz).
  async kbPerm() { ui.kbPerm = await KB.askPermission(); render(); },
  kolayCik() { confirmBox('Kolay moddan çıkılsın mı? Ana sayfada bütün bölümler görünür.', () => { S.kolay = false; save(); render(); }); },
  hdHide() { ui.hd.gizle = !ui.hd.gizle; render(); },
  hdSirala() { const it = hdItem(); if (!it) return; ui.hd.sr = HD.sirala(it, ui.hd.srm || 'soz'); render(); window.scrollTo(0, 0); },
  hdSrKapat() { ui.hd.sr = null; render(); window.scrollTo(0, 0); },
  hdSrBas() { const it = hdItem(); if (it && ui.hd.sr) { ui.hd.sr = HD.sirala(it, ui.hd.sr.m); render(); } },
  hdSrIpucu() { const z = ui.hd.sr; if (!z || z.bitti) return; z.hint = HD.siradaki(z); z.ipucu++; render(); },
  hdGizle() { ui.hd.gizle = false; render(); },
  hdBig() { const it = hdItem(); if (it) bigShow(`<div class="ar hdbig" dir="rtl">${esc(it.ar)}</div>`, ''); },
  hdCopy() { const it = hdItem(); if (it) copy(`${it.n}. hadis (İmam Nevevî, Kırk Hadis)\n\n${it.ar}\n\n${it.tr}`, 'Hadis kopyalandı.'); },
  kkTest() { kkQ(true); render(); },
  kkNext() { const t = ui.kk.t; if (!t) return; if (t.i + 1 < t.n) { t.i++; kkQ(); render(); return; }
    t.done = true; t.rec = KK.finish(S, t.ok, t.n); save(); if (t.ok === t.n) FX.celebrate(S); render(); },
  kkQuit() { ui.kk.t = null; render(); },
  etDone() { if (!ui.et.id) return; const first = !(S.etkinlik && S.etkinlik[ui.et.id]); S.etkinlik = Object.assign({}, S.etkinlik, { [ui.et.id]: dayKey() }); save(); FX.celebrate(S); toast(first ? 'Tebrikler! Etkinlik tamamlandı.' : 'Tebrikler, bir kez daha yaptınız!'); render(); },
  esPrev() { dkStop(); ui.es.i--; render(); window.scrollTo(0, 0); },
  esNext() { dkStop(); ui.es.i++; render(); window.scrollTo(0, 0); },
  mzNext() { dkStop(); HZ.stop(); ui.mz.i++; render(); window.scrollTo(0, 0); },
  nzPrev() { if (ui.nz.i > 0) { dkStop(); ui.nz.i--; render(); window.scrollTo(0, 0); } },
  nzNext() { dkStop(); ui.nz.i++; render(); window.scrollTo(0, 0); },
  dnDel() { const q = ui.dn && ui.dn.q; if (!q || !q.fill.length) return; q.fill.pop(); dnFill(); },
  dnHint() { const q = ui.dn && ui.dn.q; if (!q || q.res === 'ok') return; q.hints++; q.fill = DN.hint(q.fill, q.t, dnItem().a); dnFill(); },
  dnSkip() { const q = ui.dn && ui.dn.q; if (!q || q.res === 'ok' || q.res === 'show') return; q.res = 'show'; dnDone(false, 0); },
  dsChk() { const q = ui.dn && ui.dn.q, it = dnItem(); if (!q || q.order.length !== it.items.length) return; q.tries++;
    if (DN.ordered(q.order, it.items.length)) { q.res = 'ok'; dnDone(true, DN.points(true, q.tries > 1)); } else { q.res = 'bad'; FX.feedback(S, false); render(); } },
  dsRetry() { const q = ui.dn && ui.dn.q; if (!q) return; q.order = []; q.res = null; render(); },
  dsClr() { const q = ui.dn && ui.dn.q; if (!q) return; q.order = []; render(); },
  hkTr() { ui.hktr = !ui.hktr; render(); },
  dyNext() { const P = ui.dyp; if (!P) return; P.i++; P.res = null; P.hint = false; dyAdvance(); },
  hzAll() { hzPlay(0); },
  hzStop() { HZ.stop(); },
  gncSonra() { GN.sonra(ui.gnc); render(); },
  gncPlay() { GN.playGuncelle(); },
  async hzGnc() {
    const g = ui.hz.gnc; if (!g || ui.hz.dl) return;
    HZ.stop(); ui.hz.dl = [0, g.files.length]; render();
    try { await HZ.guncelle(g, (a, t) => { ui.hz.dl = [a, t]; render(); }); ui.hz.gnc = null; toast('Düzeltilen ayetler indirildi.'); }
    catch (e) { store.logError('Ses düzeltmesi indirilemedi: ' + (e && e.message)); toast('Güncelleme yarıda kaldı. İnternet bağlantısını kontrol edip tekrar deneyin.'); }
    ui.hz.dl = null; ui.hz.have = null; render();
  },
  hzDur() { HZ.duraklat().then(render); },
  hzDevam() { HZ.devam().then(render); },
  async hzDel() { if (!confirm(HZ.cur().name + ' okuyuşu telefondan silinsin mi? İsterseniz sonra yeniden indirebilirsiniz.')) return; HZ.stop(); await HZ.remove(); ui.hz.have = null; render(); },
  cvSwap() { const v = ui.cv; keepCvText(); [v.from, v.to] = [v.to, v.from]; if (v.out) { v.text = v.out; v.out = ''; } render(); },
  cvMic() { cvListen(); },
  cvGo() { keepCvText(); cvTranslate(); },
  cvSay() { cvSpeak(ui.cv.out, ui.cv.to); },
  cvNote() { const v = ui.cv; noteAdd({ from: v.from, to: v.to, src: v.src || v.text, out: v.out }); },
  nAll() { ui.nall = true; ui.nq = ''; ui.nopen = false; render(); },
  cvShow() { bigShow(`<div class="ar">${esc(ui.cv.out)}</div>`, ui.cv.out); },
  cvClear() { ui.cv.conv = []; render(); },
  async nExact() { await notify.openExact(); setTimeout(showNotifStatus, 1500); },
  tbWord() { nextWord(); tbGuide(true); render(); },
  tbErase() { Board.B.erase = !Board.B.erase; render(); },
  tbUndo() { Board.undo(); },
  tbClear() { Board.clear(); },
  tbHide() { Board.B.hide = !Board.B.hide; render(); },
  tbShare() { if (Board.empty()) { toast('Önce tahtaya bir şey yazın.'); return; } sharePng(Board.snapshot(S.name), (S.name ? S.name + ' yazdı · ' : '') + 'Arapça Öğretmenim ile Arapça yazmayı öğreniyorum.').catch(e => { if (!/cancel|abort/i.test(String(e && e.message))) toast('Paylaşılamadı.'); }); },
  async tbDone() {
    if (Board.empty()) { toast('Önce tahtaya yazın.'); return; }
    // Rehberli yazıda yazı örnekle karşılaştırılır: ufak sapmalar övülür, ters ya da bambaşka yazı sayılmaz.
    let r = null; try { r = await Board.check(); } catch (e) { store.logError('Tahta denetimi: ' + e.message); }
    if (r && !r.ok) {
      FX.feedback(S, false); ui.tb.miss = (ui.tb.miss || 0) + 1;
      toast(ui.tb.miss > 2 ? (Board.B.hide ? 'Olmadı. “Rehberi göster” ile bir kez üzerinden geçin, sonra yeniden ezberden deneyin.' : 'Olmadı. Temizleyin, sonra soluk harfin tam üzerinden, sağdan başlayarak yavaşça geçin.') : r.cover < 0.5 ? 'Olmadı, harfin çoğu eksik kaldı. Tekrar deneyin.' : 'Olmadı, şekil örnekten farklı (ters ya da başka bir harf). Tekrar deneyin.');
      return;
    }
    ui.tb.miss = 0;
    S.draws = (S.draws || 0) + 1;
    W.evaluate(S, data.course, dayKey()).forEach(b => queue.push({ icon: b.icon, title: W.cheer(S) + ' Yeni rozet: ' + b.title, text: b.hint + '.', share: { icon: b.icon, title: '“' + b.title + '” rozetini kazandım!', sub: b.hint + '.' } }));
    save(); const ad = S.name ? ' ' + S.name : '';
    if (!r || r.seviye === 2) { FX.celebrate(S); toast(['Maşallah', 'Aferin', 'Harika', 'Çok güzel'][S.draws % 4] + ad + '! ✍️'); }
    else { FX.feedback(S, true); toast(['Aferin', 'Güzel', 'Maşallah'][S.draws % 3] + ad + '! Biraz daha özenle daha iyisini de yapabilirsin. ✍️'); }
    setTimeout(() => {
      if (ui.cur !== 'tahta') return;
      if (ui.tb.mode === 'harf') { ui.tb.i = (ui.tb.i + 1) % data.letters.length; ui.tb.f = 0; } else if (ui.tb.mode === 'kelime') nextWord();
      tbGuide(true); render(); showQueue();
    }, 1400);
  },
  turDone() { S.tur = TUR.step(S.tur, 1); save(); render(); if (TUR.info(S.tur).done) FX.celebrate(S); else FX.buzz(S, 60); },
  turBack() { S.tur = TUR.step(S.tur, -1); save(); render(); },
  turReset() { const go = () => { S.tur = TUR.step({ ...S.tur, n: 0 }, 0); save(); render(); }; if (TUR.info(S.tur).done) go(); else confirmBox('Sayaç sıfırlansın mı?', go); },
  cardShow() { if (!Object.values(S.card).some(Boolean)) { toast('Önce en az adınızı ve otelinizi yazın.'); return; } bigShow(V.cardHtml(S), '', 'kart'); },
  uchkClear() { confirmBox('Hazırlık listesindeki işaretler silinsin mi?', () => { S.uchk = {}; save(); render(); }); },
  zkClear() { confirmBox('Zekât hesaplayıcısındaki bütün değerler silinsin mi?', () => { S.zk = {}; save(); render(); }); },
  async remToggle() {
    if (!S.remind.on && notify.available() && !(await notify.ask())) { toast('Bildirim izni verilmedi. Telefon Ayarlar > Uygulamalar > Arapça Öğretmenim > Bildirimler bölümünden açabilirsiniz.'); return; }
    S.remind.on = !S.remind.on; save(); render(); notify.syncStudy(S);
    toast(S.remind.on ? 'Her gün ' + S.remind.time + ' saatinde hatırlatacağım' + (S.name ? ', ' + S.name : '') + '.' : 'Hatırlatma kapatıldı.');
  },
  alAdd() {
    if (!ui.alDays.length) { toast('En az bir gün seçin.'); return; }
    const a = N.newAlarm(S.alarms, ui.alLabel, ui.alTime, ui.alDays);
    if (!a) { toast('Geçerli bir saat seçin.'); return; }
    S.alarms.push(a); ui.alLabel = ''; save(); render(); alarmsOn();
    toast('Alarm kuruldu: ' + a.time);
  },
  reset() { confirmBox('Öğrenilen kelimeler, dersler, puanlar, tekrar takvimi ve seri silinsin mi? Ayarlar ve seviye korunur.', () => { Object.assign(S, { learned: {}, wrong: {}, days: {}, tests: [], lessons: {}, xp: {}, srs: {}, stat: {}, badges: {}, weekDone: {}, freeze: 0, games: 0, draws: 0 }); save(); render(); toast('İlerleme sıfırlandı.'); }); }
};

async function practice(target, out) {
  if (!out) return;
  out.innerHTML = '<p class="muted">Mikrofon hazırlanıyor…</p>';
  const r = await speech.listen(() => { out.innerHTML = '<p class="muted">Dinliyorum… şimdi söyleyin.</p>'; });
  out.innerHTML = r.error ? '<p class="muted">' + esc(r.error) + '</p>' : V.scoreHtml(scoreSpeech(target, r.alts));
}

/* ---------- Harf okuma ---------- */
let readWords = null;
function newHq() {
  if (!readWords) readWords = H.readable(data.words);
  ui.hq = H.question(ui.hk || 'hece', { letters: data.letters, words: readWords }); ui.hp = null;
}
function openSure(n) { ui.sure = n; ui.sg = n === 1 || n >= 93 ? 'kisa' : 'diger'; if (ui.sg === 'kisa') ui.sk = n >= 93 && n <= 104 ? 'duha' : 'fil'; ui.sm = 'oku'; ui.rv = {}; ui.ck = 0; ui.cc = 0; go('sure'); }

/* ---------- Ana sayfa araması ---------- */
function bulFind(q) {
  const st = C.lessonStatus(data.course, S), op = U().sentences;
  const list = BUL.index(data, { lessonOpen: id => !!(st[id] && st[id].open), topicOpen: id => (data.topics.find(t => t.id === id) || { items: [] }).items.some(x => op.has(x.id)) });
  return BUL.find(list, q);
}
function bulGo(i) {
  const r = (ui.bres || [])[i]; if (!r) return;
  if (r.go === 'sure') return openSure(r.set.sure);
  if (r.set) Object.assign(ui, r.set);
  go(r.go);
  if (r.el) requestAnimationFrame(() => { const e = document.getElementById(r.el); if (e) { e.scrollIntoView({ block: 'center' }); e.classList.add('flash'); setTimeout(() => e.classList.remove('flash'), 1600); } });
}

/* ---------- Diyaloglar ---------- */
let dyTok = 0;
const wait = ms => new Promise(r => setTimeout(r, ms));
const dyCur = () => data.dia && data.dia.dialogs.find(x => x.id === ui.dy);
function dyStop() { dyTok++; ui.dyplay = false; ui.dyi = null; }
function dyShow() { const e = document.querySelector('.dyb.playing'); if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
/** Bütün diyaloğu sırayla okur. */
async function dyPlayAll(rate) {
  const d = dyCur(); if (!d) return; const L = DY.lines(d, sById), tok = ++dyTok;
  ui.dyplay = true;
  for (let i = 0; i < L.length; i++) {
    ui.dyi = i; render(); dyShow();
    await speech.speak(L[i].ar, rate); await wait(350);
    if (tok !== dyTok) return;
  }
  ui.dyplay = false; ui.dyi = null; render();
}
/** Rol yaparken: öbür tarafın satırlarını okuyup sıra size gelince durur. */
async function dyAdvance() {
  const d = dyCur(), P = ui.dyp; if (!d || !P) return; const L = DY.lines(d, sById), tok = ++dyTok;
  while (P.i < L.length && L[P.i].who !== P.role) {
    render(); dyShow();
    await speech.speak(L[P.i].ar); await wait(300);
    if (tok !== dyTok || ui.dyp !== P) return;
    P.i++;
  }
  if (P.i >= L.length) {
    const avg = DY.average(P.sc, L.filter(l => l.who === P.role).length), today = dayKey(), before = C.xpOn(S, today);
    DY.finish(S, d.id, avg, today);
    if (avg >= 70) { C.addXp(S, C.XP.lesson, today); progress(before); FX.celebrate(S); }
    save();
  }
  render(); dyShow();
}
async function dyRec() {
  const d = dyCur(), P = ui.dyp; if (!d || !P) return; const L = DY.lines(d, sById), cur = L[P.i], out = $('#dyRes'); if (!cur || !out) return;
  out.innerHTML = '<p class="muted">Mikrofon hazırlanıyor…</p>';
  const r = await speech.listen(() => { out.innerHTML = '<p class="muted">Dinliyorum… şimdi söyleyin.</p>'; });
  if (r.error) { out.innerHTML = '<p class="muted">' + esc(r.error) + '</p>'; return; }
  const res = scoreSpeech(cur.ar, r.alts), today = dayKey(), before = C.xpOn(S, today);
  P.res = res; P.sc[P.i] = Math.max(P.sc[P.i] || 0, res.pct);
  R.stat(S, today, 'a');
  if (res.pct >= 60 && !P.xp[P.i]) { P.xp[P.i] = 1; R.stat(S, today, 'ok'); C.addXp(S, C.XP.answer, today); progress(before); }
  FX.feedback(S, res.pct >= 60); save(); render();
}

/* ---------- Dua ses kayıtları (insan sesi, uygulamanın içinde; internetsiz) ---------- */
let dkAudio = null;
/** İnsan sesi kaydının yolu: dua kayıtları (ses/dua) ya da okuma yolu hoca kayıtları (ses/okuma, kimlik 'ok:konu'). */
function kayitYolu(id) {
  if (String(id).startsWith('ok:')) { const f = OK.sesOf(data.okuma, id.slice(3)); return f ? 'ses/okuma/' + f : null; }
  const f = data.duaKayit && data.duaKayit.files[id]; return f ? 'ses/dua/' + f : null;
}
function dkStop() { if (dkAudio) { dkAudio.pause(); dkAudio.removeAttribute('src'); } ui.dk = null; }
function dkPlay(id) {
  const f = kayitYolu(id); if (!f) return;
  dkStop(); HZ.stop();
  if (!dkAudio) {
    dkAudio = new Audio();
    dkAudio.addEventListener('ended', () => { ui.dk = null; if (['dualar', 'namaz', 'muezzin', 'esma', 'kurankonu'].includes(ui.cur)) render(); });
    dkAudio.addEventListener('error', () => { if (!ui.dk) return; store.logError('Dua kaydı çalınamadı: ' + ui.dk); ui.dk = null; if (['dualar', 'namaz', 'muezzin', 'esma', 'kurankonu'].includes(ui.cur)) render(); });
  }
  ui.dk = id; dkAudio.src = f;
  dkAudio.play().catch(e => { store.logError('Dua kaydı: ' + e.message); ui.dk = null; render(); });
}

/* ---------- Kısa hikâyeler ---------- */
const hkCur = () => data.hik && data.hik.stories.find(x => x.id === ui.hky);
/** Hikâyeyi cümle cümle okur; okunan cümle ekranın ortasına gelir. */
async function hkPlayAll(rate) {
  const h = hkCur(); if (!h) return; const tok = ++dyTok;
  ui.dyplay = true;
  for (let i = 0; i < h.lines.length; i++) {
    ui.dyi = i; render();
    const e = document.querySelector('.hkline.playing'); if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' });
    await speech.speak(h.lines[i].ar, rate); await wait(400);
    if (tok !== dyTok) return;
  }
  ui.dyplay = false; ui.dyi = null; render();
}
function hkAnswer(i) {
  const h = hkCur(); if (!h || ui.hkq == null || !h.quiz[ui.hkq]) return;
  const q = h.quiz[ui.hkq], ok = q.options[i] === q.answer, today = dayKey(), before = C.xpOn(S, today);
  ui.hkp = i; FX.feedback(S, ok); R.stat(S, today, 'a');
  if (ok) { ui.hkok = (ui.hkok || 0) + 1; R.stat(S, today, 'ok'); C.addXp(S, C.XP.answer, today); progress(before); }
  save(); render(); showQueue();
}
/** Son sorudan sonra sonucu kaydeder; ilk geçişte ders puanı ve kutlama. */
function hkEnd() {
  const h = hkCur(); if (!h || ui.hkq !== h.quiz.length) return;
  const today = dayKey(), first = !HK.done(S, h.id), before = C.xpOn(S, today);
  HK.finish(S, h.id, ui.hkok || 0, h.quiz.length, today);
  if (first && HK.done(S, h.id)) { C.addXp(S, C.XP.lesson, today); progress(before); FX.celebrate(S); }
  save();
}

/* ---------- Dilbilgisi alıştırması ---------- */
const gTopic = () => data.gram && data.gram.topics.find(x => x.id === ui.gt);
function gAnswer(i) {
  const t = gTopic(); if (!t || ui.gq == null || !t.quiz[ui.gq]) return;
  const q = t.quiz[ui.gq], ok = q.options[i] === q.answer, today = dayKey(), before = C.xpOn(S, today);
  ui.gp = i; FX.feedback(S, ok); R.stat(S, today, 'a');
  if (ok) { ui.gok = (ui.gok || 0) + 1; R.stat(S, today, 'ok'); C.addXp(S, C.XP.answer, today); progress(before); }
  save(); render(); showQueue();
}
/** Son sorudan sonra sonucu kaydeder. */
function gramEnd() {
  const t = gTopic(); if (!t || ui.gq !== t.quiz.length) return;
  GR.finish(S, t.id, ui.gok || 0, t.quiz.length, dayKey()); save();
}
function hAnswer(i) {
  const ok = ui.hq.options[i] === ui.hq.answer, today = dayKey(), before = C.xpOn(S, today);
  ui.hp = i; ui.hs = ui.hs || { ok: 0, n: 0 }; ui.hs.n++;
  FX.feedback(S, ok); R.stat(S, today, 'a');
  if (ok) { ui.hs.ok++; R.stat(S, today, 'ok'); C.addXp(S, C.XP.answer, today); progress(before); }
  save(); render(); speech.speak(ui.hq.ar); showQueue();
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.say != null) speech.speak(d.say);
  else if (d.slow != null) speech.speak(d.slow, 0.6);
  else if (d.resume != null) { if (T) { go('test'); autoPlay(); } }
  else if (d.go) { d.go === 'test' ? startTest(d.mode || 'daily') : go(d.go); }
  else if (d.learn) { if (S.learned[d.learn]) delete S.learned[d.learn]; else { S.learned[d.learn] = dayKey(); R.enroll(S, d.learn, dayKey()); } save(); render(); }
  else if (d.letter != null) { ui.letter = +d.letter; render(); speech.speak(data.letters[ui.letter].name); }
  else if (d.bs != null) { ui.bs = +d.bs; render(); }
  else if (d.bw != null) { ui.bw = +d.bw; ui.bs = 0; render(); }
  else if (d.hm) { ui.hm = d.hm; if (d.hm === 'oku' && !ui.hq) newHq(); render(); window.scrollTo(0, 0); }
  else if (d.hl != null) { ui.letter = +d.hl; render(); window.scrollTo(0, 0); }
  else if (d.hk) { ui.hk = d.hk; newHq(); render(); }
  else if (d.hans != null && ui.hq && ui.hp == null) hAnswer(+d.hans);
  else if (d.hnext != null) { newHq(); render(); }
  else if (d.gt != null) { ui.gt = d.gt; ui.gq = null; ui.gp = null; ui.gok = 0; render(); window.scrollTo(0, 0); }
  else if (d.gq != null) { ui.gq = d.gq === '' ? null : +d.gq; ui.gp = null; if (ui.gq === 0) ui.gok = 0; gramEnd(); render(); window.scrollTo(0, 0); }
  else if (d.gans != null && ui.gp == null) gAnswer(+d.gans);
  else if (d.gnext != null) { const L = data.gram.topics, i = L.findIndex(x => x.id === ui.gt); ui.gt = (L[i + 1] || L[0]).id; ui.gq = null; ui.gp = null; ui.gok = 0; render(); window.scrollTo(0, 0); }
  else if (d.cat) { ui.cat = d.cat; render(); }
  else if (d.topic) { ui.topic = d.topic; render(); }
  else if (d.rec) { const t = data.topics.find(x => x.id === ui.topic); const s = t.items.find(x => x.id === d.rec); if (s) practice(V.say(s, S).ar, document.getElementById('res-' + d.rec)); }
  else if (d.ans != null && T && T.picked == null) answer(d.ans);
  else if (d.key != null && T && T.picked == null) typeKey(d.key);
  else if (d.check != null && T && T.picked == null) check(d.check === 'skip');
  else if (d.next != null) { T.i++; T.picked = null; T.typed = ''; render(); autoPlay(); if (T.i >= T.qs.length) { if (T.result && T.result.stars) FX.celebrate(S); showQueue(); } }
  else if (d.again != null && T) T.again();
  else if (d.ex) startExercise(d.ex);
  else if (d.lesson) { ui.lesson = d.lesson; go('ders'); }
  else if (d.start) startLesson(d.start);
  else if (d.place != null) startPlacement();
  else if (d.ilk) {
    const k = d.ilk;
    S.onboarded = true; S.tanisSonra = true;
    if (k === 'kuran' && !(S.reasons || []).includes('kuran')) W.toggleReason(S, 'kuran');
    if (k === 'seviye') { save(); render(); startPlacement(); return; }
    if (!S.placed) { S.level = 'bas'; S.placed = dayKey(); }
    save();
    if (k === 'kuran') openSure(1);
    else if (k === 'konusma') { ui.lesson = data.course.lessons[0].id; go('ders'); }
    else { ui.hm = 'harf'; ui.letter = 0; ui.learn = 'harfler'; go('harfler'); }
    window.scrollTo(0, 0);
  }
  else if (d.tanis) { const n = $('#nm'); if (d.tanis === 'ok' && n) S.name = W.cleanName(n.value); S.tanisSonra = false; save(); render(); if (d.tanis === 'ok' && S.name) toast('Memnun olduk ' + S.name + '!'); }
  else if (d.vbk) {
    const vb = S.vb = S.vb || { on: {}, once: 0 }; vb.on = vb.on || {};
    const ac = !vb.on[d.vbk];
    const k = d.vbk, bitir = () => { vb.on[k] = ac; save(); render(); vakitSync(); toast(ac ? 'Bildirim açıldı.' : 'Bildirim kapatıldı.'); };
    if (ac && notify.available()) notify.ask().then(ok => { notifPerm = ok; if (ok) bitir(); else { toast('Bildirim izni verilmedi. Telefon Ayarlar > Uygulamalar > Arapça Öğretmenim > Bildirimler bölümünden açabilirsiniz.'); render(); } });
    else bitir();
  }
  else if (d.vbc) { S.vb = S.vb || { on: {}, once: 0 }; S.vb.cami = d.vbc === '1'; save(); render(); vakitSync(); }
  else if (d.vbo != null) { S.vb = S.vb || { on: {}, once: 0 }; S.vb.once = +d.vbo; save(); render(); vakitSync(); }
  else if (d.destek) {
    const k = d.destek;
    if (k === 'sorun') location.href = sorunMail();
    else if (k === 'paylas') uygulamaPaylas();
    else if (k === 'hakkinda') go('lisans');
    else if (k === 'kilavuz') { go('home'); window.scrollTo(0, 0); setTimeout(() => KLV.baslat(), 450); }
  }
  else if (d.hkod != null) {
    const v = ($('#hkodIn') || {}).value || '', K = data.duaKayit;
    if (K && K.kilit && fnv('ao-hoca:' + v.trim()) === K.kilit) { try { localStorage.setItem('ao.hocakod', K.kilit); } catch (er) { /* yok */ } denemeKayitlari(); toast('Hoca kayıtları açıldı.'); }
    else toast('Kod yanlış.');
    render();
  }
  else if (d.hkodx != null) { try { localStorage.removeItem('ao.hocakod'); } catch (er) { /* yok */ } denemeKayitlari(); toast('Hoca kayıtları kapatıldı.'); render(); }
  else if (d.anaduz != null) { const a = anaDuzen() || AS.birlestir(undefined); ui.ad = { on: [...a.on], off: [...a.off], yeni: [...a.yeni] }; ui.adOnay = false; render(); window.scrollTo(0, 0); }
  else if (d.ady) {
    const id = d.adid, t = ui.ad; if (!t) return;
    const ADY = {
      up: () => { ui.ad = AS.tasi(t, id, -1); }, down: () => { ui.ad = AS.tasi(t, id, 1); },
      del: () => { ui.ad = AS.kaldir(t, id); }, add: () => { ui.ad = AS.ekle(t, id); },
      save: () => { S.ana = { on: t.on, off: t.off, yeni: [] }; save(); ui.ad = null; toast('Ana sayfa kaydedildi.'); },
      cancel: () => { ui.ad = null; ui.adOnay = false; },
      reset: () => { ui.adOnay = true; }, resetno: () => { ui.adOnay = false; },
      resetok: () => { S.ana = AS.varsayilanaDon(); save(); ui.ad = null; ui.adOnay = false; toast('Ana sayfa ilk haline döndü.'); },
    };
    if (ADY[d.ady]) { const y = window.scrollY; if (ui.ad && ui.ad.hata && d.ady !== 'del') delete ui.ad.hata; ADY[d.ady](); render(); if (ui.ad) window.scrollTo(0, y); else window.scrollTo(0, 0); }
  }
  else if (d.anaekle) { const a = AS.birlestir(S.ana), t = AS.ekle({ on: a.on, off: a.off, yeni: a.yeni }, d.anaekle); S.ana = { on: t.on, off: t.off, yeni: t.yeni }; save(); anaMenuKapat(); toast('Ana sayfaya eklendi: ' + AS.KISAYOL[d.anaekle][1]); }
  else if (d.anakapat != null) anaMenuKapat();
  else if (d.ksok != null) { const k = document.querySelector('.ksl'); if (k) k.scrollBy({ left: Math.round(k.clientWidth * 0.7), behavior: 'smooth' }); }
  else if (d.rg) { ui.rg = d.rg; render(); }
  else if (d.hava) { S.hava = d.hava === '1'; save(); render(); havaYenile(); }
  else if (d.ilkyeniden != null) { S.onboarded = false; save(); go('home'); window.scrollTo(0, 0); }
  else if (d.zero != null) { S.level = 'bas'; S.placed = dayKey(); save(); ui.lesson = data.course.lessons[0].id; go('ders'); }
  else if (d.mt) { const i = d.mt.indexOf(':'); matchTap(d.mt.slice(0, i), d.mt.slice(i + 1)); }
  else if (d.game != null) startGame();
  else if (d.hzl) hzlStart(d.hzl);
  else if (d.dng != null) dnStart(d.dng);
  else if (d.nzm) { S.mezhep = d.nzm; save(); render(); }
  else if (d.nzr) { ui.nz.r = +d.nzr; ui.nz.i = 0; render(); }
  else if (d.nzt != null) { ui.dc = 'tesbihat'; go('dualar'); }
  else if (d.dnb != null) { const z = ui.dn; if (!z || z.q.pick != null) return; z.q.pick = +d.dnb; dnDone(z.q.opts[z.q.pick] === dnItem().o[0], z.q.opts[z.q.pick] === dnItem().o[0] ? 1 : 0); }
  else if (d.dnd != null) { const z = ui.dn; if (!z || z.q.pick != null) return; z.q.pick = d.dnd === '1'; const ok = z.q.pick === dnItem().a; dnDone(ok, ok ? 1 : 0); }
  else if (d.dnt != null) { const q = ui.dn && ui.dn.q, i = +d.dnt; if (!q || q.res === 'ok' || q.res === 'show' || q.fill.includes(i) || q.fill.length >= DN.letters(dnItem().a).length) return; q.fill.push(i); dnFill(); }
  else if (d.dnf != null) { const q = ui.dn && ui.dn.q; if (!q || q.res === 'ok' || q.res === 'show') return; q.fill.splice(+d.dnf, 1); dnFill(); }
  else if (d.dnh != null) dnFlip(+d.dnh);
  else if (d.ynb != null) yarPick(+d.ynb);
  else if (d.krec) { if (KR.recording() === d.krec) KR.stop(); else { KR.start(d.krec, render).then(err => { if (err) toast(err); }); } }
  else if (d.kply) { KR.play(d.kply, render); }
  else if (d.pri) { ui.pr.icon = d.pri; render(); }
  else if (d.prg) { prSwitch(d.prg); }
  else if (d.prd) { const p = (store.profiles() || { list: [] }).list.find(x => x.id === d.prd); if (p) confirmBox('“' + p.name + '” profili silinsin mi? Bu profilin dersleri ve puanları silinir. (Başka profiller etkilenmez.)', () => { try { store.removeProfile(p.id); toast('Profil silindi: ' + p.name); } catch (e) { toast(e.message); } render(); }); }
  else if (d.afx != null) { const f = ui.af; if (f.names.length > AF.MIN) f.names.splice(+d.afx, 1); render(); }
  else if (d.aft) { ui.af.tur = +d.aft; render(); }
  else if (d.afa != null) { const z = ui.af.z; if (z && z.q && z.q.pick == null) { FX.feedback(S, AF.answer(z, +d.afa)); render(); } }
  else if (d.hpl) { const keep = HT.active(S); HT.start(S, +d.hpl, dayKey(), keep); ui.ht.plan = false; save(); toast(keep ? 'Süre ' + d.hpl + ' gün oldu.' : 'Hatim planı başladı: ' + d.hpl + ' gün, ' + HT.perDay(+d.hpl) + '.'); render(); }
  else if (d.hcz) { const fin = HT.toggle(S, +d.hcz, dayKey()); save(); if (fin) FX.celebrate(S); render(); }
  else if (d.kzm) { ui.kz.m = d.kzm; ui.kz.conf = null; render(); }
  else if (d.kzb) { const m = $('#kzMiktar'), v = $('#kzVitir'); if (m) ui.kz.miktar = m.value; if (v) ui.kz.vitir = v.checked; ui.kz.birim = d.kzb; render(); }
  else if (d.kzp) { KZ.add(S, d.kzp, 1); ui.kz.last = null; save(); render(); }
  else if (d.kzk) { if (KZ.kildim(S, d.kzk, dayKey())) { ui.kz.last = d.kzk; FX.feedback(S, true); save(); } render(); }
  else if (d.kzd != null) { KZ.cycle(S, ui.kz.y, +d.kzd); save(); render(); }
  else if (d.hd != null) { ui.hd = { n: +d.hd, gizle: false, srm: ui.hd.srm }; render(); window.scrollTo(0, 0); }
  else if (d.hsm) { const it = hdItem(); ui.hd.srm = d.hsm; if (it) ui.hd.sr = HD.sirala(it, d.hsm); render(); }
  else if (d.hsw != null) { const z = ui.hd.sr; if (!z) return; const r = HD.sec(z, +d.hsw);
    if (!r.ok) { FX.buzz(S, [40, 60, 40]); FX.chime(S, 'bad'); b.classList.add('yanlis'); setTimeout(() => b.classList.remove('yanlis'), 400); const m = $('#hdSrMiss'); if (m) m.textContent = '✗ ' + z.miss + ' yanlış'; return; }
    z.hint = null; FX.buzz(S, 12);
    if (r.bitti) { if (!z.miss) FX.celebrate(S); else FX.feedback(S, true); } else if (r.parca) FX.chime(S, 'ok');
    render(); }
  else if (d.hdk) { const n = ui.hd.n; if (!n) return; const on = HD.toggle(S, d.hdk, n, dayKey()); save(); if (on) FX.feedback(S, true); render(); }
  else if (d.vbar) vakitBar(d.vbar === '1');
  else if (d.zrz) { ZK.pick(S, d.zrz); save(); render(); zikirSync(); }
  else if (d.zrh != null) { ZK.setHedef(S, +d.zrh); save(); render(); zikirSync(); }
  else if (d.kolay) { S.kolay = d.kolay === '1'; save(); if (S.kolay) { go('home'); toast('Kolay mod açıldı. Ayarlar’dan ya da ana sayfanın altından kapatabilirsiniz.'); } else { render(); toast('Kolay mod kapatıldı.'); } }
  else if (d.vzk) { S.vakitZikir = d.vzk === '1'; save(); render(); zikirSync(); toast(S.vakitZikir ? 'Bildirimde 📿 +1 düğmesi açıldı.' : 'Bildirimdeki zikir düğmesi kapatıldı.'); }
  else if (d.imy) { ui.im.hy = +d.imy; render(); }
  else if (d.ima != null) { const x = imData(); if (x) { IM.setAdj(S, x.r.hy, +d.ima); save(); render(); syncAlarms(); } }
  else if (d.ias != null) imAlarmOn(d.ias === '1');
  else if (d.iad) { IM.al(S).dk = +d.iad; save(); render(); syncAlarms(); toast('Sahur alarmı imsaktan ' + d.iad + ' dakika önce çalacak.'); }
  else if (d.imo != null) { const x = imData(); if (x) { const y = IM.kazaYil(x.r), v = KZ.cycle(S, y, +d.imo); if (v === 1) FX.feedback(S, true); save(); render(); } }
  else if (d.pg) { const x = data.peygamber && data.peygamber.items.find(p => p.id === d.pg); if (!x) return;
    const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = V.pgDetail(x);
    m.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-n]') || e.target === m) m.remove(); }); document.body.appendChild(m); m.querySelector('[data-n]').focus(); }
  else if (d.kki != null) { ui.kk.id = d.kki; ui.kk.t = null; if (d.kki) { KK.see(S, d.kki); save(); } render(); window.scrollTo(0, 0); }
  else if (d.kkt) { const t = ui.kk.t; if (!t || t.pick) return; t.pick = d.kkt; const ok = d.kkt === t.q.right; if (ok) t.ok++; FX.feedback(S, ok); render(); }
  else if (d.anx) { ui.an = { id: d.anx, m: ui.an.m, open: [], q: null }; if (ui.an.m === 'test') anTest(); render(); }
  else if (d.anm) { ui.an.m = d.anm; ui.an.open = []; if (d.anm === 'test') anTest(); render(); }
  else if (d.anw != null) { const k = +d.anw, o = ui.an.open; if (ui.an.m === 'gizli') { ui.an.open = o.includes(k) ? o.filter(x => x !== k) : [...o, k]; render(); } }
  else if (d.ant != null) { const q = ui.an.q; if (!q || q.pick != null) return; q.pick = +d.ant; const ok = q.opts[q.pick] === anWords()[q.ks[q.i]].tr; if (ok) q.ok++; AN.mark(S, anWords(), q.ks[q.i], ok); save(); FX.feedback(S, ok); render(); }
  else if (d.eti != null) { ui.et = { id: d.eti, steps: [] }; render(); window.scrollTo(0, 0); }
  else if (d.ets != null) { const k = +d.ets, s = ui.et.steps; ui.et.steps = s.includes(k) ? s.filter(x => x !== k) : [...s, k]; render(); }
  else if (d.esm) { dkStop(); ui.es.m = d.esm; render(); }
  else if (d.esi != null) { dkStop(); ui.es = { m: 'kart', i: +d.esi }; render(); window.scrollTo(0, 0); }
  else if (d.dnel) { const z = ui.dn; if (z && z.id === 'esl' && !z.bad && !z.got.includes(d.dnel)) { z.sel = z.sel === d.dnel ? null : d.dnel; z.need = false; render(); } }
  else if (d.dner) dnPair(d.dner);
  else if (d.dsp != null) { const q = ui.dn && ui.dn.q; if (!q || q.res) return; if (!q.order.includes(+d.dsp)) q.order.push(+d.dsp); render(); }
  else if (d.dsx != null) { const q = ui.dn && ui.dn.q; if (!q || q.res) return; q.order.splice(+d.dsx, 1); render(); }
  else if (d.hzc != null) hzlAnswer(+d.hzc);
  else if (d.reason || d.week) { const n = $('#nm'); if (n) S.name = W.cleanName(n.value); if (d.reason) W.toggleReason(S, d.reason); else S.weekDays = +d.week; save(); render(); }
  else if (d.zk) { ui.zk = d.zk; render(); }
  else if (d.us) { ui.us = d.us; ui.ust = null; render(); }
  else if (d.turk) {
    const [k, dd] = d.turk.split(':'), g = dd ? +dd : TUR.day(S.tur), show = () => { ui.us = 'sayac'; if (ui.cur === 'umre') render(); else go('umre'); };
    const same = S.tur.k === k && (k !== 'tas' || TUR.day(S.tur) === g), set = () => { S.tur = k === 'tas' ? { k, d: g, n: 0 } : { k, n: 0 }; save(); show(); };
    if (same) show(); else if (S.tur.n && !TUR.info(S.tur).done) confirmBox('Yarım kalan sayım silinsin mi?', set); else set();
  }
  else if (d.dc) { ui.dc = d.dc; render(); }
  else if (d.km) { dyStop(); ui.km = d.km; render(); }
  else if (d.hky != null) { dyStop(); ui.hky = d.hky; ui.hkq = null; ui.hkp = null; render(); window.scrollTo(0, 0); }
  else if (d.hkq != null) { dyStop(); ui.hkq = d.hkq === '' ? null : +d.hkq; ui.hkp = null; if (ui.hkq === 0) ui.hkok = 0; hkEnd(); render(); window.scrollTo(0, 0); }
  else if (d.hkans != null && ui.hkp == null) hkAnswer(+d.hkans);
  else if (d.dyu) { dyStop(); ui.km = 'diyalog'; ui.dyUmre = true; ui.dy = d.dyu; ui.dym = 'dinle'; ui.dyp = null; go('cumleler'); window.scrollTo(0, 0); }
  else if (d.dy != null) { dyStop(); ui.dyUmre = false; ui.dy = d.dy; ui.dym = 'dinle'; ui.dyp = null; render(); window.scrollTo(0, 0); }
  else if (d.dym) { dyStop(); ui.dym = d.dym; ui.dyp = null; render(); }
  else if (d.dyrole) { dyStop(); ui.dyp = { role: d.dyrole, i: 0, sc: {}, xp: {}, hint: false, res: null }; render(); dyAdvance(); }
  else if (d.dk) { if (ui.dk === d.dk) dkStop(); else dkPlay(d.dk); render(); }
  else if (d.hzd) { dkStop(); const fs = d.hzd.split(','); if (ui.hz.cur && fs.includes(ui.hz.cur)) HZ.stop(); else { HZ.play(fs, f => { ui.hz.cur = f; if (['dualar', 'namaz', 'muezzin', 'esma', 'kurankonu'].includes(ui.cur)) render(); }); } }
  else if (d.tsb) { const it = data.dualar.cats.flatMap(x => x.items).find(x => x.id === d.tsb); if (!it) return; ui.tsb = ui.tsb || {}; const n = Math.min(it.count, (ui.tsb[d.tsb] || 0) + 1); ui.tsb[d.tsb] = n;
    if (n >= it.count) { FX.buzz(S, [30, 50, 60]); FX.chime(S, 'ok'); } else FX.buzz(S, 12);
    const w = b.closest('.tsb'); if (w) w.outerHTML = V.tsbBtn(d.tsb, n, it.count); }
  else if (d.tsb0) { ui.tsb = ui.tsb || {}; ui.tsb[d.tsb0] = 0; const it = data.dualar.cats.flatMap(x => x.items).find(x => x.id === d.tsb0); const w = b.closest('.tsb'); if (w && it) w.outerHTML = V.tsbBtn(d.tsb0, 0, it.count); }
  else if (d.sg) { ui.sg = d.sg; render(); }
  else if (d.sk) { ui.sk = d.sk; render(); }
  else if (d.dhide) { ui.dh = Object.assign({}, ui.dh); const l = ui.dh[d.dhide] || 0; ui.dh[d.dhide] = l === 0 ? 2 : l === 2 ? 4 : 0; render(); }
  else if (d.dshow) { const it = data.dualar.cats.flatMap(x => x.items).find(x => x.id === d.dshow); if (it) bigShow(`<div class="ar">${it.parts.map(p => esc(p.ar)).join('<br>')}</div><div class="tl">${esc(it.tl)}</div>`, ''); }
  else if (d.ddone) { E.memorized(S, 'd:' + d.ddone, dayKey()); progress(C.xpOn(S, dayKey())); save(); render(); FX.celebrate(S); toast(W.cheer(S) + ' Yarın ilk tekrarınız var.'); showQueue(); }
  else if (d.drev) { const [id, ok] = d.drev.split(':'); E.review(S, 'd:' + id, ok === '1', dayKey()); save(); render(); toast(ok === '1' ? W.cheer(S) : 'Sorun değil, yarın tekrar soracağım.'); }
  else if (d.sure) openSure(+d.sure);
  else if (d.oksev != null) { if (d.oksev) OK.setSev(S, d.oksev); else OK.st(S).sev = ''; save(); if (d.oksev === 'bas' || d.oksev === 'harf') go('kuranoku'); else if (!d.oksev) go('sureler'); else render(); }
  else if (d.okharf != null) { const o = OK.st(S); o.harf = !o.harf; save(); render(); }
  else if (d.okk) { ui.okk = d.okk; if (ui.cur === 'kurankonu') { dkStop(); HZ.stop(); render(); window.scrollTo(0, 0); } else go('kurankonu'); }
  else if (d.okdone) { const was = !!OK.get(S).done[d.okdone]; OK.toggleDone(S, d.okdone, dayKey()); save(); render(); if (!was) toast('✓ Anladım olarak işaretlendi'); }
  else if (d.bul != null) bulGo(+d.bul);
  else if (d.sm) { ui.sm = d.sm; if (d.sm !== 'oku') { E.start(S, ui.sure); save(); } render(); }
  else if (d.wm) { const [a, i] = d.wm.split(':').map(Number), s = data.sureler.surahs.find(x => x.n === ui.sure); toast(s.ayahs[a].w[i]); }
  else if (d.lv != null) { ui.lv = +d.lv; ui.rv = {}; render(); }
  else if (d.rv) { ui.rv = Object.assign({}, ui.rv, { [d.rv]: 1 }); render(); }
  else if (d.rep) { ui.rep = +d.rep; ui.cc = 0; render(); }
  else if (d.ck != null) { ui.ck = +d.ck; ui.cc = 0; render(); }
  else if (d.hrev != null) { E.review(S, ui.sure, d.hrev === '1', dayKey()); progress(C.xpOn(S, dayKey())); save(); render(); toast(d.hrev === '1' ? W.cheer(S) + ' Ezberiniz sağlam.' : 'Sorun değil, yarın tekrar soracağım.'); showQueue(); }
  else if (d.tbgo != null) { Object.assign(ui.tb, { mode: 'harf', i: +d.tbgo, f: 0 }); tbGuide(true); go('tahta'); }
  else if (d.tbm) { ui.tb.mode = d.tbm; if (d.tbm === 'kelime' && !ui.tb.w) nextWord(); tbGuide(true); render(); }
  else if (d.tbl) { const n = data.letters.length; ui.tb.i = (ui.tb.i + +d.tbl + n) % n; ui.tb.f = 0; tbGuide(true); render(); }
  else if (d.tbf != null) { ui.tb.f = +d.tbf; tbGuide(true); render(); }
  else if (d.tbc) { Board.B.color = d.tbc; Board.B.erase = false; render(); }
  else if (d.tbs) { Board.B.size = +d.tbs; render(); }
  else if (d.ustn != null) { ui.ust = +d.ustn; render(); const el = document.querySelector(`[data-ust="${ui.ust}"]`); if (el) el.scrollIntoView({ block: 'start' }); }
  else if (d.show) { const [sid, i, j] = d.show.split(':'), sec = data.umre && data.umre.sections.find(x => x.id === sid), it0 = sec && sec.items[+i], it = j != null ? it0 && it0.dua && it0.dua[+j] : it0; if (it) bigShow(`<div class="ar">${esc(it.ar)}</div>${it.tl ? `<div class="tl">${esc(it.tl)}</div>` : ''}<p>${esc(it.tr)}</p>`, it.ar); }
  else if (d.alday != null) { const i = +d.alday, a = ui.alDays; ui.alDays = a.includes(i) ? a.filter(x => x !== i) : a.concat(i); render(); }
  else if (d.alon) { const a = S.alarms.find(x => x.id === +d.alon); if (a) { a.on = !a.on; save(); render(); if (a.on) alarmsOn(); else syncAlarms(); } }
  else if (d.aldel) { const a = S.alarms.find(x => x.id === +d.aldel); if (a) confirmBox('“' + (a.label || 'Alarm') + ' ' + a.time + '” silinsin mi?', () => { S.alarms = S.alarms.filter(x => x !== a); save(); render(); syncAlarms([a]); }); }
  else if (d.onboard != null) { const n = $('#nm'); S.name = W.cleanName(n ? n.value : S.name); S.onboarded = true; save(); render(); window.scrollTo(0, 0); if (S.name) toast('Memnun olduk ' + S.name + '!'); }
  else if (d.peek) { const today = dayKey(); if (W.usePeek(S, d.peek, today, C.xpOn(S, today) >= S.goal)) { save(); render(); } else toast('Bugünkü bakma hakkınız bitti.'); }
  else if (d.share) { const R0 = T && T.result; if (d.share === 'level' && R0) doShare({ icon: '🎓', title: R0.levelUp + ' seviyesine geçtim!', sub: 'Arapça yolculuğumda yeni bir kapı açıldı.' }); else if (d.share === 'streak') doShare({ icon: '🔥', title: streak() + ' gündür her gün Arapça çalışıyorum!', sub: 'Serimi bozmuyorum.' }); else if (d.share === 'badges') doShare({ icon: '🏅', title: Object.keys(S.badges).length + ' rozet kazandım!', sub: 'Arapça öğrenirken hedeflerimi tutturuyorum.' }); }
  else if (d.fxk) { S.fx[d.fxk] = d.v === '1'; save(); render(); if (d.fxk === 'snd' && S.fx.snd) FX.chime(S, 'ok'); if (d.fxk === 'vib') FX.buzz(S, 30); }
  else if (d.fs) { S.fs = d.fs; save(); render(); }
  else if (d.theme != null) { S.theme = d.theme; save(); render(); }
  else if (d.iosok != null) { S.iosNote = dayKey(); save(); render(); }
  else if (d.bklater != null) { S.lastBackup = dayKey(); save(); render(); }
  else if (d.openlv) { ui.openLv = d.openlv; render(); }
  else if (d.goal) { const n = $('#nm'); if (n) S.name = W.cleanName(n.value); S.goal = +d.goal; save(); render(); }
  else if (d.xcat) { ui.xcat = d.xcat; render(); }
  else if (d.tq != null) { ui.tq = d.tq; render(); }
  else if (d.cvm) { ui.cv.mode = d.cvm; render(); }
  else if (d.cvf) { const v = ui.cv; keepCvText(); v.from = d.cvf; if (v.to === v.from) v.to = v.from === 'ar' ? 'tr' : 'ar'; v.out = ''; render(); }
  else if (d.cvt) { keepCvText(); ui.cv.to = d.cvt; ui.cv.out = ''; render(); }
  else if (d.cvmine) { ui.cv.mine = d.cvmine; ui.cv.theirs = CV.fixTheirs(d.cvmine, ui.cv.theirs); render(); }
  else if (d.cvtheirs) { ui.cv.theirs = CV.fixTheirs(ui.cv.mine, d.cvtheirs); render(); }
  else if (d.cvwho) cvTurn(d.cvwho);
  else if (d.cvnote != null) { const m = ui.cv.conv[+d.cvnote]; if (m && m.out) noteAdd({ from: m.from || CV.turn(m.who, ui.cv.mine, ui.cv.theirs || 'ar')[0], to: m.to, src: m.src, out: m.out }); }
  else if (d.nm) { ui.nm = d.nm; ui.nq = ''; ui.nopen = false; render(); }
  else if (d.nshow) { ui.nq = d.nshow; ui.nopen = true; render(); }
  else if (d.nrev) { const [id, ok] = d.nrev.split(':'); if (!ui.nall || DF.due(S, dayKey()).some(e => e.id === id)) DF.review(S, id, ok === '1', dayKey()); else { const L = S.defter || [], i = L.findIndex(e => e.id === id); if (i >= 0) L.push(...L.splice(i, 1)); } ui.nq = ''; ui.nopen = false; store.save(S); render(); }
  else if (d.ndel) { if (confirm('Bu kayıt defterden silinsin mi?')) { DF.remove(S, d.ndel); store.save(S); render(); } }
  else if (d.nsay) { cvSpeak(d.ntxt, d.nsay); }
  else if (d.cvsp != null) { const m = ui.cv.conv[+d.cvsp]; if (m && m.out) cvSpeak(m.out, m.to); }
  else if (d.style) { S.style = d.style; save(); render(); widgetSync(); }
  else if (d.gender) { S.gender = d.gender; S.voice = ''; save(); render(); actions.testTts(); }   // belirli ses seçimi cinsiyet seçimini ezmesin; farkı hemen duysun
  else if (d.snap != null) { const s = store.snapshots()[+d.snap]; if (s) restoreFrom(store.migrate(s.data), s.d + ' tarihli otomatik yedek'); }
  else if (d.hza != null) hzPlay(+d.hza, true);
  else if (d.hzo) { if (ui.hz.dl) return toast('İndirme bitince okuyucuyu değiştirebilirsiniz.'); S.okuyucu = HZ.setReciter(d.hzo); save(); ui.hz.cur = null; ui.hz.have = null; render(); }
  else if (d.hzr) { ui.hz.rep = +d.hzr; render(); }   // çalarken de geçerli (hzPlay tekrarı her ayet sonunda okur)
  else if (d.hizb) toast('۞ Hizb işareti: Kur\'an\'ın bölümlerini (çeyrek hizb) gösterir. Harf değildir, okunmaz.');
  else if (actions[b.id]) actions[b.id]();
});
document.addEventListener('input', e => {
  if (e.target.id === 'q' || e.target.id === 'tq') {
    const id = e.target.id; ui[id] = e.target.value; const pos = e.target.selectionStart; render();
    const n = $('#' + id); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { }
  }
  else if (e.target.id === 'bq') { ui.bq = e.target.value; ui.bres = bulFind(ui.bq); const r = $('#bulRes'); if (r) r.innerHTML = V.bulRes(ui.bq, ui.bres); }
  else if (e.target.id === 'typed' && T) T.typed = e.target.value;
  else if (e.target.id === 'alLabel' || e.target.id === 'alTime') ui[e.target.id] = e.target.value;
  else if (e.target.dataset.cf) { S.card[e.target.dataset.cf] = e.target.value.slice(0, 60); save(); }
  else if (e.target.id === 'prName') ui.pr.name = e.target.value;
  else if (e.target.id === 'kkq') { ui.kk.q = e.target.value; const r = $('#kkRes'); if (r) r.innerHTML = V.kokRes(data.kok, ui.kk.q); }
  else if (e.target.dataset.afn) { const f = ui.af; if (f.names) f.names[+e.target.dataset.afn] = e.target.value; }
  else if (e.target.dataset.zf) { S.zk[e.target.dataset.zf] = e.target.value; save(); const r = $('#zkRes'); if (r) r.innerHTML = V.zekatRes(S);
    if (e.target.dataset.zf === 'price') { const pr = ZKT.num(e.target.value); document.querySelectorAll('[data-zest]').forEach(x => { const t = ZKT.TURLER.find(y => y.k === x.dataset.zest); if (t) x.placeholder = pr ? '≈ ' + Math.round(ZKT.tahmin(t, pr)).toLocaleString('tr-TR') : 'Fiyat'; }); } }
  else if (e.target.id === 'rate') { S.rate = +e.target.value; $('#rateV').textContent = S.rate.toFixed(2); save(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'typed' && T && T.picked == null) { e.preventDefault(); check(false); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'voiceSel') { S.voice = e.target.value; const v = speech.arVoices().find(x => x.name === S.voice), g = v && speech.voiceGender(v); if (g && g !== S.gender) { S.gender = g; render(); } save(); diag(); if (S.voice) actions.testTts(); }
  else if (e.target.id === 'nameIn') { S.name = W.cleanName(e.target.value); e.target.value = S.name; save(); const PR = store.profiles(); if (PR && S.name) store.editProfile(PR.active, S.name); toast(S.name ? 'Adınız kaydedildi: ' + S.name : 'Ad silindi.'); }
  else if (e.target.id === 'imIftar') { IM.al(S).iftar = e.target.checked; save(); syncAlarms(); toast(e.target.checked ? 'İftar bildirimi açıldı.' : 'İftar bildirimi kapatıldı.'); }
  else if (e.target.id === 'citySel') { S.city = e.target.value; save(); render(); widgetSync(); syncAlarms(); havaYenile(); vakitSync(); }
  else if (e.target.dataset.uchk) { if (e.target.checked) S.uchk[e.target.dataset.uchk] = 1; else delete S.uchk[e.target.dataset.uchk]; save(); render(); }
  else if (e.target.id === 'remTime') { if (N.parseTime(e.target.value)) { S.remind.time = e.target.value; save(); notify.syncStudy(S); toast('Hatırlatma saati: ' + S.remind.time); } }
  else if (e.target.id === 'bkPick' && e.target.files[0]) {
    e.target.files[0].text().then(t => { $('#bkText').value = t; actions.bkRestore(); });
  }
});

/** Tahtadaki soluk rehber yazıyı seçili harf ya da kelimeye göre ayarlar; yeni yazı için tahta temizlenir. */
function tbGuide(clear) {
  const t = ui.tb;
  Board.B.guide = t.mode === 'harf' ? V.letterForms(data.letters[t.i].ch)[t.f][1] : t.mode === 'kelime' && byId[t.w] ? V.say(byId[t.w], S).ar : '';
  if (clear) { Board.clear(); t.miss = 0; }
}
function nextWord() { const ws = openWords().filter(w => w.id !== ui.tb.w); ui.tb.w = ws.length ? ws[Math.floor(Math.random() * ws.length)].id : ''; }

/** Tur sayacı açıkken ekranın kararmasını önler (Screen Wake Lock; desteklenmiyorsa sessizce geçer). */
let wake = null;
function keepAwake(on) {
  if (on && !wake && navigator.wakeLock) { wake = 1; navigator.wakeLock.request('screen').then(l => { wake = l; l.addEventListener('release', () => { if (wake === l) wake = null; }); }).catch(() => { wake = null; }); }
  else if (!on && wake) { if (wake.release) wake.release().catch(() => {}); wake = null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { wake = null; keepAwake(ui.cur === 'umre' && ui.us === 'sayac'); } });

/** Tam ekran gösterim (Umre: "Göster" kartı, Benim kartım). Ekran açık kalır, dokununca kapanır. */
function bigShow(html, say, cls = '') {
  const m = document.createElement('div'); m.className = 'bigshow ' + cls;
  m.innerHTML = `<div class="inner">${html}</div><div class="btns" style="justify-content:center">${say ? `<button class="btn alt" data-bs-say>${V.I.spk} Dinle</button>` : ''}<button class="btn" data-bs-close>Kapat</button></div>`;
  m.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-bs-say]')) speech.speak(say); else if (e.target.closest('[data-bs-close]')) m.remove(); });
  document.body.appendChild(m);
}

/** Hatırlatmalar ekranında: izinler ve kurulu bildirimler (sorun bulmak için). */
async function showNotifStatus() {
  const st = await notify.status(), el = $('#nstat'); if (!el) return;
  if (!st) { el.innerHTML = '<p class="muted" style="margin:0">Bildirim durumu okunamadı.</p>'; return; }
  const today = !!S.days[dayKey()];
  el.innerHTML = `<b>Bildirim durumu</b><ul class="plain" style="margin-top:6px">
    <li>${st.perm ? '✅ Bildirim izni var' : '❌ Bildirim izni yok'}</li>
    <li>${st.exact ? '✅ Tam saatinde çalabilir' : '⚠️ Tam saat izni yok: bildirimler birkaç dakika gecikebilir; alarm sessiz modda çalmayabilir'}</li>
    <li>Kurulu çalışma hatırlatması: <b>${st.study}</b>${S.remind.on && today ? ' (bugün çalıştığınız için bugünkü yok)' : ''} · Kurulu alarm: <b>${st.alarms}</b></li></ul>
    <div class="btns"><button class="btn alt" id="nTest">🔔 Deneme bildirimi</button>${st.ring ? '<button class="btn alt" id="nRing">⏰ Alarmı dene</button>' : ''}${st.exact ? '' : '<button class="btn alt" id="nExact">Tam saat iznini aç</button>'}</div>`;
}

/* ---------- Konuşarak çevir ---------- */
const keepCvText = () => { const t = $('#cvText'); if (t) ui.cv.text = t.value; };
const cvPair = () => ui.cv.mode === 'konus' ? [ui.cv.mine, ui.cv.theirs || 'ar'] : [ui.cv.from, ui.cv.to];
function noteAdd(x) {
  if (DF.add(S, x, dayKey())) { store.save(S); toast('📒 Defterinize eklendi. Yarın tekrar sorulacak.'); } else toast('Bu çeviri zaten defterinizde.');
  render();
}
const cvSpeak = (text, l) => speech.speak(text, 0, CV.LANGS[l].tts || undefined);
function cvReady(from, to) {
  if (!ui.cv.have) { toast('Dil paketleri kontrol ediliyor, birazdan tekrar deneyin.'); return false; }
  if (CV.missing(ui.cv.have, from, to).length) { toast('Önce dil paketlerini indirin.'); return false; }
  return true;
}
async function cvDownload() {
  const v = ui.cv;
  for (const l of CV.missing(v.have, ...cvPair())) {
    v.dl = l; render();
    try { await CV.download(l); }
    catch (e) { v.dl = ''; render(); store.logError('Çeviri paketi indirilemedi: ' + e.message); toast('İndirilemedi. Wi-Fi bağlı mı? Tekrar deneyin.'); return; }
  }
  v.dl = ''; v.have = await CV.models(); render(); toast('Dil paketleri hazır. Artık internetsiz çevirebilirsiniz.');
}
async function cvTranslate() {
  const v = ui.cv;
  if (!v.text.trim()) { toast('Önce bir şey yazın ya da mikrofona dokunup konuşun.'); return; }
  if (!cvReady(v.from, v.to)) return;
  v.busy = true; render();
  v.src = v.text;
  try { v.out = await CV.translate(v.text, v.from, v.to); }
  catch (e) { v.out = ''; store.logError('Çeviri: ' + e.message); toast('Çeviri yapılamadı: ' + e.message); }
  v.busy = false; render();
  if (v.out) cvSpeak(v.out, v.to);
}
async function cvListen() {
  const v = ui.cv;
  keepCvText();
  if (!cvReady(v.from, v.to)) return;
  const r = await speech.listen(() => toast('Dinliyorum… şimdi ' + CV.LANGS[v.from].name + ' konuşun.'), CV.LANGS[v.from].rec || undefined);
  if (r.error) { toast(r.error); return; }
  v.text = r.alts[0]; render();
  cvTranslate();
}
async function cvTurn(who) {
  const v = ui.cv, [from, to] = CV.turn(who, v.mine, v.theirs || 'ar');
  if (v.busy || !cvReady(from, to)) return;
  v.busy = true; render();
  const r = await speech.listen(() => toast('Dinliyorum… ' + (who === 'ben' ? 'şimdi konuşun.' : 'karşı taraf konuşsun.')), CV.LANGS[from].rec || undefined);
  if (r.error) { v.busy = false; render(); toast(r.error); return; }
  let out = '';
  try { out = await CV.translate(r.alts[0], from, to); }
  catch (e) { store.logError('Çeviri: ' + e.message); toast('Çeviri yapılamadı: ' + e.message); }
  v.conv.push({ who, src: r.alts[0], out, from, to }); if (v.conv.length > 30) v.conv.shift();
  v.busy = false; render();
  if (out) cvSpeak(out, to);
}

/** Alarm açıldığında: izin iste, sonra kur. */
/** Ana ekran kutucuğunun verisi (Android): sıradaki vakit ve günün kelimesi */
/** Sürekli vakit bildirimi: açarken şehir ve bildirim izni gerekir. */
/** Bildirimden zikir: bildirimde basılanlar Zikirmatik'e eklenir, bildirime şu anki zikir verilir. Zikirmatik'te her dokunuşta çağrılmaz (beklenir). */
let zkBusy = false, zkAgain = false, zkT = 0;
async function zikirSync() {
  if (zkBusy) { zkAgain = true; return; } zkBusy = true; zkAgain = false;
  try {
    const n0 = ZK.cur(S).n, ek = await WG.zikir(ZK.bildirim(S, S.vakitBar && S.vakitZikir !== false, S.fx.vib));
    if (ek > 0) {
      const k = ZK.ekle(S, ek, dayKey()); save();
      if (ui.cur === 'zikir') zrPaint();
      toast(`📿 Bildirimden ${k} zikir eklendi (${ZK.cur(S).it.ad}).`);
      if (ZK.cur(S).n !== n0 + k) store.logError('Bildirim zikri: sayı tutmadı');
    }
  } finally { zkBusy = false; if (zkAgain) zikirSync(); }
}

async function vakitBar(on) {
  if (on && !S.city) { toast('Önce şehrinizi seçin.'); go('vakit'); return; }
  if (on && !(await notify.ask())) { toast('Bildirim izni verilmedi. Telefon ayarlarından Arapça Öğretmenim için bildirimlere izin verin.'); return; }
  widgetSync();
  const r = await WG.surekli(on);
  if (!r) { if (on) toast('Bu özellik yalnızca Android uygulamasında çalışır.'); else { S.vakitBar = false; save(); render(); } return; }
  S.vakitBar = !!r.on; save(); render(); zikirSync();
  toast(on ? (r.izin ? 'Vakit bildirimi açıldı; bildirim panelinde görünür.' : 'Açıldı, ama telefon bildirimleri kapalı. Telefon ayarlarından izin verin.') : 'Vakit bildirimi kapatıldı.');
}
const widgetSync = () => { try { WG.sync(S.city && P.city(data.cities, S.city), openWords(), S.style); } catch (e) { store.logError('Kutucuk: ' + e.message); } };

/** Alarmlar + İmsakiye'nin sahur alarmı ve iftar bildirimi birlikte kurulur (çalan alarm listesi tektir). */
function syncAlarms(removed = []) {
  let o = { sahur: [], iftar: [] };
  try {
    const ct = S.city && P.city(data.cities, S.city);
    if (ct) { const [y, m, d] = P.cityDay(ct); o = IM.plan(S, ct, new Date(), `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`); }
  } catch (e) { store.logError('Sahur alarmı: ' + e.message); }
  return notify.syncAlarms(S, removed, o, IM.planIds());
}

async function imAlarmOn(on) {
  const a = IM.al(S);
  if (!on) { a.on = false; save(); render(); syncAlarms(); return toast('Sahur alarmı kapatıldı.'); }
  if (!notify.available()) return toast('Sahur alarmı yalnızca Android uygulamasında çalar.');
  if (!(await notify.ask())) return toast('Bildirim izni verilmedi; alarm çalmayacak.');
  a.on = true; save(); render(); await syncAlarms();
  const n = imData(), p = n && IM.plan(S, n.ct, new Date(), n.today);
  toast(p && p.sahur.length ? `Sahur alarmı kuruldu: ${p.sahur.length} gün, imsaktan ${a.dk} dakika önce.` : 'Sahur alarmı açıldı.');
}

async function alarmsOn() {
  if (notify.available() && !(await notify.ask())) { toast('Bildirim izni verilmedi; alarm çalmayacak.'); return; }
  syncAlarms();
}

/** Yaz-boz tahtası ekrana sığsın: tahta, alt menünün üstünde araçlara yer kalacak kadar uzar (en az 160 px). */
function fitBoard() {
  const bd = $('.board'), ft = $('.tbfoot'), nav = $('.tabs'); if (!bd || !ft) return;
  const top = bd.getBoundingClientRect().top + window.scrollY, navH = nav ? nav.offsetHeight : 0;
  const h = Math.round(window.innerHeight - navH - top - ft.offsetHeight - 16);
  bd.style.height = Math.max(160, Math.min(h, 720)) + 'px';
}
let fitT = 0;
window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => { if (ui.cur === 'tahta' && !document.querySelector('.modal')) render(); }, 200); });

/* ---------- Başlangıç ---------- */
async function loadData() {
  const get = f => fetch('data/' + f, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(f + ' yüklenemedi (' + r.status + ')'); return r.json(); });
  [data.words, data.letters, data.topics, data.course, data.cities] = await Promise.all([get('words.json'), get('letters.json'), get('topics.json'), get('lessons.json'), get('cities.json')]);
  byId = Object.fromEntries(data.words.map(w => [w.id, w]));
  sentences = data.topics.flatMap(t => t.items.map(s => Object.assign({ cat: t.id }, s)));
  sById = Object.fromEntries(sentences.map(s => [s.id, s]));
  ui.topic = data.topics[0] ? data.topics[0].id : '';
  // Rehber içerikleri: yüklenemezse uygulama yine açılır, yalnızca o bölüm uyarı gösterir.
  [data.zekat, data.umre, data.sureler, data.dualar, data.namaz, data.muezzin, data.gram, data.dia, data.hik, data.duaKayit, data.dini, data.esma, data.etkinlik, data.anlam, data.kok, data.peygamber, data.hadis, data.okuma, data.kerahat] = await Promise.all(['rehber/zekat', 'rehber/umre', 'rehber/sureler', 'rehber/dualar', 'rehber/namaz', 'rehber/muezzin', 'dilbilgisi', 'diyaloglar', 'hikayeler', 'dua-kayit', 'dini', 'rehber/esma', 'rehber/etkinlik', 'rehber/anlam', 'kokler', 'rehber/peygamber', 'rehber/hadis', 'rehber/okuma', 'rehber/kerahat'].map(f => get(f + '.json').catch(e => { store.logError(e.message); return null; })));
  denemeKayitlari();
  if (data.dualar && !yeniGiris()) for (const k of data.dualar.cats) k.items = k.items.filter(it => !it.deneme); // Deneme'ye özel dualar Play'de yok
}

/** Deneme: izinli hoca kayıtları (dua-kayit.json "deneme") yalnızca Deneme uygulamasında açılır. */
function denemeKayitlari() {
  const K = data.duaKayit; if (!K || !K.deneme || !yeniGiris()) return;
  if (!K.asil) K.asil = { ...(K.files || {}) };
  K.files = { ...K.asil, ...(hocaKoduAcik() ? K.deneme : {}) };
}
/** Hoca kayıtları kontrol aşamasında: yalnızca kontrol kodu girilmiş telefonda açılır (kod depoda yok, yalnızca özeti). */
const fnv = t => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(t)) h = Math.imul(h ^ b, 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); };
const hocaKoduAcik = () => { const K = data.duaKayit; if (!K || !K.kilit) return true; try { return localStorage.getItem('ao.hocakod') === K.kilit; } catch (e) { return false; } };
async function start() {
  window.__appStarted = true;
  $('#splashLogo').innerHTML = V.LOGO(120); $('#topLogo').innerHTML = V.LOGO(34); $('#gear').innerHTML = V.I.cog;
  try { await Promise.all([loadData(), HZ.init()]); if (S.okuyucu) HZ.setReciter(S.okuyucu); }
  catch (e) {
    store.logError('Veri yüklenemedi: ' + e.message);
    $('#view').innerHTML = '<div class="card"><p class="err">Ders içeriği yüklenemedi. İnternet bağlantınızı kontrol edip uygulamayı yeniden açın.</p><p class="muted">' + esc(e.message) + '</p></div>';
    $('#splash').classList.add('hide'); return;
  }
  // Ses listesi gelince ya da bir okuma bitince yalnızca tanı alanı ve ses listesi yenilenir (yazılan metinler silinmez).
  speech.initSpeech(() => S, () => {
    diag();
    if (ui.cur === 'home' && !document.querySelector('.modal')) render();
    const sel = $('#voiceSel');
    if (sel && document.activeElement !== sel) sel.innerHTML = '<option value="">Otomatik</option>' + speech.arVoices().map(v => `<option value="${esc(v.name)}" ${S.voice === v.name ? 'selected' : ''}>${esc(speech.voiceLabelG(v))}</option>`).join('');
  });
  const h = location.hash.slice(1);
  const ok = V.TABS.some(t => t[0] === h) || V.LEARN.some(l => l[0] === h) || V.EXTRA.includes(h);
  go(ok ? h : 'home');
  setTimeout(() => $('#splash').classList.add('hide'), 900);
  notify.syncStudy(S); syncAlarms(); widgetSync(); WG.surekli(S.vakitBar).then(() => zikirSync());
  // Uygulamaya her dönüşte (ör. tam saat izni açıldıktan sonra) hatırlatma ve alarmlar yeniden kurulur.
  let lastSync = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || Date.now() - lastSync < 5000) return;
    lastSync = Date.now(); gnc(); notify.syncStudy(S); syncAlarms(); widgetSync(); zikirSync(); havaYenile(); vakitSync();
    // Arapça ses yoksa (kullanıcı ayarlardan indirip döndüyse) ses listesi ve motor yeniden okunur.
    if (speech.NATIVE) (speech.D.ar.length ? speech.motorOku() : speech.refreshVoices()).then(() => { if (ui.cur === 'home' && !document.querySelector('.modal')) render(); });
    if (ui.cur === 'hatirlat') setTimeout(showNotifStatus, 800);
  });
  tbGuide(false);
  // Yeni sürüm var mı? (günde en çok bir kez; ana sayfada kart)
  const gnc = () => GN.kontrol(HZ.testApk()).then(g => { ui.gnc = g; if (ui.cur === 'home' && !document.querySelector('.modal')) render(); });
  gnc();
  // Namaz vakitleri ekranı açıkken kalan süre her 30 sn yenilenir (şehir listesi açıkken beklenir).
  setInterval(() => {
    const busy = document.activeElement && document.activeElement.tagName === 'SELECT';
    if ((ui.cur === 'vakit' || ui.cur === 'imsakiye' || (ui.cur === 'home' && S.kolay)) && !busy && !document.querySelector('.modal')) render();
  }, 30000);
  // Ana sayfadaki vakit sayacı her saniye yalnızca kendi yazısını yeniler; vakit girince sayfa yenilenir.
  setInterval(() => {
    const el = document.querySelector('[data-hvc]'); if (!el || document.hidden) return;
    const kc = document.querySelector('[data-krh]'), yaz = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (kc && !kaydiriliyor() && Date.now() >= +kc.dataset.krh && ui.cur === 'home' && !yaz && !document.querySelector('.modal')) { render(); return; }
    const left = +el.dataset.hvc - Date.now();
    if (left <= 0) { if (ui.cur === 'home' && !document.querySelector('.modal')) render(); return; }
    const [hm, ss] = P.countdown(left); el.innerHTML = hm + '<small>:' + ss + '</small>';
  }, 1000);
  // Hava durumu: açılışta ve 10 dakikada bir kontrol (istek en fazla saatte bir gider).
  havaYenile(); vakitSync(); setInterval(() => { if (!document.hidden) havaYenile(); }, 10 * 60 * 1000);
  try { const m = sessionStorage.getItem('ao.prmsg'); if (m) { sessionStorage.removeItem('ao.prmsg'); toast(m); } } catch (e) { }
  if (frozeToday) toast('❄️ Dün çalışamadınız ama seri koruma hakkınızla seriniz devam ediyor.');
  console.info('ARAPCA_BASLADI ' + APP_VERSION + (speech.NATIVE ? ' native' : ' web') + (speech.pluginProblem() ? ' EKLENTI_SORUNU' : ''));
  let inFrame = false; try { inFrame = window.top !== window; } catch (e) { inFrame = true; }
  if (!speech.NATIVE && !inFrame && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
start();
