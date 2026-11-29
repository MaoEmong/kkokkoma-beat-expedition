from pathlib import Path
import json,hashlib
p=Path(__file__).resolve().parent;base=p.parent/'test-build-14b/rhythm-test.html';raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='a73abb71e9ac5c6da7baa75a9ac7fe1cc3a38784b88d82e7768eb2d77f805d37'
s=raw.decode();at=s.index('</script>',s.index('<script id="game-code">'));s=s[:at]+'\n'+(p/'labels739.js').read_text()+'\n'+s[at:];target=p/'rhythm-test.html';target.write_text(s)
b={'baseSHA256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'publicReplaced':False};(p/'build.json').write_text(json.dumps(b,indent=2)+'\n');print(b)
