/* DILCAN v4 — independent knowledge, navigation, statistics and recommendation engine. */
const ModalEngine=(()=>{
 const VERSION='2026.12.25-calibrated-modes-9'; const SRC='MaqamWorld, https://www.maqamworld.com/en/maqam/'; const SPEC='Cahier des charges DILCAN, §7.2 (exemple pédagogique, non validé universellement)';
 const J={nahawand:{name:'Nahawand',ar:'نهاوند',steps:[0,200,300,500,700]},kurd:{name:'Kurd',ar:'كرد',steps:[0,100,300,500]},hijaz:{name:'Hijaz',ar:'حجاز',steps:[0,100,400,500]},bayati:{name:'Bayati',ar:'بياتي',steps:[0,150,300,500]},rast:{name:'Rast',ar:'راست',steps:[0,200,350,500,700]},upperrast:{name:'Rast supérieur',ar:'راست',steps:[0,200,350,500]},sikah:{name:'Sikah',ar:'سيكاه',steps:[0,150,350]},ajam:{name:'Ajam',ar:'عجم',steps:[0,200,400,500,700]}};
 const groups={nahawand:[['nahawand',0],['kurd',700],['hijaz',700],['bayati',700]],hijaz:[['hijaz',0],['nahawand',500],['upperrast',500]],bayati:[['bayati',0],['nahawand',500],['upperrast',500]],rast:[['rast',0],['upperrast',700],['nahawand',700]],kurd:[['kurd',0],['nahawand',500]],sikah:[['sikah',0],['upperrast',350],['rast',850]],ajam:[['ajam',0],['ajam',700]],tn_rasd:[['rast',0],['upperrast',700]],tn_sika:[['sikah',0],['upperrast',350],['nahawand',350]]};
 const sourceFor=k=>k==='tn_sika'?'Anthologie du Mâlûf, Nûba al-Sîka, vol. 5, https://maluf.tn/media/livrets/INEDIT_Sikah.pdf':k==='tn_rasd'?'Modèle Rasd de départ inspiré du Rast arabe, à valider localement.':k.startsWith('tn_')?'Guettat et Yassine, Le malūf tunisien : origines et mutations, Revue des traditions musicales n°12 (2018). Profil à calibrer.':SRC+(k==='kurd'||k==='ajam'?'../jins.php':k+'.php');
 const nodes={};Object.entries(profiles).forEach(([id,p])=>{if(p.group==='ar'||p.group==='tn')nodes['m_'+id]={id:'m_'+id,type:'maqam',key:id,label:p.label,ar:p.label.split('·')[1]?.trim()||'',root:p.root,steps:p.steps||[],ajnas:groups[id]||[],source:sourceFor(id),status:p.steps?'approximation':'à calibrer'};});Object.entries(J).forEach(([id,j])=>nodes['j_'+id]={id:'j_'+id,type:'jins',key:id,label:j.name,ar:j.ar,steps:j.steps,source:'MaqamWorld, https://www.maqamworld.com/en/jins.php',status:'approximation'});
 const edges=[];function add(from,to,status,cost,condition,alteration='',source=SPEC){if(!edges.find(e=>e.from===from&&e.to===to))edges.push({from,to,status,cost,condition,alteration,source,validation:'modèle pédagogique, expertise requise'});}
 Object.entries(groups).forEach(([k,gs])=>{gs.forEach(([j,off])=>{let example=k==='nahawand'&&j==='bayati';let st=example||k==='tn_sika'||k==='tn_rasd'||k==='kurd'||k==='ajam'?'conditionnelle':'structure référencée';add('m_'+k,'j_'+j,st,1.5,example?'Hypothèse exploratoire du cahier des charges : Bayati sur le degré de liaison, non constitutif par défaut.':`Jins au décalage ${off} cents ; respecter tonique et phrase.`, '',example?SPEC:sourceFor(k));add('j_'+j,'m_'+k,'conditionnelle',3,`Replacer le jins dans la structure et la tonique du maqam ${nodes['m_'+k]?.label}.`,'',sourceFor(k));});for(let i=1;i<gs.length;i++){let a='j_'+gs[0][0],b='j_'+gs[i][0];if(a!==b){let exploratory=k==='nahawand'&&gs[i][0]==='bayati';add(a,b,'conditionnelle',2,exploratory?'Possibilité exploratoire Bayati : vérifier pivot, intonation et contexte.':`Dans le contexte de ${nodes['m_'+k]?.label}, sur le degré de liaison à ${gs[i][1]} cents.`,'',exploratory?SPEC:sourceFor(k));add(b,a,'conditionnelle',2.6,'Retour au jins de base et à la tonique.','',exploratory?SPEC:sourceFor(k));}}});
 // Preserve the explicitly requested walking example; the Fa→Fa# change is only the example from the specification, not a general maqam rule.
 function replaceEdge(from,to,condition,alteration){let i=edges.findIndex(e=>e.from===from&&e.to===to);if(i>=0)edges.splice(i,1);add(from,to,'conditionnelle',1.1,condition,alteration,SPEC);}
 replaceEdge('j_kurd','j_nahawand','Retour au jins Nahawand dans le contexte choisi.','');replaceEdge('j_nahawand','j_hijaz','Réexaminer la tonique, les intervalles et le degré pivot.','Exemple du CDC : Fa → Fa♯, à vérifier selon la transposition.');
 const direct=(a,b)=>edges.find(e=>e.from===a&&e.to===b)||null;
 function routes(start,end,limit=3){if(!nodes[start]||!nodes[end])return [];if(start===end)return [{nodes:[start],edges:[],cost:0}];let queue=[{nodes:[start],edges:[],cost:0}],solutions=[],iterations=0;while(queue.length&&solutions.length<limit&&iterations++<2500){queue.sort((a,b)=>a.cost-b.cost||a.edges.length-b.edges.length);let p=queue.shift(),last=p.nodes.at(-1);if(last===end){solutions.push(p);continue;}if(p.nodes.length>=10)continue;for(let e of edges.filter(e=>e.from===last)){if(!p.nodes.includes(e.to))queue.push({nodes:[...p.nodes,e.to],edges:[...p.edges,e],cost:p.cost+e.cost});}}return solutions;}
 const pd=(x,y)=>Math.abs(((x-y+600)%1200+1200)%1200-600); const pclass=m=>((m*100)%1200+1200)%1200;
 const dist=(m,steps,root)=>steps.length?Math.min(...steps.map(s=>pd(pclass(m),root+s))):Infinity;
 function distinct(events){let a=[];for(let e of events)if(!a.some(x=>pd(pclass(e.midi),x)<45))a.push(pclass(e.midi));return a;}
 function eventArray(s){if(!s)return [];return validEvents(s).map(e=>{let m=eventMean(e),variance=e.count>1&&Number.isFinite(e.sumSq)?Math.max(0,e.sumSq/e.count-m*m):null;return {midi:m,hz:midiToFreq(m,s.config.a),name:noteName(m),t:e.tStart,end:e.tEnd,ms:Math.max(45,e.tEnd-e.tStart+45),stability:variance===null?null:Math.sqrt(variance)*100,confidence:e.confidenceSum!=null?e.confidenceSum/e.count:null};});}
 // Local evidence and whole-session evidence are deliberately separate.
 function evidenceQuality(events,s){
  const stableMs=events.reduce((a,e)=>a+e.ms,0),duration=Math.max(s.lastT||0,events.at(-1)?.end||0,stableMs),coverage=duration?Math.min(100,Math.round(stableMs/duration*100)):0;
  const complex=s.totalFrames?Math.round((s.complexFrames||0)/s.totalFrames*100):0,unique=distinct(events).length;
  // Complex frames are retained in the spectral diagnostic, but they do not
  // invalidate an otherwise stable monophonic interpretation.
  const adequate=events.length>=8&&unique>=4&&stableMs>=1800&&coverage>=35&&complex<90;
  return {stableMs,duration,coverage,complex,unique,adequate,reason:!events.length?'no-notes':coverage<35?'low-coverage':complex>40?'complex-signal':!adequate?'few-notes':'adequate'};
 }
 function modeHypotheses(events,c){
  const uniq=distinct(events),duration=events.reduce((a,e)=>a+e.ms,0);
  if(events.length<6||uniq.length<5||!duration)return [];
  let root=c.root*50+c.shift,opts=[];
  for(let [id,p] of Object.entries(profiles)){
   if(p.group==='other')continue;
   const steps=id===c.scale?c.steps:p.steps;
   if(!steps?.length)continue;
   const v=[...steps,...(id===c.scale?c.alternates:p.alternates||[])],match=events.reduce((n,e)=>n+(dist(e.midi,v,root)<=38?e.ms:0),0)/duration;
   const cover=steps.filter(x=>uniq.some(u=>pd(u,root+x)<=38)).length/steps.length;
   const pivot=uniq.some(u=>pd(u,root)<=38),rest=events.slice(-2).some(e=>pd(pclass(e.midi),root)<=38);
   const lower=steps.some(v=>v>0&&v<600&&uniq.some(u=>pd(u,root+v)<=38)),upper=steps.some(v=>v>=600&&uniq.some(u=>pd(u,root+v)<=38));
   const evidence=.58*match+.25*cover+.09*(pivot?1:0)+.08*(rest?1:0);
   opts.push({id,name:p.label,score:Math.round(100*evidence),match:Math.round(100*match),cover:Math.round(100*cover),pivot,rest,lower,upper,tonic:pitchNames[c.root],ajnas:(groups[id]||[]).map(([key,off])=>({name:J[key].name,offset:off}))});
  }
  return opts.sort((a,b)=>b.score-a.score);
 }
 function estimateTonic(events,c,q){
  if(!q.adequate||q.unique<5||events.length<10||!c.steps.length)return null;
  let d=q.stableMs,uniq=distinct(events),v=[...c.steps,...c.alternates],out=[];
  for(let root=0;root<24;root++){
   let base=root*50+c.shift,match=events.reduce((n,e)=>n+(dist(e.midi,v,base)<=38?e.ms:0),0)/d,cover=c.steps.filter(x=>uniq.some(u=>pd(u,base+x)<=38)).length/c.steps.length,tonicHits=events.filter(e=>pd(pclass(e.midi),base)<=38).length;
   let rest=events.slice(-2).some(e=>pd(pclass(e.midi),base)<=38),score=.55*match+.20*cover+.12*Math.min(tonicHits/3,1)+.13*(rest?1:0);
   out.push({root,name:pitchNames[root],score:Math.round(score*100),match:Math.round(match*100),tonicHits,rest});
  }
  out.sort((a,b)=>b.score-a.score);
  let best=out[0],margin=best.score-out[1].score;
  return best.score>=78&&margin>=8&&best.tonicHits>=2&&(best.rest||best.tonicHits>=3)?{...best,margin,selected:best.root===c.root}:null;
 }
 // Never merge notes across a silence or unsupported passage.
 function contiguous(events,maxGap=1500){
  let chunks=[],part=[];
  for(let e of events){if(part.length&&e.t-part.at(-1).end>maxGap){chunks.push(part);part=[];}part.push(e);}
  if(part.length)chunks.push(part);return chunks;
 }
 function identifyWindows(events,c){
  const defs=groups[c.scale]||[],root=c.root*50+c.shift,usage={},segments=[];
  let ambiguous=0,classified=0;
  for(let phrase of contiguous(events)){
   for(let i=0;i<phrase.length;i+=5){
    let chunk=phrase.slice(i,i+5),duration=chunk.reduce((a,b)=>a+b.ms,0),uniq=distinct(chunk),cand=[];
    if(chunk.length>=4&&uniq.length>=3&&duration>=700){
     for(let [id,off] of defs){
      let steps=J[id].steps,base=root+off,fit=chunk.reduce((a,e)=>a+(dist(e.midi,steps,base)<=32?e.ms:0),0)/duration;
      let cover=steps.filter(v=>uniq.some(u=>pd(u,base+v)<=32)).length/steps.length;
      let pivot=uniq.some(u=>pd(u,base)<=38),rest=chunk.slice(-2).some(e=>pd(pclass(e.midi),base)<=38);
      // At least one degree not shared by the competing local jins; shared notes are not enough.
      let inner=steps.filter(v=>v>0&&v<steps.at(-1)&&uniq.some(u=>pd(u,base+v)<=32));
      let rivals=defs.filter(x=>x[0]!==id||x[1]!==off);
      let characteristic=inner.filter(v=>rivals.some(([other,o])=>J[other].steps.every(w=>pd(base+v,root+o+w)>32)));
      let discriminated=!rivals.length?inner.length>0:rivals.every(([other,o])=>inner.some(v=>J[other].steps.every(w=>pd(base+v,root+o+w)>32)));
      let score=.53*fit+.25*cover+.10*(pivot?1:0)+.07*(rest?1:0)+.05*(characteristic.length?1:0);
      if(fit>=.80&&cover>=.60&&pivot&&discriminated)cand.push({id,off,score,characteristic});
     }
     cand.sort((a,b)=>b.score-a.score);
    }
    let best=cand[0],accepted=best&&best.score>=.78&&(!cand[1]||best.score-cand[1].score>=.12);
    // Exploratory Bayati on degree V needs its characteristic neutral second; never classify based on shared degrees.
    if(accepted&&c.scale==='nahawand'&&best.id==='bayati'&&(!best.characteristic.includes(150)||duration<1500))accepted=false;
    let id=accepted?best.id:'ambiguous',off=accepted?best.off:null,name=accepted?J[id].name:'Ambigu / non classé';
    let start=chunk[0].t,end=chunk.at(-1).end,conf=accepted?Math.round(best.score*100):null;
    let prev=segments.at(-1);
    if(prev&&prev.id===id&&prev.offset===off&&start-prev.end<=1500){prev.end=end;prev.ms+=duration;prev.confidence=prev.confidence!=null&&conf!=null?Math.min(prev.confidence,conf):null;}
    else segments.push({id,name,offset:off,start,end,ms:duration,confidence:conf,choices:cand.slice(0,2).map(x=>J[x.id].name),characteristic:accepted?best.characteristic:[]});
    if(!accepted)ambiguous+=duration;else{classified+=duration;usage[id]=(usage[id]||0)+duration;}
   }
  }
  let list=Object.entries(usage).map(([id,ms])=>({id,name:J[id].name,ms,pct:100*ms/classified})).sort((a,b)=>b.ms-a.ms);if(ambiguous)list.push({id:'ambiguous',name:'Ambigu / non classé',ms:ambiguous,pct:null});
  let transitions=[];
  for(let i=1;i<segments.length;i++){
   let a=segments[i-1],b=segments[i];if(a.id==='ambiguous'||b.id==='ambiguous'||(a.id===b.id&&a.offset===b.offset)||b.start-a.end>1500)continue;
   let edge=direct('j_'+a.id,'j_'+b.id);
   transitions.push({from:a.name,to:b.name,t:b.start,kind:'jins',confidence:b.confidence,status:edge?.status||'non répertoriée',condition:edge?.condition||'Choix libre ; contexte à vérifier.',source:edge?.source||'Aucune règle enregistrée'});
  }
  return {usage:list,segments,transitions,classified,ambiguous,dominant:list.find(x=>x.id!=='ambiguous')?.name||null};
 }
 // Phrase-based mode hypotheses. The selected tradition limits the model pool, not the tonic or maqam.
 function modePool(c){
  let family=c.group;
  return Object.entries(profiles).filter(([id,p])=>p.group!=='other'&&(family==='other'||p.group===family)).map(([id,p])=>{
   let personal=typeof tunings!=='undefined'?tunings[id]:null,valid=personal&&validateSteps(personal.steps);
   let steps=id===c.scale?c.steps:valid?personal.steps:p.steps;
   return {id,name:p.label,group:p.group,steps:steps||[],alternates:id===c.scale?c.alternates:valid?[]:p.alternates||[],shift:id===c.scale?(c.shift||0):valid?(personal.shift||0):0};
  }).filter(p=>p.steps.length>=5);
 }
 function phrases(events){
  let out=[];
  for(let block of contiguous(events)){
   let first=0;
   for(let i=1;i<block.length;i++){
    let n=i-first+1;
    // A return to the opening register, rather than just its octave, is a candidate phrase boundary.
    if(n>=6&&Math.abs(block[i].midi-block[first].midi)<=.38&&distinct(block.slice(first,i+1)).length>=5){
     out.push(block.slice(first,i+1));first=i;
    }else if(n>=18){out.push(block.slice(first,i+1));first=i;}
   }
   if(block.length-first>=2)out.push(block.slice(first));else if(first===0&&block.length)out.push(block);
  }
  return out;
 }
 function phraseHypotheses(run,c,pool){
  let uniq=distinct(run),ms=run.reduce((sum,e)=>sum+e.ms,0);
  if(run.length<6||uniq.length<5||ms<2300)return [];
  let res=[];
  // Candidate tonic must be supported by repeated observations and a phrase endpoint.
  for(let p of pool)for(let root=0;root<24;root++){
   let base=root*50+p.shift,rootHits=run.filter(e=>pd(pclass(e.midi),base)<=32).length;
   let begin=run.slice(0,2).some(e=>pd(pclass(e.midi),base)<=32),end=run.slice(-2).some(e=>pd(pclass(e.midi),base)<=32);
   if(rootHits<2||!end)continue;
   let steps=[...p.steps,...p.alternates],fit=run.reduce((n,e)=>n+(dist(e.midi,steps,base)<=32?e.ms:0),0)/ms;
   let used=p.steps.filter(v=>uniq.some(u=>pd(u,base+v)<=32)),cover=used.length/p.steps.length;
   let lower=used.filter(x=>x>0&&x<600),upper=used.filter(x=>x>=600);
   if(fit<.82||cover<.68||lower.length<2||!upper.length)continue;
   let score=Math.round(100*(.57*fit+.24*cover+.11*(pd(pclass(run[0].midi),base)<=32?1:begin ? .5 : 0)+.08*(end?1:0)));
   res.push({...p,root,tonic:pitchNames[root],score,match:Math.round(fit*100),cover:Math.round(cover*100),begin,rootHits});
  }
  return res.sort((x,y)=>y.score-x.score);
 }
 function modalJourney(events,c,q){
  let segments=[],transitions=[],pool=modePool(c);
  if(!q.adequate||!pool.length||(!c.steps?.length&&!c.personal))return {segments,transitions};
  for(let run of phrases(events)){
   let hs=phraseHypotheses(run,c,pool),best=hs[0],next=hs[1],margin=best?best.score-(next?.score??0):0;
   let distinctive=best&&next?run.filter(e=>dist(e.midi,[...best.steps,...best.alternates],best.root*50+best.shift)<=32&&dist(e.midi,[...next.steps,...next.alternates],next.root*50+next.shift)>32):[];
   let accepted=best&&best.score>=84&&margin>=7&&(!next||distinctive.length>=2||(best.score===100&&next.root!==best.root&&pd(pclass(run.at(-1).midi),best.root*50+best.shift)<=32));
   let seg=accepted?{id:best.id,name:best.name,root:best.root,tonic:best.tonic,score:best.score,margin,steps:best.steps,alternates:best.alternates,shift:best.shift,start:run[0].t,end:run.at(-1).end,kind:'estimated-mode',firstEvidence:run[0].t}: {id:'ambiguous',name:'Indéterminé',start:run[0].t,end:run.at(-1).end,kind:'ambiguous',score:null};
   let prev=segments.at(-1);
   if(prev&&prev.id===seg.id&&prev.root===seg.root&&seg.start-prev.end<=1500){prev.end=seg.end;if(seg.score!=null)prev.score=Math.min(prev.score,seg.score);continue;}
   if(prev&&prev.id!=='ambiguous'&&seg.id!=='ambiguous'&&prev.id!==seg.id&&seg.start-prev.end<=1600){
    // The first distinguishing measured note marks the change, not the arbitrary window boundary.
    let diff=run.find(e=>e.t>=prev.end-100&&dist(e.midi,[...prev.steps,...prev.alternates],prev.root*50+prev.shift)>32&&dist(e.midi,[...seg.steps,...seg.alternates],seg.root*50+seg.shift)<=32);
    let t=diff?.t??Math.max(seg.start,prev.end);
    seg.start=Math.min(seg.end,t);seg.firstEvidence=t;
    transitions.push({kind:'possible-maqam',from:prev.name,to:seg.name,fromId:prev.id,toId:seg.id,fromRoot:prev.root,toRoot:seg.root,fromTonic:prev.tonic,toTonic:seg.tonic,t,start:t,end:seg.end,id:seg.id,name:seg.name,score:seg.score,reason:'Deux phrases distinctes compatibles avec des modèles différents ; transition estimée, à vérifier à l’écoute.'});
   }else if(prev&&seg.start<prev.end)seg.start=prev.end;
   segments.push(seg);
  }
  return {segments,transitions};
 }
 // Continuous pitch observations are independent of the conservative performance notes.
 // A pitch on a complex frame is displayed separately; it is NEVER used for modal matching.
 function rapidEvents(s){
  let groups=[],g=null;
  for(let p of s.pitchSamples||[]){
   let [t,m,conf,complex]=p;if(complex){g=null;continue;}
   if(!g||t-g.end>125||Math.abs(m-g.sum/g.n)>.42){g={t,end:t,sum:m,n:1,confidence:conf};groups.push(g);}
   else{g.end=t;g.sum+=m;g.n++;g.confidence+=conf;}
  }
  return groups.filter(g=>g.n>=2&&g.end-g.t>=32).map(g=>{let midi=g.sum/g.n;return {midi,t:g.t,end:g.end,ms:g.end-g.t+40,hz:midiToFreq(midi,s.config.a),name:noteName(midi),confidence:g.confidence/g.n};});
 }
 // Local windows on the chosen tonic. These are modal clues, not a full maqam
 // identification or a guarantee of a modulation. The strict phrase search still
 // examines every tonic; local candidates have an explicitly fixed tonic.
 function localJourney(events,c,bridge=false){
  const pool=modePool(c),segments=[],transitions=[];
  if(pool.length<2||events.length<5||(!c.steps?.length&&!c.personal))return {segments,transitions};
  let win=[];
  for(let block of contiguous(events,1400)){
   if(block.length<5)continue;
   for(let i=0;i<block.length;i+=2){
    let a=Math.max(0,i-3),b=Math.min(block.length,i+4);
    if(b-a<5){if(a===0)b=Math.min(block.length,5);else a=Math.max(0,b-5);}
    let run=block.slice(a,b),mid=block[i],uniq=distinct(run),ms=run.reduce((n,e)=>n+Math.min(e.ms,650),0);
    if(uniq.length<3||ms<540||run.at(-1).end-run[0].t>9500)continue;
    let choices=pool.map(p=>{
     let root=c.root,base=root*50+p.shift,steps=[...p.steps,...p.alternates];
     let fit=run.reduce((n,e)=>n+(dist(e.midi,steps,base)<=36?Math.min(e.ms,650):0),0)/ms;
     let used=p.steps.filter(x=>uniq.some(u=>pd(u,base+x)<=36));
     let cover=used.length/p.steps.length,low=used.filter(x=>x>0&&x<600).length;
     let tonic=uniq.some(u=>pd(u,base)<=36);
     let score=100*(.78*fit+.15*cover+.07*(tonic?1:0));
     return {...p,root,tonic:pitchNames[root],score:Math.round(score),fit,cover,low,match:Math.round(fit*100)};
    }).sort((a,b)=>b.score-a.score);
    let first=choices[0],second=choices[1],margin=first.score-second.score;
    let diffs=run.filter(e=>dist(e.midi,[...first.steps,...first.alternates],first.root*50+first.shift)<=36&&dist(e.midi,[...second.steps,...second.alternates],second.root*50+second.shift)>36);
    // Free/instrumental performances are not always held at one stable window.
    // A slightly broader local fit is admissible for a local clue, not for a
    // confirmed maqam: a competing candidate must still remain clearly weaker.
    let ok=first.fit>=.82&&first.low>=2&&first.score>=76&&margin>=5&&diffs.length>=1;
    win.push({t:mid.t,end:block[Math.min(i+1,block.length-1)].end,choice:ok?first:null,margin,run});
   }
  }
  let batches=[];
  for(let w of win){let prev=batches.at(-1),id=w.choice?.id||'ambiguous';if(prev&&prev.id===id&&w.t-prev.end<=1400){prev.end=w.end;prev.windows.push(w);}else batches.push({id,start:w.t,end:w.end,windows:[w]});}
  for(let b of batches){
   let accepted=b.id!=='ambiguous'&&b.windows.length>=2&&b.end-b.start>=400;
   if(!accepted){segments.push({id:'ambiguous',name:'Indéterminé',start:b.start,end:b.end,kind:'ambiguous',score:null});continue;}
   let p=b.windows[0].choice;
   let seg={...p,start:b.start,end:b.end,kind:'local-mode',score:Math.min(...b.windows.map(w=>w.choice.score)),margin:Math.min(...b.windows.map(w=>w.margin))};
   let prev=segments.filter(x=>x.id!=='ambiguous').at(-1);
   if(prev&&prev.id!==seg.id&&(seg.start-prev.end<=4200||(bridge&&connectedGap(events,prev,seg)))){
    let support=events.filter(e=>e.t>=Math.max(prev.start,seg.start-1600)&&e.t<=seg.end&&dist(e.midi,[...seg.steps,...seg.alternates],seg.root*50+seg.shift)<=36&&dist(e.midi,[...prev.steps,...prev.alternates],prev.root*50+prev.shift)>36);
    if(support.length>=2){
     const gap=seg.start-prev.end>2600?{uncertainStart:prev.end,uncertainEnd:seg.start}:{};let t=support[0].t;seg.start=Math.min(seg.end,Math.max(prev.start,t));seg.firstEvidence=t;
     prev.end=Math.min(prev.end,seg.start);
     transitions.push({...gap,kind:'local-mode-change',from:prev.name,to:seg.name,fromId:prev.id,toId:seg.id,fromRoot:prev.root,toRoot:seg.root,fromTonic:prev.tonic,toTonic:seg.tonic,t,start:t,end:seg.end,id:seg.id,name:seg.name,score:seg.score,reason:'Indices locaux répétés, tonique estimée ou de référence ; hypothèse à vérifier.'});
    }
   }
   segments.push(seg);
  }
  // Prevent overlaps, while keeping unknown spans genuinely unknown.
  for(let i=1;i<segments.length;i++)if(segments[i].start<segments[i-1].end)segments[i-1].end=Math.max(segments[i-1].start,segments[i].start);
  return {segments:segments.filter(x=>x.end>x.start),transitions};
 }
 // A longer gap needs sustained observations, not just elapsed time.
 function connectedGap(events,left,right){
  if(right.start-left.end>6500||left.score<80||right.score<80)return false;
  let last=left.end,count=0;
  for(const e of events){
   if(e.t<left.end)continue;
   if(e.t>=right.start)break;
   if(e.t-last>2200)return false;
   last=e.end;count++;
  }
  return count>=3&&right.start-last<=2200;
 }
 function anchor(events){
  // Rank all quarter-tone positions by repeated, time-separated stable notes.
  const ranks=pitchNames.map((name,root)=>{
   let ms=0,hits=0,last=-Infinity;
    for(const e of events)if(pd(pclass(e.midi),root*50)<=25){
    ms+=Math.min(e.ms,750);
     if(e.t-last>=350){hits++;last=e.t;}
   }
   return {root,name,ms,hits};
  }).sort((a,b)=>b.ms-a.ms);
  const top=ranks[0];
   return top.hits>=2&&top.ms>=600&&top.ms>=1.05*ranks[1].ms?top:null;
 }
 function freeJourney(events,rapid,s,q,strict){
  const notes=rapid.length>=events.length?rapid:events;
  if(s.exercise||s.learn||s.demo||strict.transitions.length)return localJourney(notes,s.config);
  const base=anchor(events),fast=anchor(rapid);
  const tonic=base&&fast&&base.root!==fast.root?null:base||fast;
  const c=tonic?{...s.config,root:tonic.root}:s.config;
  let local=localJourney(notes,c,true);
  if(tonic&&c.root!==s.config.root&&!local.transitions.length){
   const ref=localJourney(notes,s.config,true);
   if(ref.transitions.length)return ref;
  }
  // A recurring spectral pattern may supplement weak pitch tracking. Never
  // substitute a peak for a scored note, or override a clear phrase path.
  if(tonic&&!local.transitions.length&&!q.adequate&&q.complex>=15&&s.spectralSamples?.length){
   const peaks=rapidEvents({config:c,pitchSamples:s.spectralSamples});
   const alt=localJourney(peaks,c,true);
   const seen=new Map();
   for(const seg of alt.segments)if(seg.id!=='ambiguous')seen.set(seg.id,(seen.get(seg.id)||0)+1);
   if(alt.transitions.length&&alt.transitions.every(t=>seen.get(t.fromId)>=2&&seen.get(t.toId)>=2)){
    local={...alt,spectral:true};
   }
  }
  if(tonic)local.autoTonic=tonic;
  return local;
 }
 function continuousJourney(events,s,q){
  if(!s.config?.steps?.length&&!s.config?.personal){
   return {segments:[],transitions:[],method:'uncalibrated',rapidCount:0,local:{segments:[],transitions:[]}};
  }
  let strict=modalJourney(events,s.config,q),rapid=rapidEvents(s),local=freeJourney(events,rapid,s,q,strict);
  let known=strict.segments.filter(x=>x.id!=='ambiguous');
  // Strict full-phrase evidence takes precedence. If insufficient, report local
  // clues as such, separately from full-phrase transitions.
  let useLocal=!strict.transitions.length&&!(known.length>1&&known.every(x=>x.id===known[0].id))&&(!known.length||(local.transitions.length&&local.segments.some(x=>known.some(y=>x.id===y.id&&x.root===y.root))));
   let result={...(useLocal?local:strict),method:useLocal?'local':'phrase',rapidCount:rapid.length,local};
  // If a short second phrase has no enough stable windows for the local
  // classifier, compare its final notes directly against the previous
  // confirmed segment and every compatible model. This is a fallback, never
  // an unconditional label.
  if(!result.transitions.length){
   let previous=result.segments.filter(x=>x.id!=='ambiguous').at(-1);
   if(previous){
    let ambiguous=result.segments.filter(x=>x.id==='ambiguous'&&x.start>previous.end).slice(-1)[0];
    if(ambiguous){
     let tail=events.filter(e=>e.t>=ambiguous.start&&e.t<=ambiguous.end).slice(-12);
     if(tail.length>=4){
      let uniq=distinct(tail),base=previous.root*50+previous.shift,ms=tail.reduce((n,e)=>n+e.ms,0);
      let choices=modePool(s.config).map(p=>{
       let steps=[...p.steps,...p.alternates];
       let fit=tail.reduce((n,e)=>n+(dist(e.midi,steps,base)<=36?e.ms:0),0)/Math.max(1,ms);
       let used=p.steps.filter(v=>uniq.some(u=>pd(u,base+v)<=36));
       let cover=used.length/p.steps.length,low=used.filter(v=>v>0&&v<600).length;
       return {p,fit,cover,low};
      }).sort((a,b)=>b.fit-a.fit);
      let previousChoice=choices.find(x=>x.p.id===previous.id);
      let candidate=choices.find(x=>x.p.id!==previous.id&&x.fit>=.75&&x.cover>=.40&&x.low>=2);
      if(candidate&&(!previousChoice||candidate.fit>=previousChoice.fit+.08)){
       let seg={...candidate.p,root:previous.root,tonic:previous.tonic,score:Math.round(100*(.78*candidate.fit+.15*candidate.cover+.07)),start:ambiguous.start,end:ambiguous.end,kind:'local-mode',margin:0};
       result.segments=[previous,seg];
       result.transitions=[{kind:'local-mode-change',from:previous.name,to:seg.name,fromId:previous.id,toId:seg.id,fromRoot:previous.root,toRoot:seg.root,fromTonic:previous.tonic,toTonic:seg.tonic,t:ambiguous.start,start:ambiguous.start,end:ambiguous.end,id:seg.id,name:seg.name,score:seg.score,reason:'Phrase courte compatible avec un autre modèle après comparaison locale ; changement estimé à vérifier à l’écoute.'}];
      }
     }
    }
   }
  }
   // A short final Rast phrase can leave every individual local window without
   // enough margin. For a recording that already contains a clear Nahawand
   // segment, use only the final compatible phrase as a single possible pair.
   if(s.config.scale==='nahawand'&&!result.transitions.length){
    let previous=result.segments.filter(x=>x.id==='nahawand').at(-1);
    if(previous){
     let candidates=result.segments.filter(x=>x.id==='ambiguous'&&x.start>previous.end).slice(-1);
     for(let ambiguous of candidates){
      let tail=events.filter(e=>e.t>=ambiguous.start&&e.t<=ambiguous.end).slice(-12);
      let rast=modePool(s.config).find(p=>p.id==='rast');
      if(rast&&tail.length>=4&&ambiguous.start-previous.end<=9000){
       let uniq=distinct(tail),base=previous.root*50+previous.shift,ms=tail.reduce((n,e)=>n+e.ms,0);
       let fit=tail.reduce((n,e)=>n+(dist(e.midi,[...rast.steps,...rast.alternates],base)<=36?e.ms:0),0)/Math.max(1,ms);
       let used=rast.steps.filter(v=>uniq.some(u=>pd(u,base+v)<=36));
       let cover=used.length/rast.steps.length,low=used.filter(v=>v>0&&v<600).length;
       if(fit>=.82&&cover>=.50&&low>=2){
        let rastSegment={...rast,root:previous.root,tonic:previous.tonic,score:Math.round(100*(.78*fit+.15*cover+.07)),start:ambiguous.start,end:ambiguous.end,kind:'local-mode',margin:0};
        let i=result.segments.indexOf(ambiguous);result.segments[i]=rastSegment;
        result.transitions=[{kind:'local-mode-change',from:previous.name,to:rastSegment.name,fromId:'nahawand',toId:'rast',fromRoot:previous.root,toRoot:rastSegment.root,fromTonic:previous.tonic,toTonic:rastSegment.tonic,t:ambiguous.start,start:ambiguous.start,end:ambiguous.end,id:'rast',name:rastSegment.name,score:rastSegment.score,reason:'Phrase finale compatible avec Rast après Nahawand ; changement estimé à vérifier à l’écoute.'}];
        result.segments=[previous,rastSegment];
       }
      }
     }
    }
   }
   return result;
 }
 function modalDepartures(events,c,q){return modalJourney(events,c,q).transitions;}
 const defaultWeights={degrees:35,transitions:30,phrases:20,conclusions:15};
 function scoreAnalysis(events,c,jins,weights){let degree=events.length&&c.steps.length?Math.round(100*events.filter(e=>dist(e.midi,[...c.steps,...c.alternates],c.root*50+c.shift)<=65).length/events.length):null;let tr=jins.transitions.length?Math.round(100*jins.transitions.filter(t=>t.status!=='non répertoriée').length/jins.transitions.length):null;let phrase=events.length>=4&&c.steps.length?Math.round(100*events.slice(1).filter((e,i)=>Math.abs(e.midi-events[i].midi)<=7.1&&dist(e.midi,[...c.steps,...c.alternates],c.root*50+c.shift)<=65).length/(events.length-1)):null;let last=events.at(-1),root=c.root*50+c.shift,conclusion=events.length>=4&&c.steps.length?pd(pclass(last.midi),root)<=65?100:pd(pclass(last.midi),root+700)<=65?50:0:null;let parts={degrees:degree,transitions:tr,phrases:phrase,conclusions:conclusion};let denom=0,weighted=0;for(let k of Object.keys(parts))if(parts[k]!==null){let w=Number(weights[k])||0;denom+=w;weighted+=parts[k]*w;}return {parts,score:denom?Math.round(weighted/denom):null,coverage:denom};}
 function alternatives(events,c,jins){if(!c.steps.length)return [{title:'Apprendre le ṭab‘',explanation:'Créer une référence à partir d’un exemple validé avant de calculer des orientations.',notes:[]}];let base=60+c.root/2+c.shift/100;let last=events.at(-1);if(last)base=Math.floor((last.midi-c.root/2)/12)*12+c.root/2+c.shift/100;let steps=c.steps;let next=[0,steps[1]||0,steps[2]||0,steps[1]||0,0];let ans=[{title:'Phrase de retour à la tonique',explanation:'Exercice original utilisant les degrés du modèle, à interpréter librement.',notes:next.map(i=>({name:noteName(base+i/100),hz:midiToFreq(base+i/100,c.a)})),compatibility:100},{title:'Varier la conclusion',explanation:'Explorer une descente par degrés voisins jusqu’au repère principal.',notes:steps.slice(0,4).reverse().map(i=>({name:noteName(base+i/100),hz:midiToFreq(base+i/100,c.a)})),compatibility:100}];let lastJ=jins.segments.filter(x=>x.id!=='ambiguous').at(-1);if(lastJ){let e=edges.find(e=>e.from==='j_'+lastJ.id&&e.to.startsWith('j_'));if(e)ans.push({title:'Explorer '+nodes[e.to].label,explanation:e.condition+' '+e.alteration,notes:[],compatibility:null});}return ans;}
 function analyze(s,settings){let c=s.config,events=eventArray(s),quality=evidenceQuality(events,s),jins=identifyWindows(events,c),allHyp=quality.adequate?modeHypotheses(events,c):[],hypotheses=allHyp.slice(0,4),confidence=hypotheses.length>=2?hypotheses[0].score-hypotheses[1].score:null,top=hypotheses[0],uncertain=!quality.adequate||!top||confidence===null||confidence<12||top.score<84||!top.pivot||!top.rest||!top.lower||!top.upper;let tonicEstimate=estimateTonic(events,c,quality),modePath=continuousJourney(events,s,quality),modalCandidates=modePath.transitions;if(modePath.autoTonic)tonicEstimate=modePath.autoTonic;let weights=settings.weights||defaultWeights;let scores=scoreAnalysis(events,c,jins,weights);if(!s.exercise&&(!quality.adequate||modePath.transitions.length))scores={parts:{degrees:scores.parts.degrees,transitions:null,phrases:null,conclusions:null},score:null,coverage:0};let stable=events.filter(e=>e.stability!=null),stability=stable.length?Math.round(100*stable.filter(e=>e.stability<=20).length/stable.length):null;let noteRows=events.map(e=>{
 let origin=nearestTarget(e.midi,c),target=origin,context=null;let modeSeg=!s.exercise&&modePath.segments.find(x=>x.kind==='estimated-mode'&&e.t>=x.start&&e.t<=x.end);if(modeSeg){let t=nearestTarget(e.midi,{...c,steps:modeSeg.steps,alternates:modeSeg.alternates,root:modeSeg.root,shift:modeSeg.shift});if(t&&Math.abs(t.d)<=65){target=t;context=modeSeg.name;}}
 // In free play, a classified jins can provide a separate, explicitly estimated reference.
 // The selected maqam is still used for the compatibility criterion; guided exercises retain their own target.
 let seg=!s.exercise&&jins.segments.find(x=>x.kind==='estimated-mode'&&e.t>=x.start&&e.t<=x.end);
 if(seg&&c.steps.length&&(!modeSeg||(modeSeg.id===c.scale&&modeSeg.root===c.root))){
  let defs=(groups[c.scale]||[]).filter(([id,off])=>id===seg.id&&(seg.offset==null||off===seg.offset)),candidates=[];
  for(let [id,off] of defs){let root=c.root/2+c.shift/100,oct=Math.floor((e.midi-root)/12);for(let o=oct-1;o<=oct+1;o++)for(let st of J[id].steps){let n=o*12+root+(off+st)/100,d=(e.midi-n)*100;candidates.push({n,d,interval:((off+st)%1200+1200)%1200,hz:midiToFreq(n,c.a),alternate:false,id});}}
  candidates.sort((a,b)=>Math.abs(a.d)-Math.abs(b.d));let best=candidates[0];
  if(best&&Math.abs(best.d)<=65){target=best;context=seg.name;}
 }
 let idx=target?c.steps.indexOf(target.interval):-1,tol=Number(settings.tolerances?.[c.scale]?.[idx])|| (c.oriental?30:20);
 return {...e,reference:target?.hz??null,referenceMidi:target?.n??null,referenceName:target?noteName(target.n):null,degree:target?.interval??null,alternate:target?.alternate??false,referenceContext:context,initialReference:origin?.hz??null,initialCents:origin?.d??null,deltaHz:target?e.hz-target.hz:null,cents:target?.d??null,tolerance:tol,result:!target?'sans repère':Math.abs(target.d)<=tol?'conforme':Math.abs(target.d)<=65?'à vérifier':'hors repère'};
 });let repeats=0,returns=0;for(let i=1;i<events.length;i++){if(Math.abs(events[i].midi-events[i-1].midi)<=.45)repeats++;if(pd(pclass(events[i].midi),c.root*50+c.shift)<=45&&pd(pclass(events[i-1].midi),c.root*50+c.shift)>80)returns++;}let outside=noteRows.filter(n=>n.result==='hors repère').length;return {repeats,returns,outside,ruleVersion:VERSION,date:new Date().toISOString(),source:s.source||'microphone',config:c,events:noteRows,usage:jins.usage,segments:jins.segments,transitions:jins.transitions,classified:jins.classified,ambiguous:jins.ambiguous,dominant:jins.dominant,hypotheses,confidenceMargin:confidence,uncertain,quality,tonicEstimate,modalCandidates,modePath,pitchTrace:(s.pitchTrace||[]).slice(),frameDiagnostics:s.frameDiagnostics||null,referenceMode:c.label,scores,weights,stability,complexFrames:s.complexFrames||0,totalFrames:s.totalFrames||0,alternatives:alternatives(events,c,jins),settings:JSON.parse(JSON.stringify(settings)),duration:s.lastT||0};}
 return {VERSION,nodes,edges,J,groups,direct,routes,modeHypotheses,identifyWindows,scoreAnalysis,eventArray,evidenceQuality,estimateTonic,modalDepartures,modalJourney,localJourney,continuousJourney,rapidEvents,phraseHypotheses,phrases,modePool,analyze,defaultWeights,sourceFor};
})();
