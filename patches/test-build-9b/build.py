from pathlib import Path
from PIL import Image
import json,hashlib,re
p=Path(__file__).resolve().parent;root=p.parents[2];base=p.parent/'test-build-9/rhythm-test.html';raw=base.read_bytes();assert hashlib.sha256(raw).hexdigest()=='ec113bfa2830ea210473c04bfbf94d4ccf8486d0b6ec063d84e60897b41f76f5'
# 승인 팔레트의 정확한 RGB만 인코딩. 보간/축소/그림 수정 없음.
palette=re.findall(r'"(#[0-9a-fA-F]{6})"', (root/'game/src/art/palette.js').read_text())[:62];assert len(palette)==62
colors={tuple(bytes.fromhex(c[1:])):i for i,c in enumerate(palette)};alphabet='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';old=json.loads((p.parent/'test-build-3/base-sprites.json').read_text())['portrait_boss'];assets={};meta=[]
for key,version in [('portrait_boss','v2'),('portrait_boss_smile','v1')]:
 src=root/f'docs/visual-reference/aether/gen_v3/portraits_aether/{key}/{version}/pixel-1x.png';im=Image.open(src).convert('RGBA');assert im.size==(56,56);rows=[];used=set()
 for y in range(im.height):
  row=''
  for x in range(im.width):
   r,g,b,a=im.getpixel((x,y));assert a in (0,255)
   if not a:row+='.';continue
   idx=colors[(r,g,b)];assert idx<59;used.add(idx);row+=alphabet[idx]
  rows.append(row)
 assets[key]={**old,'frames':[rows for _ in old['frames']]}
 meta.append({'key':key,'path':str(src),'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'w':56,'h':56,'slots':len(old['frames']),'usedIndices':sorted(used)})
module=(p.parent/'test-build-8b/portrait723.js').read_text().replace('판8b 전용','판9b 전용').replace('"a4_z_03":"portrait_boss"','"a4_z_03":"portrait_boss_smile"');(p/'portrait723.js').write_text(module)
patch='\n// TASK724 승인 회색 머리/미소 초상. 원본 PNG 1:1.\nObject.assign(SPRITES,'+json.dumps(assets,separators=(',',':'))+');\nartReleaseSprites(["portrait_boss","portrait_boss_smile"]);\n'+module+'\n'+(p/'cards726.js').read_text()+'\n'
s=raw.decode();at=s.index('</script>',s.index('<script id="game-code">'));s=s[:at]+patch+s[at:];target=p/'rhythm-test.html';target.write_text(s)
(p/'asset-manifest.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n');b={'baseSHA256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'publicReplaced':False};(p/'build.json').write_text(json.dumps(b,indent=2)+'\n');print(b)
