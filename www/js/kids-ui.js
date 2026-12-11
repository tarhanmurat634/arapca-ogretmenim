// Çocuk köşesi: "Bas konuş" ve "Macera" ekranları, olayları ve kendi kaydı.
//
// Bu modül uygulamanın geri kalanından ayrıdır:
// - Kendi kaydını tutar (localStorage 'ao.cocuk.v1'); ana kayda (ao.v1) yazmaz.
// - Puan, seri, rozet, günlük hedef, tekrar listesi ve "öğrendim" işaretlerine dokunmaz.
// - Kendi CSS'i (css/kids.css), verisi (data/macera.json) ve tıklama dinleyicisi vardır.
// main.js ile bağlantısı yalnızca init(api), view(), leave() ve back() çağrılarıdır.
// Hesaplar (kelime seçimi, değerlendirme, yıldız) kids.js'te, testli.

import * as KD from './kids.js';
import { esc } from './util.js';

export const SCREENS = ['cocuk', 'macera', 'cdua'];

let A = null;      // main.js'in verdiği salt-okunur yardımcılar
let K = null;      // Bas konuş turu
let M = null;      // Macera durağı
let MC = null;     // data/macera.json
let P = { v: 1, macera: {}, dua: {} };   // kendi kaydı
let GD = null;     // dua ve sure bahçesi (ilk açılışta yüklenir)
let D = null;      // seçili dua/sure anahtarı
let R = null;      // birlikte okuma

const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
};
const saveP = () => ls.set(KD.STORE_KEY, JSON.stringify(P));

/**
 * api: { S: () => ayarlar (yalnızca okunur), ui, go, render, byId: () => {}, words: () => [], openIds: () => Set,
 *        speech, FX, toast, say, I, logError }
 */
export function init(api) {
  A = api;
  const raw = ls.get(KD.STORE_KEY), S = A.S();
  P = KD.readStore(raw, S && S.macera);
  if (!P.dua || typeof P.dua !== 'object') P.dua = {};
  if (!raw) saveP();
  document.addEventListener('click', onClick);
}

export async function load() {
  try {
    const r = await fetch('data/macera.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('macera.json yüklenemedi (' + r.status + ')');
    MC = await r.json();
  } catch (e) { MC = null; A && A.logError(e.message); }
}

/** Pratik sekmesindeki giriş kartları. */
export const card = () => `<h2>Çocuk köşesi</h2><div class="modes"><button class="mode kmode" data-go="macera"><b>🗺️ Macera</b><small>Cemil deveyle istasyon istasyon yolculuk: dinle, susunca tekrar et, yıldızları ve hazineleri topla!</small></button><button class="mode" data-kids><b>🎤 Bas konuş</b><small>Resmi gör, dinle, büyük düğmeye bas ve Arapçasını söyle. Her doğru söyleyişe bir yıldız!</small></button><button class="mode kmode" data-go="cdua"><b>🌸 Dua ve sure bahçesi</b><small>Günlük dualar, namaz duaları ve kısa sureler. Dinle, birlikte oku, yıldız topla!</small></button></div>`;

/** Başka sayfaya geçilince çalışan oyun durur. */
export function leave(to) {
  if (to !== 'macera' && M) { M.run++; M = null; }
  if (to !== 'cocuk') K = null;
  if (to !== 'cdua') { if (R) R.run++; R = null; D = null; }
}

/** Telefonun geri tuşu: durak oyunundan haritaya döner. true = geri tuşu burada karşılandı. */
export function back(cur) {
  if (cur === 'macera' && M) { M.run++; M = null; A.render(); window.scrollTo(0, 0); return true; }
  if (cur === 'cdua' && (R || D)) { if (R) { R.run++; R = null; } else D = null; A.render(); window.scrollTo(0, 0); return true; }
  return false;
}

export function view() {
  if (A.ui.cur === 'cdua') { if (!GD) loadGarden(); return bahce(); }
  return A.ui.cur === 'cocuk' ? basKonus() : macera();
}

/* ---------- Olaylar ---------- */
function onClick(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.kids != null) startKids();
  else if (d.mst) maceraOpen(d.mst);
  else if (b.id === 'kMic') kidsMic();
  else if (b.id === 'kNext') kidsNext();
  else if (b.id === 'mGo' || b.id === 'mResume') maceraStep();
  else if (b.id === 'mMap') { if (M) M.run++; M = null; A.go('macera'); }
  else if (b.id === 'mPause') { if (M) { M.run++; M.phase = 'durdu'; A.render(); } }
  else if (b.id === 'mSkip') { if (M) { M.run++; maceraNext(); } }
  else if (d.cdi) { D = d.cdi; A.render(); window.scrollTo(0, 0); }
  else if (d.cdg) { D = null; if (R) R.run++; R = null; A.render(); }
  else if (d.cds != null) childSay(+d.cds);
  else if (b.id === 'cdAll') childSayAll();
  else if (b.id === 'cdGo') readStart();
  else if (b.id === 'cdMic') { if (R && (R.phase === 'sen' || R.phase === 'tekrar' || R.phase === 'hata')) readListen(R.run); }
  else if (b.id === 'cdSkip') { if (R) { R.run++; readNext(); } }
  else if (b.id === 'cdBack') { if (R) R.run++; R = null; A.render(); }
  else if (b.id === 'cdMean') { A.ui.cdm = !A.ui.cdm; A.render(); }
}

