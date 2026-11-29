from pathlib import Path
from PIL import Image
import json,re,hashlib,itertools
p=Path(__file__).resolve().parent
base=p.parent/'test-build-12c/rhythm-test.html';raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='835c8a84710901988dc5c5d9c8e1da143f0bb854856791cfafe41dcd50190636'
if not (p/'guard-before.json').exists():
 files=[Path('game/index.html'),*Path('game/src').rglob('*'),*Path('docs/구체화').rglob('*'),*Path('docs').glob('*.md'),*p.parent.glob('test-build-*/rhythm-test.html')]
 (p/'guard-before.json').write_text(json.dumps({str(f):hashlib.sha256(f.read_bytes()).hexdigest() for f in files if f.is_file() and p not in f.resolve().parents},ensure_ascii=False,indent=2))
root=Path('docs/visual-reference/aether/gen_v3/credits_aether')
pal=re.findall(r'"(#[0-9a-fA-F]{6})"',Path('game/src/art/palette.js').read_text())[:62]
lookup={tuple(bytes.fromhex(c[1:])):i for i,c in enumerate(pal)}
keys='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';counts="!#$%&'()*+,-/:;<=>?@[]^_`{|}~"
def rle(row):
 out=''
 for ch,g in itertools.groupby(row):
  n=len(list(g))
  while n:
   q=min(n,len(counts)+1);out+=ch+(counts[q-2] if q>1 else '');n-=q
 return out
sprites={};assets={}
for suffix in ['p1','p2',*[f'c{i}' for i in range(1,11)],'p13']:
 id='prep_'+suffix;path=root/id/('v3' if suffix=='p1' else 'v1')/'pixel-1x.png'
 im=Image.open(path).convert('RGBA');w,h=im.size;pixels=list(im.getdata())
 assert all(a==255 for r,g,b,a in pixels)
 idx=[lookup[(r,g,b)] for r,g,b,a in pixels];assert max(idx)<59
 expected=(304,202) if suffix in ['p1','p13'] else (294,196) if suffix=='p2' else (273,181) if suffix=='c10' else (247,164)
 assert (w,h)==expected
 rows=[''.join(keys[i] for i in idx[y*w:(y+1)*w]) for y in range(h)];key='photo_'+id+'_ai'
 sprites[key]={'w':w,'h':h,'anchor':{'x':0,'y':0},'layer':'replace','frames':[[rle(row) for row in rows]],'anims':{'idle':[0]}}
 assets[id]={'key':key,'path':str(path.resolve()),'w':w,'h':h,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'rgbaSHA256':hashlib.sha256(im.tobytes()).hexdigest(),'opaque':True,'reserved':0}
(p/'assets.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2)+'\n')
data='\n/* TASK736: native 1:1 approved prep pictures, no source art mutation. */\nObject.assign(SPRITES,'+json.dumps(sprites,separators=(',',':'))+');\nvar CREDITS736={assets:'+json.dumps(assets,ensure_ascii=False,separators=(',',':'))+'};\n'
module=data+(p/'credits736.js').read_text()
s=raw.decode();at=s.index('</script>',s.index('<script id="game-code">'));s=s[:at]+module+s[at:]
target=p/'rhythm-test.html';target.write_text(s)
meta={'baseSHA256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'addedKeys':list(sprites),'originalCodePreserved':True,'publicReplaced':False}
(p/'build.json').write_text(json.dumps(meta,indent=2)+'\n');print(meta)
