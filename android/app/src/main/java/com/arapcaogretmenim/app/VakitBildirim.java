package com.arapcaogretmenim.app;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.SystemClock;
import android.widget.RemoteViews;
import android.os.VibrationEffect;
import android.os.Vibrator;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/**
 * Bildirim panelinde sürekli duran vakit bildirimi (Ayarlar'dan açılır, varsayılan kapalı).
 * Sıradaki vakit ve geri sayım; altında günün Arapça kelimesi. Geri sayımı telefonun kendisi işletir
 * (bildirim kronometresi), uygulama yalnızca vakit girince ve gece yarısı bildirimi yeniler. İnternet kullanılmaz.
 * Veri: ana ekran kutucuğuyla aynı (AoWidget.PREFS / KEY, widget.js hazırlar).
 */
public class VakitBildirim extends BroadcastReceiver {
    static final String ON = "surekli", CHANNEL = "ao_vakit_ust", OLD_CHANNEL = "ao_vakit_surekli", TICK = "com.arapcaogretmenim.app.VAKIT_TICK";
    static final int NID = 7200;
    // Bildirimden zikir: "+1" düğmesi. Sayı uygulamaya, açılınca eklenir (zk_ek bekleyen sayı; zk_n uygulamadaki sayı).
    static final String ZIKIR = "com.arapcaogretmenim.app.VAKIT_ZIKIR", ZK_ON = "zk_on", ZK_AD = "zk_ad", ZK_N = "zk_n", ZK_H = "zk_h", ZK_EK = "zk_ek", ZK_TIT = "zk_tit";

    @Override
    public void onReceive(Context c, Intent i) {   // vakit girdi, telefon açıldı, güncellendi, saat değişti ya da zikir düğmesine basıldı
        if (ZIKIR.equals(i.getAction())) {
            int top = zikirArti(c), h = prefs(c).getInt(ZK_H, 0);
            if (prefs(c).getBoolean(ZK_TIT, true)) titret(c, h > 0 && top % h == 0 ? 350 : 25);
        }
        refresh(c);
    }

