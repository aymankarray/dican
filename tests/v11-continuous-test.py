from pathlib import Path
import csv,json,os
from playwright.sync_api import sync_playwright
root=Path.cwd();out=root/'.build/v11'
def frames(file): return [[float(h),float(conf),float(rms),int(t),float(sec)] for h,conf,rms,t,sec in csv.reader(open(out/file))]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
 errors=[]
 for file in ['fixture','same','silence','weak','transposed','rapid','rapid-same','mixed']:
  if file=='mixed' and not (out/'mixed-frames.csv').exists():continue
  pg=b.new_page(viewport={'width':412,'height':900},device_scale_factor=1);pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto((root/'.build/v11-preview.html').as_uri())
  pg.locator('#imFamilySelect').select_option('ar');pg.locator('#imModeSelect').select_option('hijaz')
  pg.evaluate("""()=>{window.calls=[];window.DilcanNative={importAudioWithReplay:(id,keep)=>calls.push(['import',id,keep]),importAudioAnyFile:(id,keep)=>calls.push(['import',id,keep]),saveAnalysis:()=>true,playAudioAt:(id,ms)=>calls.push(['play',id,ms]),stopAudio:()=>{},seekAudio:()=>{}};}""")
  pg.locator('[data-page=studio]').click();pg.locator('#importAnyAudio').click()
  r=pg.evaluate("""rows=>{window.importStatus('started','Test audio');for(let i=0;i<rows.length;i+=20)window.onImportedFrames(rows.slice(i,i+20));window.nativeAudioSaved(calls[0][1],true);window.importStatus('done','Analyse terminée');return getModalReport();}""",frames(file+'-frames.csv'))
  phases=[(s['id'],s.get('kind'),s.get('tonic'),s['start'],s['end']) for s in r['modePath']['segments']]
  changes=[(x['fromId'],x['toId'],x['fromTonic'],x['toTonic'],x['t']) for x in r['modePath']['transitions']]
  print(file,'stable',len(r['events']),'trace',len(r['pitchTrace']),'rapid',r['modePath']['rapidCount'],'method',r['modePath']['method'],'phases',phases,'changes',changes,flush=True)
  assert pg.evaluate('currentTab')=='atlas'
  assert pg.locator('#v8MapPath .v11-chart').count()==1
  assert pg.evaluate('history[0].modalSnapshot.pitchTrace.length')>0 if file!='silence' else not r['pitchTrace']
  if file in ['fixture','rapid','mixed']:
   pg.locator('#v8MapPath .v11-trace').evaluate('(e)=>e.scrollIntoView({block:"center"})')
   pg.locator('#v8MapPath .v11-trace').screenshot(path=str(out/(file+'-curve.png')))
   pg.locator('#v8MapPath .v10-modal-route').evaluate('(e)=>e.scrollIntoView({block:"center"})')
   pg.locator('#v8MapPath .v10-modal-route').screenshot(path=str(out/(file+'-route.png')))
   pg.locator('#v8MapPath [data-v12-tab=estimated]').click()
   pg.locator('#v8MapPath .v11-chart').click(position={'x':180,'y':80})
   assert pg.evaluate('calls.at(-1)[0]')=='play'
  if file in ['fixture','weak']:assert any(x[:2]==('hijaz','bayati') for x in changes),changes
  if file in ['same','silence','rapid-same']:assert not changes,changes
  if file=='transposed':assert any(x[:2]==('hijaz','bayati') for x in changes),changes
  if file=='rapid':assert any(x[:4]==('hijaz','bayati','Ré','Ré') for x in changes),changes
  if file=='mixed':assert r['pitchTrace'] and len(r['pitchTrace'])>len(r['events'])
  if file!='silence':
   pg.locator('[data-page=bilan]').click();assert pg.locator('#v6Timeline .v11-chart').count()==1
  (out/(file+'-report.json')).write_text(json.dumps(r,ensure_ascii=False))
  pg.close()
 assert not errors,errors
 print('PASS all tests without UI errors.')
 b.close()
