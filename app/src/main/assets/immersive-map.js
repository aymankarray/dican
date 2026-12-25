/* Atlas V5: separate navigation from observed performance. No fabricated measurement. */
(()=>{
const el=id=>document.getElementById(id), txt=(id,value)=>{el(id).textContent=value??'—';};
let lang='fr';try{lang=localStorage.getItem('dilcanAtlasLang')==='ar'?'ar':'fr';}catch(e){}
const translations={Tradition:['Tradition musicale','التقليد الموسيقي'],MapTitle:['Carte musicale interactive','خارطة موسيقية تفاعلية'],Tagline:['Voyage dans l’univers des maqâms','رحلة في عالم المقامات'],Origin:['Maqâm de départ','المقام الأصلي'],Suggested:['Itinéraires suggérés','المسارات المقترحة'],Selected:['Trajet sélectionné','المسار المحدد'],Observed:['Parcours mesuré','المسار المقاس'],Conditional:['Relation conditionnelle','علاقة مشروطة'],Navigator:['Navigateur modal avancé','مستكشف المقامات'],PathReplay:['Relecture du parcours','إعادة عرض المسار'],Record:['Écouter','استماع'],Demo:['Démo','تجربة'],Import:['Importer','استيراد'],Practice:['Exercices','تمارين'],Performance:['Voyage musical','رحلة الأداء'],CurrentMode:['Maqâm estimé (séance)','المقام المقدّر للجلسة'],CurrentJins:['Jins estimé','الجنس المقدّر'],PlayedPath:['Parcours joué','المسار المؤدّى'],Changes:['Changements de jins estimés','تغيرات الجنس المقدرة'],Repeats:['Répétitions','التكرارات'],CurrentNote:['Note actuelle','النغمة الحالية'],Frequency:['Fréquence','التردد'],Compatibility:['Compatibilité modale','التوافق مع المقام'],NotMeasured:['non mesurée','غير مقاس'],OpenReport:['Bilan détaillé','التقرير المفصل'],MiniMap:['Vue d’ensemble','نظرة عامة'],Session:['Séance affichée','الجلسة المعروضة'],ReplayAudio:['Réécouter l’audio','إعادة سماع التسجيل']};
const tr=(fr,ar)=>lang==='ar'?ar:fr;
function translate(){document.body.dataset.imLang=lang;document.querySelectorAll('[data-im-tr]').forEach(e=>{let a=translations[e.dataset.imTr];if(a)e.textContent=a[lang==='ar'?1:0]});el('imLanguage').textContent=lang==='ar'?'FR / ع':'ع / FR';}
let showTheory=true,showMeasured=true,showEstimated=true,archive=null,archiveId='current',cursor=0,playing=false,timer=null,chosen=null,lastSession=null,lastActive=false,lastChoiceKey='',lastHistoryKey='',hits=[],lastDraw=0,soundId='',soundState='stopped',soundDuration=0,autoRestore=true,lastSummaryKey='',lastPathKey='';
const palette=['#56baff','#ae83ff','#54e2a0','#f5bc62','#69ddeb','#f99d82','#b6aaff'];
const nodeName=(id,arabic=false)=>{let n=ModalEngine.nodes[id];return n?(arabic&&n.ar?n.ar: n.label.split('·')[0].trim()):id;};
function report(){return archive?.r||getModalReport();}
function config(){return archive?.r?.config||archive?.c||session?.config||cfg;}
function events(){return report()?.events||[];}
function duration(r=report()){return Math.max(0,soundId?soundDuration:0,r?.duration||0,r?.events?.at(-1)?.end||0,archive?((archive.h.seconds||0)*1000):(session?.lastT||0));}
function graph(c,r){
 let root='m_'+c.scale,primary=ModalEngine.nodes[root]||{id:root,label:c.label,ar:c.label.split('·')[1]?.trim(),type:'maqam',steps:c.steps};
 let observed=JourneyEngine.path(r,cursor),from=observed.lastSegment?.id!=='ambiguous'&&ModalEngine.nodes['j_'+observed.lastSegment?.id]?'j_'+observed.lastSegment.id:root;
 let modeIds=[...new Set(observed.modeSegments.filter(x=>x.id!=='ambiguous').map(x=>'m_'+x.id))].filter(id=>id!==root&&ModalEngine.nodes[id]);let relations=ModalEngine.edges.filter(e=>e.from===from),recent=[...new Set((r?.segments||[]).filter(x=>x.id!=='ambiguous').map(x=>'j_'+x.id))].filter(id=>ModalEngine.nodes[id]&&id!==root);
 let ids=[...new Set([...modeIds,...ModalEngine.edges.filter(e=>e.from===root).map(e=>e.to).filter(id=>id!==root),...recent,...relations.map(e=>e.to).filter(id=>id!==root)])];
 for(let id of [...ids])for(let e of ModalEngine.edges.filter(e=>e.from===id&&e.to!==root)){if(ids.length>=6)break;if(!ids.includes(e.to))ids.push(e.to);}
 if(chosen&&chosen!==root&&!ids.slice(0,6).includes(chosen)&&ModalEngine.nodes[chosen]){ids=ids.slice(0,5);ids.push(chosen);}
 const positions=[[.50,.14],[.16,.34],[.84,.34],[.22,.68],[.78,.70],[.51,.83]];
 const nodes=[{id:root,node:primary,x:.50,y:.48,color:'#ffc76b'},...ids.slice(0,6).map((id,i)=>({id,node:ModalEngine.nodes[id],x:positions[i][0],y:positions[i][1],color:palette[i]}))];
 let route=chosen&&chosen!==root?ModalEngine.routes(from,chosen,1)[0]:null;
 if(!showTheory){let keep=new Set([root,...modeIds,...observed.segments.filter(x=>x.id!=='ambiguous').map(x=>'j_'+x.id)]);for(let i=nodes.length-1;i>=0;i--)if(!keep.has(nodes[i].id))nodes.splice(i,1);}
 let edges=ModalEngine.edges.filter(e=>nodes.some(n=>n.id===e.from)&&nodes.some(n=>n.id===e.to));let seen=new Set();edges=edges.filter(e=>{let k=[e.from,e.to].sort().join(':');if(seen.has(k))return false;seen.add(k);return true;});
 return {root,from,nodes,relations,edges,route,observed};
}
function setupCanvas(canvas){let b=canvas.getBoundingClientRect();if(b.width<5||b.height<5)return null;let d=Math.min(2,window.devicePixelRatio||1);if(canvas.width!==Math.round(b.width*d)||canvas.height!==Math.round(b.height*d)){canvas.width=Math.round(b.width*d);canvas.height=Math.round(b.height*d);}let g=canvas.getContext('2d');g.setTransform(d,0,0,d,0,0);return {g,w:b.width,h:b.height};}
function glow(g,x,y,r,color){let grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);}
function dot(g,x,y,r,col){g.save();g.shadowColor=col;g.shadowBlur=12;g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.restore();}
function curve(g,x,y,a,b,col,width,dash=[],bend=.09){g.save();g.strokeStyle=col;g.lineWidth=width;g.setLineDash(dash);g.beginPath();let cx=(x+a)/2+(b-y)*bend,cy=(y+b)/2-(a-x)*bend;g.moveTo(x,y);g.quadraticCurveTo(cx,cy,a,b);g.stroke();g.restore();}
function rounded(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function draw(canvas,c,r,model,mini=false){
 let v=setupCanvas(canvas);if(!v)return;let {g,w,h}=v;g.clearRect(0,0,w,h);g.fillStyle='#050e20';g.fillRect(0,0,w,h);
 glow(g,w*.52,h*.45,Math.max(w,h)*.7,'#173d6a95');glow(g,w*.21,h*.40,w*.38,'#41237166');glow(g,w*.79,h*.38,w*.33,'#0b58304d');
 // A decorative, deterministic cartographic grid, distinct from the real data lines.
 if(!mini){g.save();g.strokeStyle='#3670a333';g.lineWidth=.65;for(let k=0;k<14;k++){g.beginPath();for(let j=0;j<=42;j++){let x=j*w/42,y=h*(k/14+.018*Math.sin(j*.47+k)+.012*Math.sin(j*.99+k*2));j?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}for(let k=0;k<15;k++){g.beginPath();for(let j=0;j<=32;j++){let x=w*(k/15+.018*Math.sin(j*.55+k)),y=h*j/32;j?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}g.restore();
 for(let i=0;i<110;i++){let x=((i*137.508)%1000)/1000*w,y=((i*73.419+19)%1000)/1000*h;g.fillStyle=i%13===0?'#e8cb8880':'#8cbaff32';g.fillRect(x,y,i%13===0?1.7:1,i%13===0?1.7:1);}
 }
 let byId=Object.fromEntries(model.nodes.map(n=>[n.id,n]));
 // Dotted reference degree ring, notes shown independently of modal route links.
 let cx=w*.50,cy=h*.48,rx=w*.41,ry=h*.41,root=c.root/2+(c.shift||0)/100;
 function notePoint(m){let a=(((m-root)%12+12)%12)/12*Math.PI*2-Math.PI/2;return {x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry};}
 g.save();g.strokeStyle='#9c7a4655';g.lineWidth=1;g.setLineDash([3,6]);g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);g.stroke();g.restore();
 for(let st of c.steps||[]){let p=notePoint(root+st/100);dot(g,p.x,p.y,mini?1.5:3,'#e5b76b');if(!mini){g.fillStyle='#a9b8d1';g.font='10px system-ui';g.textAlign='center';g.fillText(noteName(root+st/100,false,true),p.x,Math.max(11,p.y-8));}}
 for(let edge of (showTheory?model.edges:[])){let a=byId[edge.from],b=byId[edge.to],selected=model.route?.edges.some(e=>(e.from===a.id&&e.to===b.id)||(e.to===a.id&&e.from===b.id)),col=selected?'#ffd476':'#8092b3';let x=a.x*w,y=a.y*h,x2=b.x*w,y2=b.y*h;curve(g,x,y,x2,y2,selected?col:col+'70',selected?2.8:mini?.7:1.15,selected?[7,4]:[3,6]);}
 // Highlight observed transitions independently of the theoretical network.
 const observed=model.observed;
 if(showEstimated)for(let tr of observed.modeTransitions.slice(-30)){let a=byId['m_'+tr.fromId],b=byId['m_'+tr.toId];if(a&&b&&a!==b){curve(g,a.x*w,a.y*h,b.x*w,b.y*h,tr.kind==='local-mode-change'?'#e5af6144':'#4de9a255',mini?4:11);curve(g,a.x*w,a.y*h,b.x*w,b.y*h,tr.kind==='local-mode-change'?'#e5af61':'#68e4ae',mini?2:4,tr.kind==='local-mode-change'?[5,3]:[],.12);}}
 for(let tr of observed.transitions.slice(-30)){let a=model.nodes.find(n=>ModalEngine.J[n.node.key]?.name===tr.from&&n.node.type==='jins'),b=model.nodes.find(n=>ModalEngine.J[n.node.key]?.name===tr.to&&n.node.type==='jins');if(!a||!b)continue;curve(g,a.x*w,a.y*h,b.x*w,b.y*h,'#57e9ff55',mini?4:12);curve(g,a.x*w,a.y*h,b.x*w,b.y*h,'#71edff',mini?2:4,tr.status==='non répertoriée'?[5,4]:[],.12);}
 // A measured pitch path has priority even if rapid notes were not stable enough.
 if(showMeasured&&observed.trace.length){
 let points=observed.trace.slice(-260),prev=null;
 for(let p of points){let b=notePoint(p[1]),col=p[3]?'#e5af61':'#84f1ff';
 if(prev&&p[0]-prev[0]<=230&&p[3]===prev[3]){let a=notePoint(prev[1]);curve(g,a.x,a.y,b.x,b.y,col+(p[3]?'90':'bb'),mini?1:2.5,p[3]?[2,4]:[],.04);}
 dot(g,b.x,b.y,mini?1:2.2,col);prev=p;}
 let p=points.at(-1),pos=notePoint(p[1]);glow(g,pos.x,pos.y,mini?10:24,p[3]?'#e5af6180':'#48e3ff80');dot(g,pos.x,pos.y,mini?2:5,p[3]?'#e5af61':'#8ceaff');
 }
 let shown=showMeasured?(observed.trace.length?[]:observed.events.slice(-85)):[];
 for(let i=1;i<shown.length;i++){let a=notePoint(shown[i-1].midi),b=notePoint(shown[i].midi),gap=shown[i].t-(shown[i-1].end||shown[i-1].t);if(gap>1500)continue;curve(g,a.x,a.y,b.x,b.y,'#63e4ff38',mini?3:8);curve(g,a.x,a.y,b.x,b.y,i>shown.length-9?'#84f1ff':'#51b9dba0',mini?1.7:3,gap>1500?[3,5]:[],.04);dot(g,a.x,a.y,mini?2:3.5,'#80def8');}
 let last=shown.at(-1);if(last){let p=notePoint(last.midi);glow(g,p.x,p.y,mini?10:26,'#48e3ff80');dot(g,p.x,p.y,mini?3:6,'#8ceaff');}
 if(!mini)hits=[];
 for(let n of model.nodes){let x=n.x*w,y=n.y*h,central=n.id===model.root,select=n.id===chosen;let measured=(observed.lastSegment?.id!=='ambiguous'&&n.id==='j_'+observed.lastSegment?.id)||observed.modeSegments.some(x=>x.id!=='ambiguous'&&n.id==='m_'+x.id);let rr=mini?(central?4:3):(central?10:5);if(measured){glow(g,x,y,mini?15:48,'#4eeaff80');g.beginPath();g.arc(x,y,mini?8:15,0,Math.PI*2);g.strokeStyle='#70f1ff';g.lineWidth=mini?1.5:3;g.stroke();}let theoretical=!central&&!measured&&!select;glow(g,x,y,mini?12:central?68:32,n.color+(theoretical?'15':'55'));dot(g,x,y,rr,theoretical?'#64758a':n.color);if(mini)continue;
 let label=lang==='ar'?(n.node.ar||nodeName(n.id)):n.node.label.split('·')[0].trim();if(n.node.type==='jins')label+=(lang==='ar'?' · ج':' · J');if(label.length>19)label=label.slice(0,17)+'…';
 g.font=(central?'700 ':'600 ')+(w<420?(central?13:11):(central?17:13))+'px system-ui';let tw=Math.min(w*.42,Math.max(48,g.measureText(label).width+20)),th=central?30:24;let ly=central?y+17:y-12,lx=Math.max(3,Math.min(w-tw-3,x-tw/2));
 if(central){g.save();g.shadowBlur=17;g.shadowColor='#ffc457';g.fillStyle='#f7b84d';g.strokeStyle='#ffe4a3';g.lineWidth=2;g.beginPath();g.moveTo(x,y-4);g.bezierCurveTo(x-13,y-22,x-20,y-29,x-20,y-41);g.arc(x,y-41,20,Math.PI,0);g.bezierCurveTo(x+20,y-29,x+13,y-22,x,y-4);g.fill();g.stroke();g.beginPath();g.fillStyle='#87531f';g.arc(x,y-42,7.5,0,6.283);g.fill();g.restore();}
 g.save();g.shadowBlur=select||central?15:8;g.shadowColor=n.color;rounded(g,lx,ly,tw,th,th/2);g.fillStyle=central?'#513117':'#07142e';g.fill();g.lineWidth=select?2:1.2;g.strokeStyle=measured?'#7befff':theoretical?'#697b98':n.color;if(theoretical)g.setLineDash([3,4]);g.stroke();g.restore();
 g.fillStyle=central?'#ffe0a0':theoretical?'#b1becf':'#e5efff';g.textAlign='center';g.textBaseline='middle';g.fillText(label,lx+tw/2,ly+th/2,tw-8);g.textBaseline='alphabetic';hits.push({id:n.id,x:lx,y:ly,w:tw,h:th,px:x,py:y});}
}
function pause(){playing=false;clearInterval(timer);timer=null;txt('imPlay','▶︎');}
function selectNode(id){showTheory=true;chosen=id;lastChoiceKey='';renderAtlas(true);}
function rebuild(c,m){
 let key=referenceKey(cfg)+'|'+archiveId+'|'+c.scale+'|'+c.root+'|'+c.steps.join(',')+'|'+chosen+'|'+lang+'|'+m.from+'|'+showTheory+'|'+m.nodes.map(n=>n.id).join(',');
 if(key===lastChoiceKey)return;lastChoiceKey=key;let [name,ar]=c.label.split('·').map(s=>s.trim());
 txt('imOriginName',ar||name);txt('imOriginSub',name);el('imModeSelect').value=cfg.scale;el('imFamilySelect').value=cfg.group;filterTradition(el('imModeSelect'),cfg.group);txt('imFamilyHint',cfg.group==='tn'?tr('Tubū‘ tunisiens · références à calibrer selon le profil','الطبوع التونسية · معايرة حسب الطبع'):cfg.group==='ar'?tr('Maqâms orientaux · modèles indicatifs','المقامات الشرقية · نماذج تقريبية'):tr('Références libres ou personnelles','مراجع حرة أو شخصية'));txt('imCompassRoot',noteName(c.root/2,false,true));el('imDegreeStaff').innerHTML=(c.steps||[]).map(s=>'<span>'+esc(noteName(c.root/2+(c.shift||0)/100+s/100,false,true))+'</span>').join('');txt('imOriginRef',noteName(c.root/2,false,true)+' · La '+c.a+' Hz · '+(c.personal?tr('référence personnelle','مرجع شخصي'):c.steps.length?tr('modèle indicatif','نموذج تقريبي'):tr('à calibrer','بحاجة للمعايرة')));
 txt('v8RouteContext',m.from===m.root?tr('Depuis le maqâm de départ','من المقام الأصلي'):tr('Depuis le jins estimé : ','من الجنس المقدّر: ')+nodeName(m.from,lang==='ar'));let list=m.relations.map(e=>({id:e.to,node:ModalEngine.nodes[e.to],color:m.nodes.find(n=>n.id===e.to)?.color||'#79bbe9'})).filter(n=>n.node&&n.id!==m.from);el('imSuggested').innerHTML=list.length?list.map(n=>'<button class="im-suggest '+(chosen===n.id?'selected':'')+(m.observed.segments.some(v=>'j_'+v.id===n.id)?' observed':'')+'" data-im-target="'+n.id+'"><i class="im-dot" style="--dot:'+n.color+'"></i><span>'+esc(nodeName(n.id,lang==='ar'))+'<small>'+ (n.node.type==='jins'?tr('Jins suggéré','جنس مقترح'):tr('Maqâm suggéré','مقام مقترح'))+'</small></span></button>').join(''):'<div class="im-subtle">'+tr('Aucune relation documentée dans ce modèle.','لا توجد علاقات موثقة في هذا النموذج.')+'</div>';
 let selected=ModalEngine.nodes[chosen]||m.nodes[0].node;txt('imSelectedInfo',nodeName(selected.id,lang==='ar')+' · '+(selected.type==='jins'?tr('Jins','جنس'):tr('Maqâm','مقام'))+' · '+(selected.steps?.length?selected.steps.join(' / ')+' ¢':tr('À calibrer','بحاجة للمعايرة')));
 txt('imNotice',m.route?m.route.nodes.map(n=>nodeName(n,lang==='ar')).join(' → ')+' · '+tr('itinéraire indicatif à valider musicalement','مسار تقريبي يحتاج إلى التحقق'):tr('Explorez les relations du modèle. Une modulation volontaire n’est pas une faute.','استكشف علاقات النموذج. التحويل المقصود ليس خطأً.'));
}
function chooseArchive(id){
 pause();stopSound();archiveId=id;let h=history.find(x=>x.id===id),r=h&&archivedRecord(h);let key=h&&Object.keys(profiles).find(k=>profiles[k].label===h.scale),p=profiles[key];let oldRoot=h?pitchNames.indexOf(h.rootName):-1;let fallback={...cfg,scale:key||'historical',label:h?.scale||'Référence ancienne',root:oldRoot>=0?oldRoot:(p?.root||0),steps:[],shift:0,personal:false};archive=r?{h,r,c:fallback}:null;if(!archive)archiveId='current';chosen=null;cursor=archive?duration(r):duration();showTheory=!archive&&!session;lastChoiceKey='';lastSummaryKey='';
}
function audioIdFor(){return archive?.h?.audio?archive.h.id:session?.exerciseRecord?.audio?session.exerciseRecord.id:session?.freeAudioId&&audioReady[session.freeAudioId]?session.freeAudioId:null;}
function stopSound(){if(soundId&&window.DilcanNative?.stopAudio)DilcanNative.stopAudio();soundId='';soundState='stopped';soundDuration=0;}
function startReplay(){
 if(active||pending)return;
 if(soundId&&['playing','loading'].includes(soundState)){DilcanNative.pauseAudio?.();return;}
 if(playing){pause();return;}
 let d=duration(),id=audioIdFor();if(cursor>=d)cursor=0;
 if(id&&window.DilcanNative?.playAudioAt){pause();soundId=id;soundState='loading';soundDuration=0;DilcanNative.playAudioAt(id,Math.round(cursor));renderAtlas(true);return;}
 if(!d||(!events().length&&!report()?.pitchTrace?.length))return;playing=true;txt('imPlay','Ⅱ');let last=performance.now();timer=setInterval(()=>{let t=performance.now();cursor=Math.min(d,cursor+t-last);last=t;if(cursor>=d)pause();renderAtlas(true);},90);
}
function updateJourney(r,observed){
 let ar=lang==='ar',all=r?.events?.length||0,tail=observed.events.slice(-12),key=lang+'|'+JourneyEngine.unresolved(r)+'|'+r?.quality?.coverage+'|'+r?.quality?.unique+'|'+tail.map(x=>x.t+':'+x.name).join(',')+'|'+observed.segments.map(x=>x.id).join(',')+'|'+observed.modeSegments.map(x=>x.id+':'+x.start).join(',')+'|'+observed.modeTransitions.length+'|'+all+'|'+active+'|'+(r?.pitchTrace?.length||0)+'|'+(r?.duration||0);
 if(key!==lastPathKey){lastPathKey=key;let names=tail.map(x=>'<span>'+esc(x.name)+'</span>').join(' → ');
 el('v8MapPath').innerHTML=JourneyEngine.traceMarkup(r,ar,cursor)+JourneyEngine.routeMarkup(r,ar,cursor)+'<div class="v8-path-head"><b>'+tr('Parcours réel des notes','المسار الفعلي للنغمات')+'</b><span>'+observed.events.length+' / '+all+'</span></div><div class="v8-note-path">'+(names||tr('Aucune note stable détectée','لم تُرصد نغمات مستقرة'))+'</div><div class="v8-observed-jins">'+tr('Ajnas estimés : ','الأجناس المقدرة: ')+(observed.segments.map(x=>x.id==='ambiguous'?tr('Non classé','غير مصنف'):(ar?ModalEngine.J[x.id]?.ar||x.name:x.name)).filter((x,i,a)=>i===0||x!==a[i-1]).slice(-8).map(esc).join(' → ')||'—')+'</div>';
 el('v8MapPath').querySelectorAll('[data-v12-tab]').forEach(button=>{
  button.addEventListener('click',()=>{
   let root=button.closest('.v12-separate-screens');
   if(!root)return;
   root.querySelectorAll('[data-v12-tab]').forEach(tab=>{tab.classList.toggle('active',tab===button);tab.setAttribute('aria-selected',tab===button?'true':'false');});
   root.querySelectorAll('[data-v12-screen]').forEach(panel=>panel.hidden=panel.dataset.v12Screen!==button.dataset.v12Tab);
  });
 });}
 let line=el('v8MapPath').querySelector('.v11-chart-cursor');if(line){let x=43+Math.min(1,cursor/Math.max(1,r?.duration||0))*287;line.setAttribute('x1',x);line.setAttribute('x2',x);}
 let current=observed.lastMode||observed.modeSegments.at(-1);let top=[ [tr('Note','النغمة'),observed.trace.length?noteName(observed.trace.at(-1)[1])+(observed.trace.at(-1)[3]?' ?':''):observed.last?.name||'—'],[tr('Maqâm estimé','المقام المقدّر'),current&&current.id!=='ambiguous'?(ar?current.name.split('·')[1]?.trim()||current.name:current.name.split('·')[0].trim())+(current.kind==='local-mode'?' ?':''):tr('Non classé','غير مصنف')],[tr('Changements possibles','تحويلات محتملة'),JourneyEngine.unresolved(r)?'—':String(observed.modeTransitions.length)] ];el('v8TopMetrics').innerHTML=top.map(([label,v])=>'<div><small>'+label+'</small><b>'+esc(v)+'</b></div>').join('');
 let k=lang+'|'+(r?.date||'')+'|'+all+'|'+(r?.duration||0)+'|'+(r?.performance?.score??'')+'|'+active+'|'+archiveId;
 if(k!==lastSummaryKey){lastSummaryKey=k;el('v8AtlasSummary').innerHTML='<h2>'+tr('Analyse de votre prestation','تحليل أدائك')+'</h2>'+JourneyEngine.summaryMarkup(r,ar);}
}
window.showAtlasSession=id=>{autoRestore=false;chooseArchive(id);go('atlas');renderAtlas(true);};
function renderAtlas(force=false){
 if(currentTab!=='atlas')return;
 if(active&&archive){archive=null;archiveId='current';chosen=null;stopSound();}
 if(autoRestore&&!active&&!pending&&!session){let h=history.find(h=>h.analysisId||h.modalSnapshot);if(h){autoRestore=false;let old=archivedRecord(h)?.config;if(old&&referenceKey(old)===referenceKey(cfg))chooseArchive(h.id);}}else if(session)autoRestore=false;
 if(!archive&&(lastSession!==session||lastActive!==active)){if(lastSession!==session){pause();chosen=null;showTheory=!session||!!session.demo;}lastSession=session;lastActive=active;cursor=duration();if(!active)pause();}
 let r=report(),c=config(),d=duration(r);txt('imActiveReference',tr('Référence active : ','المرجع النشط: ')+cfg.label+' · '+pitchNames[cfg.root]);el('imArchiveReference').hidden=!archive;if(archive){txt('imArchiveReferenceText',tr('Archive en lecture : ','أرشيف معروض: ')+c.label+' · '+pitchNames[c.root]+tr(' — ne change pas le réglage du Studio.',' — لا يغيّر إعداد الاستوديو.'));txt('imUseArchiveReference',tr('Utiliser ce maqâm pour une nouvelle prise','استعمال هذا المقام لتسجيل جديد'));el('imUseArchiveReference').disabled=!profiles[c.scale]||active||pending;}if(active)cursor=d;cursor=Math.max(0,Math.min(d,cursor));let m=graph(c,r);rebuild(c,m);
 let observed=m.observed,now=observed.last,seg=observed.segments,last=observed.lastSegment,hyp=r?.hypotheses?.[0],score=r?.scores?.parts?.degrees??r?.score?.parts?.degrees??null;
 txt('imMapStatus',active?(session?.source==='fichier'?tr('Analyse du fichier','تحليل الملف'):tr('Écoute en direct','استماع مباشر')):archive?tr('Séance sauvegardée','جلسة محفوظة'):session?.demo?tr('Démonstration','تجربة'):tr('Carte interactive','خريطة تفاعلية'));el('imLiveDot').classList.toggle('live',active);
 txt('imGraphMode',tr('Maqâms · Ajnas · Degrés','مقامات · أجناس · درجات'));txt('imTheoryToggle',showTheory?tr('Masquer les suggestions','إخفاء الاقتراحات'):tr('Afficher les suggestions','عرض الاقتراحات'));txt('imSignalBadge',r?.quality?(r.quality.adequate?tr('Signal exploitable','إشارة قابلة للتحليل'):tr('Analyse incertaine','تحليل غير مؤكد')):'');txt('imCanvasHint',tr('Cyan : hauteurs mesurées · Vert : phrases · Orange : indices incertains · Gris : suggestions','سماوي: نغمات مقاسة · أخضر: جمل · برتقالي: دلائل غير مؤكدة · رمادي: اقتراحات'));
 let localMode=observed.lastMode||observed.modeSegments.at(-1);txt('imCurrentMode',localMode&&localMode.id!=='ambiguous'?localMode.name+' · '+localMode.tonic:!r?.modePath&&hyp&&!r.uncertain?hyp.name:r?tr('Indéterminé','غير محدد'):'—');txt('imCurrentJins',last?last.id==='ambiguous'?tr('Non classé','غير مصنف'):last.name+(last.confidence!=null?' · '+last.confidence+'/100':''):'—');
 txt('imPathText',seg.length?seg.map(s=>s.id==='ambiguous'?'?':s.name).filter((s,i,a)=>i===0||s!==a[i-1]).slice(-8).join(' → '):'—');
 txt('imChanges',observed.transitions.length);txt('imRepeats',observed.repeats);let lastPitch=observed.trace.at(-1);txt('imCurrentNote',lastPitch?noteName(lastPitch[1])+(lastPitch[3]?' ?':''):now?.name||'—');txt('imCurrentHz',lastPitch?midiToFreq(lastPitch[1],c.a).toFixed(1)+' Hz'+(lastPitch[3]?' ?':''):now?.hz!=null?now.hz.toFixed(1)+' Hz':'—');
 el('imGauge').style.setProperty('--im-score',(score??0)+'%');txt('imGaugeValue',score==null?'—':Math.round(score)+'%');txt('imGaugeCaption',score==null?tr('non mesurée','غير مقاس'):tr('degrés compatibles','درجات متوافقة'));
 txt('imConfidence',r?.events?.length?(r.uncertain?tr('Estimation du maqâm incertaine.','تقدير المقام غير مؤكد.'):tr('Hypothèse indicative, non certifiée.','فرضية تقريبية غير مؤكدة.')):tr('Jouez pour mesurer votre parcours.','اعزف لقياس مسارك.'));
 txt('imTimeNow',stamp(cursor));txt('imTimeTotal',stamp(d));el('imScrub').max=d;el('imScrub').value=cursor;el('imScrub').disabled=active||!d;
 for(let id of ['imPrev','imNext'])el(id).disabled=active||!d||!r?.events?.length;el('imPlay').disabled=active||pending||(!r?.events?.length&&!r?.pitchTrace?.length&&!audioIdFor());txt('imPlay',playing||['loading','playing'].includes(soundState)?'Ⅱ':'▶︎');
 el('imModeSelect').disabled=active||pending;el('imFamilySelect').disabled=active||pending;el('imRecord').disabled=pending;el('imRecord').classList.toggle('live',active);el('imRecord').textContent=active?'■ '+tr('Arrêter','إيقاف'):'● '+tr('Écouter','استماع');el('imDemo').disabled=active||pending;el('imImport').disabled=active||pending;
 let hh=history.filter(h=>h.analysisId||h.modalSnapshot),hk=hh.map(h=>h.id).join(',')+'|'+lang;if(hk!==lastHistoryKey){lastHistoryKey=hk;el('imSessionSelect').innerHTML='<option value="current">'+tr('Actuelle','الحالية')+'</option>'+hh.map(h=>'<option value="'+esc(h.id)+'">'+esc(new Date(h.date).toLocaleString(lang==='ar'?'ar-TN':'fr-FR')+' · '+(h.exerciseName||h.scale))+'</option>').join('');}el('imSessionSelect').value=archiveId;el('imSessionSelect').disabled=active||pending;
 let audioId=audioIdFor();el('imAudio').disabled=!audioId||active||!window.DilcanNative;txt('imAudio',audioId&&soundId===audioId&&soundState==='playing'?tr('Arrêter l’audio','إيقاف التسجيل'):tr('Réécouter l’audio','إعادة سماع التسجيل'));el('imAudio').dataset.audioId=audioId||'';
 txt('imSource',archive?tr('Archive locale','أرشيف محلي'):session?.demo?tr('Notes simulées','نغمات محاكاة'):session?.source==='fichier'?tr('Fichier audio','ملف صوتي'):tr('Mesures locales','قياسات محلية'));
 updateJourney(r,observed);
 if(force||performance.now()-lastDraw>75){lastDraw=performance.now();draw(el('immersiveCanvas'),c,r,m);draw(el('imMiniMap'),c,r,m,true);}
}
if(!document.body)return;
el('imModeSelect').innerHTML=[['tn','Tunisie · الطبوع التونسية'],['ar','Orient · المقامات الشرقية'],['other','Autres · أخرى']].map(([group,label])=>'<optgroup data-family="'+group+'" label="'+esc(label)+'">'+Object.entries(profiles).filter(([k,p])=>p.group===group).map(([key,p])=>'<option value="'+key+'">'+esc(p.label+(!p.steps&&group==='tn'?' · à calibrer':''))+'</option>').join('')+'</optgroup>').join('');
el('imFamilySelect').onchange=()=>{if(active||pending)return;let family=el('imFamilySelect').value,first=Object.keys(profiles).find(k=>profiles[k].group===family);if(first){filterTradition(el('imModeSelect'),family);el('imModeSelect').value=first;el('imModeSelect').onchange();}};
window.onReferenceChoiceChanged=()=>{autoRestore=false;chooseArchive('current');lastPathKey='';lastSummaryKey='';};
el('imModeSelect').onchange=()=>{if(active||pending)return;let id=el('imModeSelect').value;if(!profiles[id])return;autoRestore=false;chooseArchive('current');applyCurrentReference({...cfg,scale:id,root:id===cfg.scale?cfg.root:profiles[id].root});chosen=null;pause();render();};
el('imUseArchiveReference').onclick=()=>{if(!archive||active||pending)return;let c=config();if(!profiles[c.scale])return;autoRestore=false;chooseArchive('current');applyCurrentReference(c);render();};

el('imTheoryToggle').onclick=()=>{showTheory=!showTheory;lastChoiceKey='';renderAtlas(true);};
 {
  const tools=document.querySelector('.v9-map-tools');
  if(tools&&!document.getElementById('imMeasuredToggle')){
   const blocks=document.createElement('div');
   blocks.className='v12-map-layer-controls';
   blocks.innerHTML='<button type="button" id="imMeasuredToggle" class="v12-layer-blue active">Bleu · Audio mesuré</button><button type="button" id="imEstimatedToggle" class="v12-layer-yellow active">Jaune · Échange estimé</button>';
   tools.append(blocks);
   el('imMeasuredToggle').onclick=()=>{showMeasured=!showMeasured;el('imMeasuredToggle').classList.toggle('active',showMeasured);renderAtlas(true);};
   el('imEstimatedToggle').onclick=()=>{showEstimated=!showEstimated;el('imEstimatedToggle').classList.toggle('active',showEstimated);renderAtlas(true);};
  }
 }
el('imLanguage').onclick=()=>{lang=lang==='ar'?'fr':'ar';try{localStorage.setItem('dilcanAtlasLang',lang);}catch(e){}translate();lastChoiceKey='';renderAtlas(true);};
el('imSuggested').onclick=e=>{let b=e.target.closest('[data-im-target]');if(b)selectNode(b.dataset.imTarget);};
el('immersiveCanvas').onclick=e=>{let b=el('immersiveCanvas').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let hit=hits.find(n=>(x>=n.x&&x<=n.x+n.w&&y>=n.y&&y<=n.y+n.h)||Math.hypot(x-n.px,y-n.py)<23);if(hit)selectNode(hit.id);};
el('imCompass').onclick=()=>selectNode('m_'+config().scale);
el('imOpenNavigator').onclick=()=>{let root='m_'+config().scale;go('parcours');if(ModalEngine.nodes[root])$('routeFrom').value=root;if(chosen&&ModalEngine.nodes[chosen])$('routeTo').value=chosen;renderRoute();};
el('imRecord').onclick=()=>{if(!active){archive=null;archiveId='current';autoRestore=false;pause();stopSound();} $('start').onclick();renderAtlas(true);};
el('imDemo').onclick=()=>{archive=null;archiveId='current';autoRestore=false;pause();stopSound();$('demo').onclick();renderAtlas(true);};
el('imImport').onclick=()=>{archive=null;archiveId='current';autoRestore=false;pause();stopSound();$('importAnyAudio').onclick();renderAtlas(true);};
el('imSessionSelect').onchange=()=>{if(active||pending)return;autoRestore=false;chooseArchive(el('imSessionSelect').value);renderAtlas(true);};
window.replayReviewAt=(ms)=>{if(active||pending)return;if(currentTab==='history'&&selectedHistoryId){chooseArchive(selectedHistoryId);go('atlas');}else if(currentTab!=='atlas'){if(archive){archive=null;archiveId='current';}go('atlas');}stopSound();moveCursor(ms);if(audioIdFor())startReplay();};
function moveCursor(ms){pause();cursor=Math.min(duration(),Math.max(0,ms));if(soundId&&['playing','paused'].includes(soundState))DilcanNative.seekAudio?.(soundId,Math.round(cursor));renderAtlas(true);}
el('imScrub').oninput=()=>moveCursor(Number(el('imScrub').value));
el('imPrev').onclick=()=>moveCursor(events().filter(e=>e.t<cursor-60).at(-1)?.t||0);
el('imNext').onclick=()=>moveCursor(events().find(e=>e.t>cursor+60)?.t??duration());
el('imPlay').onclick=startReplay;
el('imAudio').onclick=startReplay;
document.querySelectorAll('[data-im-go]').forEach(b=>b.onclick=()=>{if(archive&&b.dataset.imGo==='bilan'){selectedHistoryId=archive.h.id;go('history');renderHistory();let b=[...document.querySelectorAll('[data-h-action=modal]')].find(x=>x.dataset.hId===archive.h.id);b?.click();}else go(b.dataset.imGo);});
let oldAudio=window.audioPlaybackStatus;window.audioPlaybackStatus=(id,state,msg)=>{oldAudio?.(id,state,msg);if(soundId===id){soundState=state;if(state==='error'){soundId='';soundDuration=0;txt('imNotice',msg||tr('Lecture indisponible','القراءة غير متاحة'));}else if(state==='stopped'){soundId='';soundDuration=0;}}renderAtlas(true);};
setInterval(()=>{if(currentTab==='atlas'&&soundId&&soundState==='playing')window.DilcanNative?.playbackPosition?.();},180);
window.updateAtlasAudioPosition=(id,ms,total)=>{if(currentTab==='atlas'&&id===soundId){soundDuration=total;cursor=ms;renderAtlas(true);}};
let originalRender=render;render=function(){originalRender();renderAtlas();};
let originalGo=go;go=function(id){if(id!=='atlas'){pause();stopSound();if(archive&&(id==='studio'||id==='exercise')){autoRestore=false;chooseArchive('current');}}document.body.classList.toggle('immersive-on',id==='atlas');originalGo(id);if(id==='atlas')renderAtlas(true);};
window.addEventListener('resize',()=>{if(currentTab==='atlas')renderAtlas(true);});translate();let syncChoice=window.onReferenceChoiceChanged;window.onReferenceChoiceChanged=null;initCurrentReference();window.onReferenceChoiceChanged=syncChoice;go('atlas');
})();
