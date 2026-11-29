from pathlib import Path
import hashlib,json
p=Path(__file__).resolve().parent;base=p.parent/'test-build-9b/rhythm-test.html';raw=base.read_bytes();assert hashlib.sha256(raw).hexdigest()=='13910b942d0e0d9e95fd720de6c729662300ce92a6a2167580e41207f1b00e53'
s=raw.decode();at=s.index('</script>',s.index('<script id="game-code">'));s=s[:at]+'\n'+(p/'lanes728.js').read_text()+'\n'+s[at:];target=p/'rhythm-test.html';target.write_text(s);b={'baseSHA256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'publicReplaced':False};(p/'build.json').write_text(json.dumps(b,indent=2)+'\n');print(b)
