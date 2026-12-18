# -*- coding: utf-8 -*-
"""O'zi yangilanadigan Android ilovalar: ichidagi HTML o'rniga internetdagi versiyani ochadi.
Telefon imkoniyatlari (ovoz, bildirishnoma, Excel ulashish, fayl tanlash) eski Java kodida qoladi.
python make_wrapper.py  -> out/*.apk"""
import os, re, shutil, subprocess, sys, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, r'C:\Loyihalar\nonvoyxona\src')
import caproj2gradle  # noqa: E402

SITE = 'https://muhtorxonaxrolxanov-alt.github.io/ilovalar/'
HOST = 'muhtorxonaxrolxanov-alt.github.io'
ND = r'C:\Loyihalar\nonvoyxona\dist'
APPS = [
    # nomi (apk), manba, internetdagi manzil, versionCode, versionName, Android ko'prigi nomi
    ('toshkent-rahbar', ND + r'\premium-nonvoyxona.caproj', 'nonvoyxona/toshkent-rahbar/', 41, '5.1', 'Android'),
    ('toshkent-hodim', ND + r'\premium-nonvoyxona-ishchi.caproj', 'nonvoyxona/toshkent-hodim/', 33, '4.3', 'Android'),
    ('namangan-rahbar', ND + r'\namangan-nonvoyxona.caproj', 'nonvoyxona/namangan-rahbar/', 40, '5.0', 'Android'),
    ('namangan-hodim', ND + r'\namangan-nonvoyxona-ishchi.caproj', 'nonvoyxona/namangan-hodim/', 33, '4.3', 'Android'),
    ('hisob-kitob', r'C:\Users\user\Downloads\loyiha\cap', 'hisob/', 36, '36', 'AndroidBridge'),
    ('dokon-mijoz', r'C:\Loyihalar\premium-xizmat\caproj\tayyor\Elektr-Dokon-Mijoz.caproj', 'dokon/mijoz/', 34, '2.4', 'none'),
    ('dokon-sotuvchi', r'C:\Loyihalar\premium-xizmat\caproj\tayyor\Dokon-Sotuvchi.caproj', 'dokon/sotuvchi/', 35, '2.5', 'none'),
    # Hamyon: ovozni telefonning o'zi taniydi (Android.listen) — shuning uchun nonvoyxona Java kodi asosida
    ('hamyon', ND + r'\premium-nonvoyxona.caproj', 'hamyon/', 6, '1.5', 'Android'),
    # Shogird (2026-11-18): Hisob-kitob Java kodi, lekin shogird/ sahifasini ochadi — alohida ilova
    ('shogird', r'C:\Users\user\Downloads\loyiha\cap', 'shogird/', 3, '1.2', 'AndroidBridge'),
    # Jarvis (2026-11-26): SHAXSIY — ichida ulanish kaliti bor, shuning uchun out/ ga emas, shaxsiy/ ga (saytga chiqmaydi)
    ('jarvis', ND + r'\premium-nonvoyxona.caproj', 'jarvis/', 3, '1.2', 'Android'),
    # Aqlcha (2026-12-04): aql va ilm o'yinlari (oyin/), egasining xotini uchun
    ('aqlcha', ND + r'\premium-nonvoyxona.caproj', 'oyin/', 3, '1.2', 'Android'),
]
# Telefondagi nomi va belgisi (bo'lmasa — asl nomi + " (yangi)", asl belgi)
LABEL = {'dokon-mijoz': '222 Aksessuar', 'dokon-sotuvchi': '222 Aksessuar Sotuvchi', 'hamyon': 'Hamyon', 'shogird': 'Shogird', 'jarvis': 'Jarvis', 'aqlcha': 'Aqlcha'}
ICON = {'dokon-mijoz': os.path.join(HERE, '..', 'dokon', 'mijoz', 'icon-512.png'),
        'dokon-sotuvchi': os.path.join(HERE, '..', 'dokon', 'sotuvchi', 'icon-512.png'),
        'hamyon': os.path.join(HERE, '..', 'hamyon', 'icon-512.png'),
        'shogird': os.path.join(HERE, '..', 'shogird', 'icon-512.png'),
        'jarvis': os.path.join(HERE, '..', 'jarvis', 'icon-512.png'),
        'aqlcha': os.path.join(HERE, '..', 'oyin', 'icon.png')}
APPID = {'hamyon': 'uz.hamyon.xarajat', 'shogird': 'uz.hisobkitob.shogird', 'jarvis': 'uz.muhtorxon.jarvis', 'aqlcha': 'uz.muhtorxon.aqlcha'}  # boshqa ilova Java kodidan foydalansa ham, alohida ilova bo'lib o'rnatilsin


def set_icon(gdir, png):
    from PIL import Image
    res = os.path.join(gdir, 'app', 'src', 'main', 'res')
    for d in ('mipmap', 'mipmap-anydpi-v26'):
        for f in ('ic_launcher.xml', 'ic_launcher_round.xml'):
            p = os.path.join(res, d, f)
            if os.path.exists(p): os.remove(p)
    im = Image.open(png).convert('RGB')
    for d, n in (('mipmap-mdpi', 48), ('mipmap-hdpi', 72), ('mipmap-xhdpi', 96), ('mipmap-xxhdpi', 144), ('mipmap-xxxhdpi', 192)):
        os.makedirs(os.path.join(res, d), exist_ok=True)
        r = im.resize((n, n), Image.LANCZOS)
        r.save(os.path.join(res, d, 'ic_launcher.png')); r.save(os.path.join(res, d, 'ic_launcher_round.png'))
OFF = ("<html><head><meta name=viewport content='width=device-width,initial-scale=1'></head>"
       "<body style='font-family:sans-serif;text-align:center;padding:60px 20px;background:#F6EFE3;color:#3b2414'>"
       "<div style='font-size:56px'>&#128246;</div><h2>Internet yo'q</h2><p>Birinchi ochish uchun internet kerak. Keyin internetsiz ham ochiladi.</p>"
       "<button onclick=\"location.href='%s'\" style='font-size:18px;padding:14px 28px;border-radius:12px;border:0;background:#7c2d12;color:#fff'>Qayta urinish</button></body></html>")
CLIENT = r'''
            @Override public boolean shouldOverrideUrlLoading(WebView v, android.webkit.WebResourceRequest r) {
                android.net.Uri u = r.getUrl();
                if ("https".equals(u.getScheme()) && NV_HOST.equals(u.getHost()) && !String.valueOf(u.getPath()).endsWith(".apk")) return false;
                try { startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW, u)); } catch (Exception e) {}
                return true;
            }
            @Override public void onReceivedError(WebView v, android.webkit.WebResourceRequest r, android.webkit.WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(null, NV_OFF, "text/html", "utf-8", null);
            }
'''