const sayW = w => A.say(w, A.S());
const praise = () => { const S = A.S(); return KD.PRAISE[Math.floor(Math.random() * KD.PRAISE.length)] + (S.name ? ' ' + S.name : '') + ' ⭐'; };
const targets = w => [sayW(w).ar, w.fasih.ar];

/* ---------- Bas konuş ---------- */
function startKids() {
  const ids = KD.pick(A.words(), A.openIds());
  if (ids.length < 4) { A.toast('Bu oyun için resimli kelime bulunamadı.'); return; }
  K = { ids, i: 0, stars: 0, got: [], tries: 0, state: 'hazir', msg: '', end: '' };
  A.go('cocuk');
  setTimeout(() => { if (A.ui.cur === 'cocuk' && K) A.speech.speak(sayW(A.byId()[K.ids[0]]).ar); }, 400);
}
async function kidsMic() {
  if (!K || K.i >= K.ids.length || K.state === 'dinliyor' || K.state === 'hazirlaniyor') return;
  const k = K, w = A.byId()[k.ids[k.i]], i0 = k.i;
  k.state = 'hazirlaniyor'; A.render();
  const r = await A.speech.listen(() => { if (K === k && k.i === i0) { k.state = 'dinliyor'; A.render(); } });
  if (K !== k || k.i !== i0 || A.ui.cur !== 'cocuk') return;
  if (r.error) { k.state = 'hata'; k.msg = r.error; A.render(); return; }
  k.tries++;
  if (KD.judge(targets(w), r.alts).ok) {
    if (!k.got[k.i]) { k.got[k.i] = true; k.stars++; }
    k.state = 'dogru'; k.msg = praise(); A.FX.celebrate(A.S());
  } else {
    k.state = 'yanlis'; k.msg = KD.TRY[Math.min(k.tries - 1, KD.TRY.length - 1)]; A.FX.feedback(A.S(), false);
  }
  A.render();
}
function kidsNext() {
  if (!K) return;
  K.i++; K.tries = 0; K.state = 'hazir'; K.msg = '';
  if (K.i >= K.ids.length) { K.end = KD.finale(K.stars, K.ids.length); A.render(); A.FX.celebrate(A.S()); return; }
  A.render(); A.speech.speak(sayW(A.byId()[K.ids[K.i]]).ar);
}

