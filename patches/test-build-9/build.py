from pathlib import Path
import hashlib,json
p=Path(__file__).resolve().parent;base=p.parent/'test-build-8/rhythm-test.html';raw=base.read_bytes();assert hashlib.sha256(raw).hexdigest()=='8b96e3afbe140f8651838c9fdec47e5f390167bb098d52565205a96714eaef67'
s=raw.decode();at=s.index('</script>',s.index('<script id="game-code">'));s=s[:at]+'\n'+(p/'transition725.js').read_text()+'\n'+s[at:];target=p/'rhythm-test.html';target.write_text(s);b={'baseSHA256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'publicReplaced':False};(p/'build.json').write_text(json.dumps(b,indent=2)+'\n');print(b)
