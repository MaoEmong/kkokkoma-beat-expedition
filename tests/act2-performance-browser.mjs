import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const input=path.resolve(process.env.GAME_HTML||'game/work/act2/final.html'),out=path.resolve(process.env.GAME_VERIFY_DIR||'game/verification/act2/final/performance');
const pages=await(await fetch('http://127.0.0.1:9223/json/list',{signal:AbortSignal.timeout(3000)})).json(),page=pages.find(p=>p.type==='page');assert.ok(page);
const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let serial=0;const pending=new Map(),events=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else events.push(m);};
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' 응답 시간 초과'));},10000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
async function js(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(500);
 const initial=await js('({firstFrameMs:gameApp.firstFrameMs,prepare:gameApp.render.prepareStats[0],hardwareConcurrency:navigator.hardwareConcurrency})');
 const scenes=await js(`(()=>{const a=gameApp,r=a.render,rows=[];a.started=true;a.audio.now=()=>performance.now()/1000;for(const scene of a.data.scenes){const start=performance.now();a.session.enter(scene.id,a.now());a.update();const prepare=r.prepareStats.at(-1),actualBytes=Object.values(_artCache).reduce((n,c)=>n+(c?c.width*c.height*4:0),0);rows.push({requestedSceneId:scene.id,...prepare,enterAndDrawMs:performance.now()-start,actualCanvasRgbaBytes:actualBytes,compositeRgbaBytes:typeof _artAct2SkyCache==='object'?Object.values(_artAct2SkyCache).reduce((sum,c)=>sum+(c?c.width*c.height*4:0),0):0,trackedRgbaBytes:r.sceneCache.rgbaBytes,activeIds:[...r.sceneCache.active]});}return rows;})()`);
 assert.equal(scenes.length,await js('RhythmGame.campaignData().scenes.length'));for(const row of scenes){assert.equal(row.actualCanvasRgbaBytes,row.trackedRgbaBytes,row.sceneId+'의 목록 밖 캐시');assert.equal(row.sceneId,row.requestedSceneId);}
 const frames=[];
 for(const sceneId of ['title','battle_t2','battle_t3','battle_t4','camp_act2']){
  await js(`gameApp.session.enter(${JSON.stringify(sceneId)},gameApp.now());gameApp.update()`);
  const sample=await js(`new Promise(resolve=>{const intervals=[];let start,last;function sample(t){start??=t;if(last!==undefined)intervals.push(t-last);last=t;if(t-start<2000)requestAnimationFrame(sample);else{const sorted=[...intervals].sort((a,b)=>a-b);resolve({durationMs:t-start,frames:intervals.length,p50Ms:sorted[Math.floor(sorted.length*.5)],p95Ms:sorted[Math.floor(sorted.length*.95)],maxMs:Math.max(...intervals),over50ms:intervals.filter(v=>v>50).length});}}requestAnimationFrame(sample);})`);
  frames.push({sceneId,...sample});
 }
 const errors=events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Runtime.consoleAPICalled'&&e.params.type==='error'),external=events.filter(e=>e.method==='Network.requestWillBeSent').map(e=>e.params.request.url).filter(url=>!url.startsWith('file:')||url.includes('/src/'));
 const html=await readFile(input),report={scope:'장면 진입의 실제 Canvas 준비·재사용·해제 및 짧은 렌더 표본. 물리 노트북/모바일/장시간 안정성 결과가 아님.',build:{bytes:html.length,sha256:createHash('sha256').update(html).digest('hex')},browser:await cdp('Browser.getVersion'),initial,scenes,frames,peakCacheRgbaBytes:Math.max(...scenes.map(v=>v.actualCanvasRgbaBytes)),externalRequests:external.length,runtimeErrors:errors.length};
 await mkdir(out,{recursive:true});await writeFile(path.join(out,'results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({장면:scenes.length,첫표시ms:initial.firstFrameMs,최대준비ms:Math.max(...scenes.map(v=>v.elapsedMs)),최대캐시RGBA:report.peakCacheRgbaBytes,프레임:frames,외부요청:external.length,실행오류:errors.length}));assert.equal(errors.length+external.length,0);
}finally{if(process.env.CLOSE_CHROME==='1')await cdp('Browser.close').catch(()=>{});ws.close();}