/* ---------- Macera: dinle, susunca tekrar et ---------- */
// Her kelimede: Cemil söyler -> ses bitince mikrofon kendiliğinden açılır -> çocuk tekrar eder.
// M.run her duraklatma/çıkışta artar; eski adımlar kendini durdurur.
const mAlive = run => M && M.run === run && A.ui.cur === 'macera';
function maceraOpen(sid) {
  if (!MC) return;
  const st = MC.stations.find(x => x.id === sid); if (!st) return;
  const by = A.byId(), ids = KD.stationWords(st, MC.stations).filter(id => by[id]);
  if (!ids.length) { A.toast('Bu durakta kelime bulunamadı.'); return; }
  if (M) M.run++;
  M = { sid, ids, i: 0, got: [], tries: 0, phase: 'intro', msg: '', run: 0, nextId: '' };
  A.go('macera');
}
function maceraStep() {
  if (!M) return;
  const run = ++M.run, w = A.byId()[M.ids[M.i]];
  M.phase = 'soyluyor'; A.render();
  A.speech.speak(sayW(w).ar, Math.min(A.S().rate, 0.85), undefined, () => {
    if (!mAlive(run)) return;
    M.phase = 'bekle'; A.render();
    setTimeout(() => { if (mAlive(run)) maceraListen(run); }, 300);  // yankı mikrofona girmesin
  });
}
async function maceraListen(run) {
  const w = A.byId()[M.ids[M.i]];
  const r = await A.speech.listen(() => { if (mAlive(run)) { M.phase = 'dinliyor'; A.render(); } });
  if (!mAlive(run)) return;
  if (r.error === 'Zaten dinleniyor.') { setTimeout(() => { if (mAlive(run)) maceraListen(run); }, 800); return; }  // duraklatmadan kalan dinleme bitsin
  if (r.error) { M.phase = 'hata'; M.msg = r.error; A.render(); return; }
  M.tries++;
  if (KD.judge(targets(w), r.alts).ok) {
    M.got[M.i] = true; M.phase = 'dogru'; M.msg = praise();
    A.FX.feedback(A.S(), true); A.render();
    setTimeout(() => { if (mAlive(run)) maceraNext(); }, 1400);
  } else if (M.tries < KD.MACERA_TRIES) {
    M.phase = 'tekrar'; M.msg = KD.AGAIN[Math.min(M.tries - 1, KD.AGAIN.length - 1)];
    A.FX.feedback(A.S(), false); A.render();
    setTimeout(() => { if (mAlive(run)) maceraStep(); }, 1500);
  } else {
    M.phase = 'tekrar'; M.msg = KD.MOVE_ON; A.render();
    setTimeout(() => { if (mAlive(run)) maceraNext(); }, 1600);
  }
}
function maceraNext() {
  if (!M) return;
  M.i++; M.tries = 0; M.msg = '';
  if (M.i < M.ids.length) { maceraStep(); return; }
  M.run++; M.phase = 'bitti';
  const sts = MC.stations, st = sts.find(x => x.id === M.sid), got = M.got.filter(Boolean).length;
  P.macera[st.id] = Math.max(P.macera[st.id] || 0, KD.stationStars(got, M.ids.length));
  M.nextId = (sts[sts.indexOf(st) + 1] || {}).id || '';
  saveP(); A.render(); A.FX.celebrate(A.S());
}