# 2026-12-06: pastdagi ortiqcha polosa — telefon tugmalari joyi endi sahifaning pastki rangida (ko'rinmaydi)
NVBAR = r"""
    /* 2026-12-10 (egasi): ilova TO'LIQ EKRANDA — pastdagi telefon tugmalari chizig'i (ko'k polosa) yashiriladi; pastdan surilsa vaqtincha chiqadi va o'zi yo'qoladi */
    android.webkit.WebView nvW; final android.os.Handler nvH = new android.os.Handler(android.os.Looper.getMainLooper());
    void nvHide() { try {
        android.view.Window w = getWindow();
        if (android.os.Build.VERSION.SDK_INT >= 30) { w.setDecorFitsSystemWindows(true); android.view.WindowInsetsController c = w.getInsetsController();
            if (c != null) { c.hide(android.view.WindowInsets.Type.navigationBars()); c.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); } }
        else { w.getDecorView().setSystemUiVisibility(0x00000002 | 0x00001000 | 0x00000100); }
    } catch (Exception e) {} }
    void nvBarInit(android.webkit.WebView w) { nvW = w; nvH.post(new Runnable() { public void run() { nvHide(); } }); nvH.postDelayed(nvTick, 1500); }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) nvHide(); }
    final Runnable nvTick = new Runnable() { public void run() { if (hasWindowFocus()) nvHide(); nvH.postDelayed(this, 2500); } };
"""


def jstr(s):
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'


def zip_dir(src_dir, dst_zip):
    with zipfile.ZipFile(dst_zip, 'w') as z:
        for r, _, fs in os.walk(os.path.join(src_dir, 'project')):
            for f in fs:
                p = os.path.join(r, f)
                z.write(p, os.path.relpath(p, src_dir).replace('\\', '/'))


def patch(gdir, url, bridge, label_suffix=' (yangi)'):
    main = [os.path.join(r, f) for r, _, fs in os.walk(os.path.join(gdir, 'app', 'src', 'main', 'java')) for f in fs if f == 'MainActivity.java'][0]
    j = open(main, encoding='utf-8').read()
    start = SITE + url
    j = re.sub(r'(public class MainActivity[^{]*\{)', r'\1\n    static final String NV_START = %s, NV_HOST = %s, NV_OFF = %s;\n'
               % (jstr(start).replace('\\', '\\\\'), jstr(HOST), jstr(OFF % start).replace('\\', '\\\\')), j, count=1)
    li = j.index('web.loadUrl("file:///android_asset/index.html");')
    j = j[:li] + 'web.loadUrl(NV_START); nvBarInit(web);' + j[li + len('web.loadUrl("file:///android_asset/index.html");'):]
    # loadUrl dan oldingi oxirgi WebViewClient ga tashqi havolalar va internet yo'qligini qo'shamiz
    ci = j.rfind('setWebViewClient(new WebViewClient()', 0, li)
    after = ci + len('setWebViewClient(new WebViewClient()')
    if j[after:].lstrip().startswith('{'):
        b = j.index('{', after) + 1
        j = j[:b] + CLIENT + j[b:]
    else:
        j = j[:after] + ' {' + CLIENT + '        }' + j[after:]
    if bridge == 'Android':
        k = j.index('}, "Android");')
        j = j[:k] + '    @JavascriptInterface\n            public boolean wrap() { return true; }\n        ' + j[k:]
    j = re.sub(r'(public class MainActivity[^{]*\{)', lambda m: m.group(1) + NVBAR, j, count=1)
    open(main, 'w', encoding='utf-8').write(j)
    # Yangi ilova eski ilova yonida o'rnatiladi (imzo boshqa): applicationId + ".web"
    bg = os.path.join(gdir, 'app', 'build.gradle')
    g = open(bg, encoding='utf-8').read()
    g = g.replace("defaultConfig {", "defaultConfig { applicationIdSuffix '.web';", 1)
    g = g.replace("buildTypes { release { minifyEnabled false } }",
                  "signingConfigs { rel { storeFile file('C:/Loyihalar/keys/ilovalar.jks'); storePassword new File('C:/Loyihalar/keys/parol.txt').text.trim(); keyAlias 'ilovalar'; keyPassword new File('C:/Loyihalar/keys/parol.txt').text.trim() } }\n"
                  "    buildTypes { release { minifyEnabled false; signingConfig signingConfigs.rel } }")
    open(bg, 'w', encoding='utf-8').write(g)
    sx = os.path.join(gdir, 'app', 'src', 'main', 'res', 'values', 'strings.xml')
    s = open(sx, encoding='utf-8').read()
    s = re.sub(r'(<string name="app_name">)([^<]*)(</string>)', lambda m: m.group(1) + m.group(2) + label_suffix + m.group(3), s, count=1)
    open(sx, 'w', encoding='utf-8').write(s)


