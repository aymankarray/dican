package com.dilcan.musicai;
/** Experimental spectral flag, not a polyphonic transcriber. Detects two strong non-harmonic peaks. */
public final class SpectralEvidence {
 private double dominant;
 // A spectral peak is a melodic clue only. It is not a measured fundamental.
 public double dominantHz(){return dominant;}
 private final int n,rate;private final double[] re,im,mag;
 public SpectralEvidence(int rate,int size){this.rate=rate;this.n=Integer.highestOneBit(size);re=new double[n];im=new double[n];mag=new double[n/2];}
 public double secondary(short[] pcm,double f0,double confidence){dominant=0;if(pcm.length<n)return 0;for(int i=0;i<n;i++){re[i]=pcm[i]*(.5-.5*Math.cos(2*Math.PI*i/(n-1)));im[i]=0;}for(int i=1,j=0;i<n;i++){int bit=n>>1;for(; (j&bit)!=0;bit>>=1)j^=bit;j^=bit;if(i<j){double t=re[i];re[i]=re[j];re[j]=t;}}
 for(int len=2;len<=n;len<<=1){double a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(int i=0;i<n;i+=len){double cr=1,ci=0;for(int j=0;j<len/2;j++){int k=i+j,l=k+len/2;double tr=cr*re[l]-ci*im[l],ti=cr*im[l]+ci*re[l];re[l]=re[k]-tr;im[l]=im[k]-ti;re[k]+=tr;im[k]+=ti;double x=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=x;}}}
 int lo=Math.max(2,(int)(55.0*n/rate)),hi=Math.min(n/2-2,(int)(2500.0*n/rate)),best=lo;for(int i=lo;i<=hi;i++){mag[i]=Math.hypot(re[i],im[i]);if(mag[i]>mag[best])best=i;}if(mag[best]<1)return 0;double main=best*rate/(double)n;  double curvature=2*mag[best]-mag[best-1]-mag[best+1];  if(best>lo&&best<hi&&curvature>0)dominant=(best+.5*(mag[best+1]-mag[best-1])/curvature)*rate/n;int other=0;double bin=rate/(double)n;
 for(int i=lo+1;i<hi;i++){if(mag[i]<mag[best]*.28||mag[i]<mag[i-1]||mag[i]<mag[i+1]||Math.abs(i-best)<4)continue;double f=i*bin,ratio=Math.max(f,main)/Math.min(f,main);boolean harmonic=Math.abs(ratio-Math.round(ratio))*Math.min(f,main)<bin*1.7;if(f0>0&&confidence>.82&&Math.abs(f-Math.round(f/f0)*f0)<bin*1.7&&Math.abs(main-Math.round(main/f0)*f0)<bin*1.7)harmonic=true;if(!harmonic&&(other==0||mag[i]>mag[other]))other=i;}
 return other==0?0:other*bin;
 }
}
