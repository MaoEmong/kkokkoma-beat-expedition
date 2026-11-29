import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
const input=path.resolve(process.env.GAME_HTML||'game/index.html');
const html=await readFile(input),source=html.toString().match(/<script id="game-code">([\s\S]*?)<\/script>/)?.[1];
if(!source)throw Error('게임 스크립트가 없습니다');
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(source,b);
const bytes=v=>Buffer.byteLength(JSON.stringify(v),'utf8');
const sprites=Object.fromEntries(Object.entries(b.SPRITES).map(([id,s])=>[id,{encodedJsonBytes:bytes(s),rowUtf8Bytes:s.frames.flat().reduce((n,row)=>n+Buffer.byteLength(row,'utf8'),0),rgbaBytes:s.w*s.h*s.frames.length*4,frames:s.frames.length}]));
function sum(ids){return [...new Set(ids)].reduce((out,id)=>{if(!sprites[id])throw Error('없는 에셋: '+id);for(const key of Object.keys(out))out[key]+=sprites[id][key];return out;},{encodedJsonBytes:0,rowUtf8Bytes:0,rgbaBytes:0,frames:0});}
const manifest=b.ART_SCENES;
const report={input,htmlBytes:html.length,sha256:createHash('sha256').update(html).digest('hex'),logicalSize:b.RhythmGame.logicalSize(),paletteColors:b.PALETTE.length,definitions:{encodedJsonBytes:'JSON.stringify(sprite)의 UTF-8 바이트(소스 공백·변수 선언 제외)',rowUtf8Bytes:'인코딩된 행 문자열의 UTF-8 바이트 합계',rgbaBytes:'폭×높이×프레임×4, 캔버스 한 벌의 최소 화소 버퍼만 계산(실제 힙·GPU·DOM 제외)'},dataJsonBytes:bytes(b.DATA_ACT1),stringsJsonBytes:bytes(b.STRINGS),scoreJsonBytes:bytes(b.AUDIO?.scores||b.scores||{}),spriteTotals:sum(Object.keys(sprites)),scenes:manifest?Object.fromEntries(Object.entries(manifest.scenes).map(([id,ids])=>[id,{ids:[...new Set([...manifest.common,...ids,...(manifest.prefetch?.[id]||[])])],prefetchIds:manifest.prefetch?.[id]||[],...sum([...manifest.common,...ids,...(manifest.prefetch?.[id]||[])])}])):null,sprites};
const out=path.resolve(process.env.GAME_VERIFY_DIR||'game/verification','asset-report.json');await mkdir(path.dirname(out),{recursive:true});await writeFile(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({out,htmlBytes:report.htmlBytes,sha256:report.sha256,scenes:report.scenes?Object.keys(report.scenes).length:0,spriteTotals:report.spriteTotals}));
