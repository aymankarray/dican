package com.dilcan.musicai;

/** Monophonic pitch estimate using a normalized difference function (YIN-like). */
public final class PitchDetector {
    public static final class Result {
        public final double hz, confidence, rms;
        Result(double hz, double confidence, double rms) { this.hz=hz; this.confidence=confidence; this.rms=rms; }
    }
    private final double[] difference;
    private final float[] signal;
    private final int sampleRate;
    public PitchDetector(int sampleRate, int frameSize) { this.sampleRate=sampleRate; difference=new double[frameSize/2]; signal=new float[frameSize]; }
    public Result analyze(short[] pcm, int count) {
        count=Math.min(count,signal.length);
        if(count<512) return new Result(0,0,0);
        double mean=0; for(int i=0;i<count;i++) mean+=pcm[i]; mean/=count;
        double sum=0; for(int i=0;i<count;i++){float x=(float)((pcm[i]-mean)/32768.0); signal[i]=x; sum+=x*x;}
        double rms=Math.sqrt(sum/count);
        if(rms<0.0018) return new Result(0,0,rms);
        int minTau=Math.max(2,sampleRate/2500), maxTau=Math.min(count/2-2,sampleRate/45);
        int window=count-maxTau; double running=0;
        difference[0]=1;
        for(int tau=1;tau<=maxTau;tau++) {
            double d=0; for(int j=0;j<window;j++){double v=signal[j]-signal[j+tau]; d+=v*v;}
            running+=d; difference[tau]=running>0?d*tau/running:1;
        }
        int best=-1;
        for(int tau=minTau;tau<maxTau;tau++) {
            if(difference[tau]<0.16){while(tau+1<=maxTau && difference[tau+1]<difference[tau])tau++; best=tau;break;}
        }
        if(best<0){double v=0.28; for(int tau=minTau;tau<=maxTau;tau++) if(difference[tau]<v){v=difference[tau];best=tau;}}
        if(best<0) return new Result(0,0,rms);
        double period=best;
        if(best>1 && best<maxTau){double a=difference[best-1],b=difference[best],c=difference[best+1],den=a-2*b+c;if(Math.abs(den)>1e-10)period+=0.5*(a-c)/den;}
        double hz=sampleRate/period; double confidence=Math.max(0,Math.min(1,1-difference[best]));
        return new Result(hz,confidence,rms);
    }
}