/* ---------- Ekranlar ---------- */
function basKonus() {
  const S = A.S(), I = A.I;
  if (!K) return '<p>Oyun bulunamadı.</p><button class="btn" data-kids>Oyunu başlat</button>';
  const n = K.ids.length, stars = '⭐'.repeat(K.stars) || '☆';
  if (K.i >= n) return `<div class="kids"><h1>Bas konuş</h1><div class="card q"><div style="font-size:72px">🏆</div><div class="kstars">${stars}</div>
    <p style="font-size:20px"><b>${esc(K.end)}</b><br>${K.stars}/${n} yıldız${S.name ? ', ' + esc(S.name) : ''}!</p>
    <div class="btns" style="justify-content:center"><button class="btn gold big" data-kids style="width:auto">🔁 Yeniden oyna</button><button class="btn alt" data-go="alistirma">Çıkış</button></div></div></div>`;
  const w = A.byId()[K.ids[K.i]], t = sayW(w), st = K.state, busy = st === 'dinliyor' || st === 'hazirlaniyor';
  const msg = st === 'hazir' ? 'Önce dinle 👂 sonra bas ve söyle!' : st === 'dinliyor' ? '🎙️ Dinliyorum… şimdi söyle!' : st === 'hazirlaniyor' ? 'Mikrofon açılıyor…' : esc(K.msg || '');
  return `<div class="kids still"><div class="row"><b class="grow">Bas konuş</b><span class="kstars">${stars}</span></div>
  ${dots(K.ids, K.i, K.got)}
  <div class="card q kcard ${st === 'dogru' ? 'yay' : st === 'yanlis' ? 'hmm' : ''}">
    <button class="kpic" data-say="${esc(t.ar)}" aria-label="Dinle">${esc(w.img)}</button>
    ${words(w, t)}
    <p class="kmsg" role="status">${msg}</p>
    <div class="krow"><button class="kbtn listen" data-say="${esc(t.ar)}" aria-label="Dinle">${I.spk}<span>Dinle</span></button>
    <button class="kbtn mic ${busy ? 'live' : ''}" id="kMic" aria-label="Bas konuş" ${busy ? 'disabled' : ''}>${I.mic}<span>Bas konuş</span></button></div>
    ${st === 'dogru' || K.tries >= KD.TRIES ? `<button class="btn gold big" id="kNext" style="margin-top:12px">${st === 'dogru' ? 'Sıradaki ➜' : 'Geç ➜'}</button>` : K.tries ? '<button class="btn alt" id="kNext" style="margin-top:12px">Geç</button>' : ''}
  </div></div>`;
}

const dots = (ids, cur, got) => `<div class="kdots">${ids.map((id, i) => `<i class="${i < cur ? (got[i] ? 'ok' : 'no') : i === cur ? 'cur' : ''}"></i>`).join('')}</div>`;
const words = (w, t) => `<div class="ar" style="font-size:40px">${esc(t.ar)}</div><div class="tl">${esc(t.tl)}</div><div class="tr" style="font-size:18px">${esc(w.tr)}</div>`;

function macera() {
  const S = A.S();
  if (!MC) return '<div class="card"><p class="err">Macera yüklenemedi. Uygulamayı yeniden açın.</p></div>';
  if (M) return maceraPlay();
  const g = MC.guide, prog = P.macera;
  const open = KD.openCount(MC.stations, prog), total = Object.values(prog).reduce((a, b) => a + b, 0);
  const chest = MC.stations.filter(st => prog[st.id] > 0);
  const node = (st, i) => {
    const done = prog[st.id] > 0, cur = i === open - 1 && !done, locked = i >= open;
    return `<div class="mnode ${['l', 'm', 'r', 'm'][i % 4]}">${cur ? `<div class="mguide" aria-hidden="true">${esc(g.icon)}</div>` : ''}
      <button class="mstop ${done ? 'done' : ''} ${cur ? 'cur' : ''}" ${locked ? 'disabled' : `data-mst="${esc(st.id)}"`} aria-label="${esc(st.title)}${locked ? ' (kilitli)' : ''}">
        <span class="mi">${locked ? '🔒' : esc(st.icon)}</span></button>
      <div class="mlab"><b>${esc(st.title)}</b><span class="stars">${done ? '★'.repeat(prog[st.id]) + '☆'.repeat(3 - prog[st.id]) : locked ? '' : 'Sıradaki durak!'}</span></div></div>`;
  };
  return `<div class="kids"><h1>🗺️ Macera haritası</h1>
  <div class="card mhi"><div class="mface">${esc(g.icon)}</div><div><b>Merhaba${S.name ? ' ' + esc(S.name) : ''}! Ben ${esc(g.name)}.</b><br>Ben Arapça söylerim, ben susunca sen tekrar edersin. Haydi yola çıkalım!</div></div>
  <div class="row"><b class="grow">⭐ ${total} yıldız</b><span class="muted">${chest.length}/${MC.stations.length} durak</span></div>
  <div class="mchest" aria-label="Hazine sandığı">🧰 ${chest.length ? chest.map(st => `<span>${esc(st.icon)}</span>`).join('') : '<span class="muted" style="font-size:14px">Duraklardan kazandığın hazineler buraya gelecek.</span>'}</div>
  <div class="mmap">${MC.stations.map(node).join('')}</div></div>`;
}

