from pathlib import Path
import hashlib,json
p=Path(__file__).resolve().parent;base=p.parent/'test-build-5/rhythm-test.html';raw=base.read_bytes();assert hashlib.sha256(raw).hexdigest()=='2c562b354c52204cdaf121e7d1e5d65c00b838e6c38d9a42ee4563b0e1484c78'
text=raw.decode();at=text.index('</script>',text.index('<script id="game-code">'));text=text[:at]+'\n'+(p/'focus719.js').read_text()+'\n'+text[at:];target=p/'rhythm-test.html';target.write_text(text);b={'baseSHA256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'publicReplaced':False};(p/'build.json').write_text(json.dumps(b,indent=2)+'\n');print(b)
