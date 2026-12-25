/* DILCAN V6 user interfaces. Existing V5 functions remain unchanged, except well-defined wrappers. */
(()=>{
 const P=PerformanceEngine,finite=P.finite;
 const fmt=v=>finite(v)?Math.round(v)+'%':'—', dec=(v,n=1)=>finite(v)?(v>0?'+':'')+v.toFixed(n):'—';
 let adaptiveDegree=null,adaptMessage='',freePending=null,shownReport=undefined,chartMetric='score',groupSelect='',cachedCoach='',shownState='';
 const card=(t,d)=>`<div class="v6-note"><b>${esc(t)}</b><div class="small">${esc(d)}</div></div>`;
 const beforeReport=getModalReport;
 getModalReport=function(force=false){let r=beforeReport(force);if(!r)return null;if(!r.performance||r.performance.version!==P.VERSION)r.performance=P.evidence(r,rhythmScore(session),session?.exercise);return r;};
 // Archive complete V6 metrics and the configuration needed to compare sessions correctly.
 const priorSave=saveFullReport;
 saveFullReport=function(h,r){
  let p=P.evidence(r,rhythmScore(session),session?.exercise);r.performance=p;
  h.performance=p;h.performanceKey=P.groupKey(r.config,r.settings,h.exerciseKey,p.parts,p.modalCoverage,r.ruleVersion);h.performanceVersion=P.VERSION;
  if(session?.freeAudioId&&!session.exercise){h.id=session.freeAudioId;h.audio=!!audioReady[h.id];h.audioRequested=true;}
  priorSave(h,r);h.modalSnapshot.performance=p;h.modalSnapshot.config=r.config;h.modalSnapshot.modalChoice=r.modalChoice;h.modalSnapshot.duration=r.duration;h.modalSnapshot.scores=r.scores;h.modalSnapshot.quality=r.quality;h.modalSnapshot.tonicEstimate=r.tonicEstimate;h.modalSnapshot.modalCandidates=r.modalCandidates;h.modalSnapshot.modePath=r.modePath;h.modalSnapshot.pitchTrace=(r.pitchTrace||[]).filter((p,i,a)=>i%Math.max(1,Math.ceil(a.length/300))===0);h.modalSnapshot.frameDiagnostics=r.frameDiagnostics;h.modalSnapshot.referenceMode=r.referenceMode;persistV3();
 };
 // Optional WAV resource for a real free-play session, with the same id as its analysis.
 const priorRequest=requestStart;
 requestStart=function(isLearn){stopTone();if(isLearn||active||pending||!window.DilcanNative||!$('v6KeepFree').checked)return priorRequest(isLearn);
  freePending=makeSessionId();learning=false;pending=true;$('start').disabled=true;$('liveStatus').textContent='Demande d’accès au microphone…';DilcanNative.startExercise(freePending,true);
 };
 const priorGuided=startGuided;startGuided=function(){stopTone();return priorGuided();};
 const priorStart=startSession;
 startSession=function(isDemo,isLearn=false){priorStart(isDemo,isLearn);if(!isDemo&&!isLearn&&freePending&&session&&!session.exercise){session.freeAudioId=freePending;freePending=null;}};
 const priorNative=window.nativeStatus;window.nativeStatus=function(state,message){priorNative(state,message);if(state==='error'||state==='stopped')freePending=null;};
 // New targeted phrase using a selected degree and surrounding scale degrees.
 exerciseKinds.adaptive={name:'Phrase ciblée · correction',instruction:'Écoutez puis jouez lentement les degrés voisins et la note ciblée (deux passages).'};
 makeOption($('exerciseType'),'adaptive',exerciseKinds.adaptive.name);
 const priorExercise=currentExercise;
 function adaptivePattern(c,target){
  let a=[...new Set([...c.steps,target,1200])].sort((x,y)=>x-y),i=a.indexOf(target),lower=a[Math.max(0,i-1)],upper=a[Math.min(a.length-1,i+1)];
  return [lower,target,upper,target,lower,target];
 }
 currentExercise=function(){if($('exerciseType').value!=='adaptive')return priorExercise();
  const c=readCfg(),oct=clamp(Number($('exerciseOctave').value)||4,2,5),name=exerciseKinds.adaptive.name;
  if(!c.steps.length)return {kind:'adaptive',name,config:c,oct,expected:[]};
  let d=adaptiveDegree!=null&&finite(adaptiveDegree)&&adaptiveDegree>=0&&adaptiveDegree<1200?adaptiveDegree:(c.steps[1]??0);
  let raw=adaptivePattern(c,d),base=(oct+1)*12+c.root/2+c.shift/100,ec={...c,practice:'intonation',degreeTolerances:[...(modalSettings.tolerances[c.scale]||[])]};
  return {kind:'adaptive',name:name+' · '+noteName(base+d/100,false),config:ec,oct,expected:raw.map(v=>{let m=base+v/100;return {midi:m,hz:midiToFreq(m,c.a),name:noteName(m)};}),key:JSON.stringify(['adaptive',c.scale,c.root,c.shift,c.steps,c.a,c.instrument,oct,null,d,raw,ec.degreeTolerances])};
 };
 function setupCoach(r,p,rows=[]){let opts=P.recommendations(p,r?.config||readCfg(),rows);
  return opts.map((a,i)=>`<article class="v6-action"><div><h3>${esc(a.title)}</h3><p class="small">${esc(a.message)}</p></div><button class="secondary" data-v6-ex="${i}">${a.kind==='calibrate'?'Régler le profil':'Préparer'}</button></article>`).join('');
 }
 function prepare(a,r){if(active||pending)return;if(a.kind==='calibrate'){go('studio');return;}
  let c=readCfg(),rc=r?.config;if(rc&&JSON.stringify([c.scale,c.root,c.shift,c.steps,c.a,c.instrument])!==JSON.stringify([rc.scale,rc.root,rc.shift,rc.steps,rc.a,rc.instrument])){adaptMessage='Reprenez d’abord le profil de la séance dans Studio ; les fréquences doivent correspondre.';go('studio');$('liveStatus').textContent=adaptMessage;alert(adaptMessage);return;}
  stopModel();adaptiveDegree=a.kind==='adaptive'?a.degree:null;$('exerciseType').value=a.kind;session=null;adaptMessage=a.message;go('exercise');$('exerciseStatus').textContent=adaptMessage;
 }
 function renderCoach(){
  let box=$('v6Coach'),r=getModalReport(),rows=session?.exerciseRecord?.rows||[];
  if(!r&&!session){let c=readCfg(),key=JSON.stringify([c.instrument,c.scale,c.root,c.shift,c.steps,c.a]);
   // Retrieve the latest comparable stored V6 session, not an unrelated instrument.
   let h=history.find(h=>h.performance&&h.modalSnapshot?.config&&JSON.stringify([h.modalSnapshot.config.instrument,h.modalSnapshot.config.scale,h.modalSnapshot.config.root,h.modalSnapshot.config.shift,h.modalSnapshot.config.steps,h.modalSnapshot.config.a])===key);
   if(h){r=archivedRecord(h);rows=h.rows||[];}
  }
  let c=r?.config||readCfg(),p=r?.performance||P.evidence(r,null),opts=P.recommendations(p,c,rows);
  let key=JSON.stringify(opts);if(key!==cachedCoach){cachedCoach=key;box.innerHTML=setupCoach(r,p,rows);}
  box.onclick=e=>{let b=e.target.closest?.('[data-v6-ex]');if(b)prepare(opts[Number(b.dataset.v6Ex)],r);};
  $('v6Target').hidden=$('exerciseType').value!=='adaptive';
  if(!$('v6Target').hidden){let selected=adaptiveDegree??c.steps[1]??0,choices=[...new Set([...c.steps,selected])].sort((a,b)=>a-b);
   let html=choices.map(v=>`<option value="${v}">${esc(noteName(60+c.root/2+c.shift/100+v/100,false))} · ${v} ¢</option>`).join('');
   if($('v6TargetSelect').innerHTML!==html)$('v6TargetSelect').innerHTML=html;$('v6TargetSelect').value=String(selected);$('v6TargetSelect').disabled=active||pending;
  }
 }
 $('v6TargetSelect').onchange=()=>{if(active||pending)return;adaptiveDegree=Number($('v6TargetSelect').value);session=null;render();};
 function summaryMarkup(p){
   if(!p)return '<div class="empty">Lancez ou importez une séance pour générer les indicateurs.</div>';
   return `<div class="v6-index"><div><span class="small">Indice multicritère indicatif</span><strong>${fmt(p.score)}</strong></div><div class="v6-coverage"><b>${p.coverage}/100</b><span class="small">poids mesurables</span></div></div><div class="v6-metrics">${P.metrics.map(m=>`<div class="v6-metric"><div><span>${m.label}</span><b>${fmt(p.parts[m.key])}</b></div><div class="v6-track"><i style="width:${finite(p.parts[m.key])?p.parts[m.key]:0}%;background:${m.color}"></i></div><small>${m.weight}% du modèle · ${finite(p.parts[m.key])?'mesuré':'non mesurable'}</small></div>`).join('')}</div><p class="small">L’indice est la moyenne pondérée des critères disponibles. Ne comparez que les mêmes réglages, mêmes critères disponibles et même couverture modale. La régularité rythmique nécessite un exercice au tempo ; les transitions nécessitent des ajnas classés.</p>`;
 }
 function degreeMarkup(p){
  if(!p?.degrees?.length)return '<div class="empty">Aucun événement de hauteur comparé à un repère.</div>';
  return `<div class="v6-table"><table><thead><tr><th>Degré / occurrences</th><th>Conformes</th><th>Écart moyen</th><th>Dispersion σ</th></tr></thead><tbody>${p.degrees.map(d=>`<tr><td><b>${esc(d.name)}</b><br><small>${d.degree==null?'—':d.degree+' ¢'} · ${d.total} note(s)${d.context?' · '+esc(d.context)+' estimé':' · repère initial'}</small></td><td>${d.good}/${d.total}<br>${d.pct}%</td><td>${dec(d.signed)} ¢<br><small>${dec(d.meanHz)} Hz · ${d.tendency||'observé'}</small></td><td>${finite(d.sigma)?d.sigma.toFixed(1)+' ¢':'—'}</td></tr>`).join('')}</tbody></table></div><div class="small">Tri : les degrés à retravailler en premier. En jeu libre, les notes d’un jins classé peuvent être comparées à son repère estimé. En exercice guidé, le repère initial et la séquence attendue restent distincts. Les écarts en Hz dépendent de l’octave ; le cent est comparable.</div>`;
 }
 function timeline(r){return JourneyEngine.modalStatusMarkup(r,false)+JourneyEngine.proportionsMarkup(r,false);}
 function alternatives(r){
  if(!r?.events?.length)return '<div class="empty">Jouez une phrase pour recevoir des variantes.</div>';
  let c=r.config;if(!c?.steps?.length)return '<p class="small">Calibrez le modèle avant de proposer une variante musicale.</p>';
  let last=r.events.slice(-5),base=Math.floor((last[0].midi-c.root/2-c.shift/100)/12)*12+c.root/2+c.shift/100;
  const approx=last.map(e=>nearestTarget(e.midi,c));let variant=approx.filter(Boolean).map(x=>({name:noteName(x.n),hz:x.hz}));
  if(variant.length){let end=nearestTarget(base+12*Math.round((last.at(-1).midi-base)/12),c);variant[variant.length-1]={name:noteName(end.n),hz:end.hz};}
  return `<div class="v6-note"><b>Derniers sons observés</b><div class="modal-list">${last.map(e=>`<span class="chip">${esc(e.name)} · ${e.hz.toFixed(1)} Hz</span>`).join('')}</div></div><div class="v6-note"><b>Hypothèse : repères proches et retour à la tonique</b><p class="small">Variante pédagogique calculée à partir de votre dernière phrase. Elle n’est pas une correction obligatoire ; les degrés hors repère peuvent avoir été joués volontairement.</p><div class="modal-list">${variant.map(n=>`<span class="chip">${esc(n.name)} · ${n.hz.toFixed(1)} Hz</span>`).join('')}</div><button class="secondary" id="v6ListenAlternative">♪ Écouter la variante</button></div>`;
 }
 let toneContext=null,toneTimer=null;
 function stopTone(){clearTimeout(toneTimer);if(toneContext){try{toneContext.close();}catch(e){}toneContext=null;}}
 function playSequence(notes){if(active||pending)return;stopTone();stopModel();let A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{let ac=new A();toneContext=ac;ac.resume();notes.forEach((n,i)=>{let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+.05+i*.6;o.frequency.value=n.hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.025);g.gain.setValueAtTime(.055,t+.4);g.gain.linearRampToValueAtTime(0,t+.5);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.52);});toneTimer=setTimeout(stopTone,600*notes.length+150);}catch(e){stopTone();}}
 function bindAlternative(r,root=document){let b=root.querySelector?.('#v6ListenAlternative');if(!b||!r?.config?.steps?.length)return;b.onclick=()=>{let c=r.config,last=r.events.slice(-5),notes=last.map(e=>nearestTarget(e.midi,c)).filter(Boolean);if(notes.length){let base=Math.floor((last[0].midi-c.root/2-c.shift/100)/12)*12+c.root/2+c.shift/100;let end=nearestTarget(base+12*Math.round((last.at(-1).midi-base)/12),c);notes[notes.length-1]=end;}playSequence(notes);};}
 function renderBilan6(){let r=getModalReport(),p=r?.performance;
  let state=String(active)+'|'+(session?.exerciseRecord?.id||'');if(shownReport===r&&shownState===state)return;shownReport=r;shownState=state;
  $('v6Summary').innerHTML=(r?.modePath?.transitions.length&&!session?.exercise?'<p class="small">Changement modal possible : la compatibilité au mode de départ reste descriptive, pas une faute.</p>':'')+(r?.quality&&!r.quality.adequate&&!session?.exercise?'<p class="v9-signal warn">Analyse insuffisante : indice non calculé. Les mesures retenues sont descriptives.</p>':'')+summaryMarkup(p);
  $('v6Degrees').innerHTML=(r?.quality&&!r.quality.adequate&&!session?.exercise?'<p class="small">Observations des notes retenues, pas des erreurs confirmées.</p>':'')+degreeMarkup(p);$('v6Timeline').innerHTML=timeline(r);$('v6Alternatives').innerHTML=alternatives(r);bindAlternative(r);
  let rows=session?.exerciseRecord?.rows||[],opts=P.recommendations(p||P.evidence(r,null),r?.config||readCfg(),rows);
  $('v6BilanCoach').innerHTML=setupCoach(r,p||P.evidence(r,null),rows);
  $('v6BilanCoach').onclick=e=>{let b=e.target.closest?.('[data-v6-ex]');if(b)prepare(opts[Number(b.dataset.v6Ex)],r);};
 }
 function historyMarkup(h){let r=archivedRecord(h),p=h.performance||r?.performance;if(!p)return '<p class="small">Archive antérieure à la V6 : nouvel indice indisponible.</p>';return summaryMarkup(p)+degreeMarkup(p)+timeline(r)+alternatives(r);}
 const priorHistoryClick=$('historyList').onclick;
 $('historyList').onclick=e=>{let b=e.target.closest('[data-h-action]');let h=b&&history.find(x=>x.id===b.dataset.hId);priorHistoryClick(e);if(h&&b.dataset.hAction==='modal'){let target=$('historyDetail'),r=archivedRecord(h);target.insertAdjacentHTML('afterbegin','<div class="modal-section v6-archive"><h3>Analyse multicritère</h3>'+historyMarkup(h)+'</div>');bindAlternative(r,target);}};
 const priorRow=historyRow;
 historyRow=function(h){let s=priorRow(h);if(!h.performance)return s;return s.replace('<div class="buttons">',`<div class="v6-history-stat">Indice : <b>${fmt(h.performance.score)}</b> · couverture ${h.performance.coverage}/100</div><div class="buttons">`);};
 function chart(series,metric){
  let cv=$('v6Chart'),rect=cv.getBoundingClientRect();if(rect.width<10)return;
  let dpr=Math.min(devicePixelRatio||1,2),w=rect.width,h=rect.height;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);let ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
  let x0=36,x1=w-22,y0=20,y1=h-30,color=P.metrics.find(m=>m.key===metric)?.color||'#e9bc68';
  ctx.font='10px system-ui';ctx.textAlign='right';for(let v of [0,25,50,75,100]){let y=y1-(y1-y0)*v/100;ctx.fillStyle='#a1b2c7';ctx.fillText(v+'%',x0-5,y+3);ctx.strokeStyle='#2e3d50';ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();}
  let points=series.map((p,i)=>({x:series.length===1?(x0+x1)/2:x0+(x1-x0)*i/(series.length-1),v:metric==='score'?p.score:p.parts[metric],label:p.label}));
  if(!points.some(p=>finite(p.v))){ctx.textAlign='center';ctx.fillStyle='#b4c4d8';ctx.fillText('Aucune mesure comparable',w/2,h/2);return;}
  ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();let open=false;for(let p of points){if(!finite(p.v)){open=false;continue;}p.y=y1-(y1-y0)*p.v/100;if(open)ctx.lineTo(p.x,p.y);else{ctx.moveTo(p.x,p.y);open=true;}}ctx.stroke();
  ctx.textAlign='center';points.forEach((p,i)=>{if(!finite(p.v))return;ctx.fillStyle=color;ctx.beginPath();ctx.arc(p.x,p.y,4,0,6.283);ctx.fill();if(points.length<7||i===0||i===points.length-1){ctx.fillText(p.v+'%',p.x,Math.max(10,p.y-9));ctx.fillStyle='#a1b2c7';ctx.fillText(p.label.length===10?p.label.slice(5):p.label,p.x,h-9);}});
 }
 function renderProgress6(){
  let groups=new Map();for(let h of history){if(h.performanceKey&&h.performance&&finite(h.performance.score)&&!groups.has(h.performanceKey))groups.set(h.performanceKey,h);}
  let sel=$('v6Group'),key=sel.value||groupSelect;
  let entries=[...groups.entries()];let options=entries.map(([k,h],i)=>`<option value="${i}">${esc(h.exerciseName||'Séance libre')} · ${esc(h.instrument)} · ${esc(h.scale)} · ${h.performance.coverage}/100 · ${esc(h.rootName||'')}</option>`).join('');
  let oldIndex=entries.findIndex(([k])=>k===groupSelect);sel.innerHTML=options||'<option value="">Aucun groupe V6 mesurable</option>';sel.value=oldIndex>=0?String(oldIndex):entries.length?'0':'';groupSelect=entries[Number(sel.value)]?.[0]||'';
  let records=history.filter(h=>h.performanceKey===groupSelect&&h.performance&&finite(h.performance.score)).slice().sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)),series=P.periods(records,$('v6Period').value||'day').slice(-20);
  chartMetric=$('v6Metric').value||'score';chart(series,chartMetric);
  let values=series.map(p=>chartMetric==='score'?p.score:p.parts[chartMetric]).filter(finite),last=values.at(-1),prev=values.at(-2),f=values.at(-3);
  $('v6Trend').textContent=!finite(last)?'Aucune donnée mesurable pour ce critère.':`Dernière période : ${last}% · ${prev==null?'première mesure':(last-prev>0?'+':'')+(last-prev)+' points par rapport à la précédente'}. ${f==null?'Trois périodes sont nécessaires pour qualifier la tendance.':prev-f>=3&&last-prev>=3?'Progression répétée.':prev-f<=-3&&last-prev<=-3?'Recul répété à confirmer.':'Tendance récente stable ou variable.'}`;
  $('v6Latest').innerHTML=series.length?`<div class="v6-latest">${[{key:'score',label:'Indice',color:'#e9bc68'},...P.metrics].map(m=>`<div><span>${m.label}</span><b style="color:${m.color}">${fmt(m.key==='score'?series.at(-1).score:series.at(-1).parts[m.key])}</b></div>`).join('')}</div>`:'';
  sel.onchange=()=>{groupSelect=entries[Number(sel.value)]?.[0]||'';renderProgress6();};
 }
 $('v6Period').onchange=renderProgress6;$('v6Metric').onchange=renderProgress6;
 const priorHistoryRender=renderHistory;renderHistory=function(){priorHistoryRender();if(currentTab==='history')renderProgress6();};
 const priorRender=render;render=function(){priorRender();if(currentTab==='bilan')renderBilan6();if(currentTab==='exercise')renderCoach();if(currentTab==='history')renderProgress6();$('v6KeepFree').disabled=active||pending;};
 const priorGo=go;go=function(id){if(id!=='bilan')stopTone();if(id==='bilan')shownReport=undefined;priorGo(id);};
 const originalShare=$('share').onclick;$('share').onclick=()=>{let r=getModalReport();if(!r?.performance||!window.DilcanNative)return originalShare?.();let p=r.performance;let text='DILCAN V9 — '+r.config.label+'\nIndice multicritère '+fmt(p.score)+' · couverture '+p.coverage+'/100\n'+P.metrics.map(m=>m.label+' : '+fmt(p.parts[m.key])).join('\n')+'\nAjnas (durées classées) : '+r.usage.map(u=>u.name+' '+seconds(u.ms)+(u.pct==null?' ambigu': ' '+u.pct.toFixed(1)+'%')).join(' ; ')+'\nMesures par degré :\n'+p.degrees.map(d=>d.name+' : '+d.good+'/'+d.total+' conformes ; '+dec(d.signed)+' ¢').join('\n')+'\nIndicateurs expérimentaux, liberté musicale préservée.';DilcanNative.share(text);};
 window.addEventListener('resize',()=>{if(currentTab==='history')renderProgress6();});
 // Expose deterministic helper only for test harness.
 window.DilcanV6={adaptivePattern};
 render();
})();