GEO_FIELDS = r"""
    private android.webkit.GeolocationPermissions.Callback geoCb; private String geoOr;
    private boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }
    private boolean hasGeo() { return has("android.permission.ACCESS_FINE_LOCATION") || has("android.permission.ACCESS_COARSE_LOCATION"); }
    private void askPerms(String k, int code) {
        ArrayList<String> a = new ArrayList<String>();
        boolean all = k == null || k.length() == 0;
        if ((all || k.equals("geo")) && !hasGeo()) { a.add("android.permission.ACCESS_FINE_LOCATION"); a.add("android.permission.ACCESS_COARSE_LOCATION"); }
        if ((all || k.equals("mic")) && !has(Manifest.permission.RECORD_AUDIO)) a.add(Manifest.permission.RECORD_AUDIO);
        if ((all || k.equals("ntf")) && Build.VERSION.SDK_INT >= 33 && !has("android.permission.POST_NOTIFICATIONS")) a.add("android.permission.POST_NOTIFICATIONS");
        if (a.size() > 0) requestPermissions(a.toArray(new String[0]), code); else js("window.onPerm&&onPerm()");
    }
    // Yandex ustida turadigan oyna (2026-11-25): do'kon, non soni, ✓
    private View ov; private android.widget.TextView ovT, ovS, ovL; private boolean ovSet = false;
    private boolean canOv() { return android.provider.Settings.canDrawOverlays(this); }
    private void ovRemove() {
        if (ov == null) return;
        try { ((android.view.WindowManager) getApplicationContext().getSystemService(WINDOW_SERVICE)).removeView(ov); } catch (Exception e) {}
        ov = null;
    }
    private int dp(float v) { return (int) (v * getResources().getDisplayMetrics().density + .5f); }
    private android.graphics.drawable.GradientDrawable bg(int c, int r) { android.graphics.drawable.GradientDrawable g = new android.graphics.drawable.GradientDrawable(); g.setColor(c); g.setCornerRadius(dp(r)); return g; }
    private void ovMake(String t, String s, String l) {
        if (!canOv()) return;
        if (ov == null) {
            final android.content.Context c = getApplicationContext();
            final android.view.WindowManager wm = (android.view.WindowManager) c.getSystemService(WINDOW_SERVICE);
            final android.view.WindowManager.LayoutParams lp = new android.view.WindowManager.LayoutParams(-1, -2, android.view.WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY, android.view.WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE, android.graphics.PixelFormat.TRANSLUCENT);
            lp.gravity = android.view.Gravity.TOP; lp.y = dp(96); lp.horizontalMargin = 0f;
            FrameLayout out = new FrameLayout(c); out.setPadding(dp(8), 0, dp(8), 0);
            android.widget.LinearLayout row = new android.widget.LinearLayout(c); row.setGravity(android.view.Gravity.CENTER_VERTICAL); row.setPadding(dp(12), dp(8), dp(8), dp(8)); row.setBackground(bg(0xF2111827, 16));
            android.widget.LinearLayout col = new android.widget.LinearLayout(c); col.setOrientation(android.widget.LinearLayout.VERTICAL);
            ovT = new android.widget.TextView(c); ovT.setTextColor(0xFFFFFFFF); ovT.setTextSize(18); ovT.setTypeface(null, android.graphics.Typeface.BOLD); ovT.setMaxLines(1); ovT.setEllipsize(android.text.TextUtils.TruncateAt.END);
            ovS = new android.widget.TextView(c); ovS.setTextColor(0xFFFBBF24); ovS.setTextSize(20); ovS.setTypeface(null, android.graphics.Typeface.BOLD); ovS.setMaxLines(2);
            ovL = new android.widget.TextView(c); ovL.setTextColor(0xFFCBD5E1); ovL.setTextSize(12); ovL.setMaxLines(1); ovL.setEllipsize(android.text.TextUtils.TruncateAt.END);
            col.addView(ovT); col.addView(ovS); col.addView(ovL);
            row.addView(col, new android.widget.LinearLayout.LayoutParams(0, -2, 1f));
            android.widget.TextView ok = new android.widget.TextView(c); ok.setText("\u2713 Berildi"); ok.setTextColor(0xFFFFFFFF); ok.setTextSize(17); ok.setTypeface(null, android.graphics.Typeface.BOLD); ok.setPadding(dp(14), dp(14), dp(14), dp(14)); ok.setBackground(bg(0xFF16A34A, 12));
            ok.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { js("window.onOv&&onOv('done')"); } });
            row.addView(ok);
            android.widget.TextView x = new android.widget.TextView(c); x.setText("\u2715"); x.setTextColor(0xFFCBD5E1); x.setTextSize(18); x.setPadding(dp(12), dp(14), dp(6), dp(14));
            x.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { ovRemove(); js("window.onOv&&onOv('x')"); } });
            row.addView(x); out.addView(row);
            // barmoq bilan tepaga-pastga surish
            col.setOnTouchListener(new View.OnTouchListener() { float y0; int p0; boolean mv;
                @Override public boolean onTouch(View v, android.view.MotionEvent e) {
                    if (e.getAction() == android.view.MotionEvent.ACTION_DOWN) { y0 = e.getRawY(); p0 = lp.y; mv = false; return true; }
                    if (e.getAction() == android.view.MotionEvent.ACTION_MOVE) { float d = e.getRawY() - y0; if (Math.abs(d) > dp(6)) mv = true; if (mv && ov != null) { lp.y = Math.max(0, p0 + (int) d); try { wm.updateViewLayout(ov, lp); } catch (Exception q) {} } return true; }
                    if (e.getAction() == android.view.MotionEvent.ACTION_UP && !mv) { try { Intent i = new Intent(MainActivity.this, MainActivity.class); i.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(i); } catch (Exception q) {} return true; }
                    return true;
                } });
            try { wm.addView(out, lp); ov = out; } catch (Exception e) { ov = null; return; }
        }
        ovT.setText(t); ovS.setText(s); ovL.setText(l);
    }
    private void openAppSet() {
        try { startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (Exception e) {}
    }
"""
GEO_CHROME = r"""
            @Override public void onGeolocationPermissionsShowPrompt(String origin, android.webkit.GeolocationPermissions.Callback cb) {
                String h = Uri.parse(origin).getHost();
                if (!NV_HOST.equals(h) && !(h != null && (h.equals("yandex.uz") || h.endsWith(".yandex.uz")))) { cb.invoke(origin, false, false); return; }
                if (hasGeo()) { cb.invoke(origin, true, false); return; }
                geoCb = cb; geoOr = origin; askPerms("geo", 21);
            }
"""
GEO_BRIDGE = r"""    @JavascriptInterface
            public String permState() { return "{\"geo\":" + hasGeo() + ",\"mic\":" + has(Manifest.permission.RECORD_AUDIO) + ",\"ntf\":" + (Build.VERSION.SDK_INT < 33 || has("android.permission.POST_NOTIFICATIONS")) + ",\"sms\":" + has("android.permission.READ_SMS") + "}"; }
            @JavascriptInterface
            public void permAsk(final String k) {
                runOnUiThread(new Runnable() { @Override public void run() {
                    // "Boshqa so'ralmasin" bo'lsa oyna chiqmaydi — telefon sozlamalari ochiladi
                    String p = "geo".equals(k) ? "android.permission.ACCESS_FINE_LOCATION" : "mic".equals(k) ? Manifest.permission.RECORD_AUDIO : "android.permission.POST_NOTIFICATIONS";
                    android.content.SharedPreferences sp = getSharedPreferences("nvperm", 0);
                    if (k != null && k.length() > 0 && !has(p) && sp.getBoolean(k, false) && !shouldShowRequestPermissionRationale(p)) { openAppSet(); return; }
                    if (k != null && k.length() > 0) sp.edit().putBoolean(k, true).apply();
                    askPerms(k, 20);
                } });
            }
            @JavascriptInterface
            public boolean ovOk() { return canOv(); }
            @JavascriptInterface
            public void ovPerm() { runOnUiThread(new Runnable() { @Override public void run() { ovSet = true; try { startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()))); } catch (Exception e) { openAppSet(); } } }); }
            @JavascriptInterface
            public void ovShow(final String t, final String s, final String l) { runOnUiThread(new Runnable() { @Override public void run() { ovMake(t, s, l); } }); }
            @JavascriptInterface
            public void ovHide() { runOnUiThread(new Runnable() { @Override public void run() { ovRemove(); } }); }
            @JavascriptInterface
            public void openY(final String a, final String w) { runOnUiThread(new Runnable() { @Override public void run() {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(a))); } catch (Exception e) { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(w))); } catch (Exception e2) {} }
            } }); }
            // Karta savdosi (2026-12-03): bank SMS lari — shaxsiy telefon raqamlaridan kelganlari o'tkazib yuboriladi
            @JavascriptInterface
            public boolean smsOk() { return has("android.permission.READ_SMS"); }
            @JavascriptInterface
            public void smsAsk() { runOnUiThread(new Runnable() { @Override public void run() {
                String p = "android.permission.READ_SMS";
                android.content.SharedPreferences sp = getSharedPreferences("nvperm", 0);
                if (!has(p) && sp.getBoolean("sms", false) && !shouldShowRequestPermissionRationale(p)) { openAppSet(); return; }
                sp.edit().putBoolean("sms", true).apply();
                requestPermissions(new String[]{p, "android.permission.RECEIVE_SMS"}, 20);
            } }); }
            @JavascriptInterface
            public String smsList(String since) {
                org.json.JSONArray a = new org.json.JSONArray();
                if (!has("android.permission.READ_SMS")) return "[]";
                long s0 = 0; try { s0 = Long.parseLong(since); } catch (Exception e) {}
                android.database.Cursor c = null;
                try {
                    c = getContentResolver().query(Uri.parse("content://sms/inbox"), new String[]{"address", "body", "date"}, "date>?", new String[]{String.valueOf(s0)}, "date ASC");
                    int n = 0;
                    while (c != null && c.moveToNext() && n < 800) {
                        String ad = c.getString(0), bd = c.getString(1); long d = c.getLong(2);
                        if (ad == null || bd == null) continue;
                        if (ad.replaceAll("[0-9+ ()-]", "").length() == 0 && ad.replaceAll("[^0-9]", "").length() >= 9) continue;
                        org.json.JSONObject o = new org.json.JSONObject(); o.put("a", ad); o.put("b", bd); o.put("d", d); a.put(o); n++;
                    }
                } catch (Exception e) {} finally { if (c != null) c.close(); }
                return a.toString();
            }
            // Karta savdosi (2026-12-03): Telegram (CardXabarBot) / bank ilovasi bildirishnomalari — SMS pullik bo'lsa
            @JavascriptInterface
            public boolean ntfOk() { try { String e = android.provider.Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners"); return e != null && e.contains(getPackageName()); } catch (Exception x) { return false; } }
            @JavascriptInterface
            public void ntfAsk() { runOnUiThread(new Runnable() { @Override public void run() { try { startActivity(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")); } catch (Exception e) { openAppSet(); } } }); }
            @JavascriptInterface
            public void ntfCfg(String u, String t) { getSharedPreferences("nvntf", 0).edit().putString("u", u == null ? "" : u).putString("t", t == null ? "" : t).apply(); }
            @JavascriptInterface
            public void ntfFlush() { NvQ.sched(getApplicationContext()); }
            @JavascriptInterface
            public String ntfList(String since) {
                long s0 = 0; try { s0 = Long.parseLong(since); } catch (Exception e) {}
                org.json.JSONArray o = new org.json.JSONArray();
                try { org.json.JSONArray a = new org.json.JSONArray(getSharedPreferences("nvntf", 0).getString("q", "[]"));
                    for (int i = 0; i < a.length(); i++) { org.json.JSONObject x = a.getJSONObject(i); if (x.optLong("d") > s0) o.put(x); } } catch (Exception e) {}
                return o.toString();
            }
            @JavascriptInterface
            public void permSet() { runOnUiThread(new Runnable() { @Override public void run() { openAppSet(); } }); }
        """


