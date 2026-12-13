package com.arapcaogretmenim.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

import androidx.core.app.NotificationCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/**
 * Susturana kadar çalan alarmlar. Liste telefonda saklanır; telefon yeniden başlayınca da kurulur.
 * Her alarm bir sonraki çalma zamanına kurulur; çalınca bir sonraki gün için yeniden kurulur.
 */
public final class AlarmStore {
    static final String PREFS = "ao_alarm";
    static final String ACTION_RING = "com.arapcaogretmenim.app.ALARM_RING";
    static final String ACTION_STOP = "com.arapcaogretmenim.app.ALARM_STOP";
    static final String CHANNEL = "ao_alarm_v1";
    static final int REQ_BASE = 5000;      // PendingIntent numaraları
    static final int NOTIF_BASE = 7000;    // bildirim numaraları (yerel bildirim eklentisi 1000+ kullanır)
    static final long RING_MAX_MS = 10 * 60 * 1000L;

    private AlarmStore() {}

    static JSONArray load(Context c) {
        try { return new JSONArray(c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("list", "[]")); }
        catch (Exception e) { return new JSONArray(); }
    }

    static void save(Context c, JSONArray list) {
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("list", list.toString()).apply();
    }

    static JSONObject find(Context c, int id) {
        JSONArray l = load(c);
        for (int i = 0; i < l.length(); i++) { JSONObject a = l.optJSONObject(i); if (a != null && a.optInt("id") == id) return a; }
        return null;
    }

    static boolean exactOk(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        return Build.VERSION.SDK_INT < 31 || (am != null && am.canScheduleExactAlarms());
    }

    /** Bir sonraki çalma zamanı (ms). days: 0 = Pazar ... 6 = Cumartesi. Yoksa -1. */
    static long next(JSONObject a, long now) {
        // Tek seferlik alarm (ör. sahur): "at" = çalma anı (ms). Geçtiyse kurulmaz.
        if (a.has("at")) { long at = a.optLong("at", -1); return at > now ? at : -1; }
        JSONArray days = a.optJSONArray("days");
        if (days == null || days.length() == 0) return -1;
        for (int off = 0; off <= 7; off++) {
            Calendar k = Calendar.getInstance();
            k.setTimeInMillis(now);
            k.add(Calendar.DAY_OF_YEAR, off);
            k.set(Calendar.HOUR_OF_DAY, a.optInt("h"));
            k.set(Calendar.MINUTE, a.optInt("m"));
            k.set(Calendar.SECOND, 0);
            k.set(Calendar.MILLISECOND, 0);
            if (k.getTimeInMillis() <= now) continue;
            int wd = k.get(Calendar.DAY_OF_WEEK) - 1;
            for (int i = 0; i < days.length(); i++) if (days.optInt(i, -1) == wd) return k.getTimeInMillis();
        }
        return -1;
    }

    private static PendingIntent ringIntent(Context c, int id) {
        Intent i = new Intent(c, AlarmReceiver.class).setAction(ACTION_RING).putExtra("id", id);
        return PendingIntent.getBroadcast(c, REQ_BASE + id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent openApp(Context c, int req) {
        Intent i = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (i == null) i = new Intent(c, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, req, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void schedule(Context c, JSONObject a) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        int id = a.optInt("id");
        long t = next(a, System.currentTimeMillis());
        PendingIntent pi = ringIntent(c, id);
        am.cancel(pi);
        if (t < 0) return;
        if (exactOk(c)) am.setAlarmClock(new AlarmManager.AlarmClockInfo(t, openApp(c, REQ_BASE + 100 + id)), pi);
        else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
    }

    static void cancel(Context c, int id) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(ringIntent(c, id));
    }

    /** Eski listeyi iptal eder, yenisini kaydedip kurar. */
    static int replace(Context c, JSONArray list) {
        JSONArray old = load(c);
        for (int i = 0; i < old.length(); i++) { JSONObject a = old.optJSONObject(i); if (a != null) cancel(c, a.optInt("id")); }
        save(c, list);
        return scheduleAll(c);
    }

    static int scheduleAll(Context c) {
        JSONArray l = load(c);
        int n = 0;
        for (int i = 0; i < l.length(); i++) { JSONObject a = l.optJSONObject(i); if (a != null) { schedule(c, a); n++; } }
        return n;
    }

    private static Uri sound() {
        Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        return u;
    }

    private static final long[] VIBRATE = {0, 800, 600, 800, 600};

    private static void channel(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null || nm.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Alarmlar (susturana kadar çalar)", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Arapça Öğretmenim alarmları. Siz susturana kadar, en fazla 10 dakika çalar.");
        ch.setSound(sound(), new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        ch.enableVibration(true);
        ch.setVibrationPattern(VIBRATE);
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ch);
    }

    /** Alarmı çalar: ses, siz "Sustur"a basana, bildirime dokunana ya da 10 dakika geçene kadar tekrarlanır. */
    static void ring(Context c, int id, String title, String body) {
        channel(c);
        Intent stop = new Intent(c, AlarmReceiver.class).setAction(ACTION_STOP).putExtra("id", id);
        PendingIntent stopPi = PendingIntent.getBroadcast(c, REQ_BASE + 200 + id, stop, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_ao)
                .setColor(0xFF075B46)
                .setContentTitle(title)
                .setContentText(body)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setContentIntent(openApp(c, REQ_BASE + 300 + id))
                .setDeleteIntent(stopPi)
                .setAutoCancel(true)
                .setTimeoutAfter(RING_MAX_MS)
                .addAction(0, "Sustur", stopPi)
                // Android 8 öncesi: ses ve titreşim bildirimin kendisinde
                .setSound(sound(), android.media.AudioManager.STREAM_ALARM)
                .setVibrate(VIBRATE);
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT;   // ses, bildirim kapanana kadar tekrar çalar
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.notify(NOTIF_BASE + id, n);
    }

    static void stop(Context c, int id) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(NOTIF_BASE + id);
    }
}
