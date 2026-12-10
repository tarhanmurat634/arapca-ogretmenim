package com.arapcaogretmenim.app;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;

/** Uygulamadan alarmları kurmak için: AoAlarm.set({ alarms }), status(), ring(), stop(). */
@CapacitorPlugin(name = "AoAlarm")
public class AlarmPlugin extends Plugin {
    @PluginMethod
    public void set(PluginCall call) {
        try {
            JSArray list = call.getArray("alarms", new JSArray());
            int n = AlarmStore.replace(getContext(), new JSONArray(list.toString()));
            JSObject r = new JSObject();
            r.put("count", n);
            r.put("exact", AlarmStore.exactOk(getContext()));
            call.resolve(r);
        } catch (Exception e) { call.reject(e.getMessage()); }
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject r = new JSObject();
        r.put("count", AlarmStore.load(getContext()).length());
        r.put("exact", AlarmStore.exactOk(getContext()));
        call.resolve(r);
    }

    /** Deneme: alarmı hemen çalar (susturana kadar). */
    @PluginMethod
    public void ring(PluginCall call) {
        String t = call.getString("title", "⏰ Deneme alarmı"), b = call.getString("body", "Susturmak için dokunun ya da Sustur'a basın");
        if (!AlarmService.start(getContext(), 0, t, b)) AlarmStore.ring(getContext(), 0, t, b);
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        AlarmStore.stop(getContext(), call.getInt("id", 0));
        AlarmService.stop(getContext());
        call.resolve();
    }
}