def patch_perm(gdir, name):
    """Ruxsat kerak bo'lganda so'ralsin: eslatma (POST_NOTIFICATIONS) — birinchi eslatma/bildirishnomada; 222 Sotuvchi — joylashuv manifestga."""
    for r_, _, fs in os.walk(os.path.join(gdir, 'app', 'src', 'main')):
        for f in fs:
            fp = os.path.join(r_, f)
            if f == 'AndroidManifest.xml' and name == 'dokon-sotuvchi':
                m = open(fp, encoding='utf-8').read()
                if 'ACCESS_FINE_LOCATION' not in m:
                    m = m.replace('<uses-permission android:name="android.permission.INTERNET"/>', '<uses-permission android:name="android.permission.INTERNET"/>\n    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>\n    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION"/>', 1)
                    open(fp, 'w', encoding='utf-8').write(m)
            if f == 'MainActivity.java':
                j = open(fp, encoding='utf-8').read()
                if 'nvNotifPerm' in j or 'public void notifyNow(' not in j: continue
                j = re.sub(r'(public class MainActivity[^{]*\{)', r'\1\n    void nvNotifPerm() { try { if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) runOnUiThread(new Runnable() { public void run() { try { requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 73); } catch (Exception e) {} } }); } catch (Exception e) {} }\n', j, count=1)
                j = re.sub(r'(public void notifyNow\([^)]*\)\s*\{)', r'\1 nvNotifPerm();', j, count=1)
                j = re.sub(r'(public void remind\([^)]*\)\s*\{)', r'\1 nvNotifPerm();', j, count=1)
                open(fp, 'w', encoding='utf-8').write(j)


def patch_cam(gdir):
    """Hisob-kitob (2026-12-18): ilova ichida kamera — 📷 xonani 360° skanerlash (getUserMedia). Manifest CAMERA + WebView onPermissionRequest."""
    for r_, _, fs in os.walk(os.path.join(gdir, 'app', 'src', 'main')):
        for f in fs:
            fp = os.path.join(r_, f)
            if f == 'AndroidManifest.xml':
                m = open(fp, encoding='utf-8').read()
                if 'android.permission.CAMERA' not in m:
                    m = m.replace('<uses-permission android:name="android.permission.INTERNET"/>', '<uses-permission android:name="android.permission.INTERNET"/>\n    <uses-permission android:name="android.permission.CAMERA"/>\n    <uses-feature android:name="android.hardware.camera" android:required="false"/>', 1)
                    open(fp, 'w', encoding='utf-8').write(m)
            if f == 'MainActivity.java':
                j = open(fp, encoding='utf-8').read()
                if 'nvCamRq' in j or 'new WebChromeClient() {' not in j: continue
                j = j.replace('new WebChromeClient() {', 'new WebChromeClient() {\n            @Override public void onPermissionRequest(final android.webkit.PermissionRequest rq) { runOnUiThread(new Runnable() { @Override public void run() { try { if (checkSelfPermission("android.permission.CAMERA") == 0) rq.grant(rq.getResources()); else { nvCamRq = rq; requestPermissions(new String[]{"android.permission.CAMERA"}, 91); } } catch (Exception e) { try { rq.deny(); } catch (Exception x) {} } } }); }', 1)
                j = re.sub(r'(public class MainActivity[^{]*\{)', lambda m_: m_.group(1) + '\n    android.webkit.PermissionRequest nvCamRq;\n    @Override public void onRequestPermissionsResult(int c, String[] p, int[] r) { super.onRequestPermissionsResult(c, p, r); if (c == 91 && nvCamRq != null) { try { if (r.length > 0 && r[0] == 0) nvCamRq.grant(nvCamRq.getResources()); else nvCamRq.deny(); } catch (Exception e) {} nvCamRq = null; } }', j, count=1)
                open(fp, 'w', encoding='utf-8').write(j)


