from pathlib import Path
import hashlib,json
p=Path(__file__).resolve().parent;base=p.parent/'test-build-7/rhythm-test.html';raw=base.read_bytes();assert hashlib.sha256(raw).hexdigest()=='c0fb11bc3257b6fc18201b35388391553b1641d6ea1ee50c97cbd9a9db40d9cf'
s=raw.decode();at=s.index('</script>',s.index('<script id="game-code">'));s=s[:at]+'\n'+(p/'sync721.js').read_text()+'\n'+s[at:];target=p/'rhythm-test.html';target.write_text(s);b={'baseSHA256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'publicReplaced':False};(p/'build.json').write_text(json.dumps(b,indent=2)+'\n');print(b)
