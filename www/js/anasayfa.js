/* Düzenlenebilir ana sayfa (yalnızca Deneme uygulaması).
 *
 * Her bölümün ve kısayolun HİÇ DEĞİŞMEYEN bir kimliği var: bölümler "b:...", kısayollar "k:<sayfa>".
 * Telefonda iki liste saklanır: S.ana.on (ana sayfadakiler, sırasıyla) ve S.ana.off (kaldırılanlar).
 * Güncellemede:
 *   - on'daki yerler aynen korunur, off'takiler geri gelmez;
 *   - VARSAYILAN'da olup iki listede de olmayan kimlik yenidir: on'un sonuna eklenir ve "Yeni" etiketi alır;
 *   - uygulamadan çıkarılmış (artık tanınmayan) kimlikler iki listeden de sessizce silinir.
 * Kimlikleri ASLA yeniden adlandırmayın; bir özelliği kaldırırsanız kimliğini BOLUM/KISAYOL'dan silmeniz yeter.
 */

/** Bölümler: kimlik → [başlık, açıklama]. "kilit": kaldırılamaz (yalnızca taşınır). */
export const BOLUM = {
  'b:vakit': ['🕌 Namaz vakitleri ve saat', 'Sayaç, vakitler, tarih ve hava'],
  'b:kisasure': ['📖 Kısa sureler', 'Fâtiha ve kısa sureler şeridi'],
  'b:uyari': ['🔔 Uyarılar ve karşılama', 'Yedek hatırlatması gibi önemli notlar; gerektiğinde görünür', 'kilit'],
  'b:selam': ['👋 Merhaba ve tarih', 'Adınızla selam ve bugünün tarihi'],
  'b:bul': ['🔍 Uygulamada ara', 'Arama kutusu'],
  'b:hero': ['🔥 Seri, puan, kelime', 'Gün serisi, toplam puan, öğrenilen kelime'],
  'b:hedef': ['🎯 Günlük ve haftalık hedef', 'Hedef çubuğu ve bu haftanın günleri'],
  'b:hafta': ['📊 Son 7 gün', 'Haftalık özet'],
  'b:anla': ['🕌 Namazda ne kadar anlıyorsunuz?', 'Namaz anlama kartı'],
  'b:calis': ['📚 Sıradaki ders ve günlük test', 'Sıradaki ders, günlük test, bugünün tekrarı'],
  'b:gunkel': ['📝 Günün kelimeleri', 'Her gün yeni kelimeler'],
};

/** Ana sayfaya eklenebilecek kısayollar: kimlik → [simge, ad]. Uzun basınca "Ana ekrana ekle" bunlarda çıkar. */
export const KISAYOL = {
  'k:alistirma': ['✏️', 'Alıştırma yap'], 'k:cevir': ['🔁', 'Türkçe yaz, Arapçasını bul'], 'k:rapor': ['📅', 'Rapor, rozet ve takvim'],
  'k:kuran': ['📖', "Kur'an"], 'k:sureler': ['📖', 'Sureler'], 'k:hatim': ['📗', 'Hatim planı'], 'k:kuranoku': ['🔤', "Kur'an okumaya başlangıç"],
  'k:dersler': ['📘', 'Dersler'], 'k:kelimeler': ['📒', 'Sözlük'], 'k:harfler': ['🔠', 'Harfler'], 'k:cumleler': ['💬', 'Konuşma'], 'k:dilbilgisi': ['🧩', 'Dilbilgisi'],
  'k:vakit': ['🕌', 'Namaz vakitleri'], 'k:kible': ['🧭', 'Kıble yönü'], 'k:namaz': ['🧎', 'Namaz nasıl kılınır?'], 'k:anlam': ['💬', 'Namazda ne diyorum?'],
  'k:muezzin': ['📢', 'Müezzinlik'], 'k:kaza': ['📋', 'Kaza takibi'], 'k:dualar': ['🤲', 'Dualar'], 'k:zikir': ['📿', 'Zikirmatik'],
  'k:esma': ['✨', 'Esmâ-ül Hüsnâ'], 'k:hadis': ['📜', 'Kırk Hadis'], 'k:imsakiye': ['🌙', 'İmsakiye'], 'k:umre': ['🕋', 'Umre ve Hac'],
  'k:zekat': ['💰', 'Zekât ve fitre'], 'k:dini': ['🌙', 'Dini eğitim'], 'k:etkinlik': ['🎨', 'El işi ve etkinlik'], 'k:hatirlat': ['⏰', 'Hatırlatmalar ve alarmlar'],
  'k:rehber': ['🧭', 'Rehber'],
};