function maceraPlay() {
  const S = A.S(), st = MC.stations.find(x => x.id === M.sid), g = MC.guide, n = M.ids.length;
  const got = M.got.filter(Boolean).length;
  if (M.phase === 'intro') return `<div class="kids"><div class="card q mintro"><div class="mi big">${esc(st.icon)}</div><h1 style="margin:6px 0">${esc(st.title)}</h1>
    <div class="mhi" style="text-align:left"><div class="mface">${esc(g.icon)}</div><div>${esc(st.story)}</div></div>
    <p class="muted">${n} kelime · Ben söylerim 👂, sen tekrar edersin 🎙️</p>
    <div class="btns" style="justify-content:center"><button class="btn gold big" id="mGo" style="width:auto">▶ Başla</button><button class="btn alt" id="mMap">Harita</button></div></div></div>`;
  if (M.phase === 'bitti') {
    const k = KD.stationStars(got, n), all = !M.nextId;
    return `<div class="kids"><div class="card q"><div style="font-size:60px">${all ? '💎🏆' : '🧰✨'}</div><h1 style="margin:4px 0">${all ? 'Bütün macerayı bitirdin!' : esc(st.title) + ' tamam!'}</h1>
    <div class="kstars" style="font-size:40px">${'⭐'.repeat(k)}${'☆'.repeat(3 - k)}</div>
    <p style="font-size:19px">${got}/${n} kelimeyi doğru tekrar ettin${S.name ? ', ' + esc(S.name) : ''}!<br>Hazine kazandın: <span style="font-size:34px">${esc(st.icon)}</span></p>
    <div class="btns" style="justify-content:center">${M.nextId ? `<button class="btn gold big" data-mst="${esc(M.nextId)}" style="width:auto">Sıradaki durak ➜</button>` : ''}<button class="btn alt" id="mMap">🗺️ Harita</button><button class="btn alt" data-mst="${esc(st.id)}">🔁 Tekrar</button></div></div></div>`;
  }
  const w = A.byId()[M.ids[M.i]], t = sayW(w), ph = M.phase;
  const msg = { soyluyor: g.name + ' söylüyor… dinle 👂', bekle: 'Hazırlan…', dinliyor: 'Şimdi sen söyle! 🎙️', durdu: 'Durdu. Devam etmek için ▶' }[ph] || esc(M.msg || '');
  return `<div class="kids still"><div class="row"><button class="btn alt" id="mMap" style="min-height:38px;padding:4px 12px">🗺️</button><b class="grow" style="text-align:center">${esc(st.icon)} ${esc(st.title)}</b><span class="kstars">${'⭐'.repeat(got) || '☆'}</span></div>
  ${dots(M.ids, M.i, M.got)}
  <div class="card q kcard ${ph === 'dogru' ? 'yay' : ph === 'tekrar' ? 'hmm' : ''}">
    <div class="mguide talk ${ph === 'soyluyor' ? 'on' : ''}" aria-hidden="true">${esc(g.icon)}</div>
    <div class="kpic ${ph === 'dinliyor' ? 'listen' : ''}" aria-hidden="true">${esc(w.img)}</div>
    ${words(w, t)}
    <p class="kmsg" role="status">${msg}</p>
    <div class="mwave ${ph === 'dinliyor' ? 'on' : ''}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="btns" style="justify-content:center">${ph === 'durdu' || ph === 'hata' ? '<button class="btn gold big" id="mResume" style="width:auto">▶ Devam</button><button class="btn alt" id="mSkip">Geç ➜</button>' : '<button class="btn alt" id="mPause">⏸ Dur</button>'}</div>
  </div></div>`;
}

