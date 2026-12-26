package com.cihan.sihirlimeyveagaci;

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        enableWebViewAutoplay();
    }

    @Override
    public void onStart() {
        super.onStart();
        enableWebViewAutoplay();
    }

    private void enableWebViewAutoplay() {
        try {
            if (this.getBridge() != null) {
                WebView webView = this.getBridge().getWebView();
                if (webView != null) {
                    WebSettings settings = webView.getSettings();
                    settings.setMediaPlaybackRequiresUserGesture(false);
                }
            }
        } catch (Exception ignored) {
            // Keep app safe if WebView isn't ready yet
        }
    }
}
