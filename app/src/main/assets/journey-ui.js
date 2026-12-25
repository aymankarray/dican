/* Studio: explicit microphone status and in-app recording library, not Android Recent files. */
(()=>{
 const el=id=>document.getElementById(id);let lastKey='',statusMessage='',lastSignalTime=0;
 function renderStudio(){
  if(currentTab!=='studio')return;
  el('importAnyAudio').disabled=active||pending||importPending;
  let r=getModalReport(),s=session,h=history[0],stable=r?.events?.length||0,info='';
  if(active&&s){info=(s.source==='fichier'?'Analyse du fichier':'Microphone actif')+' · '+(s.totalFrames||0)+' fenêtres reçues · '+stable+' notes stables';if(s.totalFrames>0&&!stable)info+=' · Jouez une note tenue, sans accompagnement.';}
  else if(s&&!s.demo&&!s.learn&&r){
   info='Dernière analyse : '+stable+' note(s) stable(s) · '+stamp(r.duration||0)+' · '+(h?.audio?'audio conservé':'audio non conservé');
   if(!stable&&r.frameDiagnostics){let d=r.frameDiagnostics;info+=' · '+d.quiet+' fenêtres faibles, '+d.noPitch+' sans hauteur fiable, '+d.complex+' complexes, '+d.admitted+' admissibles.';}if(!stable)info+=' · '+(!r.totalFrames?'Aucune fenêtre audio reçue. Vérifiez le microphone ou le format du fichier.':'Signal reçu, mais aucune note stable exploitable. Jouez une note à la fois.');
  }else if(s?.demo)info='Démonstration : mesures simulées, aucun enregistrement.';
  else info='Prêt. Activez la conservation avant de lancer une séance.';
  el('v8StudioSignal').textContent=info;
  if(!active&&s&&!s.demo&&!s.learn&&r?.events?.length){let last=r.events.at(-1);el('liveNote').textContent=last.name;el('liveHz').textContent='Dernière note stable de la séance';el('livePlayed').textContent=last.hz.toFixed(1)+' Hz';el('liveRef').textContent=Number.isFinite(last.reference)?last.reference.toFixed(1)+' Hz':'— Hz';}
  let records=history.filter(h=>h.id&&h.audio),key=records.map(h=>h.id).join(',')+'|'+playingAudioId+'|'+active+'|'+pending+'|'+statusMessage;
  if(lastKey===key)return;lastKey=key;
  const area=el('v8StudioRecordings');area.innerHTML=records.length?'':'<p class="small">Aucun audio conservé. Lancez une prise avec « Conserver l’audio » coché ou importez un fichier.</p>';
  for(let h of records){let item=document.createElement('div');item.className='v8-record';item.innerHTML='<b>'+esc(h.exerciseName||'Séance libre')+'</b><div class="small">'+esc(new Date(h.date).toLocaleString('fr-FR'))+' · '+(h.source==='fichier'?'Fichier importé':'Prise microphone')+' · '+(h.notes||0)+' notes détectées</div><div class="buttons"><button class="secondary" data-play> '+(playingAudioId===h.id?'■ Arrêter':'▶ Réécouter')+'</button><button class="primary" data-view>Voir le parcours</button></div>';
   let play=item.querySelector('[data-play]'),view=item.querySelector('[data-view]');play.disabled=active||pending||!window.DilcanNative?.playAudio;view.disabled=active||pending;
   play.onclick=()=>{statusMessage='';if(playingAudioId===h.id)DilcanNative.stopAudio();else DilcanNative.playAudio(h.id);};view.onclick=()=>{window.DilcanNative?.stopAudio?.();window.showAtlasSession(h.id);};area.append(item);}
  if(statusMessage){let p=document.createElement('p');p.className='small';p.textContent=statusMessage;area.append(p);}
 }
 // Audio timestamps restart at zero for each session. Reset the old global throttle
 // (otherwise a short take after a long one has a stale map until recording stops).
 const priorStart=startSession;startSession=function(...args){lastRender=-Infinity;lastSignalTime=-Infinity;return priorStart(...args);};
 const priorFrame=window.onAudioFrame;window.onAudioFrame=function(...args){priorFrame(...args);let t=args[3];if(active&&session&&!importBatch&&Number.isFinite(t)&&t-lastRender>=240){lastRender=t;render();}};
 const priorRender=render;render=function(){priorRender();renderStudio();let r=getModalReport();if(r?.quality&&!r.quality.adequate&&!session?.exercise){el('quickAdvice').innerHTML='<b>Reprendre une prise claire</b><span>Pas assez de données pour corriger votre interprétation.</span>';if(currentTab==='bilan'){el('adviceList').innerHTML='<p class="small">Les mesures restent indicatives. Réécoutez le passage, puis recommencez une phrase sans accompagnement.</p>';}}};
 const priorAudio=window.audioPlaybackStatus;window.audioPlaybackStatus=(id,state,msg)=>{priorAudio?.(id,state,msg);if(currentTab==='studio'){statusMessage=msg||(state==='playing'?'Lecture de votre enregistrement…':'');lastKey='';renderStudio();}};
 // A completed free analysis is immediately visible on the main map, including imports.
 const previousFinish=finishSession;finishSession=function(message){const s=session,wasReal=active&&s&&!s.demo&&!s.learn&&!s.exercise,from=currentTab;previousFinish(message);if(wasReal&&from==='studio'&&session===s){go('atlas');}};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-v9-seek]');if(b&&!active&&!pending)window.replayReviewAt?.(Number(b.dataset.v9Seek));});
 document.addEventListener('click',e=>{const svg=e.target.closest('.v11-chart');if(!svg||active||pending)return;let rect=svg.getBoundingClientRect(),x=(e.clientX-rect.left)*340/rect.width,f=Math.min(1,Math.max(0,(x-43)/287));window.replayReviewAt?.(f*Number(svg.dataset.v11Duration));});
 render();
})();
 document.addEventListener('click',(event)=>{
  const button=event.target.closest('[data-v12-tab]');
  if(!button)return;
  const root=button.closest('.v12-separate-screens');
  if(!root)return;
  root.querySelectorAll('[data-v12-tab]').forEach(tab=>{
   tab.classList.toggle('active',tab===button);
   tab.setAttribute('aria-selected',tab===button?'true':'false');
  });
  root.querySelectorAll('[data-v12-screen]').forEach(panel=>{
   panel.hidden=panel.dataset.v12Screen!==button.dataset.v12Tab;
  });
 });
