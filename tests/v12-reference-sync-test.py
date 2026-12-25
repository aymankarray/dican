from playwright.sync_api import sync_playwright
from pathlib import Path
import json,csv,os
root=Path.cwd()
r=json.load(open(root/'tests/fixtures/rapid-report.json'));h=dict(r['historyRecord']);h['modalSnapshot']=r
# Historical report seeded from earlier actual audio analysis; test archive remains immutable.
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox'])
 pg=b.new_page(viewport={'width':412,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.add_init_script("if(!localStorage.getItem('test_seeded')){localStorage.setItem('dilcan-history',"+json.dumps(json.dumps([h]))+");localStorage.setItem('test_seeded','1');}")
 pg.goto((root/'.build/v12-preview.html').as_uri())
 def check(id,rootval=None):
  assert pg.locator('#imModeSelect').input_value()==id,('map',pg.locator('#imModeSelect').input_value(),id)
  assert pg.locator('#scale').input_value()==id,('studio',pg.locator('#scale').input_value(),id)
  assert pg.locator('#imFamilySelect').input_value()==pg.locator('#scaleFamily').input_value()
  if rootval is not None: assert pg.locator('#root').input_value()==str(rootval)
  assert pg.evaluate('cfg.scale')==id
  assert pg.evaluate("JSON.parse(localStorage.getItem(CURRENT_REFERENCE_KEY)).scale")==id
 check('hijaz',4)
 assert pg.locator('#imSessionSelect').input_value()==h['id']
 pg.locator('[data-page=studio]').click();check('hijaz',4);assert 'Hijaz' in pg.locator('#homeMapTitle').inner_text()
 print('PASS: V11 bug recreated with existing Hijaz archive; V12 migrates active profile and Studio agrees.')
 pg.locator('[data-page=atlas]').click()
 assert pg.locator('#imSessionSelect').input_value()=='current'
 pg.locator('#imFamilySelect').select_option('tn');pg.locator('#imModeSelect').select_option('tn_sika')
 pg.locator('[data-page=studio]').click();check('tn_sika')
 assert 'Sika' in pg.locator('#homeMapTitle').inner_text()
 pg.locator('#scaleFamily').select_option('ar');pg.locator('#scale').select_option('bayati')
 pg.locator('#root').select_option('14');pg.locator('#instrument').select_option('Violon')
 pg.locator('[data-page=atlas]').click();check('bayati',14);assert 'Sol' in pg.locator('#imActiveReference').inner_text()
 print('PASS: Carte → Studio and Studio → Carte, including tradition, tonic and instrument.')
 pg.reload();check('bayati',14)
 assert pg.locator('#instrument').input_value()=='Violon'
 assert pg.locator('#imSessionSelect').input_value()=='current'
 print('PASS: app reload retains latest profile; old Hijaz archive does not overwrite Bayati.')
 pg.locator('#imSessionSelect').select_option(h['id']);check('bayati',14)
 assert 'Hijaz' in pg.locator('#imArchiveReferenceText').inner_text()
 assert 'Bayati' in pg.locator('#imActiveReference').inner_text()
 pg.locator('[data-page=studio]').click();assert 'Bayati' in pg.locator('#homeMapTitle').inner_text()
 pg.locator('[data-page=atlas]').click();assert pg.locator('#imSessionSelect').input_value()=='current'
 pg.locator('#imSessionSelect').select_option(h['id']);pg.locator('#imUseArchiveReference').click();check('hijaz',4)
 assert pg.locator('#imSessionSelect').input_value()=='current'
 assert pg.evaluate("history.find(h=>h.id==="+json.dumps(h['id'])+").modalSnapshot.config.scale")=='hijaz'
 print('PASS: archive read-only, no silent profile reset; explicit reuse restores the archive maqam and tonic.')
 # Import from map must use the selected profile, not historical/default config.
 pg.evaluate("""()=>{window.calls=[];window.DilcanNative={importAudioWithReplay:(id,keep)=>calls.push(['import',id,keep]),importAudioAnyFile:(id,keep)=>calls.push(['import',id,keep]),saveAnalysis:()=>true,playAudioAt:(id,ms)=>calls.push(['play',id,ms]),stopAudio:()=>{}};}""")
 pg.locator('#imImport').click()
 rows=[[float(x[0]),float(x[1]),float(x[2]),int(x[3]),float(x[4])] for x in csv.reader(open(root/'tests/fixtures/rapid-frames.csv'))]
 report=pg.evaluate("""rows=>{window.importStatus('started','Test audio');for(let i=0;i<rows.length;i+=20)window.onImportedFrames(rows.slice(i,i+20));window.nativeAudioSaved(calls[0][1],true);window.importStatus('done','Analyse terminée');return getModalReport();}""",rows)
 assert report['config']['scale']=='hijaz' and report['config']['root']==4
 assert len(report['modePath']['transitions'])==1 and len(report['pitchTrace'])==131
 pg.locator('[data-page=studio]').click();check('hijaz',4);assert 'Hijaz' in pg.locator('#homeMapTitle').inner_text();assert pg.locator('#atlasNotes').inner_text()=='28'
 print('PASS: import from Carte uses Hijaz in actual report; Studio shows Hijaz and 28 measured notes, V11 modulation/curve preserved.')
 assert not errs,errs
 b.close()
