from pathlib import Path
a=Path('app/src/main/assets');s=(a/'index.html').read_text()
for marker,file,tag in [('DILCAN_MODAL_ENGINE','modal-engine.js','script'),('DILCAN_MODAL_UI','modal-ui.js','script'),('DILCAN_IMMERSIVE_STYLE','immersive-map.css','style'),('DILCAN_IMMERSIVE','immersive-map.js','script'),('DILCAN_V6_STYLE','performance.css','style'),('DILCAN_PERFORMANCE_ENGINE','performance-engine.js','script'),('DILCAN_PERFORMANCE_UI','performance-ui.js','script'),('DILCAN_REPLAY_UI','replay-ui.js','script'),('DILCAN_V8_STYLE','journey.css','style'),('DILCAN_V8_ENGINE','journey-engine.js','script'),('DILCAN_V8_UI','journey-ui.js','script')]:
 s=s.replace('<!--'+marker+'-->','<'+tag+'>'+ (a/file).read_text()+'</'+tag+'>')
Path('.build').mkdir(exist_ok=True)
Path('.build/v11-preview.html').write_text(s)
