from pathlib import Path
import json,hashlib
p=Path(__file__).resolve().parent;base=p.parent/'test-build-3';html=(base/'rhythm-test.html').read_bytes();assert hashlib.sha256(html).hexdigest()=='c9135e7e5e89c67d134bbbb15a0aa720ab80be23f6c642fe0bfcaf8599f8eae7'
old=(base/'portraits713.js').read_text();text=html.decode();assert text.count(old)==1
crops={x['key']:{k:v for k,v in x.items() if k not in ['rgba','key']} for x in json.loads((p/'crop-contract.json').read_text())};replacement='const CREDIT714_CROPS='+json.dumps(crops,separators=(',',':'))+';\n'+(p/'credit714.js').read_text();text=text.replace(old,replacement);target=p/'rhythm-test.html';target.write_text(text);result={'baseSHA256':hashlib.sha256(html).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'creditCrops':8,'dedicated32':4,'scale':1,'publicReplaced':False};(p/'build.json').write_text(json.dumps(result,indent=2)+'\n');print(result)