    /** Bildirimde basılan bir zikir. Şu anki toplamı (uygulamadaki sayı + bekleyen) döndürür. */
    static synchronized int zikirArti(Context c) {
        SharedPreferences p = prefs(c); int ek = p.getInt(ZK_EK, 0) + 1;
        p.edit().putInt(ZK_EK, ek).commit();
        return p.getInt(ZK_N, 0) + ek;
    }
    /** Uygulama açılınca: ayarları alır, bekleyen sayıyı verip sıfırlar (uygulama ekleyecek). */
    static synchronized int zikirAl(Context c, boolean on, String ad, int n, int h, boolean tit) {
        SharedPreferences p = prefs(c); int ek = p.getInt(ZK_EK, 0);
        p.edit().putBoolean(ZK_ON, on).putString(ZK_AD, ad).putInt(ZK_N, n + ek).putInt(ZK_H, h).putBoolean(ZK_TIT, tit).putInt(ZK_EK, 0).commit();
        return ek;
    }
    private static void titret(Context c, long ms) {
        try {
            Vibrator v = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE)); else v.vibrate(ms);
        } catch (Exception e) { }
    }
    /** Bildirimdeki "+1" düğmesinin gönderdiği (sanal telefon testi de aynısını gönderir). */
    static PendingIntent zikirPi(Context c) {
        Intent zi = new Intent(c, VakitBildirim.class).setAction(ZIKIR);
        return PendingIntent.getBroadcast(c, 7203, zi, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
    /** "28/33 · 1 tur" gibi (uygulamadaki Zikirmatik'le aynı sayım). */
    static String zikirYazi(int top, int h) {
        if (h <= 0) return String.valueOf(top);
        int bu = top % h; if (bu == 0 && top > 0) bu = h;
        int tur = top / h;
        return bu + "/" + h + (tur > 0 ? " · " + tur + " tur" : "");
    }

    static boolean enabled(Context c) { return prefs(c).getBoolean(ON, false); }
    static void setEnabled(Context c, boolean on) { prefs(c).edit().putBoolean(ON, on).apply(); refresh(c); }
    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences(AoWidget.PREFS, Context.MODE_PRIVATE); }

    static void refresh(Context c) {
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (!enabled(c)) { nm.cancel(NID); if (am != null) am.cancel(tick(c)); return; }
        long now = System.currentTimeMillis(), nextMs = 0;
        String title = "Vakitler için uygulamayı açın", text = "", gun = "", vAd = "", vSaat = "", sehir = "";
        try {
            String s = prefs(c).getString(AoWidget.KEY, null);
            if (s != null) {
                JSONObject o = new JSONObject(s);
                JSONArray days = o.getJSONArray("days");
                String city = o.optString("city", ""), today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(now));
                JSONArray next = null;
                for (int d = 0; d < days.length() && next == null; d++) {
                    JSONArray t = days.getJSONObject(d).getJSONArray("t");
                    for (int k = 0; k < t.length(); k++) { JSONArray x = t.getJSONArray(k); if (x.getLong(2) > now) { next = x; break; } }
                }
                if (city.isEmpty()) title = "Namaz vakitleri için şehrinizi seçin";
                else if (next != null) { title = next.getString(0) + " " + next.getString(1) + " · " + city; nextMs = next.getLong(2); vAd = next.getString(0); vSaat = next.getString(1); sehir = city; }
                StringBuilder all = new StringBuilder();
                for (int d = 0; d < days.length(); d++) {
                    JSONObject day = days.getJSONObject(d);
                    if (!today.equals(day.getString("d"))) continue;
                    JSONArray t = day.getJSONArray("t");
                    for (int k = 0; k < t.length(); k++) { JSONArray x = t.getJSONArray(k); if (all.length() > 0) all.append(" · "); all.append(x.getString(0)).append(' ').append(x.getString(1)); }
                    JSONObject w = day.optJSONObject("w");
                    if (w != null) text = "Günün kelimesi: " + w.optString("ar", "") + " (" + w.optString("tl", "") + ") " + w.optString("tr", "");
                }
                gun = all.toString();
            }
        } catch (Exception e) { title = "Vakitler için uygulamayı açın"; }

        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            // 2.24.0'daki düşük önemli kanal bildirimi "Sessiz" bölümüne, alta koyuyordu; yeni kanal üstte durur, yine sessizdir.
            if (m != null && m.getNotificationChannel(OLD_CHANNEL) != null) m.deleteNotificationChannel(OLD_CHANNEL);
            if (m != null && m.getNotificationChannel(CHANNEL) == null) {
                NotificationChannel ch = new NotificationChannel(CHANNEL, "Sürekli vakit bildirimi", NotificationManager.IMPORTANCE_DEFAULT);
                ch.setDescription("Bildirim panelinde sıradaki namaz vakti ve geri sayım (sessiz)");
                ch.setShowBadge(false); ch.setSound(null, null); ch.enableVibration(false);
                m.createNotificationChannel(ch);
            }
        }
        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_ao)
                .setContentTitle(title)
                .setOngoing(true).setOnlyAlertOnce(true).setSilent(true).setShowWhen(nextMs > 0)
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setCategory(NotificationCompat.CATEGORY_STATUS)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC);
        if (nextMs > 0) b.setWhen(nextMs).setUsesChronometer(true).setChronometerCountDown(true);
        if (!text.isEmpty()) b.setContentText(text);
        if (nextMs > now && !vAd.isEmpty()) {
            // Kendi tasarımımız: üstte Android uygulama adını ("Arapça Öğretmenim") ve şehri gösterir; altında büyük geri sayım ve altın renkli vakit saati.
            String alt = sehir + " · " + new SimpleDateFormat("d MMM EEE", new Locale("tr", "TR")).format(new Date(now));
            long base = SystemClock.elapsedRealtime() + (nextMs - now);
            RemoteViews k = new RemoteViews(c.getPackageName(), R.layout.vb_kucuk), g = new RemoteViews(c.getPackageName(), R.layout.vb_buyuk);
            for (RemoteViews v : new RemoteViews[]{k, g}) {
                v.setTextViewText(R.id.vb_baslik, vAd + " vaktine");
                v.setTextViewText(R.id.vb_alt, alt);
                v.setTextViewText(R.id.vb_saat, vSaat);
                v.setChronometer(R.id.vb_sayac, base, null, true);
                v.setChronometerCountDown(R.id.vb_sayac, true);
            }
            g.setTextViewText(R.id.vb_kelime, text);
            g.setTextViewText(R.id.vb_gun, gun.isEmpty() ? "" : "Bugün: " + gun);
            b.setStyle(new NotificationCompat.DecoratedCustomViewStyle()).setCustomContentView(k).setCustomBigContentView(g)
             .setSubText(sehir).setShowWhen(false).setUsesChronometer(false);
        } else if (!gun.isEmpty() || !text.isEmpty()) b.setStyle(new NotificationCompat.BigTextStyle().bigText((text.isEmpty() ? "" : text + "\n") + (gun.isEmpty() ? "" : "Bugün: " + gun)));
        if (open != null) b.setContentIntent(PendingIntent.getActivity(c, 7201, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        SharedPreferences zp = prefs(c);
        if (zp.getBoolean(ZK_ON, false)) {
            int top = zp.getInt(ZK_N, 0) + zp.getInt(ZK_EK, 0);
            String ad = zp.getString(ZK_AD, "Zikir");
            // Sayı düğmenin üstünde (başlık satırı dar telefonda kesiliyordu)
            b.addAction(0, "📿 +1 " + ad + " · " + zikirYazi(top, zp.getInt(ZK_H, 0)), zikirPi(c));
        }
        try { nm.notify(NID, b.build()); } catch (SecurityException e) { android.util.Log.w("AoVakit", "Bildirim izni yok"); }

        // Bir sonraki yenileme: vakit girince ya da gece yarısı. Tam saat izni varsa tam zamanında.
        Calendar gece = Calendar.getInstance();
        gece.add(Calendar.DAY_OF_YEAR, 1);
        gece.set(Calendar.HOUR_OF_DAY, 0); gece.set(Calendar.MINUTE, 0); gece.set(Calendar.SECOND, 5); gece.set(Calendar.MILLISECOND, 0);
        long at = gece.getTimeInMillis();
        if (nextMs > now && nextMs + 1000 < at) at = nextMs + 1000;
        if (am == null) return;
        boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
        try {
            if (exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC, at, tick(c));
            else am.setAndAllowWhileIdle(AlarmManager.RTC, at, tick(c));
        } catch (SecurityException e) { am.set(AlarmManager.RTC, at, tick(c)); }
    }

    private static PendingIntent tick(Context c) {
        Intent i = new Intent(c, VakitBildirim.class).setAction(TICK);
        return PendingIntent.getBroadcast(c, 7202, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
}