/** Bugünkü ana sayfanın sırası (mevcut kullanıcılar ilk açılışta tam bunu görür). */
export const VARSAYILAN = ['b:vakit', 'b:kisasure', 'b:uyari', 'b:selam', 'b:bul', 'b:hero', 'b:hedef', 'b:hafta', 'b:anla', 'b:calis',
  'k:alistirma', 'k:cevir', 'k:rapor', 'b:gunkel'];

export const tanimli = id => !!(BOLUM[id] || KISAYOL[id]);
export const kilitli = id => !!(BOLUM[id] && BOLUM[id][2] === 'kilit');
export const kisayolMu = id => id.startsWith('k:') && !!KISAYOL[id];
export const ad = id => BOLUM[id] ? BOLUM[id][0] : KISAYOL[id] ? KISAYOL[id][0] + ' ' + KISAYOL[id][1] : id;
export const sayfaKimligi = sayfa => KISAYOL['k:' + sayfa] ? 'k:' + sayfa : null;

const tekil = a => [...new Set(a)];

/**
 * Saklanan düzeni bugünkü uygulamayla birleştirir. Saf fonksiyon: girdiyi değiştirmez.
 * @param {{on?:string[], off?:string[], yeni?:string[]}|undefined} k  telefonda saklanan
 * @returns {{on:string[], off:string[], yeni:string[], degisti:boolean}}
 */
export function birlestir(k, varsayilan = VARSAYILAN) {
  if (!k || !Array.isArray(k.on)) return { on: varsayilan.filter(tanimli), off: [], yeni: [], degisti: true };
  let on = tekil(k.on.filter(x => typeof x === 'string' && tanimli(x)));
  const off = tekil((k.off || []).filter(x => typeof x === 'string' && tanimli(x) && !on.includes(x)));
  const yeniGelen = varsayilan.filter(x => tanimli(x) && !on.includes(x) && !off.includes(x));
  on = [...on, ...yeniGelen];
  // Kilitli bölüm (uyarılar) her zaman ana sayfada kalır.
  for (const x of varsayilan) if (kilitli(x) && !on.includes(x)) on.unshift(x);
  const off2 = off.filter(x => !kilitli(x));
  // En az bir kısayol kalsın (ör. tek kısayolu uygulamadan kaldırdıysak).
  if (!on.some(kisayolMu)) { const ilk = varsayilan.find(kisayolMu) || 'k:alistirma'; on.push(ilk); const i = off2.indexOf(ilk); if (i >= 0) off2.splice(i, 1); }
  const yeni = tekil([...(k.yeni || []), ...yeniGelen]).filter(x => on.includes(x));
  const degisti = JSON.stringify([on, off2, yeni]) !== JSON.stringify([k.on, k.off || [], k.yeni || []]);
  return { on, off: off2, yeni, degisti };
}

/** Taslak üzerindeki işlemler (düzenleme ekranı). Her biri yeni taslak döner; olmayacaksa hata metni ile aynı taslağı. */
export function tasi(t, id, yon) {
  const on = [...t.on], i = on.indexOf(id), j = i + yon;
  if (i < 0 || j < 0 || j >= on.length) return t;
  [on[i], on[j]] = [on[j], on[i]]; return { ...t, on };
}
export function sirala(t, yeniSira) {
  if (yeniSira.length !== t.on.length || yeniSira.some(x => !t.on.includes(x))) return t;
  return { ...t, on: [...yeniSira] };
}
export function kaldir(t, id) {
  if (kilitli(id)) return { ...t, hata: 'Bu bölüm kaldırılamaz; gerektiğinde önemli uyarıları gösterir.' };
  if (kisayolMu(id) && t.on.filter(kisayolMu).length <= 1) return { ...t, hata: 'En az bir kısayol ana sayfada kalmalı.' };
  if (!t.on.includes(id)) return t;
  return { on: t.on.filter(x => x !== id), off: tekil([id, ...t.off]), yeni: t.yeni.filter(x => x !== id) };
}
export function ekle(t, id) {
  if (!tanimli(id) || t.on.includes(id)) return t;
  return { on: [...t.on, id], off: t.off.filter(x => x !== id), yeni: t.yeni };
}
export const varsayilanaDon = () => ({ on: VARSAYILAN.filter(tanimli), off: [], yeni: [] });
/** Eklenebilecekler: önce kaldırılan bölümler/kısayollar, sonra hiç eklenmemiş kısayollar. */
export const eklenebilir = t => ({ kaldirilan: t.off.filter(tanimli), kisayol: Object.keys(KISAYOL).filter(x => !t.on.includes(x) && !t.off.includes(x)) });
