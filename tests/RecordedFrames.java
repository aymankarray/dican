import com.dilcan.musicai.PitchDetector;
import com.dilcan.musicai.SpectralEvidence;
import java.io.*;
import java.util.Locale;

/** Read a mono PCM16 WAV produced by DILCAN from stdin. Emit measurements only. */
public class RecordedFrames {
 public static void main(String[] args) throws Exception {
  var in = new DataInputStream(new BufferedInputStream(System.in));
  var header = java.nio.ByteBuffer.wrap(in.readNBytes(44)).order(java.nio.ByteOrder.LITTLE_ENDIAN);
  if(header.getShort(22)!=1 || header.getShort(34)!=16 || header.getInt(36)!=0x61746164)
   throw new IOException("Expected DILCAN WAV");
  int rate=header.getInt(24), n=rate>=40000?8192:4096, hop=n/4;
  short[] window=new short[n];
  PitchDetector pitch=new PitchDetector(rate,n);
  SpectralEvidence spectral=new SpectralEvidence(rate,n);
  for(long count=hop;count<=header.getInt(40)/2;count+=hop){
   System.arraycopy(window,hop,window,0,n-hop);
   for(int i=n-hop;i<n;i++)window[i]=Short.reverseBytes(in.readShort());
   if(count<n)continue;
   var p=pitch.analyze(window,n);
   double second=spectral.secondary(window,p.hz,p.confidence);
   System.out.printf(Locale.US,"%.3f,%.4f,%.5f,%d,%.3f,%.3f%n",p.hz,p.confidence,p.rms,count*1000/rate,p.rms>.008?second:0,spectral.dominantHz());
  }
 }
}