/* ---------- Dua ve sure bahçesi ----------
 * Dualar telefonun sesiyle, inceltilmiş (çocuksu) tonla okunur.
 * Kur'an için yapay ses kullanılmaz: sureler ve ayet içeren dualar SESSİZDİR; çocuk okur, uygulama dinler.
 * Metinler rehber/sureler.json ve rehber/dualar.json'dan yalnızca okunur. */
let gdLoading = false;
async function loadGarden() {
  if (gdLoading) return; gdLoading = true;
  const get = f => fetch('data/' + f, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(f + ' yüklenemedi (' + r.status + ')'); return r.json(); });
  try {
    const [cfg, sur, dua] = await Promise.all([get('cocuk-dua.json'), get('rehber/sureler.json'), get('rehber/dualar.json')]);
    GD = KD.garden(cfg, sur, dua);
  } catch (e) { GD = []; A.logError('Dua bahçesi: ' + e.message); }
  if (A.ui.cur === 'cdua') A.render();
}
const allItems = () => (GD || []).flatMap(g => g.items);
const findItem = key => allItems().find(it => KD.itemKey(it) === key);
const itemTitle = it => it.kind === 'sure' ? it.surah.tr + ' suresi' : it.dua.title;
const canSpeak = it => it.kind === 'dua' && KD.speakable(it.dua);
const childVoice = (text, onEnd) => A.speech.speak(text, KD.CHILD_VOICE.rate, undefined, onEnd, KD.CHILD_VOICE.pitch);

function childSay(i) {
  const it = findItem(D); if (!it || !canSpeak(it)) return;
  const st = KD.steps(it)[i]; if (st) childVoice(st.ar);
}
function childSayAll() {
  const it = findItem(D); if (!it || !canSpeak(it)) return;
  childVoice(KD.steps(it).map(s => s.ar).join(' ، '));
}

/* Birlikte oku: dua parçası çocuk sesiyle okunur, susunca mikrofon açılır.
 * Ayet (sure ya da dua içindeki ayet) okunmaz: çocuk büyük düğmeye basıp kendisi okur. */
const rAlive = run => R && R.run === run && A.ui.cur === 'cdua';
function readStart() {
  const it = findItem(D); if (!it) return;
  if (R) R.run++;
  R = { key: D, steps: KD.steps(it), i: 0, got: [], tries: 0, phase: '', msg: '', run: 0 };
  readStep();
}
function readStep() {
  if (!R) return;
  const run = ++R.run, st = R.steps[R.i], it = findItem(R.key);
  if (st.q || !canSpeak(it)) { R.phase = 'sen'; A.render(); return; }
  R.phase = 'soyluyor'; A.render();
  childVoice(st.ar, () => {
    if (!rAlive(run)) return;
    R.phase = 'bekle'; A.render();
    setTimeout(() => { if (rAlive(run)) readListen(run); }, 300);  // yankı mikrofona girmesin
  });
}
async function readListen(run) {
  if (!rAlive(run)) return;
  const st = R.steps[R.i];
  R.phase = 'hazirlaniyor'; A.render();
  const r = await A.speech.listen(() => { if (rAlive(run)) { R.phase = 'dinliyor'; A.render(); } });
  if (!rAlive(run)) return;
  if (r.error === 'Zaten dinleniyor.') { setTimeout(() => { if (rAlive(run)) readListen(run); }, 800); return; }
  if (r.error) { R.phase = 'hata'; R.msg = r.error; A.render(); return; }
  R.tries++;
  if (KD.judgeRecite(st.ar, r.alts).ok) {
    R.got[R.i] = true; R.phase = 'dogru'; R.msg = praise();
    A.FX.feedback(A.S(), true); A.render();
    setTimeout(() => { if (rAlive(run)) readNext(); }, 1400);
  } else if (R.tries < KD.MACERA_TRIES) {
    R.phase = 'tekrar'; R.msg = st.q ? 'Bir daha dene! Yavaş yavaş oku 🌱' : KD.AGAIN[Math.min(R.tries - 1, KD.AGAIN.length - 1)];
    A.FX.feedback(A.S(), false); A.render();
    if (!st.q) setTimeout(() => { if (rAlive(run)) readStep(); }, 1500);
  } else {
    R.phase = 'tekrar'; R.msg = KD.MOVE_ON; A.render();
    setTimeout(() => { if (rAlive(run)) readNext(); }, 1600);
  }
}
function readNext() {
  if (!R) return;
  R.i++; R.tries = 0; R.msg = '';
  if (R.i < R.steps.length) { readStep(); return; }
  R.run++; R.phase = 'bitti';
  const k = KD.stationStars(R.got.filter(Boolean).length, R.steps.length);
  P.dua[R.key] = Math.max(P.dua[R.key] || 0, k);
  saveP(); A.render(); A.FX.celebrate(A.S());
}

