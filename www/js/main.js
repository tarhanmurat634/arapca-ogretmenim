// Uygulamanın başlangıç noktası: veri yükleme, ekran yönetimi ve tüm düğme olayları.

import { $, esc, dayKey, seeded, shuffle, scoreSpeech, toast } from './util.js';
import * as store from './state.js';
import * as speech from './speech.js';
import * as V from './views.js';
import { APP_VERSION } from './version.js';

/* ---------- Hata yakalama: her beklenmeyen hata kaydedilir ---------- */
window.addEventListener('error', e => store.logError(e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
window.addEventListener('unhandledrejection', e => store.logError('Promise: ' + ((e.reason && e.reason.message) || e.reason)));

let S = store.load();
const save = () => store.save(S);
S.days[dayKey()] = 1; save();

const data = { words: [], letters: [], topics: [] };
let byId = {};
const ui = { cur: 'home', letter: 0, cat: 'Tümü', q: '', topic: '' };
let T = null;

/* ---------- Hesaplamalar ---------- */
const daily = () => shuffle(data.words.map(w => w.id), seeded(+dayKey().replace(/-/g, ''))).slice(0, 10);
function streak() {
  let n = 0; const d = new Date();
  while (S.days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const ctx = () => ({ S, data, ui, T, byId, daily: daily(), streak: streak() });

/* ---------- Ekran ---------- */
function render() {
  const view = V[ui.cur] || V.home;
  try { $('#view').innerHTML = view(ctx()); }
  catch (e) { store.logError('Ekran çizilemedi (' + ui.cur + '): ' + e.message, e.stack); $('#view').innerHTML = '<div class="card"><p class="err">Bu ekran açılırken bir hata oldu. Ayarlar > Hata bildirimi bölümünden raporu kopyalayıp paylaşın.</p><button class="btn" data-go="home">Ana sayfa</button></div>'; }
  $('#tabs').innerHTML = V.TABS.map(t => `<button data-go="${t[0]}" ${ui.cur === t[0] || (ui.cur === 'test' && t[0] === 'home') ? 'aria-current="page"' : ''}>${V.I[t[2]]}<span>${t[1]}</span></button>`).join('');
  $('#styleChip').textContent = V.STYLES[S.style];
  // Uzun konu/kategori şeridinde seçili düğme görünür alana kaydırılır.
  document.querySelectorAll('.chips [aria-pressed="true"]').forEach(c => { const row = c.parentElement; row.scrollLeft = c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2; });
  diag();
}
function diag() {
  const el = $('#diag'); if (el) el.textContent = speech.diagText();
  const vd = $('#verdict'); if (vd) vd.textContent = speech.verdict();
}
function go(v) {
  ui.cur = v; render(); window.scrollTo(0, 0);
  try { history.replaceState(null, '', '#' + v); } catch (e) { }
}

/* ---------- Test ---------- */
function startTest(mode) {
  const ids = data.words.map(w => w.id), wrong = Object.keys(S.wrong).filter(id => byId[id]);
  let pool;
  if (mode === 'wrong') pool = wrong;
  else {
    const d = daily();
    pool = d.slice(0, 7).concat(wrong.filter(id => !d.includes(id)).slice(0, 3));
    const extra = shuffle(ids.filter(id => !pool.includes(id)));
    while (pool.length < 10 && extra.length) pool.push(extra.pop());
  }
  pool = shuffle(pool).slice(0, 10);
  const types = ['ar', 'listen', 'tr'];
  T = { mode, i: 0, ok: 0, picked: null, qs: pool.map((w, n) => ({ w, t: types[n % 3], o: shuffle([w, ...shuffle(ids.filter(i => i !== w)).slice(0, 3)]) })) };
  go('test');
}
function answer(o) {
  const Q = T.qs[T.i]; T.picked = o;
  if (o === Q.w) { T.ok++; if (S.wrong[Q.w]) { S.wrong[Q.w]--; if (S.wrong[Q.w] <= 0) delete S.wrong[Q.w]; } }
  else S.wrong[Q.w] = 2;
  if (T.i === T.qs.length - 1) S.tests.push({ d: dayKey(), m: T.mode, ok: T.ok, n: T.qs.length });
  save(); render();
}

/* ---------- Diyalog ---------- */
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
const report = () => ['Arapça Öğretmenim hata raporu · sürüm ' + APP_VERSION + ' · ' + new Date().toLocaleString('tr-TR'), '', speech.diagText(), '', 'Hatalar:',
  ...store.errors().map(e => '- ' + e.t + ' [' + e.v + '] ' + e.msg + (e.extra ? ' (' + e.extra + ')' : ''))].join('\n');

/* ---------- Olaylar ---------- */
const actions = {
  testTts() { speech.speak(S.style === 'eg' ? 'أهلاً، إزيّك؟ أنا مدرّس العربي بتاعك.' : S.style === 'lev' ? 'مرحبا، كيفك؟ أنا أستاذ العربي تبعك.' : 'مَرْحَبًا، أَنَا مُعَلِّمُ اللُّغَةِ الْعَرَبِيَّةِ.'); setTimeout(diag, 3300); },
  testMic() { practice('مرحبا', $('#micRes')); },
  installVoice() { speech.openInstall().catch(() => toast('Ses ayarları açılamadı. Telefon Ayarlar > Metin okuma çıkışı bölümüne gidin.')); },
  copyDiag() { copy(speech.diagText(), 'Tanı metni kopyalandı.'); },
  copyReport() { copy(report(), 'Hata raporu kopyalandı.'); },
  clearErr() { store.clearErrors(); render(); },
  styleChip() { const k = Object.keys(V.STYLES); S.style = k[(k.indexOf(S.style) + 1) % k.length]; save(); render(); toast('Konuşma tarzı: ' + V.STYLES[S.style]); },
  bkCopy() { copy(store.exportBackup(S), 'Yedek kopyalandı. Güvenli bir yere yapıştırın.'); },
  bkFile() {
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
  reset() { confirmBox('Öğrenilen kelimeler, test sonuçları ve seri silinsin mi? Ayarlar korunur.', () => { Object.assign(S, { learned: {}, wrong: {}, days: { [dayKey()]: 1 }, tests: [] }); save(); render(); toast('İlerleme sıfırlandı.'); }); }
};

async function practice(target, out) {
  if (!out) return;
  out.innerHTML = '<p class="muted">Mikrofon hazırlanıyor…</p>';
  const r = await speech.listen(() => { out.innerHTML = '<p class="muted">Dinliyorum… şimdi söyleyin.</p>'; });
  out.innerHTML = r.error ? '<p class="muted">' + esc(r.error) + '</p>' : V.scoreHtml(scoreSpeech(target, r.alts));
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.say != null) speech.speak(d.say);
  else if (d.slow != null) speech.speak(d.slow, 0.6);
  else if (d.go) { d.go === 'test' ? startTest(d.mode || 'daily') : go(d.go); }
  else if (d.learn) { if (S.learned[d.learn]) delete S.learned[d.learn]; else S.learned[d.learn] = dayKey(); save(); render(); }
  else if (d.letter != null) { ui.letter = +d.letter; render(); speech.speak(data.letters[ui.letter].name); }
  else if (d.cat) { ui.cat = d.cat; render(); }
  else if (d.topic) { ui.topic = d.topic; render(); }
  else if (d.rec) { const t = data.topics.find(x => x.id === ui.topic) || data.topics[0]; const s = t.items.find(x => x.id === d.rec); if (s) practice(V.say(s, S).ar, document.getElementById('res-' + d.rec)); }
  else if (d.ans != null && T && T.picked == null) answer(d.ans);
  else if (d.next != null) { T.i++; T.picked = null; render(); const Q = T.qs[T.i]; if (Q && Q.t === 'listen') speech.speak(V.say(byId[Q.w], S).ar); }
  else if (d.style) { S.style = d.style; save(); render(); }
  else if (d.gender) { S.gender = d.gender; save(); render(); }
  else if (d.snap != null) { const s = store.snapshots()[+d.snap]; if (s) restoreFrom(store.migrate(s.data), s.d + ' tarihli otomatik yedek'); }
  else if (actions[b.id]) actions[b.id]();
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { ui.q = e.target.value; const pos = e.target.selectionStart; render(); const n = $('#q'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { } }
  else if (e.target.id === 'rate') { S.rate = +e.target.value; $('#rateV').textContent = S.rate.toFixed(2); save(); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'voiceSel') { S.voice = e.target.value; save(); diag(); }
  else if (e.target.id === 'bkPick' && e.target.files[0]) {
    e.target.files[0].text().then(t => { $('#bkText').value = t; actions.bkRestore(); });
  }
});

/* ---------- Başlangıç ---------- */
async function loadData() {
  const get = f => fetch('data/' + f, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(f + ' yüklenemedi (' + r.status + ')'); return r.json(); });
  [data.words, data.letters, data.topics] = await Promise.all([get('words.json'), get('letters.json'), get('topics.json')]);
  byId = Object.fromEntries(data.words.map(w => [w.id, w]));
  ui.topic = data.topics[0] ? data.topics[0].id : '';
}

async function start() {
  window.__appStarted = true;
  $('#splashLogo').innerHTML = V.LOGO(120); $('#topLogo').innerHTML = V.LOGO(34);
  try { await loadData(); }
  catch (e) {
    store.logError('Veri yüklenemedi: ' + e.message);
    $('#view').innerHTML = '<div class="card"><p class="err">Ders içeriği yüklenemedi. İnternet bağlantınızı kontrol edip uygulamayı yeniden açın.</p><p class="muted">' + esc(e.message) + '</p></div>';
    $('#splash').classList.add('hide'); return;
  }
  // Ses listesi gelince ya da bir okuma bitince yalnızca tanı alanı ve ses listesi yenilenir (yazılan metinler silinmez).
  speech.initSpeech(() => S, () => {
    diag();
    const sel = $('#voiceSel');
    if (sel && document.activeElement !== sel) sel.innerHTML = '<option value="">Otomatik</option>' + speech.arVoices().map(v => `<option value="${esc(v.name)}" ${S.voice === v.name ? 'selected' : ''}>${esc(voiceLabel(v))}</option>`).join('');
  });
  const h = location.hash.slice(1);
  ui.cur = V[h] && h !== 'test' && typeof V[h] === 'function' && V.TABS.some(t => t[0] === h) ? h : 'home';
  render();
  setTimeout(() => $('#splash').classList.add('hide'), 900);
  console.info('ARAPCA_BASLADI ' + APP_VERSION + (speech.NATIVE ? ' native' : ' web') + (speech.pluginProblem() ? ' EKLENTI_SORUNU' : ''));
  let inFrame = false; try { inFrame = window.top !== window; } catch (e) { inFrame = true; }
  if (!speech.NATIVE && !inFrame && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
start();
