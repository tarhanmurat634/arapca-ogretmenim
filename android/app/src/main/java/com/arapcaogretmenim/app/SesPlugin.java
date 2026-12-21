package com.arapcaogretmenim.app;

import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Telefonun metin okuma (ses) motoru: hangisi seçili, Google'ın motoru var mı; Arapça ses indirme ve ayar sayfalarını açar.
 * Samsung'un kendi motoru Arapça okumaz; Arapça için Google'ın motoru seçili olmalıdır.
 */
@CapacitorPlugin(name = "AoSes")
public class SesPlugin extends Plugin {
    static final String GOOGLE = "com.google.android.tts";

    /** { motor: varsayılan motorun paket adı ("" bilinmiyorsa), google: Google motoru yüklü ve açık mı } */
    @PluginMethod
    public void durum(PluginCall call) {
        Context c = getContext();
        String motor = "";
        try { String m = Settings.Secure.getString(c.getContentResolver(), "tts_default_synth"); if (m != null) motor = m; } catch (Exception e) { }
        // Ayar hiç değiştirilmemişse boş gelir; o zaman Android'in kendi seçtiği motor sorulur (ses motoruna bağlanmadan okunur).
        if (motor.isEmpty()) {
            try { TextToSpeech t = new TextToSpeech(c, st -> { }); String d = t.getDefaultEngine(); if (d != null) motor = d; t.shutdown(); } catch (Exception e) { }
        }
        boolean google = false;
        try { ApplicationInfo ai = c.getPackageManager().getApplicationInfo(GOOGLE, 0); google = ai.enabled; } catch (PackageManager.NameNotFoundException e) { }
        JSObject r = new JSObject();
        r.put("motor", motor);
        r.put("google", google);
        call.resolve(r);
    }

    /** Arapça ses verisini indirme sayfası: Google motoru varsa doğrudan onunki (motor seçme ekranı çıkmaz). */
    @PluginMethod
    public void kur(PluginCall call) {
        Context c = getContext();
        Intent i = new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        Intent g = new Intent(i).setPackage(GOOGLE);
        try {
            if (g.resolveActivity(c.getPackageManager()) != null) c.startActivity(g);
            else c.startActivity(i);
            call.resolve();
        } catch (Exception e) { call.reject("ses indirme sayfası açılamadı: " + e.getMessage()); }
    }

    /** Telefonun "Metin okuma" ayar sayfası (tercih edilen motor burada seçilir). */
    @PluginMethod
    public void ayar(PluginCall call) {
        Context c = getContext();
        try { c.startActivity(new Intent("com.android.settings.TTS_SETTINGS").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); call.resolve(); }
        catch (Exception e) {
            try { c.startActivity(new Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); call.resolve(); }
            catch (Exception e2) { call.reject("ayarlar açılamadı"); }
        }
    }

    /**
     * Uygulamayı yeniden başlatır: okuma eklentisi ses motoruna yalnızca açılışta bağlanır, motor değişince yeniden açılmalıdır.
     * Kayıtların diske yazılması için kısa süre beklenir (localStorage).
     */
    @PluginMethod
    public void yenidenBaslat(PluginCall call) {
        android.app.Activity a = getActivity();
        if (a == null) { call.reject("etkinlik yok"); return; }
        call.resolve();
        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
            try {
                Intent i = a.getPackageManager().getLaunchIntentForPackage(a.getPackageName());
                if (i == null) return;
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                a.startActivity(i);
                a.finishAffinity();
                Runtime.getRuntime().exit(0);
            } catch (Exception e) { }
        }, 1500);
    }

    /** Google'ın ses uygulamasının Play Store sayfası (yüklü değilse ya da kapalıysa). */
    @PluginMethod
    public void magaza(PluginCall call) {
        Context c = getContext();
        try { c.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + GOOGLE)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); call.resolve(); }
        catch (Exception e) {
            try { c.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + GOOGLE)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); call.resolve(); }
            catch (Exception e2) { call.reject("Play Store açılamadı"); }
        }
    }
}
