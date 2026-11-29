import {readFile,writeFile,readdir,mkdir,rename} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const root=path.dirname(fileURLToPath(import.meta.url));
const args={};for(let i=2;i<process.argv.length;i+=2){const key=process.argv[i];if(!['--out','--data-dir','--art-dir','--audio-dir','--tempo','--require-palette','--handoff'].includes(key)||!process.argv[i+1])throw Error('빌드 인자 오류: '+key);args[key]=process.argv[i+1];}
const output=path.resolve(args['--out']||path.join(root,'index.html'));
if(args['--tempo']&&output===path.join(root,'index.html'))throw Error('공개 HTML에는 시험용 tempo 재정의를 적용할 수 없습니다');
async function files(dir){return (await readdir(dir)).filter(x=>x.endsWith('.js')).sort().map(x=>path.join(dir,x));}
const art=await files(path.resolve(args['--art-dir']||path.join(root,'src/art'))),rank=x=>{const i=['palette.js','sprites.js','draw.js'].indexOf(path.basename(x));return i<0?3:i;};art.sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b));
const before=[...await files(path.resolve(args['--data-dir']||path.join(root,'src/data'))),...art,...await files(path.resolve(args['--audio-dir']||path.join(root,'src/audio')))];
const after=await files(path.join(root,'src/core'));
let override='';if(args['--tempo']){const bpm=Number(args['--tempo']);if(!Number.isFinite(bpm)||bpm<=0)throw Error('tempo 인자 오류');override='\nDATA_ACT1.tempo.bpm='+bpm+';\n';}
const source=((await Promise.all(before.map(f=>readFile(f,'utf8')))).join('\n;\n')+override+'\n;\n'+(await Promise.all(after.map(f=>readFile(f,'utf8')))).join('\n;\n')).replace(/<\/script/gi,'<\\/script');
const sandbox={console,structuredClone};sandbox.globalThis=sandbox;vm.createContext(sandbox);vm.runInContext(source,sandbox);
if(sandbox.DATA_ACT2&&output===path.join(root,'index.html')&&!args['--handoff'])throw Error('2막 공개는 아트/사운드 동결 SHA 인계표(--handoff)가 필요합니다');
if(args['--handoff']){const handoff=JSON.parse(await readFile(args['--handoff'],'utf8'));if(![319,331,346,357,363,383,403].includes(handoff.taskId)||handoff.frozen!==true||sandbox.ACT2_PLACEHOLDER_ASSETS)throw Error('2막 동결 인계표 또는 임시 에셋 오류');for(const [kind,list]of [['art',art],['audio',before.filter(f=>path.dirname(f)===path.resolve(args['--audio-dir']||path.join(root,'src/audio')))]])for(const file of list){const sha=createHash('sha256').update(await readFile(file)).digest('hex');if(handoff[kind]?.[path.basename(file)]!==sha)throw Error('동결 SHA 불일치: '+kind+'/'+path.basename(file));}}
if(args['--require-palette']&&sandbox.PALETTE.length!==Number(args['--require-palette']))throw Error('팔레트 묶음 불일치');
if(sandbox.RhythmGame?.auditStrings){const found=sandbox.RhythmGame.auditStrings(sandbox.STRINGS,sandbox.RhythmGame.templateSamples(sandbox.RhythmGame.campaignData(),sandbox.STRINGS),sandbox.STRING_POLICY);if(found.length)throw Error('화면 문구 검사 실패: '+JSON.stringify(found));}
if(sandbox.RhythmGame?.validateSprites){const found=sandbox.RhythmGame.validateSprites(sandbox.SPRITES,sandbox.PALETTE);if(found.length)throw Error('그림 형식 검사 실패: '+JSON.stringify(found));}
if(sandbox.RhythmGame?.validateScores){const found=sandbox.RhythmGame.validateCampaignScores(sandbox.AUDIO?.scores||sandbox.scores,sandbox.RhythmGame.campaignData());if(found.length)throw Error('악보 검사 실패: '+JSON.stringify(found));}
if(sandbox.ART_SCENES){const found=sandbox.RhythmGame.validateSceneAssets(sandbox.ART_SCENES,sandbox.SPRITES,[...sandbox.DATA_ACT1.scenes,...(sandbox.DATA_ACT2?.scenes||[]),...(sandbox.DATA_ACT3?.scenes||[]),...(sandbox.DATA_ACT4?.scenes||[])],sandbox.RhythmGame.campaignData().enemies);if(found.length)throw Error('장면 에셋 검사 실패: '+JSON.stringify(found));}
const template=await readFile(path.join(root,'src/core/shell.html'),'utf8');
if(sandbox.RhythmGame?.validateStatusNotes){const found=sandbox.RhythmGame.validateStatusNotes(sandbox.RhythmGame.campaignData());if(found.length)throw Error('상태 노트 검사 실패: '+JSON.stringify(found));}
await mkdir(path.dirname(output),{recursive:true});await writeFile(output+'.tmp',template.replace('<!-- GAME -->',`<script id="game-code">\n${source}\n</script>`));await rename(output+'.tmp',output);
console.log(`빌드 완료: ${path.relative(process.cwd(),output)} (${Buffer.byteLength(source)}바이트 스크립트, ${before.length+after.length}개 원본)`);