def patch_geo(gdir):
    """Joylashuv ruxsati + birinchi ochilishda hamma ruxsatlarni so'rash (2026-11-25)"""
    main = [os.path.join(r, f) for r, _, fs in os.walk(os.path.join(gdir, 'app', 'src', 'main', 'java')) for f in fs if f == 'MainActivity.java'][0]
    j = open(main, encoding='utf-8').read()

    def one(a, b):
        nonlocal j
        assert a in j, a
        j = j.replace(a, b, 1)
    one('    private WebView web;', '    private WebView web;' + GEO_FIELDS)
    one('web.setWebChromeClient(new WebChromeClient() {', 'web.setWebChromeClient(new WebChromeClient() {' + GEO_CHROME)
    one('s.setDomStorageEnabled(true);', 's.setDomStorageEnabled(true);\n        s.setGeolocationEnabled(true);')
    k = j.index('}, "Android");')
    j = j[:k] + GEO_BRIDGE + j[k:]
    one('super.onRequestPermissionsResult(code, p, g);', """super.onRequestPermissionsResult(code, p, g);
        if (geoCb != null && (code == 20 || code == 21)) { try { geoCb.invoke(geoOr, hasGeo(), false); } catch (Exception e) {} geoCb = null; }
        if (code == 20 || code == 21) { js("window.onPerm&&onPerm()"); return; }""")
    one('        RES = true;', '        RES = true;\n        ovRemove();\n        js("window.onPerm&&onPerm()");\n        if (ovSet) { ovSet = false; js("window.onOv&&onOv(\'perm\')"); }')
    one('        if (ACT == this) ACT = null;', '        if (ACT == this) ACT = null;\n        ovRemove();')
    one('web.loadUrl(NV_START);', 'web.loadUrl(NV_START);\n        web.postDelayed(new Runnable() { @Override public void run() { try { if (!hasGeo() || !has(Manifest.permission.RECORD_AUDIO) || (Build.VERSION.SDK_INT >= 33 && !has("android.permission.POST_NOTIFICATIONS"))) askPerms("", 20); } catch (Exception e) {} } }, 1500);\n        web.postDelayed(new Runnable() { @Override public void run() { try { android.content.SharedPreferences sp = getSharedPreferences("nvperm", 0); if (!has("android.permission.SEND_SMS") && sp.getInt("tx1", 0) < 3) { sp.edit().putInt("tx1", sp.getInt("tx1", 0) + 1).apply(); requestPermissions(new String[]{"android.permission.SEND_SMS"}, 20); } else if (has("android.permission.SEND_SMS") && !String.valueOf(android.provider.Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners")).contains(getPackageName()) && sp.getInt("tx2", 0) < 2) { sp.edit().putInt("tx2", sp.getInt("tx2", 0) + 1).apply(); android.widget.Toast.makeText(getApplicationContext(), "Kirish kodlari SMS bilan ketishi uchun bildirishnomalarni o`qishga ruxsat bering", android.widget.Toast.LENGTH_LONG).show(); startActivity(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")); } } catch (Exception e) {} } }, 6000);')
    open(main, 'w', encoding='utf-8').write(j)
    mf = os.path.join(gdir, 'app', 'src', 'main', 'AndroidManifest.xml')
    m = open(mf, encoding='utf-8').read()
    m = m.replace('<uses-permission android:name="android.permission.INTERNET"/>', '<uses-permission android:name="android.permission.INTERNET"/>\n    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>\n    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION"/>\n    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW"/>\n    <uses-permission android:name="android.permission.READ_SMS"/>\n    <uses-permission android:name="android.permission.RECEIVE_SMS"/>\n    <uses-permission android:name="android.permission.SEND_SMS"/>\n    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>\n    <uses-feature android:name="android.hardware.location.gps" android:required="false"/>\n    <uses-feature android:name="android.hardware.microphone" android:required="false"/>', 1)
    m = m.replace('</application>', '    <service android:name=".NvNotif" android:exported="true" android:label="Karta savdosi" android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE">\n            <intent-filter><action android:name="android.service.notification.NotificationListenerService"/></intent-filter>\n        </service>\n        <service android:name=".NvJob" android:exported="false" android:permission="android.permission.BIND_JOB_SERVICE"/>\n        <receiver android:name=".NvSms" android:exported="true" android:permission="android.permission.BROADCAST_SMS">\n            <intent-filter android:priority="999"><action android:name="android.provider.Telephony.SMS_RECEIVED"/></intent-filter>\n        </receiver>\n    </application>', 1)
    open(mf, 'w', encoding='utf-8').write(m)
    pkg = re.search(r'^package\s+([\w.]+);', j, re.M).group(1)
    for _n, _t in (('NvNotif', NTF_JAVA), ('NvQ', NVQ_JAVA), ('NvJob', JOB_JAVA), ('NvSms', SMSR_JAVA), ('NvTx', NVTX_JAVA)):
        open(os.path.join(os.path.dirname(main), _n + '.java'), 'w', encoding='utf-8').write(_t.replace('PKG', pkg))


