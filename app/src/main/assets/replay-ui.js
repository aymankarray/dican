/* DILCAN V7 — réécoute de l'audio d'origine et accès au passage mesuré. */
(()=>{
 const el=id=>document.getElementById(id), select=el('v7ReplaySession'), slider=el('v7ReplaySeek'), play=el('v7ReplayPlay'), stop=el('v7ReplayStop');
 let importRef=null, chosen='', latest='', listKey='', detailKey='', playerId='', state='stopped', position=0, duration=0, seeking=false, message='';
 // Native import keeps a private byte-for-byte copy of the source only when requested.
 function launchImport(allFiles=false,prior=null){
  if(active||pending||importPending)return;
  if(!window.DilcanNative?.importAudioWithReplay){el('importState').textContent='Import audio disponible dans l’application Android V7.';return;}
  importRef={id:makeSessionId(),keep:el('v6KeepFree').checked};
  importPending=true;pending=true;lastModalSource='fichier';el('importState').textContent='Sélectionnez le fichier…';el('importAudio').disabled=true;
  if(prior){DilcanNative.reanalyzeAudio(prior,importRef.id,importRef.keep);return;}
  if(allFiles&&window.DilcanNative?.importAudioAnyFile)DilcanNative.importAudioAnyFile(importRef.id,importRef.keep);else DilcanNative.importAudioWithReplay(importRef.id,importRef.keep);
 }
 el('importAudio').onclick=()=>launchImport(false);el('importAnyAudio').onclick=()=>launchImport(true);
 if(window.DilcanNative?.reanalyzeAudio){
  const retry=document.createElement('button');
  retry.className='secondary';
  retry.textContent='Réanalyser le dernier audio conservé';
  retry.onclick=()=>{
   const h=history.find(item=>item.audio&&item.id);
   if(h)launchImport(false,h.id);
   else el('importState').textContent='Aucun audio conservé.';
  };
  el('importAnyAudio').insertAdjacentElement('afterend',retry);
 }
 const oldImport=window.importStatus;
 window.importStatus=(status,msg)=>{
  oldImport(status,msg);
  if(status==='started'&&importRef&&session&&importRef.keep){session.freeAudioId=importRef.id;render();}
  if(['done','error','cancelled'].includes(status))importRef=null;
 };
 const oldAudio=window.audioPlaybackStatus;
 window.audioPlaybackStatus=(id,newState,info)=>{
  oldAudio?.(id,newState,info);
  if(id!==chosen)return;
  playerId=id;state=newState;message=info||'';paint();
 };
 window.replayPosition=(id,ms,total)=>{window.updateAtlasAudioPosition?.(id,ms,total);
  if(id!==chosen||!Number.isFinite(ms)||!Number.isFinite(total)||total<0)return;
  duration=total;if(!seeking)position=Math.min(Math.max(0,ms),duration);paint();
 };
 function clock(ms){return Number.isFinite(ms)?stamp(Math.max(0,ms)):'—';}
 function record(){return history.find(h=>h.id===chosen);}
 function enabled(){return !!(record()?.audio&&!active&&!pending&&window.DilcanNative?.playAudioAt);}
 function paint(){
  let ok=enabled(), h=record(), ready=state==='playing'||state==='paused';
  play.disabled=!ok||state==='loading';play.textContent=state==='playing'?'Ⅱ Pause':state==='paused'?'▶ Reprendre':'▶ Écouter';
  stop.disabled=!ok||!['playing','paused','loading'].includes(state);
  slider.max=String(Math.max(duration,0));if(!seeking)slider.value=String(Math.min(position,duration));slider.disabled=!ok||!duration;
  el('v7ReplayTime').textContent=clock(position);el('v7ReplayDuration').textContent=duration?clock(duration):'—';
  el('v7ReplaySource').textContent=h?(h.source==='fichier'?'Fichier audio d’origine conservé' : 'Enregistrement microphone de la séance')+(h.audio?' · local sur cet appareil':' · non disponible'):'Sélectionnez une séance terminée.';
  el('v7ReplayStatus').textContent=!h?'Aucun audio disponible.':!h.audio?'Cet audio n’a pas été conservé. Relancez une analyse en activant « Conserver l’audio ».':active||pending?'Terminez l’analyse avant de réécouter.':message||(state==='playing'?'Lecture de votre audio…':state==='paused'?'Lecture en pause.':state==='loading'?'Chargement…':'Prêt à réécouter.');
  el('v7ReplayPassages').querySelectorAll('button').forEach(b=>b.disabled=!ok);
 }
 function openAt(ms){
  if(!enabled())return;
  position=Math.max(0,Math.round(ms));if(duration&&position>=duration)position=0;message='';playerId=chosen;state='loading';paint();DilcanNative.playAudioAt(chosen,position);
 }
 function change(id){
  if(playerId&&window.DilcanNative?.stopAudio)DilcanNative.stopAudio();
  chosen=id;playerId='';state='stopped';position=0;duration=0;message='';detailKey='';seeking=false;renderDetails();paint();
 }
 function renderDetails(){
  const h=record(), k=chosen+'|'+!!h?.audio;if(k===detailKey)return;detailKey=k;
  const target=el('v7ReplayPassages');target.innerHTML='';
  if(!h?.audio)return;
  const r=archivedRecord(h);if(!r)return;
  let candidates=(r.events||[]).filter(x=>['hors repère','à vérifier'].includes(x.result)&&Number.isFinite(x.t));
  // Use the expected/played alignment when available: incorrect but in-scale notes also deserve a listen.
  for(let x of h.rows||[]){if(x.kind!=='good'&&Number.isFinite(x.actual?.t))candidates.push({t:x.actual.t,name:x.actual.name||'Note jouée',result:'À comparer avec la note attendue'});}
  let seen=new Set();candidates=candidates.sort((a,b)=>a.t-b.t).filter(x=>{let k=Math.round(x.t/500);if(seen.has(k))return false;seen.add(k);return true;}).slice(0,8);
  if(!candidates.length){target.innerHTML='<p class="small">Aucun passage prioritaire détecté. Utilisez le curseur pour vérifier librement.</p>';return;}
  target.innerHTML='<div class="divider"></div><h3 class="section-title">Passages à vérifier</h3><p class="small">Démarre environ une seconde avant la mesure. Les repères temporels sont approximatifs.</p>';
  for(let x of candidates){let b=document.createElement('button');b.className='secondary';b.style.cssText='width:100%;margin-top:6px;text-align:left';b.textContent='▶ '+clock(x.t)+' · '+(x.name||'Note')+' — '+x.result;b.onclick=()=>openAt(Math.max(0,x.t-1000));target.append(b);}
 }
 function refresh(){
  if(currentTab!=='bilan')return;
  const all=history.filter(h=>h.id), newLatest=all[0]?.id||'', key=all.map(h=>h.id+':'+!!h.audio).join(',');
  if(key!==listKey){
   listKey=key;select.innerHTML='';
   if(!all.length){let option=document.createElement('option');option.value='';option.textContent='Aucune séance terminée';select.append(option);}
   for(let h of all){let option=document.createElement('option');option.value=h.id;option.textContent=(new Date(h.date).toLocaleString('fr-FR'))+' · '+(h.exerciseName||'Séance libre')+(h.audio?'':' (sans audio)');select.append(option);}
   if(newLatest!==latest||!all.some(h=>h.id===chosen)){latest=newLatest;change(newLatest);}
   select.value=chosen;
  }
  select.disabled=active||pending;renderDetails();paint();
 }
 select.onchange=()=>change(select.value);
 play.onclick=()=>{if(state==='playing'){DilcanNative.pauseAudio();return;}openAt(position);};
 stop.onclick=()=>{if(!window.DilcanNative)return;DilcanNative.stopAudio();position=0;state='stopped';message='';paint();};
 slider.addEventListener('input',()=>{seeking=true;position=Number(slider.value);el('v7ReplayTime').textContent=clock(position);});
 slider.addEventListener('change',()=>{seeking=false;position=Number(slider.value);if(state==='playing'||state==='paused')DilcanNative.seekAudio(chosen,position);paint();});
 const previous=render;render=function(){previous();refresh();};
 setInterval(()=>{if(currentTab==='bilan'&&state==='playing'&&playerId===chosen&&window.DilcanNative?.playbackPosition)DilcanNative.playbackPosition();},350);
 render();
})();
