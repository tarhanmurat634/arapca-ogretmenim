import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as SP from '../www/js/speech.js';
import * as V from '../www/js/views.js';

const oku = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('ses motoru durumu: Samsung seçili ise "baska", Google seçili ise "google", Google yoksa "googleyok"', () => {
  assert.equal(SP.motorDurumu({ motor: 'com.samsung.SMT', google: true }), 'baska');
  assert.equal(SP.motorDurumu({ motor: 'com.google.android.tts', google: true }), 'google');
  assert.equal(SP.motorDurumu({ motor: 'com.samsung.SMT', google: false }), 'googleyok');
  assert.equal(SP.motorDurumu({ motor: '', google: true }), '');
  assert.equal(SP.motorDurumu(null), '');
  assert.equal(SP.motorAdi({ motor: 'com.samsung.SMT' }), 'Samsung');
});

test('Arapça ses kartı: Samsung motorunda 2 adım (önce motor), Google yoksa Play Store, Google seçiliyse yalnızca yükle', () => {
  const s = V.sesKarti({ motor: 'com.samsung.SMT', google: true });
  assert.match(s, /2 adım/); assert.match(s, /Samsung/); assert.match(s, /id="sesAyar"/); assert.match(s, /id="installVoice"/);
  assert.match(s, /Tercih edilen motor/); assert.match(s, /çarka değil/);
  assert.ok(s.indexOf('sesAyar') < s.indexOf('installVoice'), 'önce motor, sonra indirme');
  const y = V.sesKarti({ motor: 'com.samsung.SMT', google: false });
  assert.match(y, /id="sesMagaza"/); assert.match(y, /Sponsorlu/); assert.doesNotMatch(y, /id="installVoice"/);
  const g = V.sesKarti({ motor: 'com.google.android.tts', google: true });
  assert.match(g, /id="installVoice"/); assert.doesNotMatch(g, /id="sesAyar"/);
  assert.match(V.sesKarti(null), /id="installVoice"/, 'motor bilinmiyorsa eski kart');
});

test('mikrofon ve ses hataları Türkçe; "No match" hata kaydına yazılmaz', () => {
  assert.match(SP.micHata('No match'), /anlayamadım/);
  assert.match(SP.micHata('No speech input'), /Ses duyulmadı/);
  assert.match(SP.micHata('Network error'), /internet/);
  assert.match(SP.micHata('RecognitionService busy'), /meşgul/);
  assert.match(SP.micHata('Insufficient permissions'), /izni/);
  assert.match(SP.micHata('garip'), /^Mikrofon: garip/);
  assert.equal(SP.micOlagan('No match'), true); assert.equal(SP.micOlagan('Network error'), false);
  assert.match(SP.sesHata('Failed to read text.'), /Kelime okunamadı/);
  assert.doesNotMatch(SP.sesHata('Failed to read text.'), /Failed/);
});

test('ilk okuma hatasında bir kez tekrar denenir; yerel eklenti kayıtlı', () => {
  const sp = oku('www/js/speech.js');
  assert.match(sp, /tekrar = true; .*setTimeout\(oku, 700\)/);
  assert.match(oku('android/app/src/main/java/com/arapcaogretmenim/app/MainActivity.java'), /registerPlugin\(SesPlugin\.class\)/);
  const j = oku('android/app/src/main/java/com/arapcaogretmenim/app/SesPlugin.java');
  assert.match(j, /@CapacitorPlugin\(name = "AoSes"\)/); assert.match(j, /setPackage\(GOOGLE\)/); assert.match(j, /TTS_SETTINGS/);
});

test('motor değişince yeniden başlatma kartı; "not supported" Türkçe', () => {
  const k = V.sesKarti({ motor: 'com.google.android.tts', google: true }, true);
  assert.match(k, /id="sesYeniden"/); assert.match(k, /silinmez/);
  assert.match(V.sesKarti({ motor: 'com.samsung.SMT', google: true }, true), /2 adım/, 'motor hâlâ Samsung ise adımlar');
  assert.match(V.sesKarti({ motor: 'com.samsung.SMT', google: true }), /id="sesYeniden"/, 'adım kartında da yeniden başlat bağlantısı');
  assert.match(SP.sesHata('This language is not supported.'), /Arapça okumuyor/);
  assert.equal(SP.motorDegisti(), false);
  const j = readFileSync(new URL('../android/app/src/main/java/com/arapcaogretmenim/app/SesPlugin.java', import.meta.url), 'utf8');
  assert.match(j, /public void yenidenBaslat/); assert.match(j, /postDelayed\([\s\S]*1500\)/);
});
