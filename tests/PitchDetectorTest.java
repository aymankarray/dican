package com.dilcan.musicai;
public class PitchDetectorTest {
 public static void main(String[] args) {
  int sampleRate=22050,n=4096;PitchDetector d=new PitchDetector(sampleRate,n);short[] buf=new short[n];
  for(double f:new double[]{55,82.407,110,220,261.626,440,452.893,659.255,880,1760}){
   for(int i=0;i<n;i++)buf[i]=(short)(12000*Math.sin(i*2*Math.PI*f/sampleRate)+2400*Math.sin(i*4*Math.PI*f/sampleRate));
   PitchDetector.Result r=d.analyze(buf,n);double cents=1200*Math.log(r.hz/f)/Math.log(2);
   System.out.printf(java.util.Locale.US,"%.3f Hz -> %.3f Hz (%+.2f cents), confidence %.3f%n",f,r.hz,cents,r.confidence);
   if(Math.abs(cents)>15||r.confidence<.8)throw new AssertionError("Pitch error: "+f);
  }
  java.util.Arrays.fill(buf,(short)0);if(d.analyze(buf,n).hz!=0)throw new AssertionError("Silence must be rejected");
  java.util.Random rand=new java.util.Random(1);for(int i=0;i<n;i++)buf[i]=(short)(rand.nextInt(12000)-6000);if(d.analyze(buf,n).hz!=0)throw new AssertionError("White noise must be rejected");
  System.out.println("PASS: 10 frequencies including quarter tone; silence and noise rejected.");
 }
}
