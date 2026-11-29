from pathlib import Path
import json,hashlib
from PIL import Image
p=Path(__file__).resolve().parent;root=p.parents[2];source=root/'game/work/test-build-2/rhythm-test.html';base=source.read_bytes();assert hashlib.sha256(base).hexdigest()=='801728dba896816a41c83e977ba35bda402c611fab8e6a8dda9a7c08c351cf7d'
manifest=json.loads((p/'portrait-manifest.json').read_text());old=json.loads((p/'base-sprites.json').read_text());replacements={};mapping=[]
for r in manifest:
 assert hashlib.sha256(Path(r['path']).read_bytes()).hexdigest()==r['sha256']
 s=old[r['key']];replacements[r['key']]={**s,'frames':[r['rows'] for _ in s['frames']]};mapping.append({'key':r['key'],'slots':len(s['frames']),'image':r['path'],'sha256':r['sha256'],'size':r['targetSize'],'anchor':s['anchor'],'anims':s.get('anims')})
patch='\n// TASK713 approved portraits only\nObject.assign(SPRITES,'+json.dumps(replacements,separators=(',',':'))+');\nconst PORTRAITS713_KEYS='+json.dumps(list(replacements))+';\n'+(p/'portraits713.js').read_text()+'\n'
text=base.decode();at=text.index('</script>',text.index('<script id="game-code">'));text=text[:at]+patch+text[at:];target=p/'rhythm-test.html';target.write_text(text)
(p/'frame-map.json').write_text(json.dumps(mapping,ensure_ascii=False,indent=2)+'\n');result={'baseSHA256':hashlib.sha256(base).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'portraitKeys':len(replacements),'slots':sum(x['slots'] for x in mapping),'publicReplaced':False};(p/'build.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
