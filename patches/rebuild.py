"""보존 소스에서 역사별 패치를 재생해 마지막 플레이 파일의 바이트를 검증한다."""
from pathlib import Path
import argparse,hashlib,json,subprocess,zlib
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--out',type=Path,default=root/'.build');args=parser.parse_args();out=args.out.resolve();out.mkdir(parents=True,exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
load=lambda p:json.loads(p.read_text(encoding='utf8'))
def apply(base,meta):
 assert sha(base)==meta['baseSHA256'],'기준 SHA 불일치'
 text=base.decode('utf8');parts=[]
 for op in meta['operations']:
  if 'copy'in op:a,b=op['copy'];parts.append(text[a:b])
  else:
   raw=zlib.decompress(bytes.fromhex(op['insertZlibHex']));assert sha(raw)==op['decodedSHA256'] and len(raw)==op['decodedBytes'];parts.append(raw.decode('utf8'))
 result=''.join(parts).encode('utf8');assert sha(result)==meta['sha256'] and len(result)==meta['bytes'],'재현 결과 SHA/크기 불일치';return result
source=out/'source-baseline.html';subprocess.run(['node',str(root/'build.mjs'),'--out',str(source)],check=True,cwd=root)
sequence=load(root/'patches/sequence.json');base=source.read_bytes();assert sha(base)==sequence['sourceBaselineSHA256']
bootstrap=apply(base,load(root/'patches/bootstrap/build.json'));known={sha(bootstrap):bootstrap};rows=[]
for row in sequence['stages']:
 meta=load(root/'patches'/row['name']/'build.json');built=apply(known[row['baseSHA256']],meta['exportReplay']);known[sha(built)]=built;folder=out/row['name'];folder.mkdir(exist_ok=True);(folder/'rhythm-test.html').write_bytes(built);rows.append({'name':row['name'],'sha256':sha(built),'bytes':len(built)});print(row['name'],sha(built),len(built))
final=out/sequence['target']/'rhythm-test.html';assert b'/'+b'Users/' not in final.read_bytes();assert final.read_bytes()==(root/'play/index.html').read_bytes()
(out/'rebuild-report.json').write_text(json.dumps({'stages':rows,'matchesPlay':True,'playPending':False,'scope':'official test-build-15b after relative-path historical snapshots'},indent=2)+'\n');print('공식 판15b 재현 및 play/index.html 바이트 완전 일치')
