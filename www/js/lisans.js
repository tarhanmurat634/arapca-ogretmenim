// Lisanslar ve kaynaklar: uygulamada kullanılan açık kaynak yazılımlar, yazı tipleri ve içerik kaynakları.
// tests/lisans.test.js package.json'daki her bağımlılığın burada olduğunu ve sürümlerin tuttuğunu denetler.

export const COPYRIGHT = '© 2026 Arapça Öğretmenim. Tüm hakları saklıdır.';

/** Yazılım kütüphaneleri: [paket, sürüm, lisans, telif sahibi, adres] */
export const LIBS = [
  ['@capacitor/core', '8.6.3', 'MIT', 'Drifty Co. (Ionic)', 'https://github.com/ionic-team/capacitor'],
  ['@capacitor/android', '8.6.3', 'MIT', 'Drifty Co. (Ionic)', 'https://github.com/ionic-team/capacitor'],
  ['@capacitor/filesystem', '8.1.6', 'MIT', 'Ionic', 'https://github.com/ionic-team/capacitor-filesystem'],
  ['@capacitor/local-notifications', '8.3.1', 'MIT', 'Ionic', 'https://github.com/ionic-team/capacitor-local-notifications'],
  ['@capacitor/share', '8.0.3', 'MIT', 'Ionic', 'https://github.com/ionic-team/capacitor-plugins'],
  ['@capawesome/capacitor-app-update', '8.1.1', 'MIT', 'Robin Genz (Capawesome)', 'https://github.com/capawesome-team/capacitor-plugins'],
  ['@capacitor-community/speech-recognition', '8.0.0', 'MIT', 'Capacitor Community', 'https://github.com/capacitor-community/speech-recognition'],
  ['@capacitor-community/text-to-speech', '8.0.2', 'MIT', 'Robin Genz', 'https://github.com/capacitor-community/text-to-speech'],
  ['@capacitor-mlkit/translation', '8.2.2', 'Apache-2.0', 'Robin Genz (Capawesome)', 'https://github.com/capawesome-team/capacitor-mlkit'],
  ['adhan', '4.4.6', 'MIT', 'Batoul Apps', 'https://github.com/batoulapps/adhan-js'],
];
/** Telefonun ve Google'ın bileşenleri (pakete Android derlemesiyle girer). */
export const PLATFORM = [
  ['AndroidX kütüphaneleri', 'Apache-2.0', 'The Android Open Source Project', 'https://developer.android.com/jetpack/androidx'],
  ['Google ML Kit Çeviri', 'Google API Hizmet Şartları', 'Google LLC', 'https://developers.google.com/ml-kit/terms'],
];
/** Yazı tipleri: [ad, paket, lisans, telif] */
export const FONTS = [
  ['Figtree', '@fontsource/figtree', 'SIL OFL 1.1', 'Copyright 2022 The Figtree Project Authors'],
  ['Noto Naskh Arabic', '@fontsource/noto-naskh-arabic', 'SIL OFL 1.1', 'Copyright 2022 The Noto Project Authors'],
  ['Amiri Quran', '@fontsource/amiri-quran', 'SIL OFL 1.1', 'Copyright 2010-2022 The Amiri Project Authors'],
];
/** İçerik kaynakları */
export const CONTENT = [
  { t: "Kur'an metni", d: "Kral Fahd Kur'an Basım Kompleksi, Osmanlı hattı. quran-json paketinden (Risan Bagja Pradana; metin The Noble Qur'an Encyclopedia, quranenc.com) birebir alınmıştır.", l: 'CC BY 4.0', u: 'https://github.com/risan/quran-json', pkg: 'quran-json' },
  { t: "Kırk Hadis (İmam Nevevî): Arapça metin ve Türkçe çeviri", d: 'hadith-api (fawazahmed0) veri setinden birebir alınmıştır. Türkçe çeviri hoca kontrolü aşamasındadır.', l: 'Unlicense (kamu malı)', u: 'https://github.com/fawazahmed0/hadith-api' },
  { t: 'Namaz vakti hesabı', d: 'adhan kütüphanesiyle, Diyanet yöntemine göre telefonda hesaplanır.', l: 'MIT' },
  { t: 'Okunuşlar, kelime anlamları, dersler, diyaloglar ve hikâyeler', d: 'Arapça Öğretmenim tarafından hazırlanmıştır. Sure ve dualardaki kelime anlamları meal değildir.', l: 'Tüm hakları saklıdır' },
  { t: 'Hava durumu', d: 'Ana sayfadaki hava durumu çizimi için seçili şehrin merkezindeki anlık hava Open-Meteo.com’dan alınır.', l: 'CC BY 4.0', u: 'https://open-meteo.com' },
  { t: 'Kelime resimleri', d: 'Telefonun kendi emoji yazı tipiyle gösterilir.', l: '' },
];
export const HAFIZ = { t: 'Hafız sesi (yalnızca test sürümü)', d: "Mahir el-Muaykılî ve Muhammed Sıddîk el-Minşâvî (mürettel ve muallim) okuyuşları everyayah.com'dan; Hafız Abdullah Çalışkan'ın okuyuşu (hocanın kendi kaydı, yazılı izinli) GitHub'dan indirilir. Play sürümünde her okuyucu, kullanım izni alınana kadar kapalıdır." };

export const MIT = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;
export const APACHE = 'Licensed under the Apache License, Version 2.0. You may obtain a copy of the License at https://www.apache.org/licenses/LICENSE-2.0. Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.';
export const OFL = 'This Font Software is licensed under the SIL Open Font License, Version 1.1. The full license text is included with the app (fonts/OFL-*.txt) and available at https://openfontlicense.org';
export const CCBY = 'Creative Commons Attribution 4.0 International (CC BY 4.0): https://creativecommons.org/licenses/by/4.0/';
