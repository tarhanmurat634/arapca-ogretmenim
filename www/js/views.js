// Ekranlar. Her fonksiyon HTML metni döndürür; olaylar main.js'te tek yerden yönetilir.
// Veri dosyalarından gelen metinler her zaman esc() ile yazılır.

import { esc, normAr } from './util.js';
import { arVoices, verdict, NATIVE, voiceLabel } from './speech.js';
import { APP_VERSION } from './version.js';
import { errors, snapshots } from './state.js';

export const STYLES = { fasih: 'Fasih', eg: 'Mısır', lev: 'Şam' };
const NOJOIN = 'اددذرزو';

export const I = {
  spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  mic: '<svg width="18" height="18" style="vertical-align:-3px;margin-right:6px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  chk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/></svg>',
  abc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 18c3 0 4-2 4-5V6M12 12c0 4 1 6 4 6s4-2 4-6M16 6v2"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  cog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>'
};
export const LOGO = n => `<svg width="${n}" height="${n}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#075B46" stroke="#D6AE55" stroke-width="3"/><path d="M50 74C40 67 28 66 18 69V44c10-3 22-2 32 5 10-7 22-8 32-5v25c-10-3-22-2-32 5z" fill="#F7F4EA"/><path d="M50 49v25" stroke="#D6AE55" stroke-width="3"/><path d="M50 74C40 67 28 66 18 69" fill="none" stroke="#D6AE55" stroke-width="3"/><path d="M50 74c10-7 22-8 32-5" fill="none" stroke="#D6AE55" stroke-width="3"/><path d="M34 14h32a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8H55l-5 7-5-7H34a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8z" fill="#D6AE55"/><text x="50" y="37" text-anchor="middle" font-size="22" font-family="Noto Naskh Arabic,serif" font-weight="700" fill="#075B46">ع</text></svg>`;
export const TABS = [['home', 'Ana sayfa', 'home'], ['harfler', 'Harfler', 'abc'], ['kelimeler', 'Kelimeler', 'book'], ['cumleler', 'Cümleler', 'chat'], ['ayarlar', 'Ayarlar', 'cog']];

/** Seçili konuşma tarzındaki Arapça metin ve okunuş. */
export const say = (item, S) => item[S.style] || item.fasih;

const wordRow = (w, S) => {
  const t = say(w, S), on = !!S.learned[w.id];
  return `<div class="card word row"><div class="grow"><div class="ar">${esc(t.ar)}</div><div class="tl">${esc(t.tl)}</div><div class="tr">${esc(w.tr)}</div></div>`
    + `<button class="ib ghost" data-say="${esc(t.ar)}" aria-label="Dinle">${I.spk}</button>`
    + `<button class="ib ${on ? 'on' : 'ghost'}" data-learn="${esc(w.id)}" aria-label="Öğrendim" aria-pressed="${on}">${I.chk}</button></div>`;
};

export function home(c) {
  const { S, daily, byId } = c;
  const learned = Object.keys(S.learned).length, wc = Object.keys(S.wrong).length;
  const d = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  return `<h1>Bugün, ${esc(d)}</h1>
  <div class="hero"><div><b>${c.streak}</b><span>gün seri</span></div><div><b>${learned}</b><span>öğrenilen kelime</span></div><div><b>${daily.filter(id => S.learned[id]).length}/10</b><span>bugünün kelimeleri</span></div></div>
  <div class="btns"><button class="btn gold big" data-go="test" data-mode="daily">Günlük test<small>10 soru: anlam, dinleme ve yazılış</small></button>
  <button class="btn alt big" data-go="test" data-mode="wrong" ${wc ? '' : 'disabled'}>Yanlışları tekrar et<small>${wc ? wc + ' kelime bekliyor' : 'Şu an tekrar edilecek kelime yok'}</small></button></div>
  <h2>Günün 10 kelimesi (${STYLES[S.style]})</h2>${daily.map(id => byId[id]).filter(Boolean).map(w => wordRow(w, S)).join('')}`;
}

