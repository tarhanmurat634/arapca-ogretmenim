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

    /**
     * Bildirimden zikir: zikir({ on, ad, n, h, tit }) düğmeyi açar/kapatır, gösterilecek zikri verir;
     * bildirimde basılıp uygulamaya henüz eklenmemiş sayıyı { ek } olarak döndürür ve sıfırlar.
     */
    @PluginMethod
    public void zikir(PluginCall call) {
        Context c = getContext();
        int ek = VakitBildirim.zikirAl(c, Boolean.TRUE.equals(call.getBoolean("on", false)), call.getString("ad", "Zikir"),
                call.getInt("n", 0), call.getInt("h", 0), !Boolean.FALSE.equals(call.getBoolean("tit", true)));
        VakitBildirim.refresh(c);
        com.getcapacitor.JSObject r = new com.getcapacitor.JSObject();
        r.put("ek", ek);
        call.resolve(r);
    }

    /** Deneme: bildirimdeki "+1" düğmesine basılmış gibi aynı PendingIntent'i gönderir (sanal telefon testi). */
    @PluginMethod
    public void zikirDene(PluginCall call) {
        try { VakitBildirim.zikirPi(getContext()).send(); call.resolve(); } catch (Exception e) { call.reject(e.getMessage()); }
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
