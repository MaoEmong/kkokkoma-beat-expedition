from pathlib import Path
import json,hashlib
p=Path(__file__).resolve().parent
base=p.parent/'test-build-4/rhythm-test.html';raw=base.read_bytes();assert hashlib.sha256(raw).hexdigest()=='0b2985d5ef333d41e7c34ec78a2008b8c0f2d6e0db0d4e7be17a079a2989c543'
text=raw.decode();old="return id==='enemy'&&buffed()?{...spec,box:{...spec.box,y:spec.box.y-20}}:spec;";new="return spec&&id==='enemy'&&buffed()?{...spec,box:{...spec.box,y:spec.box.y-20}}:spec;";assert text.count(old)==1;text=text.replace(old,new);at=text.index('</script>',text.index('<script id="game-code">'));text=text[:at]+'\n'+(p/'pause717.js').read_text()+'\n'+text[at:];target=p/'rhythm-test.html';target.write_text(text)
b={'baseSHA256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'publicReplaced':False};(p/'build.json').write_text(json.dumps(b,indent=2)+'\n');print(b)
