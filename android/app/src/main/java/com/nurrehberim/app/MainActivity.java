package com.nurrehberim.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import java.util.Locale;

/** Nur Rehberim web uygulamasını (assets) tam ekran bir WebView içinde çalıştırır. */
public class MainActivity extends Activity {
    private static final String ADRES = "https://appassets.androidplatform.net/assets/index.html";
    private static final int KONUM_IZNI = 7;

    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsHazir = false;
    private GeolocationPermissions.Callback konumCevap;
    private String konumKaynak;

    @Override
    protected void onCreate(Bundle kayit) {
        super.onCreate(kayit);

        final WebViewAssetLoader yukleyici = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web = new WebView(this);
        setContentView(web);

        WebSettings ayar = web.getSettings();
        ayar.setJavaScriptEnabled(true);
        ayar.setDomStorageEnabled(true);
        ayar.setDatabaseEnabled(true);
        ayar.setMediaPlaybackRequiresUserGesture(false);
        ayar.setGeolocationEnabled(true);
        ayar.setAllowFileAccess(false);
        ayar.setAllowContentAccess(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest istek) {
                return yukleyici.shouldInterceptRequest(istek.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest istek) {
                Uri u = istek.getUrl();
                if ("appassets.androidplatform.net".equals(u.getHost())) return false;
                // Dış bağlantılar (ör. kuran.diyanet.gov.tr) tarayıcıda açılır
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* tarayıcı yok */ }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String kaynak, GeolocationPermissions.Callback cevap) {
                if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    cevap.invoke(kaynak, true, false);
                } else {
                    konumCevap = cevap;
                    konumKaynak = kaynak;
                    requestPermissions(new String[]{
                            Manifest.permission.ACCESS_COARSE_LOCATION,
                            Manifest.permission.ACCESS_FINE_LOCATION}, KONUM_IZNI);
                }
            }
        });

        web.addJavascriptInterface(new Kopru(), "NurAndroid");

        tts = new TextToSpeech(this, durum -> {
            if (durum == TextToSpeech.SUCCESS && tts != null) {
                int sonuc = tts.setLanguage(new Locale("ar"));
                tts.setSpeechRate(0.75f);
                ttsHazir = sonuc != TextToSpeech.LANG_MISSING_DATA && sonuc != TextToSpeech.LANG_NOT_SUPPORTED;
            }
        });

        if (kayit != null) web.restoreState(kayit);
        else web.loadUrl(ADRES);
    }

    @Override
    public void onRequestPermissionsResult(int kod, String[] izinler, int[] sonuclar) {
        super.onRequestPermissionsResult(kod, izinler, sonuclar);
        if (kod == KONUM_IZNI && konumCevap != null) {
            boolean verildi = sonuclar.length > 0 && sonuclar[0] == PackageManager.PERMISSION_GRANTED;
            konumCevap.invoke(konumKaynak, verildi, false);
            konumCevap = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle cikti) {
        super.onSaveInstanceState(cikti);
        if (web != null) web.saveState(cikti);
    }

    @Override
    protected void onDestroy() {
        if (tts != null) { tts.stop(); tts.shutdown(); }
        if (web != null) web.destroy();
        super.onDestroy();
    }

    /** Sayfadaki JavaScript'in çağırdığı köprü: Arapça sesli okuma. */
    private class Kopru {
        @JavascriptInterface
        public boolean konus(String metin) {
            if (!ttsHazir || tts == null) return false;
            tts.speak(metin, TextToSpeech.QUEUE_FLUSH, null, "nur");
            return true;
        }

        @JavascriptInterface
        public boolean sesVar() {
            return ttsHazir;
        }
    }
}
