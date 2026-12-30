// Kısa kılavuz (yalnızca Deneme uygulaması): ana sayfadaki önemli yerleri sırayla gösteren tur.
// Her adımda ilgili yer çerçevelenir, altında ya da üstünde kısa açıklama çıkar. Bulunamayan adım atlanır.
export const ADIMLAR = [
  ['.hv', '🕌 Ezan vakti', 'Sıradaki vakte kalan süre. Dokununca bütün vakitler, kerahat vakitleri ve vakit bildirimi açılır.'],
  ['.ksr', '📖 Kısa sureler', 'Namazda en çok okunan sureler. Yana kaydırın, dokunduğunuz sure açılır.'],
  ['.bul', '🔍 Arama', 'Uygulamadaki her şeyi buradan arayabilirsiniz: bir sure, bir dua, bir kelime…'],
  ['nav button:nth-child(2)', '📚 Dersler', 'Konuşarak Arapça dersleri. Kaldığınız yerden devam edersiniz.'],
  ['nav button:nth-child(3)', '✏️ Pratik', 'Kelime alıştırmaları, oyunlar ve yaz-boz tahtası.'],
  ['nav button:nth-child(4)', '🔁 Çevir', 'Türkçe yazın, Arapçasını görün ve dinleyin.'],
  ['nav button:nth-child(5)', '🧭 Rehber', 'Namaz, Kur’an, dualar, zikirmatik, kıble, imsakiye ve daha fazlası.'],
  ['#gear', '⚙️ Ayarlar', 'Yazı boyutu, hedefler, yedekleme ve Destek. Bu kılavuzu buradan tekrar açabilirsiniz.'],
];

/** Görünür adımlar: sayfada bulunan ve boyutu olan öğeler. */
export const gorunen = (doc = document) => ADIMLAR.filter(([s]) => { const el = doc.querySelector(s); return el && el.getBoundingClientRect().width > 0; });

let kat = null;
export const acik = () => !!kat;
export function kapat() { if (kat) { kat.remove(); kat = null; } }

/** Turu başlatır. bitince(): tur kapanınca çağrılır. */
export function baslat(bitince) {
  kapat();
  const L = gorunen(); if (!L.length) return;
  let i = 0;
  kat = document.createElement('div'); kat.className = 'klv'; kat.setAttribute('role', 'dialog'); kat.setAttribute('aria-modal', 'true');
  document.body.appendChild(kat);
  const bit = () => { kapat(); bitince && bitince(); };
  const goster = () => {
    const [sel, bas, metin] = L[i], el = document.querySelector(sel);
    if (!el) { if (++i < L.length) goster(); else bit(); return; }
    if (!sel.startsWith('nav') && sel !== '#gear') el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect(), p = 6, alt = r.top + r.height / 2 < window.innerHeight / 2;
    kat.innerHTML = `<div class="klvh" style="top:${r.top - p}px;left:${r.left - p}px;width:${r.width + 2 * p}px;height:${r.height + 2 * p}px"></div>
      <div class="klvb card" style="${alt ? `top:${Math.min(r.bottom + 14, window.innerHeight - 220)}px` : `bottom:${Math.max(window.innerHeight - r.top + 14, 12)}px`}">
        <b>${bas}</b><p style="margin:6px 0 10px">${metin}</p>
        <div class="row"><small class="muted grow">${i + 1} / ${L.length}</small><button class="btn alt" data-klv="gec">Geç</button><button class="btn gold" data-klv="ileri">${i === L.length - 1 ? 'Bitir' : 'İleri ›'}</button></div></div>`;
  };
  kat.addEventListener('click', e => {
    e.stopPropagation(); const b = e.target.closest('[data-klv]');
    if (!b) return;
    if (b.dataset.klv === 'gec') bit(); else if (++i < L.length) goster(); else bit();
  });
  goster();
}
