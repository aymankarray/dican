import com.dilcan.musicai.PitchDetector;
import com.dilcan.musicai.SpectralEvidence;
import java.io.*;
import java.util.Locale;
public class RealAudioFrames {
 public static void main(String[] args)throws Exception {
  final int rate=48000,n=8192,hop=2048;
  short[] window=new short[n],block=new short[hop];
  PitchDetector pitch=new PitchDetector(rate,n);SpectralEvidence spectral=new SpectralEvidence(rate,n);
  int fill=0,k=0,iteration=0;long count=0;double second=0;
  try(InputStream in=new BufferedInputStream(new FileInputStream(args[0]))){
   int lo,hi;while((lo=in.read())!=-1&&(hi=in.read())!=-1){
    short x=(short)(lo|(hi<<8));block[k++]=x;count++;
    if(k==hop){k=0;System.arraycopy(window,hop,window,0,n-hop);System.arraycopy(block,0,window,n-hop,hop);fill=Math.min(n,fill+hop);
     if(fill==n){PitchDetector.Result a=pitch.analyze(window,n);if(++iteration%4==1)second=a.rms>.008?spectral.secondary(window,a.hz,a.confidence):0;
      System.out.printf(Locale.US,"%.8f,%.8f,%.8f,%d,%.8f%n",a.hz,a.confidence,a.rms,count*1000/rate,second);}
    }
   }
  }
 }
}
