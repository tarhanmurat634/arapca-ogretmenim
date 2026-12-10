package com.arapcaogretmenim.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import org.json.JSONObject;

/** Alarm zamanı gelince çalar, "Sustur"da durdurur; telefon açılınca ya da uygulama güncellenince alarmları yeniden kurar. */
public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String act = i.getAction();
        if (act == null) return;
        try {
            if (AlarmStore.ACTION_RING.equals(act)) {
                int id = i.getIntExtra("id", -1);
                JSONObject a = AlarmStore.find(c, id);
                if (a == null) return;
                String t = a.optString("title", "⏰ Alarm"), b = a.optString("body", "Arapça Öğretmenim alarmı");
                // Önce servisle (alarm ses kanalı, sessizde de çalar); telefon izin vermezse bildirim sesiyle.
                if (!AlarmService.start(c, id, t, b)) AlarmStore.ring(c, id, t, b);
                AlarmStore.schedule(c, a);   // bir sonraki gün
            } else if (AlarmStore.ACTION_STOP.equals(act)) {
                AlarmStore.stop(c, i.getIntExtra("id", -1));
                AlarmService.stop(c);
            } else {
                AlarmStore.scheduleAll(c);   // açılış, güncelleme, saat değişikliği
            }
        } catch (Exception e) {
            android.util.Log.e("AoAlarm", "Alarm: " + e.getMessage());
        }
    }
}
