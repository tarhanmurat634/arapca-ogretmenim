// Yeni sürüm bildirimi (ana sayfada kart).
// Play'den kurulanlar: Google Play'in uygulama içi güncellemesi (AppUpdate eklentisi) — indirme ve kurulum Play üzerinden.
// Test APK'sı kurulanlar: GitHub'daki son yayın (api.github.com) okunur; "Güncelle" test APK'sını tarayıcıda indirir.
// Kişisel bilgi gönderilmez; yalnızca herkese açık yayın bilgisi okunur. Günde en çok bir kez sorulur.
import { APP_VERSION } from './version.js';
import { NATIVE, plugin } from './speech.js';
import { logError } from './state.js';

const REPO = 'tarhanmurat634/arapca-ogretmenim';
const KEY = 'ao.guncel', ATLA = 'ao.guncelAtla', GUN = 24 * 3600 * 1000;

/** '2.46.10' > '2.46.9' gibi sürüm karşılaştırması. */
export function yeniMi(a, b) {
  const x = String(a).replace(/^v/, '').split('.').map(Number), y = String(b).replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; }
  return false;
}
/** GitHub yayın bilgisinden {yeni, link}; test APK'sı yoksa ya da eski sürümse null. */
export function yayindan(rel, simdiki = APP_VERSION) {
  if (!rel || rel.draft || rel.prerelease || !rel.tag_name) return null;
  const yeni = rel.tag_name.replace(/^v/, '');
  const apk = (rel.assets || []).find(a => /-test\.apk$/.test(a.name));
  return apk && yeniMi(yeni, simdiki) ? { tur: 'apk', yeni, link: apk.browser_download_url } : null;
}
const oku = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
const yaz = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { } };

/** testApk: test APK'sı mı (deneme.json). Sonuç: {tur:'play'|'apk', yeni, link?} ya da null. */
export async function kontrol(testApk, zorla = false) {
  if (!NATIVE) return null;
  const eski = oku();
  if (!zorla && eski && eski.v === APP_VERSION && Date.now() - eski.t < GUN) return eski.g;   // güncellenince (sürüm değişince) yeniden sorulur
  let g = null;
  try {
    if (testApk) {
      const r = await Promise.race([fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } }), new Promise((_, no) => setTimeout(() => no(new Error('zaman aşımı')), 10000))]);
      if (r.ok) g = yayindan(await r.json());
    } else {
      const AU = plugin('AppUpdate');
      const i = AU && await AU.getAppUpdateInfo();
      if (i && i.updateAvailability === 2) g = { tur: 'play', yeni: i.availableVersionName || '' };
    }
  } catch (e) { logError('Sürüm kontrolü: ' + (e && e.message)); return eski && eski.v === APP_VERSION ? eski.g : null; }
  yaz({ t: Date.now(), v: APP_VERSION, g });
  return g;
}
/** Kart gösterilsin mi ("Sonra" denen sürüm bir daha gösterilmez). */
export const goster = g => !!g && (() => { try { return localStorage.getItem(ATLA) !== (g.yeni || 'play'); } catch (e) { return true; } })();
export function sonra(g) { try { localStorage.setItem(ATLA, g.yeni || 'play'); } catch (e) { } }
/** Play: uygulama içinden güncelle (olmazsa mağaza sayfası). APK için bağlantı kartta açılır. */
export async function playGuncelle() {
  const AU = plugin('AppUpdate'); if (!AU) return;
  try { await AU.performImmediateUpdate(); } catch (e) { try { await AU.openAppStore(); } catch (e2) { logError('Güncelleme açılamadı: ' + (e2 && e2.message)); } }
}
