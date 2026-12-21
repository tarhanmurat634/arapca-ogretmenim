#!/bin/bash
# Sanal Android telefonda uygulamayı kurar, açar ve sonucu derleme kaydına yazar.
set -x
APK=android/app/build/outputs/apk/debug/app-debug.apk
PKG=com.arapcaogretmenim.app.deneme   # deneme APK'sının paketi (Play'deki uygulama: com.arapcaogretmenim.app)
# Etkinlik sınıfı Java paketinde durur (paket adı .deneme ile bitse de); bu yüzden kısa ".MainActivity" yazılmaz.
# Güncelleme testi: önce GitHub'daki son yayın kurulur, telefona bir işaret dosyası yazılır,
# sonra yeni sürüm eskisinin ÜSTÜNE kurulur. İşaret duruyorsa kullanıcının ilerlemesi de korunur.
if gh release download --repo "$GITHUB_REPOSITORY" --pattern '*-test.apk' --output prev.apk --clobber; then
  adb install prev.apk || { echo "SMOKE: HATA önceki sürüm kurulamadı"; exit 1; }
fi
# 2.32.0 ve öncesinin deneme APK'sı Play'deki paket adıyla kuruluyordu. O sürümden geçişte güncelleme testi yapılamaz
# (iki ayrı uygulamadır); bunun yerine ikisinin yan yana kurulabildiği denenir.
if [ -f prev.apk ] && ! adb shell pm list packages | tr -d '\r' | grep -qx "package:$PKG"; then
  adb install -r "$APK" || { echo "SMOKE: KURULUM BAŞARISIZ"; exit 1; }
  adb shell pm list packages | tr -d '\r' | grep -qx "package:com.arapcaogretmenim.app" && adb shell pm list packages | tr -d '\r' | grep -qx "package:$PKG" \
    && echo "SMOKE: DENEME UYGULAMASI AYRI KURULDU (eski uygulama yerinde duruyor)" \
    || { echo "SMOKE: HATA deneme uygulaması ayrı kurulamadı"; exit 1; }
elif [ -f prev.apk ]; then
  adb shell am start -W -n $PKG/com.arapcaogretmenim.app.MainActivity; sleep 15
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
adb shell am start -W -n $PKG/com.arapcaogretmenim.app.MainActivity
sleep 30
PID=$(adb shell pidof $PKG | tr -d '\r')
# Sanal telefonda Google Play Hizmetleri yeniden başlarken ona bağlı uygulamaları da kapatabilir (bizim hatamız değil).
# Bu durumda uygulama bir kez daha açılır; ikinci seferde de kapanırsa test başarısız sayılır.
if [ -z "$PID" ] && adb logcat -d | grep -q "Killing .*$PKG.*dying proc com.google.android.gms"; then
  echo "SMOKE: Google Play Hizmetleri yeniden başladı, uygulama tekrar açılıyor"
  adb shell am start -W -n $PKG/com.arapcaogretmenim.app.MainActivity; sleep 30
  PID=$(adb shell pidof $PKG | tr -d '\r')
