"""Run with Playwright and Chromium headless, after assembling index and injected assets.
No microphone/device is emulated; input frames are deterministic synthetic test data."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path.cwd()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(root/'.build/chrome/chrome-headless-shell-linux64/chrome-headless-shell'),headless=True,args=['--no-sandbox'])
 pg=b.new_page(viewport={'width':1180,'height':1000},device_scale_factor=1.4)
 errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto((root/'.build/v6-preview.html').as_uri())
 pg.locator('#imModeSelect').select_option('nahawand')
 assert pg.locator('#imSuggested').inner_text().find('Bayati')>=0
 pg.locator('#imSuggested button').nth(1).click();pg.screenshot(path='.build/manual-v6/atlas.png')
 pg.set_viewport_size({'width':430,'height':900})
 pg.locator('[data-page=studio]').click();pg.locator('#instrument').locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," panel ")][1]').screenshot(path='.build/manual-v6/settings.png')
 pg.locator('[data-page=bilan]').click();assert 'Lancez' in pg.locator('#v6Summary').inner_text()
 # Feed 50 stable synthetic notes in 10 same-length windows: 7 Nahawand, 2 Kurd, 1 Bayati.
 pg.evaluate("""()=>{const seq=[...Array(7).fill([60,62,63,65,67]).flat(),...Array(2).fill([67,68,70,72,67]).flat(),67,68.5,70,72,67];
 startSession(false);let t=0;for(let x of seq){for(let i=0;i<14;i++){window.onAudioFrame(440*2**((x-69)/12),.98,.05,t);t+=50;}for(let j=0;j<6;j++){window.onAudioFrame(0,0,0,t);t+=50;}}finishSession('Test synthétique - répartition');}""")
 usage=pg.evaluate('getModalReport().usage');print('Synthetic usage:',usage)
 assert {u['id']:round(u['pct']) for u in usage}=={'nahawand':70,'kurd':20,'bayati':10}
 assert pg.evaluate('getModalReport().events.filter(e=>e.referenceContext==="Bayati").every(e=>Math.abs(e.cents)<0.01)')
 assert pg.evaluate('history[0].performance.score') is not None
 pg.locator('[data-page=bilan]').click()
 pg.locator('#v6Summary').locator('xpath=..').screenshot(path='.build/manual-v6/bilan.png')
 pg.locator('#v6Timeline').locator('xpath=..').screenshot(path='.build/manual-v6/timeline.png')
 pg.locator('#v6Degrees').locator('xpath=..').screenshot(path='.build/manual-v6/degrees.png')
 pg.locator('#v6Alternatives').locator('xpath=..').screenshot(path='.build/manual-v6/alternatives.png')
 # A second, synthetic exercise with an intentionally mistuned third note.
 pg.locator('[data-page=exercise]').click();pg.locator('#exerciseType').select_option('phrase')
 pg.evaluate("""()=>{pendingExercise={...currentExercise(),id:'test_v6_1',audioRequested:false};window.nativeStatus('recording','ok');let t=0;let seq=session.exercise.expected;for(let n=0;n<seq.length;n++){let f=seq[n].hz*(n===2?2**(.55/12):1);for(let i=0;i<14;i++){window.onAudioFrame(f,.98,.05,t);t+=50;}for(let i=0;i<6;i++){window.onAudioFrame(0,0,0,t);t+=50;}}window.nativeStatus('stopped','Test synthétique - exercice');}""")
 assert pg.evaluate('session.exerciseRecord.score')==80
 pg.locator('[data-page=bilan]').click()
 assert 'Reprendre la note' in pg.locator('#v6BilanCoach').inner_text()
 pg.locator('#v6BilanCoach button').first.click()
 assert pg.locator('#exerciseType').input_value()=='adaptive'
 assert pg.evaluate('currentExercise().expected.length')==6
 pg.locator('#v6Coach').locator('xpath=..').screenshot(path='.build/manual-v6/coach.png')
 pg.locator('#exerciseType').locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," panel ")][1]').screenshot(path='.build/manual-v6/exercise.png')
 # Comparable performance across days; test-only replicate records with clear synthetic values for charts.
 pg.evaluate("""()=>{let a=history[0];let same=JSON.parse(JSON.stringify(a));same.id='example_earlier';same.date='2026-12-21T09:00:00';same.performance.score=65;same.performance.parts.pitch=65;history.push(same);a.date='2026-12-22T09:00:00';persistV3();}""")
 pg.locator('[data-page=history]').click()
 pg.locator('#v6Group').select_option(index=0)
 pg.locator('#v6Period').select_option('day')
 assert 'Dernière période' in pg.locator('#v6Trend').inner_text()
 pg.locator('#v6Metric').select_option('pitch')
 pg.locator('#v6Chart').locator('xpath=..').screenshot(path='.build/manual-v6/history.png')
 # Test archive detail including V6 values.
 pg.locator('[data-h-action=modal]').first.click()
 assert 'Analyse multicritère V6' in pg.locator('#historyDetail').inner_text()
 assert not errs,errs
 print('PASS: V6 UI, 70/20/10 synthetic classification with contextual intonation, 80% guided exercise, adaptive phrase, archive and daily per-skill chart, no JS errors.')
 b.close()