# Karta savdosi (2026-12-03): pul TUSHGANI haqidagi bildirishnomalar (Telegram CardXabarBot, Click, Payme, bank ilovalari) navbatga yoziladi.
# Faqat summa (UZS/so'm/сум) + kirim so'zi bor xabarlar saqlanadi; boshqa xabarlar o'qilmaydi va saqlanmaydi.
NTF_JAVA = r"""package PKG;
import android.app.Notification;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
public class NvNotif extends NotificationListenerService {
    @Override public void onNotificationPosted(StatusBarNotification sbn) {
        try {
            String pk = sbn.getPackageName();
            if (pk.equals(getPackageName())) return;
            if (pk.contains("telegram") && NvTx.take(this, sbn)) return; // ilovaga kirish kodi SMS i (2026-12-10)
            Bundle e = sbn.getNotification().extras; if (e == null) return;
            CharSequence ti = e.getCharSequence(Notification.EXTRA_TITLE), tx = e.getCharSequence(Notification.EXTRA_BIG_TEXT);
            if (tx == null) tx = e.getCharSequence(Notification.EXTRA_TEXT);
            CharSequence[] ln = e.getCharSequenceArray(Notification.EXTRA_TEXT_LINES);
            String b = tx == null ? "" : tx.toString();
            if (ln != null && ln.length > 0) { StringBuilder sb = new StringBuilder(); for (CharSequence c : ln) if (c != null) sb.append(c).append('\n'); if (sb.length() > b.length()) b = sb.toString(); }
            if (b.length() < 6 || !NvQ.MON.matcher(b).find() || (!NvQ.fin(pk) && !NvQ.INC.matcher(b).find())) return;
            NvQ.add(getApplicationContext(), pk + "|" + (ti == null ? "" : ti.toString()), b, sbn.getPostTime());
        } catch (Exception x) {}
    }
}
"""
# 📲 SMS (2026-12-10): hisob boti egasiga «NVSMS:<imzo>:<raqam>:<matn>» xabarini yuboradi → shu telefon (egasining sim kartasi)
# o'sha raqamga oddiy SMS yuboradi va bildirishnomani o'chiradi. Imzo HMAC (kalit GAS claude-koprik.js NVSMS_K bilan bir xil).
# APK ochiq turgani uchun cheklovlar: faqat 998…, matn «kodi» so'zli, soatiga 15 ta, bitta raqamga soatiga 4 ta.
NVTX_JAVA = r"""package PKG;
import android.app.Notification;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.Parcelable;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.telephony.SmsManager;
import org.json.JSONArray;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
public class NvTx {
    static final String K = "22ae3b971e0486366bdfa06a75456dc4";
    static final Pattern P = Pattern.compile("NVSMS:([0-9a-f]{12}):(998\\d{9}):([^\\n]{1,160})");
    static String sig(String s) throws Exception {
        javax.crypto.Mac m = javax.crypto.Mac.getInstance("HmacSHA256"); m.init(new javax.crypto.spec.SecretKeySpec(K.getBytes("UTF-8"), "HmacSHA256"));
        byte[] h = m.doFinal(s.getBytes("UTF-8")); StringBuilder b = new StringBuilder(); for (int i = 0; i < 6; i++) b.append(String.format("%02x", h[i] & 255)); return b.toString();
    }
    static boolean take(NotificationListenerService svc, StatusBarNotification sbn) {
        Bundle e = sbn.getNotification().extras; if (e == null) return false;
        StringBuilder all = new StringBuilder();
        for (String k : new String[]{Notification.EXTRA_TITLE, Notification.EXTRA_TEXT, Notification.EXTRA_BIG_TEXT}) { CharSequence c = e.getCharSequence(k); if (c != null) all.append(c).append('\n'); }
        CharSequence[] ln = e.getCharSequenceArray(Notification.EXTRA_TEXT_LINES); if (ln != null) for (CharSequence c : ln) if (c != null) all.append(c).append('\n');
        try { Parcelable[] ms = e.getParcelableArray(Notification.EXTRA_MESSAGES); if (ms != null) for (Parcelable p : ms) if (p instanceof Bundle) { CharSequence c = ((Bundle) p).getCharSequence("text"); if (c != null) all.append(c).append('\n'); } } catch (Exception x) {}
        Matcher m = P.matcher(all); boolean any = false;
        while (m.find()) { any = true; try { send(svc.getApplicationContext(), m.group(1), m.group(2), m.group(3).trim()); } catch (Exception x) {} }
        if (any) try { svc.cancelNotification(sbn.getKey()); } catch (Exception x) {}
        return any;
    }
    static synchronized void send(Context c, String s, String p, String t) throws Exception {
        if (!s.equals(sig(p + "|" + t)) || !t.toLowerCase().contains("kod")) return;
        SharedPreferences sp = c.getSharedPreferences("nvtx", 0); long now = System.currentTimeMillis();
        JSONArray d = new JSONArray(sp.getString("d", "[]")), r = new JSONArray(); int hour = 0, mine = 0;
        for (int i = 0; i < d.length(); i++) { String[] a = d.getString(i).split("\\|"); if (a.length < 3) continue; long at = Long.parseLong(a[2]);
            if (a[0].equals(s)) return; // bir xil buyruq ikki marta kelsa (Telegram bildirishnomasi yangilanganda)
            if (now - at < 36e5) { hour++; if (a[1].equals(p)) mine++; }
            if (now - at < 864e5) r.put(d.getString(i)); }
        if (hour >= 15 || mine >= 4) return;
        if (c.checkSelfPermission("android.permission.SEND_SMS") != 0) return;
        SmsManager sm = android.os.Build.VERSION.SDK_INT >= 31 ? c.getSystemService(SmsManager.class) : SmsManager.getDefault();
        sm.sendMultipartTextMessage("+" + p, null, sm.divideMessage(t), null, null);
        r.put(s + "|" + p + "|" + now); sp.edit().putString("d", r.toString()).apply();
    }
}
"""
# Umumiy navbat: telefonda saqlanadi, internet bo'lganda (ilova yopiq bo'lsa ham) JobScheduler serverga yuboradi
NVQ_JAVA = r"""package PKG;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.regex.Pattern;
public class NvQ {
    static final Pattern MON = Pattern.compile("(?i)(uzs|so['‘’`]?m|сум|сўм|\\bsum\\b)");
    static final Pattern INC = Pattern.compile("(?i)(popoln|пополн|postup|поступ|zachisl|зачисл|kirim|tushdi|keldi|perevod na|перевод на|перевел|получ|o.tkazildi|qabul qilindi|➕|\\+\\s?\\d)");
    static boolean fin(String pk) { pk = pk.toLowerCase(); return pk.contains("click") || pk.contains("payme") || pk.contains("bank") || pk.contains("uzum") || pk.contains("paynet") || pk.contains("humo") || pk.contains("uzcard") || pk.contains("xalq") || pk.contains("anor") || pk.contains("tbc"); }
    static synchronized void add(Context c, String a, String b, long d) {
        SharedPreferences sp = c.getSharedPreferences("nvntf", 0);
        try {
            JSONArray q = new JSONArray(sp.getString("q", "[]"));
            for (int i = Math.max(0, q.length() - 60); i < q.length(); i++) if (b.equals(q.getJSONObject(i).optString("b"))) return;
            JSONObject o = new JSONObject(); o.put("i", "kq" + d + "_" + Integer.toHexString(b.hashCode())); o.put("a", a); o.put("b", b.length() > 600 ? b.substring(0, 600) : b); o.put("d", d); q.put(o);
            JSONArray r = new JSONArray(); for (int i = Math.max(0, q.length() - 400); i < q.length(); i++) r.put(q.get(i));
            sp.edit().putString("q", r.toString()).commit();
        } catch (Exception e) {}
        sched(c);
    }
    static void sched(Context c) {
        try {
            android.app.job.JobScheduler js = (android.app.job.JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            js.schedule(new android.app.job.JobInfo.Builder(7101, new ComponentName(c, NvJob.class)).setRequiredNetworkType(android.app.job.JobInfo.NETWORK_TYPE_ANY).setPersisted(true).setBackoffCriteria(30000, android.app.job.JobInfo.BACKOFF_POLICY_EXPONENTIAL).build());
        } catch (Exception e) {}
    }
    static String post(String u, String body) throws Exception {
        java.net.HttpURLConnection h = (java.net.HttpURLConnection) new java.net.URL(u).openConnection();
        h.setInstanceFollowRedirects(false); h.setConnectTimeout(20000); h.setReadTimeout(40000); h.setDoOutput(true); h.setRequestMethod("POST");
        h.setRequestProperty("Content-Type", "text/plain;charset=utf-8");
        h.getOutputStream().write(body.getBytes("UTF-8"));
        int code = h.getResponseCode();
        if (code == 301 || code == 302 || code == 303 || code == 307) { String loc = h.getHeaderField("Location"); h.disconnect(); if (loc == null) return null; h = (java.net.HttpURLConnection) new java.net.URL(loc).openConnection(); h.setConnectTimeout(20000); h.setReadTimeout(40000); code = h.getResponseCode(); }
        if (code != 200) return null;
        java.io.InputStream in = h.getInputStream(); java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream(); byte[] buf = new byte[4096]; int n;
        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
        in.close(); return bo.toString("UTF-8");
    }
    /** true = yuboradigan narsa qolmadi */
    static boolean flush(Context c) {
        for (int round = 0; round < 10; round++) {
            SharedPreferences sp = c.getSharedPreferences("nvntf", 0);
            String u = sp.getString("u", ""), t = sp.getString("t", "");
            if (u.length() == 0 || t.length() == 0) return true;
            JSONArray items = new JSONArray(); ArrayList<String> ids = new ArrayList<String>();
            synchronized (NvQ.class) {
                try {
                    JSONArray q = new JSONArray(sp.getString("q", "[]"));
                    for (int i = 0; i < q.length() && items.length() < 40; i++) {
                        JSONObject x = q.getJSONObject(i); if (x.optInt("s") == 1) continue;
                        JSONObject it = new JSONObject(); it.put("i", x.getString("i")); it.put("k", "kraw"); it.put("a", x.optString("a")); it.put("b", x.optString("b")); it.put("d", x.optLong("d")); it.put("t", x.optLong("d"));
                        items.put(it); ids.add(x.getString("i"));
                    }
                } catch (Exception e) { return true; }
            }
            if (items.length() == 0) return true;
            try {
                JSONObject body = new JSONObject(); body.put("a", "put"); body.put("tok", t); body.put("items", items);
                String res = post(u, body.toString());
                if (res == null || !res.contains("\"ok\"")) return false;
                synchronized (NvQ.class) {
                    JSONArray q = new JSONArray(sp.getString("q", "[]"));
                    for (int i = 0; i < q.length(); i++) { JSONObject x = q.getJSONObject(i); if (ids.contains(x.optString("i"))) x.put("s", 1); }
                    sp.edit().putString("q", q.toString()).commit();
                }
            } catch (Exception e) { return false; }
        }
        return false;
    }
}
"""
JOB_JAVA = r"""package PKG;
import android.app.job.JobParameters;
import android.app.job.JobService;
public class NvJob extends JobService {
    @Override public boolean onStartJob(final JobParameters p) {
        new Thread(new Runnable() { @Override public void run() { boolean ok = false; try { ok = NvQ.flush(getApplicationContext()); } catch (Exception e) {} jobFinished(p, !ok); } }).start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters p) { return true; }
}
"""
SMSR_JAVA = r"""package PKG;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.telephony.SmsMessage;
public class NvSms extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent in) {
        try {
            SmsMessage[] m = android.provider.Telephony.Sms.Intents.getMessagesFromIntent(in);
            if (m == null || m.length == 0) return;
            String a = m[0].getOriginatingAddress(); if (a == null) return;
            if (a.replaceAll("[0-9+ ()-]", "").length() == 0 && a.replaceAll("[^0-9]", "").length() >= 9) return;
            StringBuilder sb = new StringBuilder(); for (SmsMessage x : m) if (x != null && x.getMessageBody() != null) sb.append(x.getMessageBody());
            String b = sb.toString(); if (!NvQ.MON.matcher(b).find()) return;
            NvQ.add(c.getApplicationContext(), "sms|" + a, b, System.currentTimeMillis());
        } catch (Exception e) {}
    }
}
"""


