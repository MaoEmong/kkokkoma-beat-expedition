from pathlib import Path
import json,hashlib,re,unicodedata,urllib.parse
p=Path(__file__).resolve().parent;project=p.parents[2];base=p.parent/'test-build-15/rhythm-test.html';raw=base.read_bytes();sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(raw)=='494dcee48641bae6218ec1c4185c5f58efb092b0fb23d65f0c202d22ada40bc3'
root=unicodedata.normalize('NFC',str(project))
def relative(value):
 for _ in range(3):
  decoded=urllib.parse.unquote(value)
  if decoded==value:break
  value=decoded
 if value.lower().startswith('file:'):value=urllib.parse.urlsplit(value).path
 value=unicodedata.normalize('NFC',value)
 assert value.startswith(root+'/'),'프로젝트 밖 경로는 자동 변경하지 않음'
 return value[len(root)+1:]
# All supported spellings must map to the same metadata path.
example='docs/visual-reference/sample/pixel-1x.png';cases=[]
for form in ['NFC','NFD']:
 absolute=unicodedata.normalize(form,str(project))+'/'+example
 for value in [absolute,urllib.parse.quote(absolute,safe=''), 'file://'+urllib.parse.quote(absolute),json.loads(json.dumps(absolute,ensure_ascii=True))]:
  assert relative(value)==example;cases.append(form)
text=raw.decode();changes=[]
for m in re.finditer(r'"(?:[^"\\]|\\.)*"',text):
 try:value=json.loads(m[0])
 except ValueError:continue
 decoded=urllib.parse.unquote(value)
 if any(q in decoded for q in [('/'+'Users/'),'hj'+'kim','Desk'+'top'])or decoded.lower().startswith('file:'):
  target=relative(value);changes.append((m.start(),m.end(),json.dumps(target,ensure_ascii=True)))
assert len(changes)==49
for start,end,new in reversed(changes):text=text[:start]+new+text[end:]
for marker in [('/'+'Users/'),'hj'+'kim','Desk'+'top','file'+':/'+ '/']:assert marker not in text
result=text.encode();(p/'rhythm-test.html').write_bytes(result)
meta={'baseSHA256':sha(raw),'sha256':sha(result),'bytes':len(result),'changedMetadataStrings':len(changes),'normalizationCases':len(cases),'publicReplaced':False,'runtimeModuleAdded':False,'mode':'JSON metadata literals only, project-relative docs paths'};(p/'build.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n');print(json.dumps(meta,ensure_ascii=False))
