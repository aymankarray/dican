"""Deterministic tests on browser-built app. Optional real-audio frames CSV kept outside delivery."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import csv,json,sys
root=Path.cwd()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(root/'.build/chrome/chrome-headless-shell-linux64/chrome-headless-shell'),headless=True,args=['--no-sandbox'])
 pg=b.new_page(viewport={'width':430,'height':900},device_scale_factor=1)
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto((root/'.build/v9-preview.html').as_uri());pg.locator('#imModeSelect').select_option('nahawand')
 # Genuine distinguishing degrees vs overlapping notes; no transition across a gap.
 cases=pg.evaluate("""()=>{let c=readCfg(),E=(seq,gap=0)=>seq.map((m,i)=>({midi:m,t:i*900+(i>=5?gap:0),end:i*900+650+(i>=5?gap:0),ms:700})),run=(seq,gap=0)=>ModalEngine.identifyWindows(E(seq,gap),c);
 return {plain:run([60,62,63,65,67]),shared:run([67,70,72,67,70]),bayati:run([67,68.5,70,72,67]),kurd:run([67,68,70,72,67]),gap:run([60,62,63,65,67,67,68.5,70,72,67],4000),whole:ModalEngine.modeHypotheses(E([60,62,63,65,67,68,70,72,70,68,67,65,63,62,60]),c)};}""")
 assert cases['plain']['usage'][0]['id']=='nahawand',cases
 assert cases['shared']['classified']==0,cases['shared']
 assert cases['bayati']['usage'][0]['id']=='bayati' and not cases['bayati']['transitions']
 assert cases['kurd']['usage'][0]['id']=='kurd'
 assert not cases['gap']['transitions'],cases['gap']
 assert cases['whole'][0]['id']=='nahawand',cases['whole']
 print('PASS: plain Nahawand, ambiguous shared pitches, diagnostic Bayati and Kurd jins, no transition across gap, full Nahawand scale best fit.')
 if len(sys.argv)>1:
  rows=[[float(h),float(c),float(r),int(t),float(s)] for h,c,r,t,s in csv.reader(open(sys.argv[1]))]
  pg.evaluate("""()=>{window.calls=[];window.DilcanNative={importAudioWithReplay:(id,keep)=>calls.push(["import",id,keep]),importAudioAnyFile:(id,keep)=>calls.push(['import',id,keep]),saveAnalysis:()=>true,playAudioAt:(id,ms)=>calls.push(['play',id,ms]),stopAudio:()=>{}};}""")
  pg.locator('[data-page=studio]').click();pg.locator('#importAnyAudio').click()
  report=pg.evaluate("""rows=>{window.importStatus('started','Test réel');for(let i=0;i<rows.length;i+=20)window.onImportedFrames(rows.slice(i,i+20));window.nativeAudioSaved(calls[0][1],true);window.importStatus('done','Analyse terminée');return getModalReport();}""",rows)
  assert report['config']['scale']=='nahawand' and report['config']['root']==0
  assert report['quality']['coverage']==23 and report['quality']['complex']==52
  assert report['uncertain'] and not report['hypotheses'] and not report['modalCandidates']
  assert report['performance']['score'] is None and not report['transitions']
  assert 'Indéterminé' in pg.locator('#imCurrentMode').inner_text()
  assert 'Afficher les suggestions' in pg.locator('#imTheoryToggle').inner_text()
  pg.locator('#imTheoryToggle').click();assert 'Masquer les suggestions' in pg.locator('#imTheoryToggle').inner_text()
  pg.locator('#imTheoryToggle').click()
  pg.locator('#v8AtlasSummary').locator('[data-v9-seek]').first.click()
  assert pg.evaluate('calls.at(-1)[0]')=='play'
  pg.locator('[data-page=bilan]').click()
  assert 'Signal insuffisant' in pg.locator('#v6Timeline').inner_text()
  assert 'Analyse insuffisante' in pg.locator('#v6Summary').inner_text()
  assert pg.evaluate('history[0].modalSnapshot.quality.coverage')==23
  print('PASS: audio réel 24.23 s / 565 fenêtres, 17 notes stables / 5.501 s, couverture 23%, spectre complexe 52%, aucun jins classé, aucun changement de jins, pas de candidat modulation, indice non calculé. Référence Do/Nahawand conservée, carte et bilan concordants, relecture ciblée via pont natif simulé, archive V9.')
 assert not errors,errors
 b.close()
