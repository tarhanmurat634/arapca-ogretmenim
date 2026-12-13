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

    @Override
    public void onReceive(Context c, Intent i) { refresh(c); }   // vakit girdi, telefon açıldı, güncellendi ya da saat değişti

    static boolean enabled(Context c) { return prefs(c).getBoolean(ON, false); }
    static void setEnabled(Context c, boolean on) { prefs(c).edit().putBoolean(ON, on).apply(); refresh(c); }
    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences(AoWidget.PREFS, Context.MODE_PRIVATE); }

    static void refresh(Context c) {
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (!enabled(c)) { nm.cancel(NID); if (am != null) am.cancel(tick(c)); return; }
        long now = System.currentTimeMillis(), nextMs = 0;
        String title = "Vakitler için uygulamayı açın", text = "", gun = "";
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
                else if (next != null) { title = next.getString(0) + " " + next.getString(1) + " · " + city; nextMs = next.getLong(2); }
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
        if (!gun.isEmpty() || !text.isEmpty()) b.setStyle(new NotificationCompat.BigTextStyle().bigText((text.isEmpty() ? "" : text + "\n") + (gun.isEmpty() ? "" : "Bugün: " + gun)));
        if (open != null) b.setContentIntent(PendingIntent.getActivity(c, 7201, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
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