def patch_bio(gdir):
    """Kirish qulfi uchun barmoq izi (2026-12-01): NvBio.java + ko'prikda bioAvail/bioAuth + USE_BIOMETRIC"""
    ma = [os.path.join(r, f) for r, _, fs in os.walk(os.path.join(gdir, 'app', 'src', 'main', 'java')) for f in fs if f == 'MainActivity.java']
    if not ma: return
    j = open(ma[0], encoding='utf-8').read()
    if 'bioAuth' in j: return
    pkg = re.search(r'^package\s+([\w.]+);', j, re.M).group(1)
    t = open(os.path.join(HERE, 'NvBio.java.txt'), encoding='utf-8').read().replace('__PKG__', pkg)
    open(os.path.join(os.path.dirname(ma[0]), 'NvBio.java'), 'w', encoding='utf-8').write(t)
    if 'public static class Bridge' in j:  # Hisob-kitob / Shogird
        k = j.index('        @JavascriptInterface\n        public void bg(')
        j = j[:k] + '        @JavascriptInterface public boolean bioAvail() { return NvBio.avail(a); }\n        @JavascriptInterface public void bioAuth() { NvBio.auth(a, a.web); }\n\n' + j[k:]
    elif '}, "Android");' in j:  # nonvoyxona Java (Hamyon va boshqalar)
        k = j.index('}, "Android");')
        j = j[:k] + '            @android.webkit.JavascriptInterface public boolean bioAvail() { return NvBio.avail(MainActivity.this); }\n            @android.webkit.JavascriptInterface public void bioAuth() { NvBio.auth(MainActivity.this, web); }\n' + j[k:]
    else:
        return
    open(ma[0], 'w', encoding='utf-8').write(j)
    mf = os.path.join(gdir, 'app', 'src', 'main', 'AndroidManifest.xml'); m = open(mf, encoding='utf-8').read()
    if 'USE_BIOMETRIC' not in m:
        m = m.replace('<uses-permission android:name="android.permission.INTERNET"/>', '<uses-permission android:name="android.permission.INTERNET"/>\n    <uses-permission android:name="android.permission.USE_BIOMETRIC"/>', 1)
        open(mf, 'w', encoding='utf-8').write(m)


