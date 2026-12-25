package com.dilcan.musicai;

import java.io.File;
import java.io.IOException;
import java.io.RandomAccessFile;

/** Mono signed 16-bit PCM, private to the application. */
public final class WavRecorder implements AutoCloseable {
    private final RandomAccessFile out;
    private final int rate;
    private long bytes=0;
    private boolean closed=false;
    public WavRecorder(File file,int rate) throws IOException {this.rate=rate;out=new RandomAccessFile(file,"rw");out.setLength(0);out.write(new byte[44]);}
    public void append(short[] pcm,int count) throws IOException {if(closed)return;byte[] b=new byte[count*2];for(int i=0;i<count;i++){b[2*i]=(byte)(pcm[i]&255);b[2*i+1]=(byte)(pcm[i]>>>8);}out.write(b);bytes+=b.length;}
    private void le16(int v)throws IOException{out.write(v&255);out.write((v>>>8)&255);}
    private void le32(long v)throws IOException{for(int i=0;i<4;i++)out.write((int)((v>>>(i*8))&255));}
    @Override public void close()throws IOException {if(closed)return;closed=true;try{out.seek(0);out.writeBytes("RIFF");le32(36+bytes);out.writeBytes("WAVEfmt ");le32(16);le16(1);le16(1);le32(rate);le32(rate*2L);le16(2);le16(16);out.writeBytes("data");le32(bytes);}finally{out.close();}}
}
