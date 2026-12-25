"""UI integration test: synthetic measures and mock native player, not physical audio."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path.cwd()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(root/'.build/chrome/chrome-headless-shell-linux64/chrome-headless-shell'),headless=True,args=['--no-sandbox'])
 pg=b.new_page(viewport={'width':430,'height':900},device_scale_factor=1)
 errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.goto((root/'.build/v7-preview.html').as_uri())
 pg.evaluate("""()=>{window.calls=[];window.DilcanNative={importAudioWithReplay:(id,keep)=>calls.push(['import',id,keep]),playAudioAt:(id,ms)=>calls.push(['play',id,ms]),pauseAudio:()=>calls.push(['pause']),seekAudio:(id,ms)=>calls.push(['seek',id,ms]),stopAudio:()=>calls.push(['stop']),playbackPosition:()=>{},saveAnalysis:()=>true};}""")
 pg.locator('[data-page=studio]').click()
 pg.locator('#importAudio').click(); assert pg.evaluate('calls.at(-1)[0]')=='import'
 sid=pg.evaluate('calls.at(-1)[1]');assert pg.evaluate('calls.at(-1)[2]') is True
 pg.evaluate("""(sid)=>{window.importStatus('started','Import synthétique');let t=0;for(let x of [60,62,64.35,65,67]){for(let i=0;i<14;i++){window.onAudioFrame(440*2**((x-69)/12),.98,.05,t);t+=50;}for(let j=0;j<6;j++){window.onAudioFrame(0,0,0,t);t+=50;}}window.nativeAudioSaved(sid,true);window.importStatus('done','Import terminé');}""",sid)
 assert pg.evaluate('history[0].id')==sid and pg.evaluate('history[0].audio') is True
 pg.locator('[data-page=bilan]').click();assert pg.locator('#v7ReplaySource').inner_text().startswith('Fichier audio d’origine conservé')
 pg.locator('#v7ReplayPlay').click();assert pg.evaluate('calls.at(-1)')==['play',sid,0]
 pg.evaluate("(sid)=>{window.audioPlaybackStatus(sid,'playing','');window.replayPosition(sid,1200,5000)}",sid)
 assert pg.locator('#v7ReplayDuration').inner_text()=='00:05'
 pg.locator('#v7ReplaySeek').evaluate("(e)=>{e.value='3000';e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))}")
 assert pg.evaluate('calls.at(-1)')==['seek',sid,3000]
 pg.locator('#v7ReplayPlay').click();assert pg.evaluate('calls.at(-1)')==['pause']
 pg.evaluate("(sid)=>window.audioPlaybackStatus(sid,'paused','')",sid)
 pg.locator('#v7ReplayPassages button').first.click();assert pg.evaluate("calls.at(-1)[0]")== 'play'
 pg.evaluate("(sid)=>{window.audioPlaybackStatus(sid,'playing','');window.replayPosition(sid,1200,5000)}",sid)
 pg.locator('#v7ReplayStop').click();assert pg.evaluate('calls.at(-1)')==['stop']
 pg.evaluate("(sid)=>window.audioPlaybackStatus(sid,'stopped','')",sid)
 pg.locator('#v7ReplayPanel').screenshot(path='.build/v7/replay-panel.png')
 pg.locator('[data-page=studio]').click();pg.locator('#v6KeepFree').uncheck();pg.locator('#importAudio').click();assert pg.evaluate('calls.at(-1)[2]') is False
 pg.evaluate("window.importStatus('cancelled','Annulé')")
 assert pg.evaluate('history.length')==1
 assert not errs,errs
 print('PASS: imported original linked to analysis ID, replay selector, play/pause/stop, seek, jump to suspect passage, opt-out and cancelled selection; no JS errors. Native bridge mocked, no actual Android audio playback tested.')
 b.close()
