package com.motoreallife.brazil;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import android.graphics.Color;

public class MainActivity extends Activity {
    // Depois de hospedar a pasta client, troque pelo endereço HTTPS do jogo.
    private static final String GAME_URL = "https://moto-real-life-brazil-server-rhjn.onrender.com";
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
            View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        WebView web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient());
        setContentView(web);
        if (GAME_URL.contains("SEU-SITE-DO-JOGO")) {
            TextView msg = new TextView(this);
            msg.setTextColor(Color.WHITE); msg.setBackgroundColor(Color.rgb(12,20,29));
            msg.setTextSize(18); msg.setPadding(32,32,32,32);
            msg.setText("MOTO REAL LIFE BRAZIL\\n\\nO app Android está preparado. Para abrir o jogo, hospede a pasta client e substitua GAME_URL em MainActivity.java pelo endereço HTTPS publicado. Depois gere o APK no Android Studio.");
            setContentView(msg);
        } else web.loadUrl(GAME_URL);
    }
    @Override public void onBackPressed() { super.onBackPressed(); }
}
