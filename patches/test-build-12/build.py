from pathlib import Path
from PIL import Image
import json,re,hashlib,itertools
p=Path(__file__).resolve().parent
base=p.parent/'test-build-11/rhythm-test.html';raw=base.read_bytes();assert hashlib.sha256(raw).hexdigest()=='8611330eb88b8a6b0f9267715bbfc9bf1779d407f7f4084d064e59ce5195543d'
# Read-only protected-input guard. No previous evidence is overwritten.
if not (p/'guard-before.json').exists():
 files=[Path('game/index.html'),*Path('game/src').rglob('*'),*Path('docs/구체화').rglob('*'),*p.parent.glob('test-build-*/rhythm-test.html')]
 (p/'guard-before.json').write_text(json.dumps({str(f):hashlib.sha256(f.read_bytes()).hexdigest() for f in files if f.is_file() and p not in f.resolve().parents},ensure_ascii=False,indent=2))
root=Path('docs/visual-reference/aether/gen_v3/ending_aether')
pal=re.findall(r'"(#[0-9a-fA-F]{6})"',Path('game/src/art/palette.js').read_text())[:62]; lookup={tuple(bytes.fromhex(c[1:])):i for i,c in enumerate(pal)}
keys='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';counts="!#$%&'()*+,-/:;<=>?@[]^_`{|}~"
files={'photo_group_perfect_ai':'group_perfect/v2/pixel-1x.png','photo_group_miss_ai':'group_miss/v1/pixel-1x.png','bg_shutter_ai':'shutter/v1/pixel-1x.png','bg_ending_bow_stand_ai':'ending_bow/v1/stand-pixel-1x.png','bg_ending_bow_bow_ai':'ending_bow/v1/bow-pixel-1x.png'}
def rle(row):
 out=''
 for ch,g in itertools.groupby(row):
  n=len(list(g))
  while n:
   q=min(n,len(counts)+1);out+=ch+(counts[q-2] if q>1 else '');n-=q
 return out
sprites={};manifest=[]
for key,f in files.items():
 path=root/f;im=Image.open(path).convert('RGBA');w,h=im.size;pixels=list(im.getdata());assert all(a==255 for r,g,b,a in pixels);idx=[lookup[(r,g,b)] for r,g,b,a in pixels];assert max(idx)<59
 rows=[''.join(keys[i] for i in idx[y*w:(y+1)*w]) for y in range(h)]
 sprites[key]={'w':w,'h':h,'anchor':{'x':0,'y':0},'layer':'replace','frames':[[rle(row) for row in rows]],'anims':{'idle':[0]}}
 manifest.append({'key':key,'path':str(path.resolve()),'w':w,'h':h,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'rgbaSHA256':hashlib.sha256(im.tobytes()).hexdigest(),'opaque':True,'reserved':0})
(p/'assets.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
art=Path('game/src/art/draw.js').read_text()
def function(name,end): return art[art.index('function '+name+'('):art.index(end,art.index('function '+name+'('))].rstrip()
shutter=function('drawShutterR394','/* ---------- 단체사진')
start=shutter.index('  drawClassroomR394(');end=shutter.index('  var step =',start)
shutter=shutter[:start]+'''  _lnR(c,"0",0,0,640,360); drawSprite("bg_shutter_ai",143,62,{frame:0},c);
  var items=[];S=Object.assign({},S,{brackets:[{x:127,y:46,w:386,h:268},{x:135,y:54,w:370,h:252},{x:143,y:62,w:354,h:236},{x:151,y:70,w:338,h:220}]});
'''+shutter[end:]
photo=function('drawGroupPhotoR394','if (typeof module')
photo=photo.replace('P = ART_LAYOUT_R394.photo','P = ENDING732.photoLayout(result)')
photo=photo.replace('  drawClassroomR394(c, ix, iy, I.w, I.h, D.room);\n  var items = artPhotoItemsR394(c, D.items, ix, iy);','  drawSprite(P.key,ix,iy,{frame:0},c);\n  var items = [];')
# preserve confetti timing, palette, clipping, hint plate; replace only staged actors/background.
bow=function('drawEndingBowR382','if (typeof module')
conf=bow[bow.index('  if (ba !== undefined && ba >= 0 && SPRITES.fx_ending_confetti)'):bow.index('  var h = ba === undefined')]
bow='''function drawEndingBowR382(st,beat,ctx){
 var c=_ctx(ctx),E=ART_LAYOUT_ACT4.ending,R=ART_LAYOUT_R382;st=st||{};var ba=st.bowAge;
 _lnR(c,"0",0,0,640,360);drawSprite(ENDING732.bowKey(ba),64,10,{frame:0},c);
'''+conf+''' var h=ba===undefined?drawLabelPlate(200,326,240,26,"tag",c).text:null;
 return {people:[],text:E.bowText,hint:h,links:0,stage:null,dip:0};
}
'''
module='''\n/* TASK732: approved whole-scene art. Original input/timer/focus/credit functions remain untouched. */
Object.assign(SPRITES,'''+json.dumps(sprites,separators=(',',':'))+''');
var ENDING732={assets:'''+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+''',bowKey:function(age){return "bg_ending_bow_"+(age!==undefined&&age>=0&&age<ART_LAYOUT_ACT4.ending.bowBeats?"bow":"stand")+"_ai";},photoLayout:function(result){
 var key=result==="miss"?"photo_group_miss_ai":"photo_group_perfect_ai",s=SPRITES[key],w=s.w,h=s.h,r={x:Math.floor((640-w-16)/2),y:296-h-26,w:w+16,h:h+26};
 return Object.assign({},ART_LAYOUT_R394.photo,{key:key,rect:r,inner:{x:r.x+8,y:r.y+8,w:w,h:h},dateRight:r.x+r.w-10,dateY:r.y+r.h-13,sparkles:[{x:r.x+6,y:r.y+4},{x:r.x+r.w-5,y:r.y+90},{x:r.x+r.w/2-20,y:r.y+r.h-7}]});
}};
'''+shutter+'\n'+photo+'\n'+bow
module+="\n(()=>{const P=RhythmGame.Renderer.prototype,text=P.layoutText;P.layoutText=function(id,value,box,size,extra){if(id==='endingtext'&&this.app?.session?.scene?.part==='bow'||id==='shutter720hint'&&this.app?.session?.scene?.part==='shutter')extra=Object.assign({},extra,{color:PAL('9'),textShadow:'-1px 0 '+PAL('0')+', 1px 0 '+PAL('0')+', 0 -1px '+PAL('0')+', 0 1px '+PAL('0')});return text.call(this,id,value,box,size,extra);};})();\n"
(p/'ending732.js').write_text(module)
s=raw.decode();at=s.index('</script>',s.index('<script id="game-code">'));s=s[:at]+module+s[at:];target=p/'rhythm-test.html';target.write_text(s)
meta={'baseSHA256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'addedKeys':list(sprites),'originalCodePreserved':True,'publicReplaced':False}
(p/'build.json').write_text(json.dumps(meta,indent=2)+'\n');print(meta)