fi
echo "SMOKE: PID=[$PID]"
[ -n "$PID" ] && echo "SMOKE: UYGULAMA ÇALIŞIYOR" || echo "SMOKE: UYGULAMA KAPANDI"
# Bildirim testi: uygulamanın kendi koduyla (notify.js) bildirim kurulur, telefonda görünüp görünmediğine bakılır.
if [ -n "$PID" ]; then
  adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS || true
  adb shell appops set $PKG SCHEDULE_EXACT_ALARM allow || true   # kullanıcının "Tam saat iznini aç" demesi gibi
  SOCK=$(adb shell cat /proc/net/unix | grep -o "webview_devtools_remote_$PID" | head -1)
  [ -n "$SOCK" ] || SOCK=$(adb shell cat /proc/net/unix | grep -o 'webview_devtools_remote_[0-9]*' | head -1)
  adb forward tcp:9222 localabstract:$SOCK
  N="import('/js/notify.js').then(m=>m"
  timeout 45 node .github/scripts/cdp.mjs 9222 "$N.status())"
  # 1) Hemen gelen bildirim  2) 1 dakika sonrası için kurulan alarm  3) 1 dakika sonrası için çalışma hatırlatması
  timeout 45 node .github/scripts/cdp.mjs 9222 "$N.now('CI'))"
  timeout 45 node .github/scripts/cdp.mjs 9222 "(async()=>{const d=new Date(Date.now()+65000),p=x=>String(x).padStart(2,'0'),t=p(d.getHours())+':'+p(d.getMinutes()),wd=(d.getDay()+6)%7;const m=await import('/js/notify.js');await m.syncAlarms({alarms:[{id:9,label:'CI alarmı',time:t,days:[wd],on:true}]});await m.syncStudy({name:'CI',days:{},remind:{on:true,time:t}});return {t, durum: await m.status()}})()"
  sleep 5
  adb shell dumpsys notification --noredact | grep -q "bildirimler çalışıyor" && echo "SMOKE: BİLDİRİM GELDİ (anında)" || echo "SMOKE: HATA anında bildirim gelmedi"
  adb shell dumpsys alarm | grep -c "$PKG" | sed 's/^/SMOKE: kurulu alarm kaydı: /'
  sleep 130
  NOTI=$(adb shell dumpsys notification --noredact)
  echo "$NOTI" | grep -q "CI alarmı" && echo "SMOKE: ALARM GELDİ" || echo "SMOKE: HATA alarm gelmedi"
  adb shell dumpsys activity services $PKG | grep -q "AlarmService" && echo "SMOKE: ALARM SERVİSİ ÇALIYOR (alarm ses kanalı)" || echo "SMOKE: HATA alarm servisi çalışmıyor"
  adb shell dumpsys audio | grep -iE "USAGE_ALARM|usage=ALARM" | head -3
  # "Sustur": alarm bildirimi kapanır (ses durur)
  timeout 45 node .github/scripts/cdp.mjs 9222 "window.capacitorExports.registerPlugin('AoAlarm').stop({id:9})"
  sleep 2
  adb shell dumpsys notification --noredact | grep -q "CI alarmı" && echo "SMOKE: HATA alarm susturulamadı" || echo "SMOKE: ALARM SUSTURULDU"
  adb shell dumpsys activity services $PKG | grep -q "AlarmService" && echo "SMOKE: HATA alarm servisi durmadı" || echo "SMOKE: ALARM SERVİSİ DURDU"
  # "Alarmı dene" düğmesinin yaptığı: hemen çalar
  timeout 45 node .github/scripts/cdp.mjs 9222 "$N.ringTest())"
  sleep 3
  adb shell dumpsys activity services $PKG | grep -q "AlarmService" && echo "SMOKE: ALARMI DENE ÇALIYOR" || echo "SMOKE: HATA Alarmı dene çalmadı"
  timeout 45 node .github/scripts/cdp.mjs 9222 "window.capacitorExports.registerPlugin('AoAlarm').stop({id:0})"
  echo "$NOTI" | grep -q "CI, " && echo "SMOKE: HATIRLATMA GELDİ" || echo "SMOKE: HATA hatırlatma gelmedi"
  # İmsakiye: tek seferlik (tarihli) sahur alarmı ve iftar bildirimi
  timeout 45 node .github/scripts/cdp.mjs 9222 "(async()=>{const at=new Date(Date.now()+40000);const m=await import('/js/notify.js');await m.syncAlarms({alarms:[]},[],{sahur:[{id:301,ln:2101,n:1,at,title:'🌙 CI sahur',body:'CI sahur alarmı'}],iftar:[{id:2001,n:1,at,title:'🌅 CI iftar',body:'CI iftar bildirimi'}]},[]);return at.toISOString()})()"
  sleep 3
  adb shell dumpsys alarm | grep -q "$PKG" && echo "SMOKE: SAHUR ALARMI KURULDU" || echo "SMOKE: HATA sahur alarmı kurulmadı"
  sleep 60
  NOTI=$(adb shell dumpsys notification --noredact)
  echo "$NOTI" | grep -q "CI sahur" && echo "SMOKE: SAHUR ALARMI GELDİ" || echo "SMOKE: HATA sahur alarmı gelmedi"
  adb shell dumpsys activity services $PKG | grep -q "AlarmService" && echo "SMOKE: SAHUR ALARMI ÇALIYOR" || echo "SMOKE: HATA sahur alarmı çalmıyor"
  echo "$NOTI" | grep -q "CI iftar" && echo "SMOKE: İFTAR BİLDİRİMİ GELDİ" || echo "SMOKE: HATA iftar bildirimi gelmedi"
  timeout 45 node .github/scripts/cdp.mjs 9222 "window.capacitorExports.registerPlugin('AoAlarm').stop({id:301})"
  sleep 2
  adb shell dumpsys activity services $PKG | grep -q "AlarmService" && echo "SMOKE: HATA sahur alarmı durmadı" || echo "SMOKE: SAHUR ALARMI SUSTURULDU"
  timeout 45 node .github/scripts/cdp.mjs 9222 "(async()=>{const m=await import('/js/notify.js');await m.syncAlarms({alarms:[]},[],{sahur:[],iftar:[]},[2001,2101]);return 'temiz'})()"
  echo "$NOTI" | grep -A3 "pkg=$PKG" | head -20
  # Sürekli vakit bildirimi: şehirle veri verilir, açılır; panelde sessiz ve sürekli durmalı, kapatınca kalkmalı.
  VB=$(timeout 45 node .github/scripts/cdp.mjs 9222 "(async()=>{const W=await import('/js/widget.js'),P=await import('/js/prayer.js');const cs=await (await fetch('/data/cities.json')).json();const ws=await (await fetch('/data/words.json')).json();await W.sync(P.city(cs,cs[0][0]),ws.slice(0,20),'fasih');return await W.surekli(true)})()")
  echo "$VB"; sleep 3
  VN=$(adb shell dumpsys notification --noredact)
  echo "$VN" | grep -B2 -A14 "ao_vakit_ust" | grep -iE "channel|flags|android.title|android.text|chronometer|when" | head -12
  echo "$VN" | grep -qE "pkg=$PKG .*id=7200 " && echo "SMOKE: VAKİT BİLDİRİMİ GÖRÜNDÜ" || echo "SMOKE: HATA vakit bildirimi görünmedi"
  echo "$VN" | grep -E "pkg=$PKG .*id=7200 " | grep -q "importance=3" && echo "SMOKE: VAKİT BİLDİRİMİ ÜSTTE (sessiz bölümde değil)" || echo "SMOKE: HATA vakit bildirimi sessiz bölümde"
  echo "$VN" | grep -E "pkg=$PKG .*id=7200 " | grep -q "sound=null" && echo "SMOKE: VAKİT BİLDİRİMİ SESSİZ" || echo "SMOKE: HATA vakit bildiriminde ses var"
  adb shell dumpsys alarm | grep -q "VAKIT_TICK" && echo "SMOKE: VAKİT BİLDİRİMİ YENİLEME ZAMANI KURULU" || echo "SMOKE: HATA vakit bildirimi yenileme zamanı kurulmadı"
  # Bildirimden zikir: "📿 +1" düğmesi görünür; basınca sayı bildirimde artar ve uygulamaya eklenecek olarak bekler.
  timeout 45 node .github/scripts/cdp.mjs 9222 "import('/js/widget.js').then(W=>W.zikir({on:true,ad:'Sübhânallah',n:5,h:33,tit:true}))"
  sleep 2
  adb shell dumpsys notification --noredact | grep -q "+1 Sübhânallah · 5/33" && echo "SMOKE: ZİKİR DÜĞMESİ VAR (5/33)" || echo "SMOKE: HATA zikir düğmesi yok"
  # Düğmeye basmak: bildirimdeki düğmenin gönderdiği aynı komut iki kez gönderilir (geri sayım ekranı hiç durmadığı için
  # ekran okuyucu düğmeyi bulamıyor). Sayı bildirimde 5 → 7 olmalı, uygulamaya 2 aktarılmalı.
  timeout 45 node .github/scripts/cdp.mjs 9222 "(async()=>{const A=window.capacitorExports.registerPlugin('AoWidget');await A.zikirDene();await new Promise(r=>setTimeout(r,1500));await A.zikirDene();return 'basıldı'})()"
  sleep 3
  adb shell dumpsys notification --noredact | grep -q "+1 Sübhânallah · 7/33" && echo "SMOKE: BİLDİRİMDE ZİKİR SAYILDI (5 → 7)" || echo "SMOKE: HATA bildirimde zikir sayılmadı"
  ZK=$(timeout 45 node .github/scripts/cdp.mjs 9222 "import('/js/widget.js').then(W=>W.zikir({on:true,ad:'Sübhânallah',n:5,h:33,tit:true}))")
  echo "bekleyen: $ZK"; echo "$ZK" | grep -qw "2" && echo "SMOKE: ZİKİR UYGULAMAYA AKTARILDI (2)" || echo "SMOKE: HATA zikir uygulamaya aktarılmadı"
  adb shell cmd statusbar expand-notifications; sleep 2
  adb exec-out screencap -p > vakit.png
  echo "VAKIT-PNG-BASLA"; base64 -w 0 vakit.png; echo; echo "VAKIT-PNG-BITTI"
  adb shell cmd statusbar collapse
  timeout 45 node .github/scripts/cdp.mjs 9222 "import('/js/widget.js').then(m=>m.surekli(false))"
  sleep 2
  adb shell dumpsys notification --noredact | grep -qE "pkg=$PKG .*id=7200 " && echo "SMOKE: HATA vakit bildirimi kapanmadı" || echo "SMOKE: VAKİT BİLDİRİMİ KAPANDI"
  # Konuşarak çeviri: Türkçe ve Arapça paketleri indirilir (ilk kullanımdaki gibi), sonra gerçekten çevrilir.
  CV=$(CDP_WAIT=300 timeout 320 node .github/scripts/cdp.mjs 9222 "(async()=>{const m=await import('/js/ceviri.js');await m.download('tr');await m.download('ar');return {paketler:await m.models(),ceviri:await m.translate('Merhaba, nasılsın?','tr','ar'),ingilizce:await m.translate('Merhaba, nasılsın?','tr','en')}})()")
  echo "$CV"
  echo "$CV" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>process.exit(/[\\u0600-\\u06FF]/.test(s)?0:1))" && echo "SMOKE: ÇEVİRİ ÇALIŞIYOR (Türkçe → Arapça)" || echo "SMOKE: HATA çeviri yapılamadı"
  echo "$CV" | grep -qi "hello\|how are" && echo "SMOKE: İNGİLİZCE ÇEVİRİ ÇALIŞIYOR (Türkçe → İngilizce)" || echo "SMOKE: HATA İngilizce çeviri yapılamadı"
  # Hafız sesi (izin gelene kadar kapalı; deneme anahtarıyla açılır): 2 ayet indirilir, telefonda çalınır.
  HZ=$(CDP_WAIT=120 timeout 140 node .github/scripts/cdp.mjs 9222 "(async()=>{localStorage.setItem('ao.hafizdeneme','1');const m=await import('/js/hafiz.js');await m.download(['001001.mp3','001002.mp3']);const h=[...await m.have()];const a=new Audio(window.Capacitor.convertFileSrc((await window.capacitorExports.registerPlugin('Filesystem').getUri({path:'hafiz/maher64/001001.mp3',directory:'DATA'})).uri));a.muted=true;await a.play();await new Promise(r=>setTimeout(r,2500));const t=a.currentTime;a.pause();localStorage.removeItem('ao.hafizdeneme');return {dosyalar:h,calinan_saniye:t}})()")
  echo "$HZ"
  echo "$HZ" | grep -q '001002.mp3' && echo "SMOKE: HAFIZ SESİ İNDİ" || echo "SMOKE: HATA hafız sesi inmedi"
  echo "$HZ" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const m=s.match(/calinan_saniye\":([0-9.]+)/);process.exit(m&&+m[1]>0.5?0:1)})" && echo "SMOKE: HAFIZ SESİ ÇALIYOR" || echo "SMOKE: HATA hafız sesi çalmadı"
  # Telefonun geri tuşu: Pratik sayfasından geri basınca ana sayfaya dönmeli, uygulama kapanmamalı.
  adb shell am start -n $PKG/com.arapcaogretmenim.app.MainActivity >/dev/null 2>&1 || true
  sleep 3
  timeout 45 node .github/scripts/cdp.mjs 9222 "(()=>{document.querySelectorAll('.modal').forEach(m=>m.remove());document.querySelector('#tabs button:nth-child(3)').click();return location.hash})()"
  adb shell input keyevent 4
  sleep 3
  BK=$(timeout 45 node .github/scripts/cdp.mjs 9222 "location.hash")
  echo "geri tuşundan sonra: $BK"
  if [ -n "$(adb shell pidof $PKG | tr -d '\r')" ] && echo "$BK" | grep -q "#home"; then echo "SMOKE: GERİ TUŞU ÇALIŞIYOR (Pratik → Ana sayfa)"; else echo "SMOKE: HATA geri tuşu ana sayfaya dönmedi"; fi
  # Ses motoru bilgisi (Samsung'da Arapça yok uyarısı için): yerel eklenti seçili motoru ve Google motorunu bildirir.
  SM=$(timeout 45 node .github/scripts/cdp.mjs 9222 "window.capacitorExports.registerPlugin('AoSes').durum()")
  echo "$SM"
  echo "$SM" | grep -q '"motor":"[a-z]' && echo "SMOKE: SES MOTORU OKUNDU" || echo "SMOKE: HATA ses motoru okunamadı"
  # Kur'an okuma yolu: örnek ayetlerin hafız sesi (test sürümü). Dosyalar indirilir, "Ayeti hafızdan dinle" düğmesi çıkar ve çalar.
  timeout 45 node .github/scripts/cdp.mjs 9222 "(()=>{localStorage.setItem('ao.hafizdeneme','1');location.hash='#kurankonu';setTimeout(()=>location.reload(),100);return 'yenileniyor'})()"
  sleep 12
  OKH=$(CDP_WAIT=150 timeout 170 node .github/scripts/cdp.mjs 9222 "(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const q=s=>document.querySelector(s);document.querySelectorAll('.modal').forEach(m=>m.remove());for(let i=0;i<20&&!q('#hzDlOk')&&!q('[data-hzd]');i++)await w(500);const kutu=!!q('#hzDlOk');if(kutu)q('#hzDlOk').click();for(let i=0;i<120&&!q('[data-hzd]');i++)await w(1000);const b=q('[data-hzd]');if(!b)return {kutu,dugme:false,sayfa:location.hash};const once=b.textContent;b.click();await w(3000);const sonra=(q('[data-hzd]')||{}).textContent||'';localStorage.removeItem('ao.hafizdeneme');return {kutu,dugme:true,dosya:b.dataset.hzd,once,sonra}})()")
  echo "$OKH"
  echo "$OKH" | grep -q '"dugme":true' && echo "SMOKE: OKUMA YOLU HAFIZ DÜĞMESİ VAR" || echo "SMOKE: HATA okuma yolunda hafız düğmesi yok"
  echo "$OKH" | grep -q 'Durdur' && echo "SMOKE: OKUMA YOLU HAFIZ SESİ ÇALIYOR" || echo "SMOKE: HATA okuma yolunda hafız sesi çalmadı"
  # "Uygulamayı yeniden başlat" (ses motoru değişince): uygulama kapanıp yeniden açılmalı, kayıtlar silinmemeli.
  timeout 45 node .github/scripts/cdp.mjs 9222 "(()=>{localStorage.setItem('ao.ytest','duruyor');return 'yazildi'})()"
  sleep 3
  OLDPID=$(adb shell pidof $PKG | tr -d '\r')
  timeout 45 node .github/scripts/cdp.mjs 9222 "window.capacitorExports.registerPlugin('AoSes').yenidenBaslat()"
  sleep 15
  NEWPID=$(adb shell pidof $PKG | tr -d '\r')
  echo "yeniden başlatma: önce [$OLDPID] sonra [$NEWPID]"
  if [ -n "$NEWPID" ] && [ "$NEWPID" != "$OLDPID" ]; then
    echo "SMOKE: YENİDEN BAŞLATMA ÇALIŞIYOR"
    SOCK=$(adb shell cat /proc/net/unix | grep -o "webview_devtools_remote_$NEWPID" | head -1)
    [ -n "$SOCK" ] && adb forward tcp:9223 localabstract:$SOCK
    YT=$(timeout 45 node .github/scripts/cdp.mjs 9223 "localStorage.getItem('ao.ytest')")
    echo "$YT"; echo "$YT" | grep -q duruyor && echo "SMOKE: YENİDEN BAŞLATMADA KAYITLAR DURUYOR" || echo "SMOKE: HATA yeniden başlatmada kayıt kayboldu"
    timeout 45 node .github/scripts/cdp.mjs 9223 "localStorage.removeItem('ao.ytest')"
    PID=$NEWPID
  else
    echo "SMOKE: HATA uygulama yeniden başlamadı"
  fi
fi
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