const starRow = n => n ? '★'.repeat(n) + '☆'.repeat(3 - n) : '';
function bahce() {
  if (!GD) return '<div class="kids"><h1>🌸 Dua ve sure bahçesi</h1><p class="muted">Yükleniyor…</p></div>';
  if (!GD.length) return '<div class="kids"><div class="card"><p class="err">Dualar yüklenemedi. Uygulamayı yeniden açın.</p></div></div>';
  const it = D && findItem(D);
  if (it && R) return readView(it);
  if (it) return itemView(it);
  const total = Object.values(P.dua).reduce((a, b) => a + b, 0);
  return `<div class="kids"><h1>🌸 Dua ve sure bahçesi</h1>
  <div class="card mhi"><div class="mface">🌸</div><div>Dualar <b>çocuk sesiyle</b> okunur; dinle, sonra birlikte oku. Surelerde Kur'an'ı <b>sen</b> okursun, ben dinlerim!</div></div>
  <div class="row"><b class="grow">⭐ ${total} yıldız</b></div>
  ${GD.map(g => `<h2>${esc(g.icon)} ${esc(g.title)}</h2><div class="cdgrid">${g.items.map(x => { const k = KD.itemKey(x), n = P.dua[k] || 0;
    return `<button class="cdcard ${n ? 'done' : ''}" data-cdi="${esc(k)}"><span class="ci">${esc(x.icon)}</span><b>${esc(itemTitle(x))}</b><small>${esc(x.about || '')}</small><span class="stars">${starRow(n)}</span></button>`; }).join('')}</div>`).join('')}
  <p class="muted" style="font-size:13px">Metinler kontrol aşamasındadır. Sure ve ayetleri bir büyüğünüzün yanında öğrenin.</p></div>`;
}

function itemView(it) {
  const sp = canSpeak(it), stps = KD.steps(it), n = P.dua[D] || 0;
  const line = (st, i) => it.kind === 'sure'
    ? `<div class="ayah"><div class="qtext cdq" dir="rtl">${esc(st.ar)}</div><div class="tl">${i + 1}. ${esc(st.tl)}</div></div>`
    : `<div class="ayah">${sp ? `<button class="ib ghost hza" data-cds="${i}" aria-label="Bu parçayı dinle">${A.I.spk}</button>` : ''}<div class="${st.q ? 'qtext cdq' : 'ar cdq'}" dir="rtl">${esc(st.ar)}</div></div>`;
  return `<div class="kids"><button class="btn alt" data-cdg="1">‹ Bahçe</button>
  <div class="card q"><div class="mi big">${esc(it.icon)}</div><h1 style="margin:4px 0">${esc(itemTitle(it))}</h1>
    <p style="margin:4px 0">${esc(it.about || '')}</p>${it.kind === 'dua' && it.dua.when ? `<p class="muted" style="margin:0">Ne zaman: ${esc(it.dua.when)}</p>` : ''}
    ${it.kind === 'sure' ? `<p class="muted" style="margin:4px 0 0">${stps.length} ayet</p>` : ''}
    ${n ? `<div class="kstars" style="font-size:28px">${starRow(n)}</div>` : ''}</div>
  ${sp ? `<div class="btns" style="justify-content:center"><button class="btn gold big" id="cdAll" style="width:auto">${A.I.spk} Çocuk sesiyle dinle</button></div>`
    : `<div class="card cdnote">🤫 ${it.kind === 'sure' ? 'Kur\'an\'ı telefonun yapay sesi okumaz.' : 'Bu dua ayet içerdiği için telefonun yapay sesi okumaz.'} Bir büyüğünle birlikte oku, sonra “Birlikte oku”ya bas: sen okursun, ben dinlerim! 💚</div>`}
  ${stps.map(line).join('')}
  ${it.kind === 'dua' && it.dua.tl ? `<div class="card"><b>Okunuşu</b><div class="tl" style="font-size:18px;margin-top:4px">${esc(it.dua.tl)}</div>${it.dua.tr ? `<div style="margin-top:8px">${A.ui.cdm ? `<b>Anlamı:</b> ${esc(it.dua.tr)}` : '<button class="btn alt" id="cdMean">Anlamını göster</button>'}</div>` : ''}</div>` : ''}
  <div class="btns" style="justify-content:center"><button class="btn gold big" id="cdGo" style="width:auto">🎤 Birlikte oku</button></div></div>`;
}

