package com.arapcaogretmenim.app;

import android.content.Context;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Uygulamadan ana ekran kutucuğuna ve sürekli vakit bildirimine veri: AoWidget.set({ data }) (widget.js hazırlar), AoWidget.surekli({ on }). */
@CapacitorPlugin(name = "AoWidget")
public class WidgetPlugin extends Plugin {
    @PluginMethod
    public void set(PluginCall call) {
        String data = call.getString("data", null);
        if (data == null) { call.reject("veri yok"); return; }
        Context c = getContext();
        c.getSharedPreferences(AoWidget.PREFS, Context.MODE_PRIVATE).edit().putString(AoWidget.KEY, data).apply();
        AoWidget.updateAll(c);
        VakitBildirim.refresh(c);
        call.resolve();
    }

    /** Sürekli vakit bildirimi: surekli({ on }) açar/kapatır; { on, izin } döner (izin: telefon bildirim gösterebiliyor mu). */
    @PluginMethod
    public void surekli(PluginCall call) {
        Context c = getContext();
        VakitBildirim.setEnabled(c, Boolean.TRUE.equals(call.getBoolean("on", false)));
        com.getcapacitor.JSObject r = new com.getcapacitor.JSObject();
        r.put("on", VakitBildirim.enabled(c));
        r.put("izin", androidx.core.app.NotificationManagerCompat.from(c).areNotificationsEnabled());
        call.resolve(r);
    }
}
