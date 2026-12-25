/* Shared display calculations, never manufacturing a measured value. */
const JourneyEngine=(()=>{
 const colors=['#e6bd6f','#6dbfff','#63d7b1','#b59af7','#efa08c','#88a9d0','#d6a9d1'];
 const fmt=v=>Number.isFinite(v)?Math.round(v)+'%':'—';
 const sec=v=>Number.isFinite(v)?(v/1000).toFixed(1).replace('.',',')+' s':'—';
 const name=(x,ar)=>ar?(ModalEngine.J[x.id]?.ar||x.name):x.name;
 function distribution(r){
  const raw=(r?.usage||[]).filter(x=>Number.isFinite(x.ms)&&x.ms>0),rows=raw.filter(x=>x.id!=='ambiguous'),classified=rows.reduce((a,x)=>a+x.ms,0);
  const unclear=Number.isFinite(r?.ambiguous)?Math.max(0,r.ambiguous):raw.filter(x=>x.id==='ambiguous').reduce((a,x)=>a+x.ms,0);
  let start=0;
  return {rows:rows.map((x,i)=>{let pct=100*x.ms/classified,from=start;start+=pct;return {...x,pct,color:colors[i%colors.length],from,to:start};}),classified,unclear,total:classified+unclear,coverage:classified+unclear?100*classified/(classified+unclear):null};
 }
 function proportionsMarkup(r,ar=false){
  const t=(f,a)=>ar?a:f,d=distribution(r);
  if(!d.total)return '<p class="small">'+t('Aucune durée stable mesurée. Jouez plusieurs notes distinctes ou importez un fichier.','لا توجد مدة مستقرة مقاسة. اعزف نغمات مختلفة أو استورد تسجيلاً.')+'</p>';
  const stops=d.rows.map(x=>x.color+' '+x.from.toFixed(4)+'% '+x.to.toFixed(4)+'%').join(',');
  const dominant=d.rows.reduce((a,b)=>!a||b.ms>a.ms?b:a,null);
  let donut=d.classified?'conic-gradient('+stops+')':'#64758a';
  const rows=d.rows.map(x=>'<div class="v8-prop-row"><i style="background:'+x.color+'"></i><span>'+esc(name(x,ar))+'<small>'+sec(x.ms)+'</small></span><b>'+x.pct.toFixed(1).replace('.',',')+'%</b></div>').join('');
  return '<div class="v8-proportions"><div class="v8-donut" role="img" aria-label="'+t('Répartition des durées classées','توزيع المدد المصنفة')+'" style="--v8-donut:'+donut+'"><div><strong>'+(dominant?dominant.pct.toFixed(0)+'%':'—')+'</strong><small>'+esc(dominant?name(dominant,ar):t('Non classé','غير مصنف'))+'</small></div></div><div class="v8-prop-list">'+(rows||'<p class="small">'+t('Aucun jins identifiable avec assez d’indices.','لا توجد دلائل كافية لتحديد الجنس.')+'</p>')+'</div></div><div class="v8-coverage"><span>'+t('Durée classée','المدة المصنفة')+' : <b>'+sec(d.classified)+'</b></span><span>'+t('Non classée','غير مصنفة')+' : <b>'+sec(d.unclear)+'</b></span><span>'+t('Couverture','التغطية')+' : <b>'+fmt(d.coverage)+'</b></span></div><p class="small">'+t('Les proportions des ajnas utilisent uniquement les durées stables classées. Silences et passages ambigus ne sont pas attribués à un jins.','نسب الأجناس محسوبة من المدد المستقرة المصنفة فقط. الصمت والمقاطع الملتبسة لا تُنسب إلى جنس.')+'</p>';
 }
 function path(r,cursor=Infinity){
  const events=(r?.events||[]).filter(e=>Number.isFinite(e.t)&&e.t<=cursor&&Number.isFinite(e.midi)),segments=(r?.segments||[]).filter(s=>s.start<=cursor);
  let transitions=(r?.transitions||[]).filter(x=>Number.isFinite(x.t)&&x.t<=cursor);
  let repeats=events.reduce((a,e,i)=>a+(i>0&&Math.abs(e.midi-events[i-1].midi)<=.45?1:0),0);
  let modeSegments=(r?.modePath?.segments||[]).filter(s=>s.start<=cursor),modeTransitions=(r?.modePath?.transitions||[]).filter(s=>s.t<=cursor);return {trace:(r?.pitchTrace||[]).filter(p=>p[0]<=cursor),events,segments,transitions,modeSegments,modeTransitions,lastMode:modeSegments.filter(s=>s.start<=cursor&&s.end>=cursor-300).at(-1)||null,repeats,last:events.at(-1)||null,lastSegment:segments.at(-1)||null};
 }
 function traceMarkup(r,ar=false,cursor=Infinity){
  if(!r)return '';
  const t=(f,a)=>ar?a:f,raw=r.pitchTrace||[],d=Math.max(r.duration||0,raw.at(-1)?.[0]||0,1);
  const points=raw.length?raw:(r.events||[]).filter(e=>Number.isFinite(e.midi)).map(e=>[e.t,e.midi,1,0]);
  const W=340,H=152,X=43,Y=12,B=126,span=W-X-10;
  let lo=points.length?Math.floor(Math.min(...points.map(p=>p[1]))/3)*3:48;
  let hi=points.length?Math.ceil(Math.max(...points.map(p=>p[1]))/3)*3:72;
  if(hi-lo<6){lo-=3;hi+=3;}
  const x=ms=>X+Math.max(0,Math.min(1,ms/d))*span,y=m=>B-(m-lo)/(hi-lo)*(B-Y);
  let ticks=[],step=Math.max(3,Math.ceil((hi-lo)/15)*3);
  for(let m=lo;m<=hi;m+=step){let yy=y(m);ticks.push('<line x1="'+X+'" y1="'+yy+'" x2="'+(W-10)+'" y2="'+yy+'" stroke="#243c55"/><text x="38" y="'+(yy+3)+'" text-anchor="end">'+esc(noteName(m))+'</text>');}
  let curves=['',''],prev=null;
  for(let p of points){let k=p[3]?1:0,pp=x(p[0]).toFixed(1)+' '+y(p[1]).toFixed(1),connect=prev&&p[0]-prev[0]<=(raw.length?230:1500)&&p[3]===prev[3];curves[k]+=(connect?' L':' M')+pp; if(!connect)curves[k]+=' l.1 0';prev=p;}
  let blocks=(r.modePath?.segments||[]).map(p=>'<rect x="'+x(p.start)+'" y="'+(B+3)+'" width="'+Math.max(1,x(p.end)-x(p.start))+'" height="6" fill="'+(p.id==='ambiguous'?'#526378':p.kind==='local-mode'?'#e5af61':'#69dfad')+'"/>').join('');
  let lines=(r.modePath?.transitions||[]).map(p=>'<line x1="'+x(p.t)+'" y1="'+Y+'" x2="'+x(p.t)+'" y2="'+B+'" stroke="'+(p.kind==='local-mode-change'?'#e5af61':'#69dfad')+'" stroke-width="1.6" stroke-dasharray="4 3"/>').join('');
  let mark=Number.isFinite(cursor)?'<line class="v11-chart-cursor" x1="'+x(cursor)+'" y1="'+Y+'" x2="'+x(cursor)+'" y2="'+B+'" stroke="#fff" stroke-width="1.2" opacity=".8"/>':'';
  return '<section class="v11-trace"><h3>'+t('Courbe des hauteurs réellement mesurées','منحنى النغمات المقاسة فعلياً')+'</h3><div class="small">'+(points.length?points.length+' '+t(raw.length?'mesures de hauteur':'notes archivées',raw.length?'قياساً للنغمات':'نغمات مؤرشفة'):t('Aucune hauteur suffisamment lisible','لا توجد نغمة واضحة'))+'</div><svg class="v11-chart" data-v11-duration="'+d+'" viewBox="0 0 340 152" role="img" aria-label="'+t('Hauteur musicale en fonction du temps','ارتفاع النغمة حسب الزمن')+'">'+ticks.join('')+lines+'<path d="'+curves[0]+'" stroke="#7ee9ff" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="'+curves[1]+'" stroke="#e5af61" stroke-width="1.5" fill="none" stroke-dasharray="2 3" stroke-linecap="round"/>'+blocks+mark+'<text x="'+X+'" y="147">00:00</text><text x="'+x(d/2)+'" y="147" text-anchor="middle">'+stamp(d/2)+'</text><text x="'+(W-10)+'" y="147" text-anchor="end">'+stamp(d)+'</text></svg><div class="v11-legend"><span style="color:#7ee9ff">● '+t('Hauteur mesurée','النغمة المقاسة')+'</span><span style="color:#e5af61">● '+t('Dominante incertaine / indice local','نغمة غير مؤكدة / دليل محلي')+'</span><span style="color:#69dfad">● '+t('Phrase estimée','جملة مقدّرة')+'</span></div><p class="small">'+t('Touchez la courbe pour réécouter. Les trous représentent les passages sans hauteur exploitable ; les points orange ne prouvent pas une note ou un maqâm.','المس المنحنى للاستماع. الفراغات مقاطع غير قابلة للقياس والنقاط البرتقالية غير مؤكدة.')+'</p></section>';
 }
 function singleMode(segments,changes){
  const known=segments.filter(s=>s.id!=='ambiguous');
  return !changes.length&&known.length&&known.every(s=>s.id===known[0].id)?known[0]:null;
 }
 function quietOnly(r){
  const d=r?.frameDiagnostics;
  return !!(d&&d.quiet>0&&!d.noPitch&&!d.complex&&!d.admitted&&!r.events?.length&&!r.pitchTrace?.length);
 }
 function unresolved(r){
  return quietOnly(r)||!!(r?.modePath&&r.quality?.adequate===false&&!r.modePath.transitions?.length&&
   !r.modePath.segments?.some(s=>s.id!=='ambiguous'));
 }
 function routeMarkup(r,ar=false,cursor=Infinity){
  if(!r?.modePath)return '';
  if(quietOnly(r)){
   const mic=r.source==='microphone';
   const reason=ar?'الإشارة ضعيفة جداً لتحديد المقام أو رصد التحويلات.':'Signal trop faible pour identifier le maqâm ou ses changements.';
   const advice=mic?(ar?'تحقق من الميكروفون. في المحاكي، فعّل ميكروفون الحاسوب ثم أعد التسجيل.':'Vérifiez le micro. Sur émulateur, activez le micro du PC puis réenregistrez.'):(ar?'تحقق من مستوى صوت الملف.':'Vérifiez le niveau sonore du fichier.');
   return '<section class="v10-modal-route"><div class="v9-signal warn">'+reason+' '+advice+'</div></section>';
  }
  if(r?.modePath?.method==='uncalibrated'){
   const reason=ar?'هذا الطابع التونسي غير معاير ولا يمكن رصد تحولات مقامية عليه.':
    'Ce ṭab‘ tunisien n’est pas calibré : aucun changement maqâmique n’est estimé automatiquement.';
   const advice=ar?'سجّل غمضة مرجعية أو أدخل المقامات عن طريق المعدل.':
    'Apprenez ou saisissez une gamme personnelle dans le Studio avant toute estimation.';
   return '<section class="v10-modal-route"><div class="v9-signal warn">'+reason+'</div><p class="small">'+advice+'</p></section>';
  }
  if(unresolved(r)){
   const q=r.quality;
   const stats=ar?'درجات مختلفة دون تكرار الأوكتاف: '+q.unique+' · تغطية النغمات المستقرة: '+q.coverage+'%':
    'Degrés distincts hors octaves : '+q.unique+' · Durée couverte par les notes stables : '+q.coverage+' %';
   const advice=ar?'جرّب استيراد الملف الأصلي أو عزف جملتين واضحتين دون مصاحبة.':
    'Essayez le fichier original ou deux phrases distinctes sans accompagnement.';
   return '<section class="v10-modal-route"><div class="v9-signal warn">'+
    (ar?'لا يمكن تحديد وجود تحويل مقامي.':'Changement de maqâm indéterminé.')+
    '</div><p class="small">'+esc(stats)+'<br>'+advice+'</p></section>';
  }
  const t=(f,a)=>ar?a:f,p=path(r,cursor),segments=p.modeSegments,changes=p.modeTransitions;
  let names=segments.map(s=>s.id==='ambiguous'?t('Indéterminé','غير محدد'):(ar?s.name.split('·')[1]?.trim()||s.name:s.name.split('·')[0].trim())+' · '+s.tonic);
  let labels=names.map((n,i)=>({n,s:segments[i]})).filter((x,i,l)=>i===0||x.n!==l[i-1].n);
  const single=singleMode(segments,changes);
  if(single){
   const known=segments.filter(s=>s.id===single.id);
   let n=single.name.split('·')[ar?1:0]?.trim()||single.name;
   if(known.every(s=>s.root===single.root))n+=' · '+single.tonic;
   labels=[{n,s:known.reduce((a,b)=>({...a,score:Math.min(a.score,b.score)}))}];
  }
  const measuredLabels=labels.filter(x=>x.s.id!=='ambiguous');
  const measured=measuredLabels.length?measuredLabels.map(x=>'<span class="'+(x.s.kind==='local-mode'?'local':'')+'">'+esc(x.n)+'<small>'+stamp(x.s.start)+' · '+(x.s.score==null?'—':x.s.score+'/100')+'</small></span>').join('<b>→</b>'):'<span class="unknown">'+t('Aucun segment identifié','لا توجد جمل موسمية محددة')+'</span>';
  const changeBlock=changes.length?changes.map(x=>'<div class="v10-change '+(x.kind==='local-mode-change'?'local':'')+'"><b>'+esc(ar?(x.from.split('·')[1]?.trim()+' → '+x.to.split('·')[1]?.trim()):x.from.split('·')[0].trim()+' → '+x.to.split('·')[0].trim())+'</b><small>'+(x.uncertainStart!=null?t('Zone incertaine ','فترة غير مؤكدة ')+stamp(x.uncertainStart)+' – '+stamp(x.uncertainEnd):stamp(x.t))+' · '+esc(x.fromTonic)+' → '+esc(x.toTonic)+' · '+x.score+'/100</small><button class="secondary v9-review-btn" data-v9-seek="'+(x.uncertainStart??x.t)+'">'+t('Voir / écouter','عرض / استماع')+'</button></div>').join(''):'<div class="v12-no-change">'+t('Aucun changement estimé','لا يوجد تحويل مقدر')+'</div>';
  return '<section class="v10-modal-route v12-separate-screens"><h3>'+t('Résultat détaillé','نتيجة مفصلة')+'</h3><div class="v12-screen-tabs" role="tablist"><button type="button" class="active" role="tab" aria-selected="true" data-v12-tab="measured">'+t('Audio mesuré','الصوت المقاس')+'</button><button type="button" role="tab" aria-selected="false" data-v12-tab="estimated">'+t('Échange estimé','التحويل المقدّر')+'</button></div><section class="v12-screen v12-measured" data-v12-screen="measured"><h4>'+t('Écran bleu · Audio mesuré','الشاشة الزرقاء · الصوت المقاس')+'</h4><div class="v10-mode-pills">'+measured+'</div></section><section class="v12-screen v12-estimated" data-v12-screen="estimated" hidden><h4>'+t('Écran jaune · Échange estimé','الشاشة الصفراء · التحويل المقدّر')+'</h4>'+changeBlock+'</section><p class="small">'+(changes.length?t('Les écrans restent séparés : les notes mesurées ne sont pas confondues avec l’estimation.','الشاشتان منفصلتان: لا تختلط النغمات المقاسة مع التقدير.'):'')+' '+(r.modePath.spectral?t('Estimation spectrale sur tonique automatique.','تقدير طيفي بقرار تلقائي.'):r.modePath.method==='local'?t('Indices locaux à vérifier à l’écoute.','دلائل محلية تحتاج إلى تحقق بالسماع.'):t('Trajet estimé à partir du son, jamais une modulation certifiée.','مسار مقدّر من الصوت، وليس تحويلاً مؤكداً.'))+'</p></section>';
 }
 function modalStatusMarkup(r,ar=false){
  if(!r)return '';
  const t=(f,a)=>ar?a:f,q=r.quality,ref=r.referenceMode||r.config?.label||'—';
  if(!q)return '<p class="small">'+t('Archive antérieure : classification avec les anciennes règles. Réanalysez l’audio pour appliquer la version actuelle.','أرشيف سابق: أعد التحليل باستعمال القواعد الجديدة.')+'</p>';
  const best=!r.uncertain&&r.hypotheses?.[0],candidates=r.modalCandidates||[];
  const single=singleMode(r.modePath?.segments||[],r.modePath?.transitions||[]); let estimate=single?single.name:r.modePath?.segments.some(s=>s.id!=='ambiguous')?(r.modePath.method==='local'?t('Indices locaux à vérifier','دلائل محلية للتحقق'):t('Voir le parcours par phrases','راجع مسار الجمل')):!r.modePath&&best?best.name:t('Indéterminé — référence conservée','غير محدد — المرجع محفوظ');
  let quality=r.modePath?.spectral?t('Notes stables insuffisantes · indices spectraux disponibles','النغمات المستقرة غير كافية · تتوفر دلائل طيفية'):q.adequate?t('Signal exploitable (estimation)','إشارة قابلة للتحليل (تقدير)'):t('Signal insuffisant pour conclure','إشارة غير كافية للاستنتاج');
  let tonic=r.tonicEstimate?(r.tonicEstimate.name+' · '+t('hypothèse à vérifier','فرضية للتحقق')):t('Non déterminée automatiquement','لم تُحدد آلياً');
  const d=r.frameDiagnostics,diag=d?'<p class="small">'+t('Fenêtres reçues','الإطارات المستلمة')+' : '+(r.totalFrames||0)+' · '+t('Faible niveau','مستوى منخفض')+' '+d.quiet+' · '+t('Hauteur incertaine','نغمة غير واضحة')+' '+d.noPitch+' · '+t('Complexes','طيف معقد')+' '+d.complex+' · '+t('Admissibles','صالحة')+' '+d.admitted+'</p>':'';return traceMarkup(r,ar)+routeMarkup(r,ar)+'<div class="v9-evidence"><div class="v9-signal '+(q.adequate?'ok':'warn')+'">'+esc(quality)+'</div><div class="v9-kv"><span>'+t('Maqâm de référence','المقام المرجعي')+'</span><b>'+esc(ref)+'</b><span>'+t('Maqâm estimé','المقام المقدر')+'</span><b>'+esc(estimate)+'</b><span>'+t('Tonique sélectionnée','القرار المختار')+'</span><b>'+esc(pitchNames[r.config.root]||'—')+'</b><span>'+t('Tonique estimée','القرار المقدر')+'</span><b>'+esc(tonic)+'</b><span>'+t('Durée stable / extrait','المدة المستقرة / التسجيل')+'</span><b>'+sec(q.stableMs)+' / '+sec(q.duration)+' · '+q.coverage+'%</b><span>'+t('Signal complexe exclu de la justesse','إطارات معقدة مستبعدة من تقييم الدقة')+'</span><b>'+q.complex+'%</b><span>'+t('Changements de jins estimés','تغيرات الجنس المقدرة')+'</span><b>'+(r.transitions?.length||0)+'</b><span>'+t('Changements de maqâm possibles','تحويلات مقامية محتملة')+'</span><b>'+(unresolved(r)?'—':r.modePath?.transitions?.length??'—')+'</b><span>'+t('Modulations de maqâm confirmées','التحويلات المقامية المؤكدة')+'</span><b>'+t('Non établies','غير مثبتة')+'</b></div><p class="small">'+t('Un changement de jins ne prouve pas un changement de maqâm. Les liens colorés du modèle sont des suggestions.','تغير الجنس لا يثبت تغير المقام. روابط النموذج الملونة اقتراحات.')+'</p>'+(!q.adequate?'<p class="small">'+t('Les écarts restent des observations, pas des fautes. Réessayez avec un solo clair.','الفروق ملاحظات وليست أخطاء. أعد التسجيل دون مصاحبة.')+'</p>':'')+diag+(r.modePath?[]:candidates).map(x=>'<div class="v9-candidate"><b>'+t('Modulation possible : ','تحويل محتمل: ')+esc(x.name)+'</b><small>'+stamp(x.start)+' → '+stamp(x.end)+' · '+x.score+'/100 · '+t('à écouter et vérifier','يُستمع إليه ويُراجع')+'</small><button class="secondary v9-review-btn" data-v9-seek="'+x.start+'">'+t('Voir / écouter ce passage','عرض / استماع')+'</button></div>').join('')+'</div>';
 }
 function summaryMarkup(r,ar=false){
  const t=(f,a)=>ar?a:f;
  if(!r)return '<p class="small">'+t('Enregistrez ou importez un audio pour afficher votre analyse ici.','سجّل أو استورد ملفاً صوتياً لعرض التحليل هنا.')+'</p>';
  const p=r.performance,parts=p?.parts||{},nodes=r.events||[],s=r.scores?.parts||{};
  const fields=[[t('Indice global','المؤشر العام'),p?.score],[t('Justesse','دقة النغمات'),parts.pitch],[t('Cohérence modale','الانسجام المقامي'),p?parts.modal:r.scores?.score],[t('Rythme','الإيقاع'),parts.rhythm],[t('Transitions','التحويلات'),parts.transition],[t('Stabilité','الاستقرار'),p?parts.stability:r.stability]];
  const deviations=nodes.filter(e=>['à vérifier','hors repère'].includes(e.result)&&Number.isFinite(e.cents)).sort((a,b)=>Math.abs(b.cents)-Math.abs(a.cents)).slice(0,3);
  let advice=r.quality&&!r.quality.adequate?t('Extrait trop peu exploitable. Enregistrez une phrase seule et réécoutez les observations sans les traiter comme des fautes.','التسجيل غير كاف. أعد عزف جملة منفردة دون اعتبار الملاحظات أخطاء.'):nodes.length?deviations.length?t('Réécoutez les passages signalés et vérifiez l’intonation de référence.','أعد الاستماع للمقاطع المحددة وتحقق من المرجع النغمي.'):t('Continuez avec une phrase plus longue et plusieurs degrés stables.','واصل بجملة أطول ودرجات مستقرة متعددة.'):t('Aucune note stable : rapprochez le microphone, jouez une note à la fois dans le calme.','لم تُرصد نغمات مستقرة. قرّب الميكروفون واعزف نغمة واحدة في مكان هادئ.');
  return modalStatusMarkup(r,ar)+'<div class="v8-metrics">'+fields.map(([label,value])=>'<div><small>'+label+'</small><b>'+fmt(value)+'</b></div>').join('')+'</div><p class="small">'+nodes.length+' '+t('notes stables','نغمة مستقرة')+' · '+t('Compatibilité au départ','التوافق مع المرجع الأصلي')+' '+fmt(s.degrees)+' · '+t('Couverture de l’indice','تغطية المؤشر')+' '+(p?p.coverage+'/100':'—')+'</p><div class="v8-review">'+deviations.map(e=>'<div><span>'+esc(e.name)+' · '+stamp(e.t)+'</span><b>'+(e.cents>0?'+':'')+e.cents.toFixed(0)+' ¢</b><button class="v9-review-btn" data-v9-seek="'+e.t+'">'+t('Passage','المقطع')+'</button></div>').join('')+'<p class="small">'+advice+'</p></div><h3>'+t('Proportions des ajnas','نسب الأجناس')+'</h3>'+proportionsMarkup(r,ar);
 }
 return {distribution,proportionsMarkup,path,summaryMarkup,modalStatusMarkup,routeMarkup,traceMarkup,quietOnly,unresolved,colors,fmt};
})();