export function harfler(c) {
  const L = c.data.letters[c.ui.letter], h = L.ch, j = !NOJOIN.includes(h);
  const forms = [['Tek', h], ['Başta', j ? h + 'ـ' : h], ['Ortada', j ? 'ـ' + h + 'ـ' : 'ـ' + h], ['Sonda', 'ـ' + h]];
  return `<h1>${c.data.letters.length} harf</h1><div class="card"><div class="lbig"><div class="glyph ar">${esc(h)}</div><div><div style="font-size:22px;font-weight:800">${esc(L.tr)} <span class="ar" style="font-weight:600">${esc(L.name)}</span></div><div class="muted">${esc(L.sound)}</div>
  <div class="btns"><button class="btn" data-say="${esc(L.name)}">Harfi dinle</button></div></div></div>
  <div class="forms">${forms.map(f => `<div><div class="ar">${esc(f[1])}</div><small>${f[0]}</small></div>`).join('')}</div>
  <div class="row" style="margin-top:12px"><div class="grow"><span class="ar" style="font-size:28px">${esc(L.ex.ar)}</span> <span class="tl">${esc(L.ex.tl)}</span> · <b>${esc(L.ex.tr)}</b></div><button class="ib" data-say="${esc(L.ex.ar)}" aria-label="Örneği dinle">${I.spk}</button></div></div>
  <div class="letters" dir="rtl">${c.data.letters.map((l, i) => `<button class="ar" data-letter="${i}" aria-pressed="${i === c.ui.letter}" aria-label="${esc(l.tr)}">${esc(l.ch)}</button>`).join('')}</div>`;
}

export function kelimeler(c) {
  const { S, ui } = c, words = c.data.words;
  const cats = ['Tümü', ...new Set(words.map(w => w.cat))];
  const ql = ui.q.toLocaleLowerCase('tr'), nq = normAr(ui.q).join('');
  const list = words.filter(w => (ui.cat === 'Tümü' || w.cat === ui.cat) && (!ui.q
    || w.tr.toLocaleLowerCase('tr').includes(ql)
    || (nq && normAr(w.fasih.ar + ' ' + w.eg.ar + ' ' + w.lev.ar).join(' ').includes(nq))
    || [w.fasih.tl, w.eg.tl, w.lev.tl].some(t => t.toLowerCase().includes(ql))));
  return `<h1>Sözlük</h1><input type="search" id="q" placeholder="Türkçe ya da Arapça ara" value="${esc(ui.q)}" aria-label="Ara">
  <div class="chips" style="margin-top:10px">${cats.map(x => `<button data-cat="${esc(x)}" aria-pressed="${x === ui.cat}">${esc(x)}</button>`).join('')}</div>
  ${list.length ? list.map(w => wordRow(w, S)).join('') : '<p class="muted">Sonuç bulunamadı.</p>'}`;
}

export function cumleler(c) {
  const { S, ui } = c, t = c.data.topics.find(x => x.id === ui.topic) || c.data.topics[0];
  return `<h1>Konuşma pratiği</h1><p class="muted" style="margin-top:-6px">Dinleyin, sonra mikrofona basıp söyleyin. Hangi kelimelerin anlaşıldığını görürsünüz.</p>
  <div class="chips">${c.data.topics.map(x => `<button data-topic="${esc(x.id)}" aria-pressed="${x.id === t.id}">${esc(x.title)}</button>`).join('')}</div>
  ${t.items.map(s => { const v = say(s, S); return `<div class="card sent"><div class="ar">${esc(v.ar)}</div><div class="tl">${esc(v.tl)}</div><div class="tr">${esc(s.tr)}</div>
  <div class="btns"><button class="ib" data-say="${esc(v.ar)}" aria-label="Dinle">${I.spk}</button><button class="btn alt" data-slow="${esc(v.ar)}">Yavaş dinle</button><button class="btn" data-rec="${esc(s.id)}">${I.mic}Söyle</button></div><div class="res" id="res-${esc(s.id)}"></div></div>`; }).join('')}`;
}

export function scoreHtml(r) {
  const bad = r.words.filter(x => !x.ok).map(x => x.w);
  return `<div class="ar">${r.words.map(x => `<span class="${x.ok ? 'w-ok' : 'w-bad'}">${esc(x.w)}</span>`).join(' ')}</div>
  <p><b>${r.pct}%</b> doğru. ${r.pct === 100 ? 'Harika, bütün kelimeler anlaşıldı!' : bad.length ? 'Şu kelimeleri tekrar dinleyip deneyin: <span class="ar">' + bad.map(esc).join('، ') + '</span>' : ''}</p>
  <p class="muted">Duyulan: <span class="ar">${esc(r.heard)}</span></p>`;
}

