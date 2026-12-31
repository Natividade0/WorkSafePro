package br.com.jmv.campo;

import android.app.Activity;
import android.app.KeyguardManager;
import java.nio.charset.StandardCharsets;
import android.content.*;
import android.hardware.biometrics.BiometricPrompt;
import android.net.Uri;
import android.os.*;
import android.provider.*;
import android.security.keystore.*;
import android.util.Base64;
import android.view.WindowManager;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Button;
import android.webkit.*;
import org.json.JSONObject;
import java.io.*;
import java.security.KeyStore;
import java.util.*;
import java.util.zip.GZIPInputStream;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;

public class MainActivity extends Activity {
    private static final long IDLE_MS=12*60*60*1000L;
    private static final String SESSION_ALIAS="sst-local-session-v1";
    private static final String ORIGIN="https://appassets.androidplatform.net/";
    private WebView web;
    private Preview preview;
    private ValueCallback<Uri[]> selection;
    private Uri camera;
    private File sending;
    private String folderId;
    private CancellationSignal prompt;
    private final Handler timer=new Handler(Looper.getMainLooper());
    private boolean foreground,locking,destroyed;
    private long last;
    private final Runnable forceLock=()->finishLock();
    private final Runnable lock=()->beginLock();
    private void reset(){
        last=SystemClock.elapsedRealtime();
        timer.removeCallbacks(lock);
        if(foreground&&!locking&&!destroyed)timer.postDelayed(lock,IDLE_MS);
    }
    private void closeTransient(){
        if(preview!=null){try{preview.dismiss();}catch(RuntimeException ignored){}preview=null;}
        if(prompt!=null){try{prompt.cancel();}catch(RuntimeException ignored){}prompt=null;}
    }
    private void beginLock(){
        if(destroyed||web==null||locking)return;
        locking=true;timer.removeCallbacks(lock);clearSession();closeTransient();
        web.setVisibility(View.INVISIBLE);
        timer.postDelayed(forceLock,3000);
        web.evaluateJavascript("window.nativeLock ? nativeLock() : Device.locked()",null);
    }
    private void finishLock(){
        if(destroyed||web==null)return;
        timer.removeCallbacks(forceLock);
        locking=true;closeTransient();
        web.setVisibility(View.INVISIBLE);
        web.loadUrl(ORIGIN+"index.html");
    }
    @Override public void onUserInteraction(){super.onUserInteraction();if(!locking)reset();}
    @Override protected void onResume(){
        super.onResume();foreground=true;
        if(SystemClock.elapsedRealtime()-last>=IDLE_MS&&web!=null)beginLock();
        else if(!locking)reset();
    }
    @Override protected void onPause(){
        foreground=false;timer.removeCallbacks(lock);
        if(web!=null&&!destroyed&&!locking)web.evaluateJavascript("window.nativePause && nativePause()",null);
        super.onPause();
    }
    @Override protected void onDestroy(){
        destroyed=true;foreground=false;timer.removeCallbacksAndMessages(null);
        closeTransient();selection=null;
        if(web!=null){WebView old=web;web=null;if(old.getParent() instanceof ViewGroup)((ViewGroup)old.getParent()).removeView(old);old.destroy();}
        super.onDestroy();
    }
    private void rendererLost(WebView lost){
        if(lost.getParent() instanceof ViewGroup)((ViewGroup)lost.getParent()).removeView(lost);
        if(web==lost){web=null;selection=null;camera=null;locking=false;timer.removeCallbacksAndMessages(null);closeTransient();}
        lost.destroy();
        if(destroyed||isFinishing())return;
        LinearLayout layout=new LinearLayout(this);layout.setOrientation(LinearLayout.VERTICAL);layout.setPadding(32,48,32,32);
        TextView text=new TextView(this);text.setText("A interface foi interrompida pelo Android. Reabra o SST Campo para recuperar seus registros e a última cópia automática.");text.setTextSize(18);
        Button retry=new Button(this);retry.setText("Reabrir SST Campo");retry.setOnClickListener(v->{if(web==null&&!destroyed){createWeb();reset();}});
        layout.addView(text);layout.addView(retry);setContentView(layout);
    }
    private File shared(String name){File d=new File(getCacheDir(),"share");d.mkdirs();return new File(d,name);}
    private Uri uri(File f){return new Uri.Builder().scheme("content").authority(getPackageName()+".files").appendPath(f.getName()).build();}
    @Override protected void onCreate(Bundle state){
        super.onCreate(state);
        applyAppearance(true);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE,WindowManager.LayoutParams.FLAG_SECURE);
        File[] temp=shared("x").getParentFile().listFiles();
        if(temp!=null)for(File f:temp)if(f.lastModified()<System.currentTimeMillis()-3600000)f.delete();
        createWeb();
    }
    private void applyAppearance(boolean dark){
        getWindow().setStatusBarColor(dark ? 0xff080a0e : 0xfff2f5f7);
        getWindow().setNavigationBarColor(dark ? 0xff080a0e : 0xfff2f5f7);
        int flags = android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | android.view.View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        int current = getWindow().getDecorView().getSystemUiVisibility();
        getWindow().getDecorView().setSystemUiVisibility(dark ? current & ~flags : current | flags);
        if(web!=null)web.setBackgroundColor(dark ? 0xff080a0e : 0xfff2f5f7);
    }
    private void createWeb(){
        web=new WebView(this);web.setBackgroundColor(0xff080a0e);setContentView(web);
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setBlockNetworkLoads(true);
        web.addJavascriptInterface(new Bridge(),"Device");
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail detail){rendererLost(v);return true;}
            @Override public void onPageFinished(WebView v,String url){
                if(v==web&&!destroyed&&url.equals(ORIGIN+"index.html")){locking=false;v.setVisibility(View.VISIBLE);reset();}
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                String url=r.getUrl().toString();
                if(url.startsWith(ORIGIN)){
                    String file=url.substring(ORIGIN.length());
                    if(file.matches("[a-z]+\\.(html|css|js|webp|png)"))try{
                        String mime=file.endsWith("js")?"application/javascript":file.endsWith("css")?"text/css":file.endsWith("png")?"image/png":file.endsWith("webp")?"image/webp":"text/html";
                        InputStream in=file.equals("vendor.js")?new GZIPInputStream(getAssets().open("vendor.js.gz")):getAssets().open(file);
                        return new WebResourceResponse(mime,"UTF-8",in);
                    }catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",null);
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(selection!=null)selection.onReceiveValue(null);
                selection=cb;camera=null;
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE);
                if(params.isCaptureEnabled()){
                    camera=uri(shared(UUID.randomUUID()+".jpg"));
                    i=new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT,camera)
                        .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_READ_URI_PERMISSION);
                }else {
                    // Keep mixed selections (photo/PDF proof, PDF/ZIP verification)
                    // available instead of dropping all but the first accepted MIME.
                    LinkedHashSet<String> accepted=new LinkedHashSet<>();
                    for(String spec:params.getAcceptTypes())if(spec!=null)for(String raw:spec.split(",")){
                        String type=raw.trim();
                        if(".zip".equalsIgnoreCase(type))type="application/zip";
                        if(".pdf".equalsIgnoreCase(type))type="application/pdf";
                        if(type.matches("[a-zA-Z0-9*.+_-]+/[a-zA-Z0-9*.+_-]+")&&!type.equals("*/*"))accepted.add(type);
                    }
                    if(accepted.size()==1)i.setType(accepted.iterator().next());
                    else if(accepted.size()>1)i.setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,accepted.toArray(new String[0]));
                    if(params.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE)i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);
                }
                try{startActivityForResult(i,1);}catch(Exception e){selection=null;cb.onReceiveValue(null);notice("Use a galeria para importar a foto.");}
                return true;
            }
        });
        reset();web.loadUrl(ORIGIN+"index.html");
    }
    @Override public void onBackPressed(){if(web!=null&&!locking&&!destroyed)web.evaluateJavascript("window.nativeBack && nativeBack()",null);else if(web==null)super.onBackPressed();}
    private void js(String name,String value){runOnUiThread(()->{if(web!=null&&!destroyed&&!locking)web.evaluateJavascript("window."+name+" && "+name+"("+JSONObject.quote(value)+")",null);});}
    private void notice(String value){js("notice",value);}
    private SharedPreferences prefs(){return getSharedPreferences("vault",0);}
    private void copy(File f,Uri to) throws IOException{
        try(FileInputStream input=new FileInputStream(f);OutputStream out=getContentResolver().openOutputStream(to,"wt")){
            byte[] buf=new byte[65536];int count;
            while((count=input.read(buf))!=-1)out.write(buf,0,count);
        }
    }
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        Uri u=result==RESULT_OK&&data!=null?data.getData():null;
        if(code==1&&selection!=null){
            ArrayList<Uri> picked=new ArrayList<>();
            if(result==RESULT_OK){
                if(camera!=null)u=camera;
                if(u!=null&&"content".equals(u.getScheme()))picked.add(u);
                ClipData clips=camera==null&&data!=null?data.getClipData():null;
                if(clips!=null)for(int idx=0;idx<Math.min(clips.getItemCount(),11);idx++){
                    Uri item=clips.getItemAt(idx).getUri();
                    if(item!=null&&"content".equals(item.getScheme())&&!picked.contains(item))picked.add(item);
                }
            }
            ValueCallback<Uri[]> cb=selection;selection=null;camera=null;
            cb.onReceiveValue(picked.isEmpty()?null:picked.toArray(new Uri[0]));
        }else if(code==2){
            File f=sending;sending=null;if(f==null)return;
            boolean temporaryZip=f.getName().endsWith(".zip");
            if(u==null){if(temporaryZip)f.delete();return;}final Uri destination=u;
            new Thread(()->{try{copy(f,destination);js("saved",f.getName());}catch(Exception e){notice("Falha ao salvar o arquivo.");}finally{if(temporaryZip)f.delete();}}).start();
        }else if(code==3&&u!=null){
            try{
                getContentResolver().takePersistableUriPermission(u,Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                prefs().edit().putString("dir"+folderId,u.toString()).apply();js("folderReady",folderId);
            }catch(Exception e){notice("Não foi possível acessar a pasta.");}
        }
    }
    private void biometric(String id,String secret){
        try{
            String alias="sst"+id;
            KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
            Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
            boolean enroll=!secret.isEmpty();
            if(enroll){
                KeyGenerator kg=KeyGenerator.getInstance("AES","AndroidKeyStore");
                kg.init(new KeyGenParameterSpec.Builder(alias,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
                    .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                    .setUserAuthenticationRequired(true).build());
                cipher.init(Cipher.ENCRYPT_MODE,kg.generateKey());
            }else{
                String iv=prefs().getString(alias+"iv","");
                cipher.init(Cipher.DECRYPT_MODE,ks.getKey(alias,null),new GCMParameterSpec(128,Base64.decode(iv,0)));
            }
            prompt=new CancellationSignal();
            new BiometricPrompt.Builder(this).setTitle("SST Campo").setSubtitle(enroll?"Ativar acesso biométrico":"Desbloquear conta")
                .setNegativeButton("Cancelar",getMainExecutor(),(d,n)->{}).build()
                .authenticate(new BiometricPrompt.CryptoObject(cipher),prompt,getMainExecutor(),new BiometricPrompt.AuthenticationCallback(){
                    @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r){
                        try{
                            Cipher c=r.getCryptoObject().getCipher();
                            if(enroll){
                                prefs().edit().putString(alias,Base64.encodeToString(c.doFinal(Base64.decode(secret,0)),2))
                                    .putString(alias+"iv",Base64.encodeToString(c.getIV(),2)).apply();
                                notice("Biometria ativada.");
                            }else js("unlocked",id+":"+Base64.encodeToString(c.doFinal(Base64.decode(prefs().getString(alias,""),0)),2));
                        }catch(Exception e){notice("Entre com sua senha.");}
                    }
                    @Override public void onAuthenticationError(int code,CharSequence msg){notice(msg.toString());}
                });
        }catch(Exception e){notice("Entre com senha e ative a biometria em Conta.");}
    }
    // The local database key is encrypted with a non-exportable Android Keystore key;
    // neither the password nor the raw key is written to preferences.
    private boolean secureDevice(){
        KeyguardManager km=(KeyguardManager)getSystemService(KEYGUARD_SERVICE);
        return km!=null&&km.isDeviceSecure()&&!km.isDeviceLocked();
    }
    private synchronized void clearSession(){
        prefs().edit().remove("sessionBlob").remove("sessionIv").remove("sessionUntil").commit();
    }
    private synchronized boolean rememberSession(String id,String secret){
        if(!secureDevice()||!id.matches("[0-9a-f]{64}")||secret.length()>64)return false;
        try{
            if(Base64.decode(secret,Base64.DEFAULT).length!=32)return false;
            KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
            if(!ks.containsAlias(SESSION_ALIAS)){
                KeyGenerator kg=KeyGenerator.getInstance("AES","AndroidKeyStore");
                kg.init(new KeyGenParameterSpec.Builder(SESSION_ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
                    .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                    .setUnlockedDeviceRequired(true).build());kg.generateKey();
            }
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE,ks.getKey(SESSION_ALIAS,null));
            return prefs().edit().putString("sessionBlob",Base64.encodeToString(c.doFinal((id+":"+secret).getBytes(StandardCharsets.UTF_8)),Base64.NO_WRAP))
                .putString("sessionIv",Base64.encodeToString(c.getIV(),Base64.NO_WRAP))
                .putLong("sessionUntil",System.currentTimeMillis()+IDLE_MS).commit();
        }catch(Exception e){clearSession();return false;}
    }
    private synchronized String restoreSession(){
        if(!secureDevice())return "";
        long remaining=prefs().getLong("sessionUntil",0)-System.currentTimeMillis();
        if(remaining<=0||remaining>IDLE_MS){clearSession();return "";}
        try{
            KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE,ks.getKey(SESSION_ALIAS,null),new GCMParameterSpec(128,Base64.decode(prefs().getString("sessionIv",""),0)));
            String value=new String(c.doFinal(Base64.decode(prefs().getString("sessionBlob",""),0)),StandardCharsets.UTF_8);
            if(!value.matches("[0-9a-f]{64}:[A-Za-z0-9+/=]{44}"))throw new IllegalArgumentException();
            return value;
        }catch(Exception e){clearSession();return "";}
    }
    private void saveFile(File f){
        if(destroyed||locking||f==null||!f.isFile())return;
        try{
            sending=f;
            startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType(f.getName().endsWith(".pdf")?"application/pdf":f.getName().endsWith(".zip")?"application/zip":"application/octet-stream").putExtra(Intent.EXTRA_TITLE,f.getName()),2);
        }catch(RuntimeException e){sending=null;notice("Não foi possível abrir o seletor de arquivos.");}
    }
    private void sharePdf(File f){
        if(destroyed||locking||f==null||!f.isFile())return;
        try{
            Uri target=uri(f);
            Intent i=new Intent(Intent.ACTION_SEND).setType("application/pdf").putExtra(Intent.EXTRA_STREAM,target);
            i.setClipData(ClipData.newRawUri(f.getName(),target));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(Intent.createChooser(i,"Compartilhar PDF"));
        }catch(RuntimeException e){notice("Não foi possível compartilhar o PDF.");}
    }
    public class Bridge {
        @JavascriptInterface public void appearance(boolean dark){runOnUiThread(()->{if(!destroyed)applyAppearance(dark);});}
        private File file;
        @JavascriptInterface public boolean canRemember(){return secureDevice();}
        @JavascriptInterface public boolean remember(String id,String secret){return rememberSession(id,secret);}
        @JavascriptInterface public String restoreSession(){return MainActivity.this.restoreSession();}
        @JavascriptInterface public void forgetSession(){clearSession();}
        @JavascriptInterface public void locked(){clearSession();runOnUiThread(()->{if(!destroyed&&web!=null)finishLock();});}
        @JavascriptInterface public void bio(String id,String secret){runOnUiThread(()->biometric(id,secret));}
        @JavascriptInterface public void disable(String id){
            try{KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);ks.deleteEntry("sst"+id);
                prefs().edit().remove("sst"+id).remove("sst"+id+"iv").apply();}catch(Exception e){notice("Falha ao remover biometria.");}
        }
        @JavascriptInterface public void permission(){
            if(Build.VERSION.SDK_INT>=33)runOnUiThread(()->{if(!destroyed&&foreground&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=android.content.pm.PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},9);});
        }
        @JavascriptInterface public void dates(String id,String values){
            getSharedPreferences("dates",0).edit().putStringSet(id,new HashSet<>(Arrays.asList(values.split(",")))).apply();
            Reminder.schedule(MainActivity.this);
        }
        @JavascriptInterface public void folder(String id){
            folderId=id;runOnUiThread(()->{try{if(!destroyed)startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE),3);}catch(RuntimeException e){notice("Não foi possível abrir a pasta.");}});
        }
        @JavascriptInterface public boolean hasFolder(String id){return prefs().contains("dir"+id);}
        @JavascriptInterface public void stop(String id){prefs().edit().remove("dir"+id).apply();}
        @JavascriptInterface public boolean chunk(String name,String b64,boolean first){
            if(!name.matches("[a-zA-Z0-9_-]+\\.(sst|pdf|zip)"))return false;
            if(first)file=shared(name);
            try(FileOutputStream out=new FileOutputStream(file,!first)){out.write(Base64.decode(b64,0));return true;}
            catch(Exception e){return false;}
        }
        @JavascriptInterface public boolean finish(String action,String id){
            File f=file;
            if(action.equals("auto")){
                try{
                    Uri tree=Uri.parse(prefs().getString("dir"+id,""));
                    Uri dir=DocumentsContract.buildDocumentUriUsingTree(tree,DocumentsContract.getTreeDocumentId(tree));
                    Uri target=DocumentsContract.createDocument(getContentResolver(),dir,"application/octet-stream",f.getName());
                    copy(f,target);f.delete();return true;
                }catch(Exception e){return false;}
            }
            runOnUiThread(()->{
                try{
                    if(destroyed||locking)return;
                    if(action.equals("preview")){
                        if(preview!=null)preview.dismiss();
                        preview=new Preview(MainActivity.this,f,()->saveFile(f),()->sharePdf(f));
                    }else if(action.equals("share"))sharePdf(f);
                    else saveFile(f);
                }catch(Exception e){notice("Não foi possível abrir o seletor de arquivos.");}
            });
            return true;
        }
    }
}
