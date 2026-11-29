from pathlib import Path
import hashlib,json
out=Path(__file__).resolve().parent
base=(out/'before-failure-audit.html').read_bytes()
assert hashlib.sha256(base).hexdigest()=='3dd83915c2dd98992d9dfad0476e8b28bb0b7ed153f7843184c2630d22496a41'
text=base.decode();start=text.index('<script id="game-code">');end=text.index('</script>',start)
patches=[out/'fix705.js']
if (out/'curtain705-approved.js').exists():patches.append(out/'curtain705-approved.js')
text=text[:end]+'\n'+'\n'.join(p.read_text() for p in patches)+'\n'+text[end:]
target=out/'rhythm-test.html';target.write_text(text)
(out/'build.json').write_text(json.dumps({'baseSHA256':hashlib.sha256(base).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'patches':[str(p) for p in patches],'publicReplaced':False},ensure_ascii=False,indent=2))
print((out/'build.json').read_text())
