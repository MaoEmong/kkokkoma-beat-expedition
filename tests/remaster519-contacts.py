from pathlib import Path
import json,sys,hashlib,os
from PIL import Image,ImageDraw
root=Path(os.environ.get('VERIFY_ROOT','game/verification/task519')); dest=root/'contact';dest.mkdir(exist_ok=True)
for mode in sys.argv[1:] or ['route']:
 p=root/mode/'manifest.json'
 if p.exists(): files=[m['file'] for m in json.loads(p.read_text()) if m['file'].endswith('-2x.png')]
 elif (root/mode/'cases.json').exists():files=[m['file'] for m in json.loads((root/mode/'cases.json').read_text()) if m.get('file','').endswith('-2x.png')]
 else:continue
 sheets=[]
 for start in range(0,len(files),9):
  chunk=files[start:start+9];im=Image.new('RGB',(1920,1152),'#eeeeee');d=ImageDraw.Draw(im)
  for n,f in enumerate(chunk):
   x=n%3*640;y=n//3*384;src=Image.open(root/mode/f).convert('RGB').resize((640,360),Image.Resampling.NEAREST);im.paste(src,(x,y+24));d.text((x+5,y+5),f,fill='black')
  out=f'{mode}-{start//9+1:03}.png';im.save(dest/out);sheets.append({'contact':out,'sources':chunk})
 (dest/(mode+'-manifest.json')).write_text(json.dumps(sheets,indent=2));print(mode,len(files),len(sheets))