function readView(it) {
  const S = A.S(), n = R.steps.length, got = R.got.filter(Boolean).length;
  if (R.phase === 'bitti') { const k = KD.stationStars(got, n);
    return `<div class="kids"><div class="card q"><div style="font-size:60px">${esc(it.icon)}✨</div><h1 style="margin:4px 0">${esc(itemTitle(it))}</h1>
    <div class="kstars" style="font-size:40px">${starRow(k)}</div>
    <p style="font-size:19px">${got}/${n} ${it.kind === 'sure' ? 'ayeti' : 'bölümü'} doğru okudun${S.name ? ', ' + esc(S.name) : ''}! 🌸</p>
    <div class="btns" style="justify-content:center"><button class="btn gold big" id="cdGo" style="width:auto">🔁 Bir daha</button><button class="btn alt" id="cdBack">Geri</button><button class="btn alt" data-cdg="1">🌸 Bahçe</button></div></div></div>`; }
  const st = R.steps[R.i], ph = R.phase, me = ph === 'sen' || ph === 'hata' || (ph === 'tekrar' && st.q && R.tries < KD.MACERA_TRIES);
  const msg = { soyluyor: 'Dinle 👂', bekle: 'Hazırlan…', hazirlaniyor: 'Mikrofon açılıyor…', dinliyor: 'Şimdi sen söyle! 🎙️', sen: 'Şimdi sen oku, ben dinliyorum 🎙️' }[ph] || esc(R.msg || '');
  return `<div class="kids still"><div class="row"><button class="btn alt" id="cdBack" style="min-height:38px;padding:4px 12px">‹</button><b class="grow" style="text-align:center">${esc(it.icon)} ${esc(itemTitle(it))}</b><span class="kstars">${'⭐'.repeat(got) || '☆'}</span></div>
  ${dots(R.steps, R.i, R.got)}
  <div class="card q kcard ${ph === 'dogru' ? 'yay' : ph === 'tekrar' ? 'hmm' : ''}">
    <div class="mguide talk ${ph === 'soyluyor' ? 'on' : ''}" aria-hidden="true">${st.q ? '📖' : '🧒'}</div>
    <div class="${st.q ? 'qtext' : 'ar'} cdbig" dir="rtl">${esc(st.ar)}</div>${st.tl ? `<div class="tl" style="font-size:18px">${esc(st.tl)}</div>` : ''}
    <p class="kmsg" role="status">${msg}</p>
    <div class="mwave ${ph === 'dinliyor' ? 'on' : ''}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    ${me ? `<div class="krow"><button class="kbtn mic" id="cdMic" aria-label="Okudum, dinle">${A.I.mic}<span>Oku</span></button></div>` : ''}
    <div class="btns" style="justify-content:center"><button class="btn alt" id="cdSkip">Geç ➜</button></div>
  </div></div>`;
}