export function test(c) {
  const { S, T, byId } = c;
  if (!T) return '<p>Test bulunamadı.</p>';
  if (T.i >= T.qs.length) {
    const n = T.ok;
    return `<h1>Test bitti</h1><div class="card q"><div style="font-size:52px;font-weight:800;color:var(--g)">${n}/${T.qs.length}</div><p>${n === T.qs.length ? 'Mükemmel!' : n >= 7 ? 'Çok iyi gidiyorsunuz.' : 'Yanlışlar tekrar listesine eklendi.'}</p><div class="btns" style="justify-content:center"><button class="btn" data-go="home">Ana sayfa</button>${Object.keys(S.wrong).length ? '<button class="btn alt" data-go="test" data-mode="wrong">Yanlışları tekrar et</button>' : ''}</div></div>`;
  }
  const Q = T.qs[T.i], w = byId[Q.w], v = say(w, S);
  const prompt = Q.t === 'ar' ? `<div class="ar">${esc(v.ar)}</div><div class="tl">${esc(v.tl)}</div><p class="muted">Anlamı nedir?</p>`
    : Q.t === 'listen' ? `<button class="ib" style="width:84px;height:84px;margin:10px auto" data-say="${esc(v.ar)}" aria-label="Dinle">${I.spk}</button><p class="muted">Dinleyin. Duyduğunuz kelimenin anlamı nedir?</p>`
      : `<div style="font-size:30px;font-weight:800">${esc(w.tr)}</div><p class="muted">Arapçası hangisi?</p>`;
  const cls = o => T.picked == null ? '' : o === Q.w ? 'ok' : o === T.picked ? 'bad' : '';
  return `<h1>${T.mode === 'wrong' ? 'Tekrar testi' : 'Günlük test'}</h1><div class="muted">Soru ${T.i + 1} / ${T.qs.length} · ${T.ok} doğru</div><div class="bar"><i style="width:${T.i / T.qs.length * 100}%"></i></div>
  <div class="card q">${prompt}<div class="opts">${Q.o.map(o => `<button data-ans="${esc(o)}" ${T.picked != null ? 'disabled' : ''} class="${cls(o)}">${Q.t === 'tr' ? `<span class="ar" style="font-size:24px">${esc(say(byId[o], S).ar)}</span>` : esc(byId[o].tr)}</button>`).join('')}</div>
  ${T.picked != null ? '<div class="btns" style="justify-content:center"><button class="btn" data-next>Devam</button></div>' : ''}</div>`;
}

export function ayarlar(c) {
  const { S } = c, ar = arVoices(), errs = errors(), snaps = snapshots();
  return `<h1>Ayarlar</h1>
  <h2>Konuşma tarzı</h2><div class="seg">${Object.entries(STYLES).map(([k, v]) => `<button data-style="${k}" aria-pressed="${S.style === k}">${v}</button>`).join('')}</div>
  <p class="muted">Fasih: standart Arapça. Mısır ve Şam: günlük konuşma dili.</p>
  <h2>Ses</h2><div class="seg"><button data-gender="f" aria-pressed="${S.gender === 'f'}">Kadın</button><button data-gender="m" aria-pressed="${S.gender === 'm'}">Erkek</button></div>
  <p class="muted">Cihazda kadın ve erkek Arapça ses ayrı ayrı yoksa ses tonu yaklaşık olarak ayarlanır.</p>
  <label for="voiceSel" class="muted">Belirli bir ses seç</label>
  <select id="voiceSel"><option value="">Otomatik</option>${ar.map(v => `<option value="${esc(v.name)}" ${S.voice === v.name ? 'selected' : ''}>${esc(voiceLabel(v))}</option>`).join('')}</select>
  <label for="rate" class="muted" style="display:block;margin-top:12px">Okuma hızı: <b id="rateV">${S.rate.toFixed(2)}</b></label>
  <input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="${S.rate}">

  <h2>Cihaz testi</h2><div class="card"><div class="btns" style="margin-top:0"><button class="btn" id="testTts">Sesi test et</button><button class="btn alt" id="testMic">Mikrofonu test et</button><button class="btn alt" id="copyDiag">Tanıyı kopyala</button>${NATIVE ? '<button class="btn alt" id="installVoice">Arapça ses verisini yükle</button>' : ''}</div>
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

  <h2>İlerleme</h2><button class="btn alt" id="reset">İlerlemeyi sıfırla</button>
  <p class="muted" style="margin-top:24px">Arapça Öğretmenim · sürüm ${esc(APP_VERSION)}${NATIVE ? ' · Android' : ' · web'}</p>`;
}
