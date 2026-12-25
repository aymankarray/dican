/* DILCAN V6: explainable session metrics, evidence and comparable longitudinal analysis.
   All values are calculated from measured stable events. No placeholder scores. */
const PerformanceEngine=(()=>{
 const VERSION='2026.12.23-performance-4';
 const metrics=[{key:'pitch',label:'Justesse',weight:30,color:'#e9bc68'},{key:'modal',label:'Cohérence modale',weight:25,color:'#73b9ff'},{key:'rhythm',label:'Régularité rythmique',weight:20,color:'#b798f2'},{key:'transition',label:'Transitions répertoriées',weight:15,color:'#f19ab0'},{key:'stability',label:'Stabilité',weight:10,color:'#6edcb4'}];
 const finite=x=>typeof x==='number'&&Number.isFinite(x);
 const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
 const round=x=>finite(x)?Math.round(x):null;
 const val=x=>finite(x)?Math.min(100,Math.max(0,x)):null;
 function aggregate(parts){
  let coverage=0,weighted=0;for(let m of metrics){let v=val(parts[m.key]);if(v!==null){coverage+=m.weight;weighted+=v*m.weight;}}
  return {score:coverage&&(finite(parts.pitch)||finite(parts.modal))?round(weighted/coverage):null,coverage,mask:metrics.filter(m=>finite(parts[m.key])).map(m=>m.key).join('|')};
 }
 function degreeStats(rows){
  const groups=new Map();
  for(let r of rows||[]){if(!finite(r.reference)||!finite(r.cents))continue;let key=(finite(r.degree)?String(r.degree):String(r.referenceName||r.reference.toFixed(2)))+'|'+(r.referenceContext||'initial');
   if(!groups.has(key))groups.set(key,{degree:finite(r.degree)?r.degree:null,name:r.referenceName||r.name||'Note',frequency:r.reference,context:r.referenceContext||null,values:[],deviations:[],stability:[],times:[],good:0,total:0,alternate:!!r.alternate});
   let g=groups.get(key);g.values.push(r.cents);if(finite(r.deltaHz))g.deviations.push(r.deltaHz);if(finite(r.stability))g.stability.push(r.stability);g.times.push(r.t);g.total++;if(r.result==='conforme')g.good++;
  }
  return [...groups.values()].map(g=>({degree:g.degree,name:g.name,frequency:g.frequency,context:g.context,total:g.total,good:g.good,pct:round(100*g.good/g.total),signed:mean(g.values),absolute:mean(g.values.map(Math.abs)),meanHz:mean(g.deviations),sigma:mean(g.stability),times:g.times,alternate:g.alternate,
   tendency:g.values.length>=2&&Math.abs(mean(g.values))>=8&&g.values.filter(x=>Math.sign(x)===Math.sign(mean(g.values))).length/g.total>=.75?'répétée':null
  })).sort((a,b)=>a.pct-b.pct||b.absolute-a.absolute);
 }
 function evidence(report,rhythm,exercise=null){
  const rows=report?.events||[],ref=rows.filter(r=>finite(r.reference)&&finite(r.cents)),parts={
   pitch:ref.length?round(100*ref.filter(r=>r.result==='conforme').length/ref.length):null,
   modal:val(report?.scores?.score),rhythm:val(rhythm),transition:val(report?.scores?.parts?.transitions),stability:val(report?.stability)
  };
  if(!exercise&&report?.quality&&!report.quality.adequate)for(let k of Object.keys(parts))parts[k]=null;
  let a=aggregate(parts);if(!exercise&&report?.modePath?.transitions?.length)a.score=null;let classified=report?.classified||0,ambiguous=report?.ambiguous||0;
  const grouped=degreeStats(rows);
  return {version:VERSION,parts,...a,quality:report?.quality||null,noteCount:rows.length,referenceCount:ref.length,classifiedMs:classified,ambiguousMs:ambiguous,classCoverage:classified+ambiguous?round(100*classified/(classified+ambiguous)):null,degrees:grouped,exercise:exercise?.kind||null,modalCoverage:report?.scores?.coverage??null};
 }
 function groupKey(config,settings,exerciseKey,parts,modalCoverage,model){
  if(!config)return null;
  return JSON.stringify([VERSION,model||'',config.instrument,config.scale,config.root,config.shift,config.steps,config.alternates,config.a,config.practice,config.practice==='tempo'?config.bpm:null,exerciseKey||'libre',settings?.weights||null,settings?.tolerances?.[config.scale]||[],settings?.customEdges||[],aggregate(parts).mask,modalCoverage??null]);
 }
 function recommendations(p,c,exerciseRows=[]){
  if(!p||!c?.steps?.length)return [{kind:'calibrate',title:'Définir le repère',message:'Apprenez ou saisissez les degrés de votre ṭab‘ avant de mesurer la justesse.'}];
  if(p.quality&&!p.quality.adequate&&!p.exercise)return [{kind:'phrase',title:'Refaire une prise plus claire',message:'Les données sont insuffisantes pour corriger votre interprétation. Jouez une phrase mélodique seule, sans accompagnement, avec des notes bien audibles.'}];
  const out=[],badRows=exerciseRows.filter(r=>r.kind!=='good'&&r.expected&&finite(r.expected.midi));
  let weak=p.degrees.find(d=>d.pct<100&&finite(d.degree));
  let missed=badRows[0];
  if(missed){let degree=((missed.expected.midi-(c.root/2+c.shift/100))*100%1200+1200)%1200;
   let near=c.steps.reduce((a,b)=>Math.abs(b-degree)<Math.abs(a-degree)?b:a,c.steps[0]);out.push({kind:'adaptive',degree:Math.abs(degree-near)<2?near:degree,title:'Reprendre la note attendue '+missed.expected.name,message:'Note non réussie : '+missed.reason+'. Travaillez-la entre ses degrés voisins, puis rejouez la phrase.'});}
  else if(weak)out.push({kind:'adaptive',degree:weak.degree,title:'Travailler '+weak.name,message:weak.good+' sur '+weak.total+' événements conformes. '+(weak.signed>4?'Abaissez légèrement la hauteur.':weak.signed<-4?'Montez légèrement la hauteur.':'Alternez écoute du repère et répétitions lentes.')});
  if(finite(p.parts.stability)&&p.parts.stability<80)out.push({kind:'hold',title:'Stabiliser la hauteur',message:'Jouez une note tenue pendant 3 secondes en réduisant les variations involontaires.'});
  if(finite(p.parts.rhythm)&&p.parts.rhythm<80)out.push({kind:'pulse',title:'Travailler la régularité',message:'Répétez quatre attaques régulières au tempo indiqué.'});
  if(finite(p.parts.transition)&&p.parts.transition<100)out.push({kind:'jins',title:'Étudier les transitions',message:'Explorez un pivot et les conditions du graphe, sans transformer une relation non répertoriée en faute artistique.'});
  if(!out.length)out.push({kind:p.noteCount?'phrase':'scale',title:p.noteCount?'Consolider par une phrase':'Commencer par la gamme',message:p.noteCount?'Rejouez une phrase courte, en conservant le même profil.':'Produisez plusieurs notes distinctes et stables pour obtenir une mesure.'});
  return out.slice(0,4);
 }
 function periods(records,mode='day'){
  const grouped=new Map();
  for(let h of records){let p=h.performance;if(!p||!finite(p.score))continue;let d=new Date(h.date);if(!Number.isFinite(d.getTime()))continue;
   const date=x=>[x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-');
   let key=mode==='attempt'?String(h.id):mode==='month'?date(d).slice(0,7):date(d);if(mode==='week'){d.setDate(d.getDate()-(d.getDay()+6)%7);key=date(d);}
   if(!grouped.has(key))grouped.set(key,{key,label:mode==='attempt'?'Essai '+(grouped.size+1):key,entries:[],date:h.date});grouped.get(key).entries.push(p);
  }
  return [...grouped.values()].map(g=>({label:g.label,date:g.date,n:g.entries.length,score:round(mean(g.entries.map(p=>p.score))),coverage:g.entries[0].coverage,parts:Object.fromEntries(metrics.map(m=>[m.key,round(mean(g.entries.map(p=>p.parts[m.key]).filter(finite)))]))}));
 }
 return {VERSION,metrics,aggregate,degreeStats,evidence,groupKey,recommendations,periods,finite};
})();
