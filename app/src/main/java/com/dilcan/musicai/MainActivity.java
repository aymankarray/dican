package com.dilcan.musicai;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import android.content.pm.PackageManager;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaPlayer;
import java.io.File;
import java.io.FileOutputStream;
import android.media.MediaRecorder;
import android.os.Bundle;
import android.os.SystemClock;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.graphics.Color;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

public final class MainActivity extends Activity {
    private WebView web;
    private volatile AudioRecord recorder;
    private volatile int generation=0;
    private volatile boolean recording=false;
    private static final int REQUEST_MIC=41, REQUEST_FILE=42;
    private volatile boolean importing=false,cancelImport=false;
    private AnalysisStore store;
    private static final long MAX_AUDIO_MS=600000L;
    private String requestedSession="";
    private boolean saveRequested=false;
    private volatile boolean finishing=false;
    private volatile boolean interrupted=false;
    private MediaPlayer player;
    private String playingId="";
    private boolean preparedPlayer=false;
    private String pendingImportId="";
    private boolean keepImportedAudio=false;
    private static final long MAX_IMPORTED_BYTES=100L*1024*1024;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        store=new AnalysisStore(this);
        getWindow().setStatusBarColor(Color.rgb(13,23,39));
        getWindow().setNavigationBarColor(Color.rgb(13,23,39));
        web=new WebView(this); web.setBackgroundColor(Color.rgb(13,23,39));
        WebSettings settings=web.getSettings(); settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);settings.setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient(){ @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){return true;} });
        web.setWebChromeClient(new WebChromeClient());web.addJavascriptInterface(new Bridge(),"DilcanNative");setContentView(web);
        try {String html=asset("index.html");html=html.replace("<!--DILCAN_MODAL_ENGINE-->","<script>"+asset("modal-engine.js")+"</script>").replace("<!--DILCAN_MODAL_UI-->","<script>"+asset("modal-ui.js")+"</script>").replace("<!--DILCAN_IMMERSIVE_STYLE-->","<style>"+asset("immersive-map.css")+"</style>").replace("<!--DILCAN_IMMERSIVE-->","<script>"+asset("immersive-map.js")+"</script>").replace("<!--DILCAN_V6_STYLE-->","<style>"+asset("performance.css")+"</style>").replace("<!--DILCAN_PERFORMANCE_ENGINE-->","<script>"+asset("performance-engine.js")+"</script>").replace("<!--DILCAN_PERFORMANCE_UI-->","<script>"+asset("performance-ui.js")+"</script>").replace("<!--DILCAN_REPLAY_UI-->","<script>"+asset("replay-ui.js")+"</script>").replace("<!--DILCAN_V8_STYLE-->","<style>"+asset("journey.css")+"</style>").replace("<!--DILCAN_V8_ENGINE-->","<script>"+asset("journey-engine.js")+"</script>").replace("<!--DILCAN_V8_UI-->","<script>"+asset("journey-ui.js")+"</script>");web.loadDataWithBaseURL("https://dilcan.local/",html,"text/html","UTF-8",null);}
        catch(Exception ex){web.loadData("Impossible de charger l'application.","text/plain","UTF-8");}
    }
    private String asset(String path)throws Exception{try(InputStream is=getAssets().open(path)){ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] b=new byte[4096];int n;while((n=is.read(b))!=-1)out.write(b,0,n);return new String(out.toByteArray(),StandardCharsets.UTF_8);}}
    public final class Bridge {
        @JavascriptInterface public void start(){runOnUiThread(()->{requestedSession="";saveRequested=false;requestStart();});}
        @JavascriptInterface public void startExercise(String id,boolean keepAudio){runOnUiThread(()->{requestedSession=safeId(id)?id:"";saveRequested=keepAudio&&!requestedSession.isEmpty();requestStart();});}
        @JavascriptInterface public void playAudio(String id){runOnUiThread(()->playFile(id,0));}
        @JavascriptInterface public void playAudioAt(String id,int ms){runOnUiThread(()->playFile(id,Math.max(0,ms)));}
        @JavascriptInterface public void pauseAudio(){runOnUiThread(()->{if(player!=null&&preparedPlayer){try{if(player.isPlaying())player.pause();playerStatus(playingId,"paused","");reportPlayback();}catch(Exception ignored){}}});}
        @JavascriptInterface public void seekAudio(String id,int ms){runOnUiThread(()->{if(player!=null&&preparedPlayer&&id.equals(playingId)){try{player.seekTo(Math.max(0,Math.min(ms,player.getDuration())));reportPlayback();}catch(Exception ignored){}}});}
        @JavascriptInterface public void playbackPosition(){runOnUiThread(()->reportPlayback());}
        @JavascriptInterface public void stopAudio(){runOnUiThread(()->stopPlayer(true));}
        @JavascriptInterface public void deleteAudio(String id){runOnUiThread(()->{if(id.equals(playingId))stopPlayer(true);File f=audioFile(id);if(f!=null&&f.exists())f.delete();File original=originalFile(id);if(original!=null&&original.exists())original.delete();});}
        @JavascriptInterface public void stop(){runOnUiThread(()->{if(importing)cancelImport=true;else stopRecording("stopped");});}
        @JavascriptInterface public void importAudio(){runOnUiThread(()->openAudio("",false,false));}
        @JavascriptInterface public void importAudioWithReplay(String id,boolean keep){runOnUiThread(()->openAudio(safeId(id)?id:"",keep,false));}
        @JavascriptInterface public void reanalyzeAudio(String prior,String id,boolean keep){
            runOnUiThread(()->{
                File f=safeId(prior)?playbackFile(prior):null;
                if(recording||finishing||importing||!safeId(id)||id.equals(prior)||f==null||!f.isFile()
                        ||audioFile(id).exists()||originalFile(id).exists()){
                    send("window.importStatus('cancelled','Audio indisponible ou analyse en cours.')");
                    return;
                }
                stopPlayer(true);
                analyzeUri(Uri.fromFile(f),id,keep);
            });
        }
        @JavascriptInterface public void importAudioAnyFile(String id,boolean keep){runOnUiThread(()->openAudio(safeId(id)?id:"",keep,true));}
        @JavascriptInterface public boolean saveAnalysis(String id,String data){return store.save(id,data);}
        @JavascriptInterface public String loadAnalysis(String id){return store.load(id);}
        @JavascriptInterface public String loadHistory(){return store.history();}
        @JavascriptInterface public void deleteAnalysis(String id){store.delete(id);}
        @JavascriptInterface public void saveKnowledge(String v,String data){store.knowledge(v,data);}
        @JavascriptInterface public void saveChoice(String data){store.choice(data);}
        @JavascriptInterface public void share(String content){runOnUiThread(()->{Intent i=new Intent(Intent.ACTION_SEND);i.setType("text/plain");i.putExtra(Intent.EXTRA_TEXT,content.length()>20000?content.substring(0,20000):content);startActivity(Intent.createChooser(i,"Partager le bilan"));});}
    }
    private void send(String expression){runOnUiThread(()->{if(web!=null)web.evaluateJavascript(expression,null);});}
    private void status(String state,String message){send("window.nativeStatus("+JSONObject.quote(state)+","+JSONObject.quote(message)+")");}
    private void requestStart(){if(recording||finishing||importing)return;stopPlayer(true);if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},REQUEST_MIC);}else startRecording();}
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] grants){super.onRequestPermissionsResult(code,permissions,grants);if(code==REQUEST_MIC){if(grants.length>0&&grants[0]==PackageManager.PERMISSION_GRANTED)startRecording();else status("error","Autorisation microphone refusée. Activez-la dans les paramètres Android.");}}
    private void startRecording(){
        if(recording||finishing)return;
        AudioRecord candidate=null;int rate=22050;
        try {
            for(int r:new int[]{22050,44100,48000}){
                int min=AudioRecord.getMinBufferSize(r,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT);
                if(min<=0)continue;try{candidate=new AudioRecord(MediaRecorder.AudioSource.MIC,r,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT,Math.max(min*2,16384));if(candidate.getState()==AudioRecord.STATE_INITIALIZED){rate=r;break;}candidate.release();candidate=null;}catch(Exception ignored){if(candidate!=null){candidate.release();candidate=null;}}
            }
            if(candidate==null)throw new IllegalStateException("Microphone indisponible");
            candidate.startRecording(); if(candidate.getRecordingState()!=AudioRecord.RECORDSTATE_RECORDING)throw new IllegalStateException("Démarrage impossible");
            recorder=candidate;recording=true;finishing=false;interrupted=false;int id=++generation;final AudioRecord active=candidate;final int sr=rate;
            final String sessionId=requestedSession; final boolean keep=saveRequested;
            status("recording","Écoute active — jouez une note à la fois.");
            new Thread(()->capture(active,sr,id,sessionId,keep),"Dilcan-audio").start();
        }catch(Exception e){if(candidate!=null){try{candidate.release();}catch(Exception ignored){}}recording=false;recorder=null;status("error","Microphone indisponible. Vérifiez les autorisations et les autres applications audio.");}
    }
    private boolean safeId(String id){return id!=null&&id.matches("[a-zA-Z0-9_-]{1,80}");}
    private File audioFile(String id){if(!safeId(id))return null;File d=new File(getFilesDir(),"exercise-audio");if(!d.exists())d.mkdirs();return new File(d,id+".wav");}
    private File originalFile(String id){if(!safeId(id))return null;File d=new File(getFilesDir(),"original-audio");if(!d.exists())d.mkdirs();return new File(d,id+".audio");}
    private File playbackFile(String id){File f=originalFile(id);return f!=null&&f.isFile()?f:audioFile(id);}
    private void playerStatus(String id,String state,String message){send("window.audioPlaybackStatus("+JSONObject.quote(id)+","+JSONObject.quote(state)+","+JSONObject.quote(message)+")");}
    private void reportPlayback(){if(player==null||!preparedPlayer)return;try{send("window.replayPosition("+JSONObject.quote(playingId)+","+player.getCurrentPosition()+","+player.getDuration()+")");}catch(Exception ignored){}}
    private void stopPlayer(boolean notify){String id=playingId;preparedPlayer=false;if(player!=null){try{player.release();}catch(Exception ignored){}player=null;}playingId="";if(notify&&!id.isEmpty())playerStatus(id,"stopped","");}
    private void playFile(String id,int startMs){
        if(recording||finishing||importing){playerStatus(id,"error","Terminez la séance avant de réécouter.");return;}
        stopPlayer(true);File f=playbackFile(id);
        if(f==null||!f.isFile()||f.length()<1){playerStatus(id,"error","Audio indisponible ou supprimé.");return;}
        try{MediaPlayer mp=new MediaPlayer();player=mp;playingId=id;playerStatus(id,"loading","");
            mp.setDataSource(f.getAbsolutePath());
            mp.setOnCompletionListener(x->{if(player==x){reportPlayback();stopPlayer(true);}});
            mp.setOnErrorListener((x,w,e)->{if(player==x){stopPlayer(false);playerStatus(id,"error","Lecture impossible.");}return true;});
            mp.setOnPreparedListener(x->{if(player==x){try{preparedPlayer=true;int dur=x.getDuration();int seek=Math.max(0,Math.min(startMs,Math.max(0,dur-1)));if(seek>0){x.setOnSeekCompleteListener(y->{if(player==y){y.setOnSeekCompleteListener(null);y.start();playerStatus(id,"playing","");reportPlayback();}});x.seekTo(seek);}else{x.start();playerStatus(id,"playing","");reportPlayback();}}catch(Exception e){stopPlayer(false);playerStatus(id,"error","Lecture impossible.");}}});
            mp.prepareAsync();
        }catch(Exception e){stopPlayer(false);playerStatus(id,"error","Lecture impossible.");}
    }
    private void capture(AudioRecord active,int sr,int id,String sessionId,boolean keep){
        int frame=sr>=40000?8192:4096;int hop=sr>=40000?2048:1024;short[] window=new short[frame], block=new short[hop];int filled=0;PitchDetector detector=new PitchDetector(sr,frame);SpectralEvidence spectrum=new SpectralEvidence(sr,frame);int iteration=0;double second=0;long start=SystemClock.elapsedRealtime();
        WavRecorder wav=null;File f=keep?audioFile(sessionId):null;boolean stored=false,ioError=false,timedOut=false;
        try{if(f!=null)try{wav=new WavRecorder(f,sr);}catch(Exception e){ioError=true;}
        while(recording&&generation==id){
            int n=active.read(block,0,block.length);if(n<0){if(!recording)break;throw new IllegalStateException("Lecture audio interrompue");}if(n==0)continue;
            if(wav!=null)try{wav.append(block,n);}catch(Exception ex){ioError=true;try{wav.close();}catch(Exception ignored){}wav=null;}
            long elapsed=SystemClock.elapsedRealtime()-start;if(elapsed>=MAX_AUDIO_MS){timedOut=true;break;}
            System.arraycopy(window,n,window,0,frame-n);System.arraycopy(block,0,window,frame-n,n);filled=Math.min(frame,filled+n);if(filled<frame)continue;
            PitchDetector.Result r=detector.analyze(window,frame);second=spectrum.secondary(window,r.hz,r.confidence);if(r.rms<=.008)second=0;
            if(recording&&generation==id){String event=String.format(Locale.US,"window.onAudioFrame(%.3f,%.4f,%.5f,%d,%.3f,%.3f)",r.hz,r.confidence,r.rms,elapsed,second,spectrum.dominantHz());runOnUiThread(()->{if(recording&&generation==id&&web!=null)web.evaluateJavascript(event,null);});}
        }}catch(Exception ex){if(recording)interrupted=true;}
        finally{if(wav!=null)try{wav.close();}catch(Exception e){ioError=true;}if(f!=null){stored=!ioError&&f.exists()&&f.length()>44;if(!stored)f.delete();}try{active.stop();}catch(Exception ignored){}try{active.release();}catch(Exception ignored){}
            final boolean audioSaved=stored,limit=timedOut;final String sid=sessionId;
            runOnUiThread(()->{if(generation==id){boolean failed=interrupted;recording=false;finishing=false;recorder=null;send("window.nativeAudioSaved("+JSONObject.quote(sid)+","+audioSaved+")");status(failed?"error":"stopped",failed?"L'écoute a été interrompue.":limit?"Durée maximale de 10 minutes atteinte.":"Session terminée.");}});
        }
    }
    private void stopRecording(String state){if(!recording)return;finishing=true;recording=false;if("error".equals(state))interrupted=true;AudioRecord r=recorder;if(r!=null)try{r.stop();}catch(Exception ignored){}}
    private void openAudio(String id,boolean keep,boolean allFiles){if(recording||finishing||importing)return;pendingImportId=id;keepImportedAudio=keep&&!id.isEmpty();stopPlayer(true);try{Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType(allFiles?"*/*":"audio/*");i.addCategory(Intent.CATEGORY_OPENABLE);startActivityForResult(i,REQUEST_FILE);}catch(Exception e){send("window.importStatus('error','Sélecteur audio indisponible.')");}}
    private boolean copyOriginal(Uri uri,File target){
        if(target==null)return false;File temp=new File(target.getParentFile(),target.getName()+".part");
        try(InputStream in=getContentResolver().openInputStream(uri);FileOutputStream out=new FileOutputStream(temp)){
            if(in==null)return false;byte[] buf=new byte[65536];long total=0;int n;
            while((n=in.read(buf))!=-1){if(cancelImport||total+n>MAX_IMPORTED_BYTES)throw new IllegalStateException("Original trop volumineux ou annulé");out.write(buf,0,n);total+=n;}out.flush();if(total==0)throw new IllegalStateException("Fichier vide");
        }catch(Exception e){temp.delete();return false;}
        if(target.exists())target.delete();if(!temp.renameTo(target)){temp.delete();return false;}return true;
    }
    @Override protected void onActivityResult(int req,int result,Intent data){
        super.onActivityResult(req,result,data);if(req!=REQUEST_FILE)return;
        final String sid=pendingImportId;final boolean keep=keepImportedAudio;pendingImportId="";keepImportedAudio=false;
        if(result!=RESULT_OK||data==null||data.getData()==null){send("window.importStatus('cancelled','Aucun fichier sélectionné.')");return;}
        analyzeUri(data.getData(),sid,keep);
    }
    private void analyzeUri(Uri uri,String sid,boolean keep){
        cancelImport=false;importing=true;
        send("window.importStatus('started','Analyse du fichier audio…')");
        new Thread(()->{final JSONArray batch=new JSONArray();boolean saved=false;String state="done",msg="Analyse du fichier terminée.";
            try{
                File original=keep?originalFile(sid):null;if(keep)saved=copyOriginal(uri,original);
                Uri source=saved?Uri.fromFile(original):uri;
                AudioFileAnalysis.analyze(this,source,new AudioFileAnalysis.Sink(){public boolean cancelled(){return cancelImport;}public void frame(double hz,double confidence,double rms,long ms,double second,double peak){JSONArray row=new JSONArray();try{row.put(hz);row.put(confidence);row.put(rms);row.put(ms);row.put(second);row.put(peak);batch.put(row);}catch(Exception ignored){}if(batch.length()>=20)flushBatch(batch);}});
                if(cancelImport)msg="Analyse arrêtée (résultats partiels).";
            }catch(Exception e){state="error";msg="Fichier audio non reconnu ou décodage interrompu. Sélectionnez un WAV, MP3 ou M4A compatible.";}
            finally{flushBatch(batch);importing=false;if("error".equals(state)&&saved){File invalid=originalFile(sid);if(invalid!=null)invalid.delete();saved=false;}if(keep&&!saved)msg+=" Original non conservé (limite 100 Mo ou stockage indisponible).";if(!sid.isEmpty())send("window.nativeAudioSaved("+JSONObject.quote(sid)+","+saved+")");send("window.importStatus("+JSONObject.quote(state)+","+JSONObject.quote(msg)+")");}
        },"Dilcan-file").start();
    }
    private void flushBatch(JSONArray batch){if(batch.length()==0)return;String json=batch.toString();while(batch.length()>0)batch.remove(batch.length()-1);CountDownLatch latch=new CountDownLatch(1);runOnUiThread(()->{if(web!=null)web.evaluateJavascript("window.onImportedFrames("+json+")",v->latch.countDown());else latch.countDown();});try{if(!latch.await(5,TimeUnit.SECONDS))cancelImport=true;}catch(InterruptedException ex){cancelImport=true;}}
    @Override protected void onPause(){super.onPause();stopRecording("stopped");stopPlayer(true);}
    @Override protected void onDestroy(){cancelImport=true;stopRecording("stopped");stopPlayer(false);if(web!=null){web.removeJavascriptInterface("DilcanNative");web.destroy();web=null;}super.onDestroy();}
}
