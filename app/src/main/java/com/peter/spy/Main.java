package com.peter.spy;
import android.app.Activity; import android.os.Bundle; import android.webkit.*; import android.view.WindowManager;
public class Main extends Activity {
  WebView w; PermissionRequest pend; volatile int dlState=0, dlPct=0, updState=0; volatile String updJson=null;
  @Override protected void onCreate(Bundle b) { super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    w = new WebView(this); setContentView(w);
    WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);
    w.setWebViewClient(new WebViewClient(){ @Override public boolean shouldOverrideUrlLoading(WebView v, String u){ if(u.startsWith("mailto:")){ try{ startActivity(new android.content.Intent(android.content.Intent.ACTION_SENDTO, android.net.Uri.parse(u))); }catch(Exception e){} return true;} return false; } });
    w.setWebChromeClient(new WebChromeClient(){ @Override public void onPermissionRequest(final PermissionRequest r){ runOnUiThread(new Runnable(){ public void run(){
      boolean mic=false; for(String x: r.getResources()) if(PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) mic=true;
      if(!mic){ r.deny(); return; }
      if(checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)==android.content.pm.PackageManager.PERMISSION_GRANTED){ r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); }
      else { pend=r; requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 7); } } }); } });
    w.addJavascriptInterface(new Object(){
      @JavascriptInterface public void share(final String t){ runOnUiThread(new Runnable(){ public void run(){ try{ android.content.Intent i=new android.content.Intent(android.content.Intent.ACTION_SEND); i.setType("text/plain"); i.putExtra(android.content.Intent.EXTRA_TEXT,t); startActivity(android.content.Intent.createChooser(i,"شارك")); }catch(Exception e){} } }); }
      @JavascriptInterface public boolean mail(String to, String subject){ try{ android.content.Intent i=new android.content.Intent(android.content.Intent.ACTION_SENDTO, android.net.Uri.parse("mailto:")); i.putExtra(android.content.Intent.EXTRA_EMAIL,new String[]{to}); i.putExtra(android.content.Intent.EXTRA_SUBJECT,subject); startActivity(i); return true; }catch(Exception e){ return false; } }
      @JavascriptInterface public void keepOn(final boolean on){ runOnUiThread(new Runnable(){ public void run(){ if(on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); } }); }
      @JavascriptInterface public void speaker(final boolean on){ speaker2(on,false); }
      @JavascriptInterface public void orient(final boolean land){ runOnUiThread(new Runnable(){ public void run(){ setRequestedOrientation(land? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED); } }); }
      @JavascriptInterface public void speakerOff(){ speaker2(false,true); }
      void speaker2(final boolean on, final boolean end){ runOnUiThread(new Runnable(){ public void run(){ try{ android.media.AudioManager am=(android.media.AudioManager)getSystemService(AUDIO_SERVICE); if(end){ am.setSpeakerphoneOn(false); am.setMode(android.media.AudioManager.MODE_NORMAL);} else { am.setMode(android.media.AudioManager.MODE_IN_COMMUNICATION); am.setSpeakerphoneOn(on);} }catch(Exception e){} } }); }
      @JavascriptInterface public int versionCode(){ try{ return getPackageManager().getPackageInfo(getPackageName(),0).versionCode; }catch(Exception e){ return 0; } }
      @JavascriptInterface public boolean canInstall(){ try{ if(android.os.Build.VERSION.SDK_INT>=26) return getPackageManager().canRequestPackageInstalls(); return true; }catch(Exception e){ return false; } }
      @JavascriptInterface public void installSettings(){ runOnUiThread(new Runnable(){ public void run(){ try{ android.content.Intent i=new android.content.Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES); i.setData(android.net.Uri.parse("package:"+getPackageName())); startActivity(i); }catch(Exception e){} } }); }
      @JavascriptInterface public void checkUpdate(final String url){
        if(updState==1||updState==2) return; updState=1; updJson=null;
        new Thread(new Runnable(){ public void run(){
          try{
            java.net.HttpURLConnection c=(java.net.HttpURLConnection)new java.net.URL(url).openConnection();
            c.setInstanceFollowRedirects(true); c.setConnectTimeout(8000); c.setReadTimeout(8000);
            c.setRequestProperty("User-Agent","lamma-updater");
            int code=c.getResponseCode(); if(code<200||code>=300) throw new java.io.IOException("http "+code);
            java.io.InputStream in=c.getInputStream(); java.io.ByteArrayOutputStream bo=new java.io.ByteArrayOutputStream();
            byte[] buf=new byte[8192]; int n,tot=0;
            while((n=in.read(buf))>0){ bo.write(buf,0,n); tot+=n; if(tot>262144) break; }
            in.close();
            updJson=new String(bo.toByteArray(),"UTF-8"); updState=2;
          }catch(Exception e){ updState=3; }
        }}).start();
      }
      @JavascriptInterface public int updateJsonState(){ return updState; }
      @JavascriptInterface public String updateJson(){ return updJson==null?"":updJson; }
      @JavascriptInterface public String diag(){ try{
          return "wv="+android.os.Build.VERSION.SDK_INT+" pkg="+getPackageName();
        }catch(Exception e){ return ""; } }
      @JavascriptInterface public int updateState(){ return dlState; }
      @JavascriptInterface public int updatePct(){ return dlPct; }
      @JavascriptInterface public boolean downloadUpdate(final String url){ if(dlState==1) return true; dlState=1; dlPct=0;
        new Thread(new Runnable(){ public void run(){
          java.io.File out=new java.io.File(getCacheDir(),"update.apk");
          try{
            java.net.HttpURLConnection c=(java.net.HttpURLConnection)new java.net.URL(url).openConnection();
            c.setInstanceFollowRedirects(true); c.setConnectTimeout(15000); c.setReadTimeout(25000);
            c.setRequestProperty("User-Agent","lamma-updater");
            int code=c.getResponseCode(); if(code<200||code>=300) throw new java.io.IOException("http "+code);
            long total=c.getContentLength(); java.io.InputStream in=c.getInputStream();
            java.io.FileOutputStream fo=new java.io.FileOutputStream(out);
            byte[] buf=new byte[16384]; long got=0; int n;
            while((n=in.read(buf))>0){ fo.write(buf,0,n); got+=n; if(total>0) dlPct=(int)(got*100/total); }
            fo.flush(); fo.close(); in.close();
            if(out.length()<100000) throw new java.io.IOException("too small");
            dlPct=100; dlState=2;
            runOnUiThread(new Runnable(){ public void run(){ startInstall(); } });
          }catch(Exception e){ dlState=3; try{ out.delete(); }catch(Exception x){} }
        }}).start(); return true; }
      void startInstall(){ try{
          android.net.Uri u=android.net.Uri.parse("content://"+getPackageName()+".apk/update.apk");
          android.content.Intent i=new android.content.Intent(android.content.Intent.ACTION_VIEW);
          i.setDataAndType(u,"application/vnd.android.package-archive");
          i.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION|android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
          startActivity(i);
        }catch(Exception e){ dlState=3; } }
      @JavascriptInterface public void copy(final String t){ runOnUiThread(new Runnable(){ public void run(){ try{ ((android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("code",t)); }catch(Exception e){} } }); }
    }, "AndroidShare");
    w.setBackgroundColor(0xFF10131f);
    w.loadUrl("file:///android_asset/index.html"); }
  @Override public void onRequestPermissionsResult(int c, String[] p, int[] g){ super.onRequestPermissionsResult(c,p,g); if(c==7&&pend!=null){ if(g.length>0&&g[0]==android.content.pm.PackageManager.PERMISSION_GRANTED) pend.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else pend.deny(); pend=null; } }
  @Override public void onBackPressed() { w.evaluateJavascript("window.__androidBack?__androidBack():false", v -> { if (!"true".equals(v)) finish(); }); }
}
