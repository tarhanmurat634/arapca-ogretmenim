package com.arapcaogretmenim.app;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(AlarmPlugin.class);   // susturana kadar çalan alarmlar
        registerPlugin(WidgetPlugin.class);  // ana ekran kutucuğu
        registerPlugin(SesPlugin.class);     // ses motoru: Samsung mu Google mı, Arapça ses indirme
        super.onCreate(savedInstanceState);
        alarmSustur(getIntent());
        geriTusu();
        beyazEkranKoruma();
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

    private final Handler bekci = new Handler(Looper.getMainLooper());
    private long sonKurtarma = 0;

    /**
     * Beyaz ekran koruması: Android arka plandaki sayfa çizicisini (WebView) kapatırsa ya da sayfa
     * açılışta yüklenmezse ekran bembeyaz kalıyordu. Uygulama her öne geldiğinde birkaç saniye sonra
     * sayfanın çalıştığı (window.__appStarted) sorulur; cevap yoksa sayfa yeniden yüklenir.
     * Kullanıcı verisi (localStorage) silinmez.
     */
    private void beyazEkranKoruma() {
        if (getBridge() == null) return;
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public boolean onRenderProcessGone(WebView webView, RenderProcessGoneDetail detail) {
                // Çizici kapandı: uygulama çökmesin, ekran baştan kurulsun.
                recreate();
                return true;
            }
        });
    }

    @Override
    public void onResume() {
        super.onResume();
        bekci.removeCallbacksAndMessages(null);
        bekci.postDelayed(this::sayfaKontrol, 6000);
    }

    @Override
    public void onPause() {
        bekci.removeCallbacksAndMessages(null);
        super.onPause();
    }

    private void sayfaKontrol() {
        WebView w = getBridge() != null ? getBridge().getWebView() : null;
        if (w == null) return;
        final boolean[] cevap = {false};
        w.evaluateJavascript("(function(){try{return window.__appStarted&&document.getElementById('view')?'1':'0'}catch(e){return '0'}})()", r -> {
            cevap[0] = true;
            if (!"\"1\"".equals(r)) kurtar();
        });
        // Sayfa hiç cevap vermiyorsa (çizici donmuşsa) da yeniden yüklenir.
        bekci.postDelayed(() -> { if (!cevap[0]) kurtar(); }, 3000);
    }

    private void kurtar() {
        long simdi = System.currentTimeMillis();
        if (simdi - sonKurtarma < 20000) return; // döngüye girmesin
        sonKurtarma = simdi;
        if (getBridge() != null) getBridge().reload();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        alarmSustur(intent);
    }

    /**
     * Telefonun geri tuşu: uygulama içinde bir üst sayfaya döner (window.aoBack).
     * Ana sayfadaysa ya da sayfa cevap vermezse Android'in olağan davranışı uygulanır (uygulama arka plana geçer).
     */
    private void geriTusu() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView w = getBridge() != null ? getBridge().getWebView() : null;
                if (w == null) { varsayilanGeri(this); return; }
                w.evaluateJavascript("(function(){try{return window.aoBack&&window.aoBack()?'1':'0'}catch(e){return '0'}})()", r -> {
                    if (!"\"1\"".equals(r)) varsayilanGeri(this);
                });
            }
        });
    }

    private void varsayilanGeri(OnBackPressedCallback cb) {
        cb.setEnabled(false);
        getOnBackPressedDispatcher().onBackPressed();
        cb.setEnabled(true);
    }

    /** Çalan alarmın bildirimine dokunulunca alarm susar (bildirim kendiliğinden kapanır, ses de durur). */
    private void alarmSustur(Intent i) {
        if (i != null && i.getBooleanExtra("alarmSustur", false)) {
            i.removeExtra("alarmSustur");
        }
    }
}
