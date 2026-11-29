from pathlib import Path
import hashlib,json
p=Path(__file__).resolve().parent;base=p.parent/'test-build-12/rhythm-test.html';raw=base.read_bytes();assert hashlib.sha256(raw).hexdigest()=='629b5338fe2211fbf0f0325b561c3e36a9d15717834b52382b05d3669e1017b1'
if not (p/'guard-before.json').exists():
 files=[Path('game/index.html'),*Path('game/src').rglob('*'),*Path('docs/구체화').rglob('*'),*Path('docs').glob('*.md'),*p.parent.glob('test-build-*/rhythm-test.html')]
 (p/'guard-before.json').write_text(json.dumps({str(f):hashlib.sha256(f.read_bytes()).hexdigest() for f in files if f.is_file() and p not in f.resolve().parents},ensure_ascii=False,indent=2))
s=raw.decode();at=s.index('</script>',s.index('<script id="game-code">'));s=s[:at]+'\n'+(p/'ending733.js').read_text()+'\n'+s[at:];target=p/'rhythm-test.html';target.write_text(s);b={'baseSHA256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'publicReplaced':False};(p/'build.json').write_text(json.dumps(b,indent=2)+'\n');print(b)
