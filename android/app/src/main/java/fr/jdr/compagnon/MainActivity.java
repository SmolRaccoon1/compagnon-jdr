package fr.jdr.compagnon;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Affiche l'appli web embarquée. Fonctionne sans connexion ; Internet ne sert qu'à la synchro. */
public class MainActivity extends Activity {
    // Adresse fictive en https : nécessaire pour le chiffrement et le stockage de la page
    private static final String HOTE = "compagnon.localhost";
    private static final int OUVRIR = 1, ENREGISTRER = 2;
    private WebView web;
    private ValueCallback<Uri[]> choix;
    private String aEcrire;

    @Override
    protected void onCreate(Bundle etat) {
        super.onCreate(etat);
        web = new WebView(this);
        FrameLayout cadre = new FrameLayout(this);
        cadre.setBackgroundColor(0xFF1F1016);
        cadre.addView(web, new FrameLayout.LayoutParams(-1, -1));
        // Android 15 dessine sous les barres système : on garde la page entre elles, clavier compris
        if (Build.VERSION.SDK_INT >= 30) cadre.setOnApplyWindowInsetsListener((v, i) -> {
            android.graphics.Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(b.left, b.top, b.right, b.bottom);
            return WindowInsets.CONSUMED;
        });
        setContentView(cadre);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Pont(), "AndroidJDR");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return HOTE.equals(r.getUrl().getHost()) ? lire(r.getUrl().getPath()) : null;
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOTE.equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { dire("Aucun navigateur pour ouvrir ce lien."); }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (choix != null) choix.onReceiveValue(null);
                choix = cb;
                String[] a = p.getAcceptTypes();
                boolean photo = a != null && a.length > 0 && a[0] != null && a[0].startsWith("image/");
                Intent i = new Intent(photo ? Intent.ACTION_GET_CONTENT : Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType(photo ? "image/*" : "*/*");
                try { startActivityForResult(i, OUVRIR); return true; } catch (Exception e) { choix = null; return false; }
            }
        });
        web.loadUrl("https://" + HOTE + "/index.html");
    }

    private static boolean fr() { return "fr".equals(java.util.Locale.getDefault().getLanguage()); }

    private WebResourceResponse lire(String chemin) {
        String c = chemin == null || chemin.equals("/") ? "index.html" : chemin.substring(1);
        String t = c.endsWith(".html") ? "text/html" : c.endsWith(".js") ? "text/javascript" : c.endsWith(".css") ? "text/css"
                : c.endsWith(".woff") ? "font/woff" : c.endsWith(".png") ? "image/png" : "application/json";
        try {
            InputStream f = getAssets().open(c);
            return new WebResourceResponse(t, t.startsWith("text") ? "utf-8" : null, f);
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Introuvable", null, null);
        }
    }

    /** Appelé par la page pour enregistrer une sauvegarde là où l'utilisateur le choisit. */
    private class Pont {
        @JavascriptInterface
        public void enregistrer(String nom, String texte) {
            runOnUiThread(() -> {
                aEcrire = texte;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, nom);
                try { startActivityForResult(i, ENREGISTRER); } catch (Exception e) { dire("Aucune appli de fichiers disponible."); }
            });
        }

        /** Copie automatique dans Téléchargements/Compagnon JDR : elle survit à une désinstallation. Android 10 et plus. */
        @JavascriptInterface
        public boolean copieAuto(String nom, String texte) {
            if (Build.VERSION.SDK_INT < 29 || nom == null || texte == null || !nom.matches("[\\w-]{1,40}\\.json")) return false;
            try {
                ContentResolver r = getContentResolver();
                Uri base = MediaStore.Downloads.EXTERNAL_CONTENT_URI, u = null;
                String dossier = Environment.DIRECTORY_DOWNLOADS + "/Compagnon JDR/";
                try (Cursor c = r.query(base, new String[]{MediaStore.MediaColumns._ID},
                        MediaStore.MediaColumns.DISPLAY_NAME + "=? AND " + MediaStore.MediaColumns.RELATIVE_PATH + "=?", new String[]{nom, dossier}, null)) {
                    if (c != null && c.moveToFirst()) u = ContentUris.withAppendedId(base, c.getLong(0));
                }
                if (u == null) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.MediaColumns.DISPLAY_NAME, nom);
                    v.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
                    v.put(MediaStore.MediaColumns.RELATIVE_PATH, dossier);
                    u = r.insert(base, v);
                }
                if (u == null) return false;
                try (OutputStream o = r.openOutputStream(u, "wt")) {
                    if (o == null) return false;
                    o.write(texte.getBytes(StandardCharsets.UTF_8));
                }
                return true;
            } catch (Exception e) { return false; }
        }

        /** Lit une page d'aidedd.org collée par l'utilisateur, et rien d'autre. Réponse par pageLue(id, texte). */
        @JavascriptInterface
        public void lirePage(String adresse, String id) {
            if (adresse == null || id == null || !id.matches("p\\d{1,9}")) return;
            new Thread(() -> {
                String t = null;
                HttpURLConnection c = null;
                try {
                    URL u = new URL(adresse);
                    for (int saut = 0; saut < 4; saut++) {
                        boolean sur = "https".equals(u.getProtocol()) && ("www.aidedd.org".equals(u.getHost()) || "aidedd.org".equals(u.getHost())) && u.getPort() == -1;
                        if (!sur) break;
                        c = (HttpURLConnection) u.openConnection();
                        c.setInstanceFollowRedirects(false);
                        c.setConnectTimeout(10000);
                        c.setReadTimeout(10000);
                        int n = c.getResponseCode();
                        if (n >= 300 && n < 400 && c.getHeaderField("Location") != null) { u = new URL(u, c.getHeaderField("Location")); c.disconnect(); continue; }
                        if (n != 200) break;
                        try (InputStream f = c.getInputStream()) {
                            ByteArrayOutputStream o = new ByteArrayOutputStream();
                            byte[] b = new byte[8192];
                            for (int l; (l = f.read(b)) > 0 && o.size() < 2000000; ) o.write(b, 0, l);
                            t = new String(o.toByteArray(), StandardCharsets.UTF_8);
                        }
                        break;
                    }
                } catch (Exception e) { t = null; } finally { if (c != null) c.disconnect(); }
                String js = "pageLue('" + id + "'," + (t == null ? "null" : JSONObject.quote(t)) + ")";
                runOnUiThread(() -> web.evaluateJavascript(js, null));
            }).start();
        }

        /** Partage un texte court (un personnage) avec une autre appli. */
        @JavascriptInterface
        public void partager(String texte) {
            if (texte == null || texte.length() > 200000) return;
            runOnUiThread(() -> {
                try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texte), null)); }
                catch (Exception e) { dire(fr() ? "Aucune appli pour partager." : "No app to share with."); }
            });
        }
    }

    @Override
    protected void onActivityResult(int code, int res, Intent d) {
        super.onActivityResult(code, res, d);
        Uri u = res == RESULT_OK && d != null ? d.getData() : null;
        if (code == OUVRIR && choix != null) {
            choix.onReceiveValue(u == null ? null : new Uri[]{u});
            choix = null;
        } else if (code == ENREGISTRER && u != null && aEcrire != null) {
            try (OutputStream o = getContentResolver().openOutputStream(u)) {
                o.write(aEcrire.getBytes(StandardCharsets.UTF_8));
                dire(fr() ? "Sauvegarde enregistrée." : "Backup saved.");
            } catch (Exception e) { dire(fr() ? "Échec de l'enregistrement." : "Saving failed."); }
            aEcrire = null;
        }
    }

    private void dire(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

    /** Retour : ferme d'abord les panneaux de la page. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.retour&&retour())", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    @Override protected void onPause() { web.evaluateJavascript("typeof Store!=='undefined'&&Store.s&&Store.ecrire()", null); super.onPause(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
