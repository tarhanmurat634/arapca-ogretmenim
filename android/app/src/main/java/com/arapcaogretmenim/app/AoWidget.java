package com.arapcaogretmenim.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/**
 * Ana ekran kutucuğu: sıradaki namaz vakti ve günün Arapça kelimesi.
 * Veriyi uygulama hazırlar (widget.js: 7 günlük vakitler ve kelimeler); burada yalnızca saate bakılıp gösterilir.
 * Vakit girince ve gece yarısı kendini yeniler (izin gerektirmeyen, tam olmayan zamanlayıcı). İnternet kullanılmaz.
 */
public class AoWidget extends AppWidgetProvider {
    static final String PREFS = "ao_widget", KEY = "veri";
    static final String TICK = "com.arapcaogretmenim.app.WIDGET_TICK";

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { updateAll(c); }

    @Override
    public void onReceive(Context c, Intent i) {
        super.onReceive(c, i);
        if (TICK.equals(i.getAction())) updateAll(c);
    }

    @Override
    public void onDisabled(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(tick(c));
    }

    static void updateAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, AoWidget.class));
        if (ids == null || ids.length == 0) return;
        long now = System.currentTimeMillis();
        String sehir = c.getString(R.string.app_name), vakit = c.getString(R.string.widget_ac), ar = "", alt = "";
        long nextMs = 0;
        try {
            String s = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null);
            if (s != null) {
                JSONObject o = new JSONObject(s);
                JSONArray days = o.getJSONArray("days");
                String city = o.optString("city", ""), today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(now));
                JSONArray next = null;
                for (int d = 0; d < days.length() && next == null; d++) {
                    JSONArray t = days.getJSONObject(d).getJSONArray("t");
                    for (int k = 0; k < t.length(); k++) { JSONArray x = t.getJSONArray(k); if (x.getLong(2) > now) { next = x; break; } }
                }
                if (city.isEmpty()) vakit = "Namaz vakitleri için şehrinizi seçin";
                else if (next != null) { sehir = city + " · Sıradaki vakit"; vakit = next.getString(0) + "  " + next.getString(1); nextMs = next.getLong(2); }
                else vakit = "Vakitler için uygulamayı açın";
                for (int d = 0; d < days.length(); d++) {
                    JSONObject day = days.getJSONObject(d);
                    if (today.equals(day.getString("d")) && day.optJSONObject("w") != null) {
                        JSONObject w = day.getJSONObject("w");
                        ar = w.optString("ar", ""); alt = "Günün kelimesi: " + w.optString("tl", "") + " · " + w.optString("tr", "");
                    }
                }
            }
        } catch (Exception e) { vakit = c.getString(R.string.widget_ac); }

        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_ao);
        v.setTextViewText(R.id.wSehir, sehir);
        v.setTextViewText(R.id.wVakit, vakit);
        v.setTextViewText(R.id.wAr, ar);
        v.setTextViewText(R.id.wAlt, alt);
        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (open != null) v.setOnClickPendingIntent(R.id.wRoot, PendingIntent.getActivity(c, 7100, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        m.updateAppWidget(ids, v);

        // Bir sonraki yenileme: sıradaki vakit ya da gece yarısı, hangisi önceyse.
        Calendar gece = Calendar.getInstance();
        gece.add(Calendar.DAY_OF_YEAR, 1);
        gece.set(Calendar.HOUR_OF_DAY, 0); gece.set(Calendar.MINUTE, 0); gece.set(Calendar.SECOND, 5); gece.set(Calendar.MILLISECOND, 0);
        long at = gece.getTimeInMillis();
        if (nextMs > now && nextMs + 1000 < at) at = nextMs + 1000;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.set(AlarmManager.RTC, at, tick(c));
    }

    private static PendingIntent tick(Context c) {
        Intent i = new Intent(c, AoWidget.class).setAction(TICK);
        return PendingIntent.getBroadcast(c, 7101, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
}
