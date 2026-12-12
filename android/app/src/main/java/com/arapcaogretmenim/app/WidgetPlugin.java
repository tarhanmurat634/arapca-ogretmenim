package com.arapcaogretmenim.app;

import android.content.Context;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Uygulamadan ana ekran kutucuğuna veri: AoWidget.set({ data }) (widget.js hazırlar). */
@CapacitorPlugin(name = "AoWidget")
public class WidgetPlugin extends Plugin {
    @PluginMethod
    public void set(PluginCall call) {
        String data = call.getString("data", null);
        if (data == null) { call.reject("veri yok"); return; }
        Context c = getContext();
        c.getSharedPreferences(AoWidget.PREFS, Context.MODE_PRIVATE).edit().putString(AoWidget.KEY, data).apply();
        AoWidget.updateAll(c);
        call.resolve();
    }
}
