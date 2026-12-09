package com.arapcaogretmenim.app;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(AlarmPlugin.class);   // susturana kadar çalan alarmlar
        super.onCreate(savedInstanceState);
        alarmSustur(getIntent());
        // Uygulama güncellenince WebView'in önbelleğindeki eski sürüm dosyaları temizlenir.
        // Böylece güncelleme sonrası eski (hatalı) JavaScript yüklenmez. Kullanıcı verisi (localStorage) korunur.
        SharedPreferences prefs = getSharedPreferences("arapca_ogretmenim", MODE_PRIVATE);
        String current = BuildConfig.VERSION_NAME + "-" + BuildConfig.VERSION_CODE;
        if (!current.equals(prefs.getString("webview_surum", ""))) {
            WebView webView = getBridge() != null ? getBridge().getWebView() : null;
            if (webView != null) {
                webView.clearCache(true);
                webView.reload();
            }
            prefs.edit().putString("webview_surum", current).apply();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        alarmSustur(intent);
    }

    /** Çalan alarmın bildirimine dokunulunca alarm susar. */
    private void alarmSustur(Intent i) {
        if (i != null && i.getBooleanExtra("alarmSustur", false)) {
            AlarmService.stop(this);
            i.removeExtra("alarmSustur");
        }
    }
}
