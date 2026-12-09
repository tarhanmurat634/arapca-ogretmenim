#!/bin/bash
# Sanal Android telefonda uygulamayı kurar, açar ve sonucu derleme kaydına yazar.
set -x
APK=android/app/build/outputs/apk/debug/app-debug.apk
PKG=com.arapcaogretmenim.app
adb install -r "$APK" || { echo "SMOKE: KURULUM BAŞARISIZ"; exit 1; }
adb logcat -c
adb shell am start -W -n $PKG/.MainActivity
sleep 30
PID=$(adb shell pidof $PKG | tr -d '\r')
echo "SMOKE: PID=[$PID]"
[ -n "$PID" ] && echo "SMOKE: UYGULAMA ÇALIŞIYOR" || echo "SMOKE: UYGULAMA KAPANDI"
echo "----- SMOKE LOGCAT -----"
adb logcat -d | grep -E "AndroidRuntime|FATAL|Capacitor|chromium|$PKG|TextToSpeech|TTS" | tail -150
echo "----- SMOKE LOGCAT SONU -----"
adb exec-out screencap -p > smoke.png
echo "SMOKE-PNG-BASLA"; base64 -w 0 smoke.png; echo; echo "SMOKE-PNG-BITTI"
[ -n "$PID" ]