# Google Play uchun (2026-12-01): com.example.* nomi Play'da taqiqlangan — alohida nom, AAB, cheklangan ruxsatlarsiz
PLAYID = {'hisob-kitob': 'uz.muhtorxon.hisobkitob', 'hamyon': 'uz.muhtorxon.hamyon', 'shogird': 'uz.muhtorxon.shogird',
          'dokon-mijoz': 'uz.muhtorxon.aksessuar', 'dokon-sotuvchi': 'uz.muhtorxon.aksessuar.sotuvchi'}
PLAY = '--play' in sys.argv


def play_patch(gdir, name):
    bg = os.path.join(gdir, 'app', 'build.gradle'); g = open(bg, encoding='utf-8').read()
    g = re.sub(r"applicationIdSuffix\s+'[^']*';?\s*", '', g)
    g = re.sub(r"applicationId\s+'[^']*'", "applicationId '%s'" % PLAYID[name], g)
    open(bg, 'w', encoding='utf-8').write(g)
    mf = os.path.join(gdir, 'app', 'src', 'main', 'AndroidManifest.xml'); m = open(mf, encoding='utf-8').read()
    m = re.sub(r'\s*<uses-permission android:name="android.permission.(USE_EXACT_ALARM|SYSTEM_ALERT_WINDOW)"/>', '', m)
    m = m.replace('android:name="android.permission.SCHEDULE_EXACT_ALARM" android:maxSdkVersion="32"', 'android:name="android.permission.SCHEDULE_EXACT_ALARM"')
    open(mf, 'w', encoding='utf-8').write(m)


def build(only=None):
    out = os.path.join(HERE, 'out'); os.makedirs(out, exist_ok=True)
    env = dict(os.environ)
    jdk = [os.path.join(r'C:\Program Files\Microsoft', d) for d in os.listdir(r'C:\Program Files\Microsoft') if d.startswith('jdk-17')][0]
    env['JAVA_HOME'] = jdk; env['ANDROID_HOME'] = r'C:\Android'; env['GRADLE_OPTS'] = '-Djavax.net.ssl.trustStoreType=Windows-ROOT'
    env['Path'] = jdk + r'\bin;C:\Android\gradle\bin;' + env.get('Path', '')
    for name, src, url, vc, vn, bridge in APPS:
        if only and name not in only: continue
        gdir = os.path.join(HERE, 'gradle', name)
        cap = src
        if os.path.isdir(src):
            cap = os.path.join(HERE, name + '.zip'); zip_dir(src, cap)
        caproj2gradle.convert(cap, gdir)
        bg = os.path.join(gdir, 'app', 'build.gradle')
        g = open(bg, encoding='utf-8').read()
        g = re.sub(r'versionCode \d+', 'versionCode %d' % vc, g); g = re.sub(r"versionName '[^']*'", "versionName '%s'" % vn, g)
        if name in APPID: g = re.sub(r"applicationId\s+'[^']*'", "applicationId '%s'" % APPID[name], g)
        open(bg, 'w', encoding='utf-8').write(g)
        if name == 'jarvis':  # telefon darhol ulangan bo'lsin: kalit havolada (APK faqat egasiga yuboriladi)
            import json; url = url + '#k=' + json.load(open(r'C:\Loyihalar\jarvis\koprik.json', encoding='utf-8'))['key']
        patch(gdir, url, bridge)
        _ma = [os.path.join(r, f) for r, _, fs in os.walk(os.path.join(gdir, 'app', 'src')) for f in fs if f == 'MainActivity.java']
        for _f in _ma:  # Jarvis va boshqalar: javob ovozi (Sardor) tugma bosilmasa ham chalinsin
            _j = open(_f, encoding='utf-8').read()
            if 'setMediaPlaybackRequiresUserGesture' not in _j:
                _j = re.sub(r'(\w+)\.setJavaScriptEnabled\(true\);', r'\1.setJavaScriptEnabled(true); \1.setMediaPlaybackRequiresUserGesture(false);', _j, count=1)
                open(_f, 'w', encoding='utf-8').write(_j)
        if name in ('toshkent-rahbar', 'namangan-rahbar'): patch_geo(gdir)
        patch_perm(gdir, name)
        patch_bio(gdir)
        if name in ('hisob-kitob', 'shogird'): patch_cam(gdir)
        if name in LABEL:
            sx = os.path.join(gdir, 'app', 'src', 'main', 'res', 'values', 'strings.xml')
            s = open(sx, encoding='utf-8').read()
            s = re.sub(r'(<string name="app_name">)[^<]*(</string>)', lambda m: m.group(1) + LABEL[name] + m.group(2), s, count=1)
            open(sx, 'w', encoding='utf-8').write(s)
        if name in ICON: set_icon(gdir, ICON[name])
        if PLAY:
            if name not in PLAYID: continue
            play_patch(gdir, name)
            r = subprocess.run('gradle bundleRelease --no-daemon -q', cwd=gdir, env=env, shell=True, capture_output=True, text=True)
            aab = os.path.join(gdir, 'app', 'build', 'outputs', 'bundle', 'release', 'app-release.aab')
            if r.returncode or not os.path.exists(aab): print('XATO', name, (r.stdout + r.stderr)[-2500:]); sys.exit(1)
            od = os.path.join(HERE, 'play'); os.makedirs(od, exist_ok=True)
            dst = os.path.join(od, '%s-%s.aab' % (name, vn)); shutil.copy(aab, dst); print('OK PLAY', name, os.path.getsize(dst) // 1024, 'KB ->', dst)
            continue
        r = subprocess.run('gradle assembleRelease --no-daemon -q', cwd=gdir, env=env, shell=True, capture_output=True, text=True)
        apk = os.path.join(gdir, 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk')
        if r.returncode or not os.path.exists(apk):
            print('XATO', name, (r.stdout + r.stderr)[-2500:]); sys.exit(1)
        od = os.path.join(HERE, 'shaxsiy') if name == 'jarvis' else out; os.makedirs(od, exist_ok=True)
        dst = os.path.join(od, '%s-%s.apk' % (name, vn)); shutil.copy(apk, dst)
        print('OK', name, os.path.getsize(dst) // 1024, 'KB ->', dst)


if __name__ == '__main__':
    build([x for x in sys.argv[1:] if not x.startswith('--')] or None)
