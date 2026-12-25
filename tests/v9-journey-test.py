"""Browser integration with synthetic note frames and mocked Android bridge. No physical audio."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path.cwd()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(root/'.build/chrome/chrome-headless-shell-linux64/chrome-headless-shell'),headless=True,args=['--no-sandbox'])
 pg=b.new_page(viewport={'width':430,'height':900},device_scale_factor=1)
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto((root/'.build/v9-preview.html').as_uri())
 pg.evaluate("""()=>{window.calls=[];window.DilcanNative={importAudioWithReplay:(id,keep)=>calls.push(['import',id,keep]),importAudioAnyFile:(id,keep)=>calls.push(['allfiles',id,keep]),playAudioAt:(id,ms)=>calls.push(['play',id,ms]),playAudio:id=>calls.push(['play0',id]),pauseAudio:()=>calls.push(['pause']),seekAudio:(id,ms)=>calls.push(['seek',id,ms]),stopAudio:()=>calls.push(['stop']),startExercise:(id,keep)=>calls.push(['record',id,keep]),stop:()=>calls.push(['finish']),playbackPosition:()=>{},saveAnalysis:()=>true};}""")
 assert 'Enregistrez' in pg.locator('#v8AtlasSummary').inner_text()
 pg.locator('#imModeSelect').select_option('nahawand')
 pg.locator('[data-page=studio]').click()
 pg.locator('#importAnyAudio').click();assert pg.evaluate('calls.at(-1)[0]')=='allfiles'
 sid=pg.evaluate('calls.at(-1)[1]')
 pg.evaluate("""(sid)=>{window.importStatus('started','Import synthétique');let t=0,seq=[...Array(7).fill([60,62,63,65,67]).flat(),...Array(2).fill([67,68,70,72,67]).flat(),67,68.5,70,72,67];for(let x of seq){for(let i=0;i<14;i++){window.onAudioFrame(440*2**((x-69)/12),.98,.05,t);t+=50;}for(let j=0;j<6;j++){window.onAudioFrame(0,0,0,t);t+=50;}}window.nativeAudioSaved(sid,true);window.importStatus('done','Import terminé');}""",sid)
 assert pg.evaluate('currentTab')=='atlas'
 assert pg.evaluate('history[0].audio') is True
 usage=pg.evaluate('getModalReport().usage');assert {x['id']:round(x['pct']) for x in usage}=={'nahawand':70,'kurd':20,'bayati':10},usage
 assert '50 / 50' in pg.locator('#v8MapPath').inner_text()
 assert '70,0%' in pg.locator('#v8AtlasSummary').inner_text()
 assert 'Bayati' in pg.locator('#v8RouteContext').inner_text()
 assert pg.locator('#imCurrentJins').inner_text().startswith('Bayati')
 pg.locator('#imScrub').evaluate("(e)=>{e.value='2000';e.dispatchEvent(new Event('input'))}")
 assert '50 / 50' not in pg.locator('#v8MapPath').inner_text()
 pg.locator('#imPlay').click();assert pg.evaluate('calls.at(-1)')==['play',sid,2000]
 pg.evaluate("(id)=>{window.audioPlaybackStatus(id,'playing','');window.replayPosition(id,48000,50000)}",sid)
 assert pg.locator('#imTimeNow').inner_text()=='00:48'
 assert 'Bayati' in pg.locator('#v8MapPath').inner_text()
 pg.screenshot(path='.build/v9/atlas-live.png')
 pg.locator('#v8AtlasSummary').screenshot(path='.build/v9/atlas-summary.png')
 pg.locator('#imLanguage').click();assert '70,0%' in pg.locator('#v8AtlasSummary').inner_text()
 pg.locator('#imLanguage').click()
 pg.locator('[data-page=bilan]').click();assert '70,0%' in pg.locator('#v6Timeline').inner_text()
 assert 'Chronologie des ajnas' not in pg.locator('#bilan').inner_text()
 pg.locator('#v6Timeline').locator('xpath=..').screenshot(path='.build/v9/proportions.png')
 pg.locator('[data-page=studio]').click();assert 'Fichier importé' in pg.locator('#v8StudioRecordings').inner_text()
 pg.locator('#v8StudioRecordings [data-view]').first.click();assert pg.evaluate('currentTab')=='atlas'
 assert pg.locator('#imSessionSelect').input_value()==sid
 pg.locator('[data-page=studio]').click();pg.locator('#v8StudioRecordings').locator('xpath=..').screenshot(path='.build/v9/studio-recordings.png')
 # Silence/ambiguity does not become a fabricated result.
 x=pg.evaluate("JourneyEngine.distribution({usage:[{id:'ambiguous',name:'Ambigu',ms:1100,pct:null}],ambiguous:1100})")
 assert x['classified']==0 and x['coverage']==0 and not x['rows']

 # Actual mic state-machine callbacks simulated, including a short unclassifiable take.
 pg.locator('[data-page=atlas]').click();pg.locator('#imRecord').click()
 assert pg.evaluate('calls.at(-1)[0]')=='record'
 mid=pg.evaluate('calls.at(-1)[1]')
 pg.evaluate("()=>{window.nativeStatus('recording','Actif');let t=0;for(let x of [60,62]){for(let i=0;i<14;i++){window.onAudioFrame(440*2**((x-69)/12),.98,.05,t);t+=50;}for(let j=0;j<6;j++){window.onAudioFrame(0,0,0,t);t+=50;}}}")
 assert '2 / 2' in pg.locator('#v8MapPath').inner_text()
 pg.locator('#imRecord').click();assert pg.evaluate('calls.at(-1)[0]')=='finish'
 pg.evaluate("(id)=>{window.nativeAudioSaved(id,true);window.nativeStatus('stopped','Session terminée')}",mid)
 assert pg.evaluate('history[0].id')==mid and pg.evaluate('history[0].audio') is True
 assert 'Non classé' in pg.locator('#v8MapPath').inner_text()
 pg.reload();assert pg.locator('#imSessionSelect').input_value()==mid
 assert '2 / 2' in pg.locator('#v8MapPath').inner_text()
 assert not errors,errors
 print('PASS: 50 measured notes; actual path at cursor; 70/20/10 proportions; dynamic Bayati suggestions; audio-position sync; automatic return to map; Arabic summary; archive directly from Studio; no fabricated classifications; all-file import mock; microphone callbacks and archive restoration after reload. Native audio and Android chooser not physically tested.')
 b.close()
