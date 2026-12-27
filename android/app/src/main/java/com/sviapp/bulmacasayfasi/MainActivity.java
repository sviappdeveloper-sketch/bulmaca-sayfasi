package com.sviapp.bulmacasayfasi;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.webkit.WebViewAssetLoader;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

import org.json.JSONObject;

import java.util.concurrent.Executor;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Bulmaca Sayfası — Svi App Developer
 * Oyunun tamamı uygulamanın içindeki assets/www klasöründedir; internetsiz çalışır.
 * Google ile giriş ve Google Play Games yalnızca strings.xml'deki kimlikler doluysa açılır.
 */
public class MainActivity extends Activity {
  private static final String HOST = "appassets.androidplatform.net";

  private WebView web;
  private CredentialManager creds;
  private final Handler main = new Handler(Looper.getMainLooper());
  private final Executor onMain = main::post;
  private ConsentInformation consent;
  private final AtomicBoolean adsStarted = new AtomicBoolean(false);
  private InterstitialAd inter;
  private boolean interLoading = false;

  @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
  @Override protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    creds = CredentialManager.create(this);
    final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
        .setDomain(HOST)
        .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
        .build();
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setTextZoom(100);
    web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    web.setBackgroundColor(0xFF163380);
    web.addJavascriptInterface(new Bridge(), "BMAndroid");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        return loader.shouldInterceptRequest(r.getUrl());
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (HOST.equals(u.getHost())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
        return true;
      }
    });
    setContentView(web);
    if (saved != null) web.restoreState(saved);
    else web.loadUrl("https://" + HOST + "/assets/www/index.html");
    setupAds();
  }

  private String str(String name) {
    try {
      int id = getResources().getIdentifier(name, "string", getPackageName());
      return id == 0 ? "" : getString(id).trim();
    } catch (Exception e) { return ""; }
  }

  private void js(final String code) { main.post(() -> { if (web != null) web.evaluateJavascript(code, null); }); }

  // ---------------- Google ile giriş ----------------
  private void toGoogle(boolean ok, String val) {
    js("window.__bmGoogle&&window.__bmGoogle(" + ok + "," + JSONObject.quote(val == null ? "" : val) + ")");
  }

  private void googleSignIn() {
    String clientId = str("google_web_client_id");
    if (clientId.isEmpty()) { toGoogle(false, "ayar"); return; }
    GetSignInWithGoogleOption opt = new GetSignInWithGoogleOption.Builder(clientId).build();
    GetCredentialRequest req = new GetCredentialRequest.Builder().addCredentialOption(opt).build();
    creds.getCredentialAsync(this, req, new CancellationSignal(), onMain,
        new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
          @Override public void onResult(GetCredentialResponse r) {
            Credential c = r.getCredential();
            if (c instanceof CustomCredential && GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) {
              try {
                GoogleIdTokenCredential g = GoogleIdTokenCredential.createFrom(c.getData());
                JSONObject o = new JSONObject();
                o.put("name", g.getDisplayName() == null ? "" : g.getDisplayName());
                o.put("email", g.getId());
                Uri photo = g.getProfilePictureUri();
                o.put("photo", photo == null ? "" : photo.toString());
                toGoogle(true, o.toString());
              } catch (Exception e) { toGoogle(false, "okunamadi"); }
            } else toGoogle(false, "tur");
          }
          @Override public void onError(GetCredentialException e) {
            toGoogle(false, e instanceof GetCredentialCancellationException ? "cancel" : (e.getClass().getSimpleName() + ": " + e.getType() + " " + e.getMessage()));
          }
        });
  }

  private void googleSignOut() {
    creds.clearCredentialStateAsync(new ClearCredentialStateRequest(), new CancellationSignal(), onMain,
        new CredentialManagerCallback<Void, ClearCredentialException>() {
          @Override public void onResult(Void v) {}
          @Override public void onError(ClearCredentialException e) {}
        });
  }

  // ---------------- Reklam (AdMob, geçiş reklamı) ----------------
  // Oyun her 3 dakikada bir (oyun sürüyorsa bitince) window.BMAndroid.showAd() çağırır. Reklam yoksa ya da yüklenmediyse oyun beklemeden sürer.
  private void setupAds() {
    if (str("admob_interstitial").isEmpty()) return; // deneme paketi: reklam yok
    try {
      consent = UserMessagingPlatform.getConsentInformation(this);
      consent.requestConsentInfoUpdate(this, new ConsentRequestParameters.Builder().build(),
          () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(this, err -> { if (consent.canRequestAds()) startAds(); }),
          err -> startAds());
      if (consent.canRequestAds()) startAds();
    } catch (Exception e) { startAds(); }
  }

  private void startAds() {
    if (adsStarted.getAndSet(true)) return;
    try { MobileAds.initialize(this, st -> main.post(this::loadInter)); } catch (Exception ignored) {}
  }

  private void loadInter() {
    String unit = str("admob_interstitial");
    if (unit.isEmpty() || interLoading || inter != null) return;
    interLoading = true;
    try {
      InterstitialAd.load(this, unit, new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
        @Override public void onAdLoaded(InterstitialAd ad) { interLoading = false; inter = ad; }
        @Override public void onAdFailedToLoad(LoadAdError e) { interLoading = false; inter = null; main.postDelayed(MainActivity.this::loadInter, 60000); }
      });
    } catch (Exception e) { interLoading = false; }
  }

  private void adDone() { js("window.__bmAd&&window.__bmAd(false)"); }

  private void showAd() {
    if (inter == null) { adDone(); loadInter(); return; }
    InterstitialAd ad = inter; inter = null;
    ad.setFullScreenContentCallback(new FullScreenContentCallback() {
      @Override public void onAdDismissedFullScreenContent() { adDone(); loadInter(); }
      @Override public void onAdFailedToShowFullScreenContent(AdError e) { adDone(); loadInter(); }
    });
    js("window.__bmAd&&window.__bmAd(true)");
    try { ad.show(this); } catch (Exception e) { adDone(); loadInter(); }
  }

  // ---------------- titreşim, paylaşım ----------------
  @SuppressWarnings("deprecation")
  private void vibrate(int ms) {
    try {
      Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
      if (v == null || !v.hasVibrator()) return;
      if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(Math.max(10, ms), VibrationEffect.DEFAULT_AMPLITUDE));
      else v.vibrate(Math.max(10, ms));
    } catch (Exception ignored) {}
  }

  private void shareText(String text) {
    try {
      Intent send = new Intent(Intent.ACTION_SEND);
      send.setType("text/plain");
      send.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
      startActivity(Intent.createChooser(send, "Paylaş"));
    } catch (Exception ignored) {}
  }

  private class Bridge {
    @JavascriptInterface public void googleSignIn() { main.post(MainActivity.this::googleSignIn); }
    @JavascriptInterface public void googleSignOut() { main.post(MainActivity.this::googleSignOut); }
    @JavascriptInterface public void vibrate(final int ms) { main.post(() -> MainActivity.this.vibrate(ms)); }
    @JavascriptInterface public void share(final String text) { main.post(() -> shareText(text)); }
    @JavascriptInterface public void logErr(final String msg) {
      try { com.google.firebase.crashlytics.FirebaseCrashlytics.getInstance().recordException(new Exception("JS: " + msg)); } catch (Throwable ignored) {}
    }
    @JavascriptInterface public boolean adsOn() { return !str("admob_interstitial").isEmpty(); }
    @JavascriptInterface public void showAd() { main.post(MainActivity.this::showAd); }
    @JavascriptInterface public void ready() {}
    @JavascriptInterface public void setTheme(String t) {}
  }

  @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }

  // Geri tuşu: önce oyunun kendi geri adımı (pencereyi kapat, bir önceki sayfa); ana menüdeyse uygulamadan çık.
  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() {
    web.evaluateJavascript("(window.__bmBack?String(window.__bmBack()):'false')", v -> {
      if (v == null || !v.contains("true")) finish();
    });
  }
}
