package com.arapcaogretmenim.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;

import androidx.core.app.NotificationCompat;

/**
 * Alarmı çalan servis: sesi telefonun ALARM ses kanalından kendisi çalar (sessiz modda da duyulur),
 * titreşir ve siz "Sustur"a basana, bildirime dokunana ya da 10 dakika geçene kadar durmaz.
 */
public class AlarmService extends Service {
    static final String ACTION_RING = "com.arapcaogretmenim.app.SERVICE_RING";
    static final String ACTION_STOP = "com.arapcaogretmenim.app.SERVICE_STOP";
    static final String CHANNEL = "ao_alarm_ring_v1";
    private static final long[] PATTERN = {0, 900, 700};

    private MediaPlayer player;
    private Vibrator vibrator;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private int notifId = AlarmStore.NOTIF_BASE;

    /** Çalmayı başlatır. Telefon izin vermezse (arka planda servis yasağı) false döner. */
    static boolean start(Context c, int id, String title, String body) {
        Intent i = new Intent(c, AlarmService.class).setAction(ACTION_RING)
                .putExtra("id", id).putExtra("title", title).putExtra("body", body);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
            return true;
        } catch (Exception e) {
            android.util.Log.w("AoAlarm", "Servis başlatılamadı: " + e.getMessage());
            return false;
        }
    }

    static void stop(Context c) {
        try { c.startService(new Intent(c, AlarmService.class).setAction(ACTION_STOP)); }
        catch (Exception e) { c.stopService(new Intent(c, AlarmService.class)); }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null || ACTION_STOP.equals(intent.getAction())) { finish(); return START_NOT_STICKY; }
        silence();
        notifId = AlarmStore.NOTIF_BASE + intent.getIntExtra("id", 0);
        Notification n = notification(intent.getStringExtra("title"), intent.getStringExtra("body"));
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(notifId, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(notifId, n);
        } catch (Exception e) {
            android.util.Log.w("AoAlarm", "Ön plana alınamadı: " + e.getMessage());
            AlarmStore.ring(this, intent.getIntExtra("id", 0), intent.getStringExtra("title"), intent.getStringExtra("body"));
            stopSelf();
            return START_NOT_STICKY;
        }
        play();
        handler.postDelayed(this::finish, AlarmStore.RING_MAX_MS);
        return START_NOT_STICKY;
    }

    private Notification notification(String title, String body) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null && nm.getNotificationChannel(CHANNEL) == null) {
                NotificationChannel ch = new NotificationChannel(CHANNEL, "Çalan alarm", NotificationManager.IMPORTANCE_HIGH);
                ch.setDescription("Alarm çalarken görünür. Ses uygulama tarafından alarm ses kanalından çalınır.");
                ch.setSound(null, null);          // sesi servis kendisi çalar
                ch.enableVibration(false);        // titreşimi de servis yapar
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                nm.createNotificationChannel(ch);
            }
        }
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent stopPi = PendingIntent.getService(this, 1, new Intent(this, AlarmService.class).setAction(ACTION_STOP), fl);
        // Bildirime dokununca: alarm susar ve uygulama açılır.
        Intent open = new Intent(this, MainActivity.class).putExtra("alarmSustur", true)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent openPi = PendingIntent.getActivity(this, 2, open, fl);
        return new NotificationCompat.Builder(this, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_ao)
                .setColor(0xFF075B46)
                .setContentTitle(title != null ? title : "⏰ Alarm")
                .setContentText((body != null ? body : "Arapça Öğretmenim alarmı"))
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setOngoing(true)
                .setSilent(true)
                .setContentIntent(openPi)
                .setDeleteIntent(stopPi)
                .addAction(0, "🔕 Sustur", stopPi)
                .build();
    }

    private void play() {
        AudioAttributes aa = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        try {
            player = new MediaPlayer();
            player.setAudioAttributes(aa);
            player.setDataSource(this, u);
            player.setLooping(true);
            player.prepare();
            player.start();
        } catch (Exception e) {
            android.util.Log.w("AoAlarm", "Ses çalınamadı: " + e.getMessage());
            if (player != null) { player.release(); player = null; }
        }
        try {
            vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator != null && vibrator.hasVibrator()) {
                if (Build.VERSION.SDK_INT >= 26) vibrator.vibrate(VibrationEffect.createWaveform(PATTERN, 0), aa);
                else vibrator.vibrate(PATTERN, 0, aa);
            }
        } catch (Exception e) { android.util.Log.w("AoAlarm", "Titreşim: " + e.getMessage()); }
    }

    private void silence() {
        handler.removeCallbacksAndMessages(null);
        if (player != null) { try { player.stop(); } catch (Exception e) { } player.release(); player = null; }
        if (vibrator != null) { vibrator.cancel(); vibrator = null; }
    }

    private void finish() {
        silence();
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE); else stopForeground(true);
        stopSelf();
    }

    @Override
    public void onDestroy() { silence(); super.onDestroy(); }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
