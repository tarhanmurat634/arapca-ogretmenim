#!/bin/bash
# Sanal Android telefonda uygulamayı kurar, açar ve sonucu derleme kaydına yazar.
set -x
APK=android/app/build/outputs/apk/debug/app-debug.apk
PKG=com.arapcaogretmenim.app
# Güncelleme testi: önce GitHub'daki son yayın kurulur, telefona bir işaret dosyası yazılır,
# sonra yeni sürüm eskisinin ÜSTÜNE kurulur. İşaret duruyorsa kullanıcının ilerlemesi de korunur.
if gh release download --repo "$GITHUB_REPOSITORY" --pattern '*-test.apk' --output prev.apk --clobber; then
  adb install prev.apk || { echo "SMOKE: HATA önceki sürüm kurulamadı"; exit 1; }
  adb shell am start -W -n $PKG/.MainActivity; sleep 15
  # Komutun tamamı tek tırnak içinde telefona gider (yoksa && ve > telefonda değil, run-as dışında çalışır).
  adb shell "run-as $PKG sh -c 'mkdir -p files && echo korunuyor > files/guncelleme-isareti'"
  adb shell "run-as $PKG cat files/guncelleme-isareti" | grep -q korunuyor || { echo "SMOKE: HATA işaret dosyası yazılamadı (test sorunu)"; exit 1; }
  adb shell am force-stop $PKG
  adb install -r "$APK" || { echo "SMOKE: HATA yeni sürüm eskinin üstüne kurulamadı"; exit 1; }
  adb shell "run-as $PKG cat files/guncelleme-isareti" | grep -q korunuyor \
    && echo "SMOKE: GÜNCELLEME BAŞARILI, veriler korundu" \
    || { echo "SMOKE: HATA güncellemede veriler silindi"; exit 1; }
else
  echo "SMOKE: önceki yayın bulunamadı, yalnızca ilk kurulum denenecek"
  adb install -r "$APK" || { echo "SMOKE: KURULUM BAŞARISIZ"; exit 1; }
fi
adb logcat -c
adb shell am start -W -n $PKG/.MainActivity
sleep 30
PID=$(adb shell pidof $PKG | tr -d '\r')
# Sanal telefonda Google Play Hizmetleri yeniden başlarken ona bağlı uygulamaları da kapatabilir (bizim hatamız değil).
# Bu durumda uygulama bir kez daha açılır; ikinci seferde de kapanırsa test başarısız sayılır.
if [ -z "$PID" ] && adb logcat -d | grep -q "Killing .*$PKG.*dying proc com.google.android.gms"; then
  echo "SMOKE: Google Play Hizmetleri yeniden başladı, uygulama tekrar açılıyor"
  adb shell am start -W -n $PKG/.MainActivity; sleep 30
  PID=$(adb shell pidof $PKG | tr -d '\r')
fi
echo "SMOKE: PID=[$PID]"
[ -n "$PID" ] && echo "SMOKE: UYGULAMA ÇALIŞIYOR" || echo "SMOKE: UYGULAMA KAPANDI"
echo "----- SMOKE LOGCAT -----"
adb logcat -d | grep -E "AndroidRuntime|FATAL|Capacitor|chromium|$PKG|TextToSpeech|TTS" | tail -150
echo "----- SMOKE LOGCAT SONU -----"
adb exec-out screencap -p > smoke.png
echo "SMOKE-PNG-BASLA"; base64 -w 0 smoke.png; echo; echo "SMOKE-PNG-BITTI"
LOG=$(adb logcat -d)
OK=1
[ -n "$PID" ] || { echo "SMOKE: HATA uygulama kapandı"; OK=0; }
echo "$LOG" | grep -q "ARAPCA_BASLADI .* native" || { echo "SMOKE: HATA uygulama kodu başlamadı"; OK=0; }
echo "$LOG" | grep -q "EKLENTI_SORUNU" && { echo "SMOKE: HATA ses/mikrofon eklentisi yüklenemedi"; OK=0; }
echo "$LOG" | grep -q "JavaScript Error" && { echo "SMOKE: HATA JavaScript hatası var"; OK=0; }
[ $OK = 1 ] && echo "SMOKE: BAŞARILI"
[ $OK = 1 ]
