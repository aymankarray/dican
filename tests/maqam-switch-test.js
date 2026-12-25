// Run with node tests/maqam-switch-test.js
const fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,'../app/src/main/assets',f),'utf8');
const html=read('index.html');
const definitions=html.match(/const pitchNames=.*$/m)[0]+html.match(/const arRast=[\s\S]*?const esc=.*$/m)[0];
const source=[definitions,read('modal-engine.js'),read('journey-engine.js')].join('\n');
const test=String.raw`const stamp=String;
const midiToFreq=(m,a)=>a*2**((m-69)/12),noteName=String;
let tunings={};
function validateSteps(a){return Array.isArray(a)&&a.length>=3&&a.length<=24&&a.every(Number.isFinite)&&a[0]===0&&a[a.length-1]<1200&&a.every((x,i)=>i===0||x>a[i-1]);}
function check(ok,msg){if(!ok)throw Error(msg)}
for(const group of ['ar','tn']){
 const pool=ModalEngine.modePool({group});
 let count=0,miss=[];
 for(const a of pool)for(const b of pool){
  const config={...a,scale:a.id,root:4};
  // Model coverage using stable event metadata only.
  const evidence=p=>[0,...p.steps.slice(1),...p.steps.slice(1).reverse(),0];
  function measure(gap,root=4){
   let events=[],t=0;
   for(const [p,r] of [[a,4],[b,root]]){
    for(const v of evidence(p)){
     events.push({t,end:t+400,ms:400,midi:60+r/2+v/100});t+=400;
    }
    t+=gap;
   }
   return ModalEngine.continuousJourney(events,{config},{adequate:true});
  }
  const path=measure(100),tr=path.transitions;
  if(a===b){
   for(const p of [path,measure(1550),measure(2500),measure(100,14)]){
    check(!p.transitions.length,'false switch '+a.id);
    check(p.segments.some(s=>s.id===a.id),'missing '+a.id);
   }
  }else if(tr.length===1&&tr[0].fromId===a.id&&tr[0].toId===b.id)count++;
  else miss.push(a.id+'>'+b.id);
 }
 console.log(group,count,miss);check(pool.length===(group==='ar'?7:2)&&!miss.length,'missed pairs');
}
const uncalibrated=['tn_dhil','tn_iraq','tn_hsin','tn_ramlmaya','tn_nawa','tn_isbayn','tn_rasddhil','tn_raml','tn_isbahan','tn_mazmoum','tn_maya'];
for(const id of uncalibrated){
 check(!profiles[id].steps,'profile '+id+' unexpectedly calibrated');
 const noReference={...profiles[id],scale:id,group:'tn',personal:false};
 const result=ModalEngine.continuousJourney([{midi:69,t:0,end:500,ms:500}],{config:noReference,pitchSamples:[],spectralSamples:[]},{adequate:true});
 check(!result.transitions.length&&result.method==='uncalibrated','uncalibrated Tunisian mode '+id);
}
tunings.tn_dhil={steps:[0,200,350,500,700,900,1050],shift:0};
const calibratedPool=ModalEngine.modePool({group:'tn'});
check(calibratedPool.some(p=>p.id==='tn_dhil'),'personal Tunisian calibration not activated');
const quiet={source:'microphone',events:[],pitchTrace:[],modePath:{segments:[],transitions:[]},
 frameDiagnostics:{quiet:765,noPitch:0,complex:0,admitted:0}};
check(JourneyEngine.routeMarkup(quiet).includes('micro du PC'),'quiet microphone warning');
check(!JourneyEngine.routeMarkup({...quiet,source:'file'}).includes('micro du PC'),'file advice');
check(!JourneyEngine.quietOnly(r),'real pitch trace');
const sparse={...r,quality:{adequate:false,unique:2,coverage:18},modePath:{segments:[{id:'ambiguous',start:0,end:30039}],transitions:[]}};
check(JourneyEngine.unresolved(sparse)&&JourneyEngine.routeMarkup(sparse).includes('18 %'),'insufficient coverage');
check(!JourneyEngine.unresolved({...sparse,modePath:r.modePath}),'preserve local changes');
const rapid=ModalEngine.continuousJourney(r.events,{config:r.config,pitchSamples:r.pitchTrace},r.quality);
check(rapid.transitions.length===1&&rapid.transitions[0].fromId==='hijaz'&&rapid.transitions[0].toId==='bayati','rapid');
const complexQuality=ModalEngine.evidenceQuality([
 {midi:57,t:0,end:400,ms:400},{midi:59,t:400,end:800,ms:400},
 {midi:60,t:800,end:1200,ms:400},{midi:62,t:1200,end:1600,ms:400},
 {midi:64,t:1600,end:2000,ms:400},{midi:69,t:2000,end:2400,ms:400},
 {midi:62,t:2400,end:2800,ms:400},{midi:59,t:2800,end:3200,ms:400},
 {midi:57,t:3200,end:3600,ms:400}
],{lastT:7000,totalFrames:100,complexFrames:53});
check(complexQuality.complex===53&&complexQuality.adequate,'53 percent complex must not block stable notes');
function gapEvents(){
 const nahawand=ModalEngine.modePool({group:'ar'}).find(p=>p.id==='nahawand');
 const rast=ModalEngine.modePool({group:'ar'}).find(p=>p.id==='rast');
 const config={scale:'nahawand',root:9,shift:0,steps:[0,200,300,500,700],alternates:[850,1050],group:'ar'};
 let events=[],t=0;
 for(const v of [0,200,300,500,700,200,300,500]){
  events.push({midi:64.5+v/100,t,end:t+400,ms:400,hz:440,name:'note',confidence:.99});t+=400;
 }
 t+=4150;
 for(const v of [0,200,350,500,700,350,500,700]){
  events.push({midi:64.5+v/100,t,end:t+400,ms:400,hz:440,name:'note',confidence:.99});t+=400;
 }
 return {config,events,nahawand,rast};
}
const gap=gapEvents();
const gapPath=ModalEngine.localJourney(gap.events,gap.config,true);
check(gapPath.transitions.length===1&&gapPath.transitions[0].fromId==='nahawand'&&gapPath.transitions[0].toId==='rast','nahawand-rast gap 4150');
check(gapPath.transitions[0].uncertainStart!==undefined,'gap marked uncertain');
const first=rapid.segments.find(s=>s.id==='hijaz');
const unknown={id:'ambiguous',start:first.end,end:first.end+200};
for(const ar of [false,true]){
 for(const [segments,transitions,n] of [
  [[first,unknown,{...first,start:unknown.end}],[],1],
  [[unknown],[],0],[[],[],0],[rapid.segments,rapid.transitions,2]
 ]){
  const report={...r,modePath:{segments,transitions,method:'local'}};
  for(const markup of [JourneyEngine.routeMarkup(report,ar),JourneyEngine.summaryMarkup(report,ar)]){
   const pills=markup.split('v10-mode-pills">')[1].split('</div>')[0];
   check((pills.match(/<span class="(local)?">/g)||[]).length===n,'labels');
   check(n!==1||!pills.includes('→'),'extra step');
   check((markup.match(/class="v10-change /g)||[]).length===transitions.length,'count');
  }
 }
}
console.log('PASS');`;
new Function('r',source+'\n'+test)(require('./fixtures/rapid-report.json'));
