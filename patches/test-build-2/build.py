from pathlib import Path
import hashlib,json
from PIL import Image
out=Path(__file__).resolve().parent
base=(out/'base679.html').read_bytes()
assert hashlib.sha256(base).hexdigest()=='3dd83915c2dd98992d9dfad0476e8b28bb0b7ed153f7843184c2630d22496a41'
text=base.decode();start=text.index('<script id="game-code">');end=text.index('</script>',start)
root=out.parents[2]
palette=json.loads((root/'game/work/task656/palette.json').read_text())
colors=[tuple(bytes.fromhex(c[1:])) for c in palette]
alphabet='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
icons=['equip_helmet_new','equip_armor_new','equip_shield_new','equip_sword_new'];specs={};sources=[]
for key in icons:
    f=root/'docs/visual-reference/aether/gen_v3/equip_icons'/key/'pixel-1x.png'
    im=Image.open(f).convert('RGBA');assert im.size==(32,32)
    rows=[]
    for y in range(32):
        row=''
        for x in range(32):
            r,g,b,a=im.getpixel((x,y));assert a in (0,255)
            n=colors.index((r,g,b)) if a else -1;assert n<59
            row+='.' if n<0 else alphabet[n]
        rows.append(row)
    specs[key]=dict(w=32,h=32,anchor=dict(x=16,y=16),frames=[rows],anims=dict(idle=[0]))
    sources.append(dict(key=key,path=str(f),sha256=hashlib.sha256(f.read_bytes()).hexdigest()))
equipment=';Object.assign(SPRITES,'+json.dumps(specs,separators=(',',':'))+');\n'
equipment+='globalThis.PREVIEW705_EQUIP={ids:'+json.dumps(icons)+',draws:[],draw(c,index,x,y,scale,dim){const id=this.ids[index],t=PREVIEW660.rasterSprite(id,"idle",{angle:0,scale,sy:1,stage:1,alpha:dim?.35:1,flip:false,tint:false,flash:false});c.save();c.imageSmoothingEnabled=false;c.drawImage(t.cv,Math.round(x)-t.anchor,Math.round(y)-t.anchor);c.restore();this.draws.push({id,index,x,y,scale,dim});if(this.draws.length>64)this.draws.shift();return true;}};\nPREVIEW679.icons="four approved pixel icons";\n'
(out/'equipment705.js').write_text(equipment)
(out/'equipment-manifest.json').write_text(json.dumps(sources,ensure_ascii=False,indent=2))
needle='function icon(c,index,x,y,scale=1,dim=false){'
assert text.count(needle)==1
text=text.replace(needle,needle+'if(globalThis.PREVIEW705_EQUIP)return PREVIEW705_EQUIP.draw(c,index,x,y,scale,dim);')
# Replacement length changes the position of the closing script tag.
end=text.index('</script>',start)
patches=[out/'fix705.js']
if (out/'curtain705-approved.js').exists():patches.append(out/'curtain705-approved.js')
patches.append(out/'equipment705.js')
text=text[:end]+'\n'+'\n'.join(p.read_text() for p in patches)+'\n'+text[end:]
target=out/'rhythm-test.html';target.write_text(text)
(out/'build.json').write_text(json.dumps({'baseSHA256':hashlib.sha256(base).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'patches':[str(p) for p in patches],'publicReplaced':False},ensure_ascii=False,indent=2))
print((out/'build.json').read_text())
