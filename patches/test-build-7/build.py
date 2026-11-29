from pathlib import Path
import hashlib,json
p=Path(__file__).resolve().parent
base=p.parent/'test-build-6/rhythm-test.html'
raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='51e25ebbc73862ca8f65ca9c97dd577dd04718c6b9947568a23b0126e727d7af'
s=raw.decode();at=s.index('</script>',s.index('<script id="game-code">'))
s=s[:at]+'\n'+(p/'shutter720.js').read_text()+'\n'+s[at:]
target=p/'rhythm-test.html';target.write_text(s)
r={'baseSHA256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'publicReplaced':False}
(p/'build.json').write_text(json.dumps(r,indent=2)+'\n');print(r)
