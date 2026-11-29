// 같은 바이트로 검증된 작업본을 공개 경로에서 열고, 마지막에 전용 Chrome을 닫는다.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const input=path.resolve('game/index.html'),out=path.resolve(process.env.GAME_VERIFY_DIR||'game/verification/gate-b-final/release');
const bytes=await readFile(input),candidate=await readFile(process.env.GAME_CANDIDATE||'game/work/gate-b-final.html');assert.ok(bytes.equals(candidate),'검증한 작업본과 공개본이 같아야 한다');
const pages=await(await fetch('http://127.0.0.1:9223/json/list',{signal:AbortSignal.timeout(3000)})).json();
const page=pages.find(p=>p.type==='page');assert.ok(page);const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
let serial=0;const pending=new Map(),events=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else events.push(m);};
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' 응답 시간 초과'));},10000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
async function js(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(500);
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',code:'Space',key:' ',windowsVirtualKeyCode:32});await cdp('Input.dispatchKeyEvent',{type:'keyUp',code:'Space',key:' ',windowsVirtualKeyCode:32});
 // BGM은 다음 마디 경계에서 시작하므로 0.8초 고정 대기는 충분하지 않다.
 const deadline=Date.now()+5000;while(Date.now()<deadline){if(await js('gameApp.audio.stats.bgmScheduled>0'))break;await wait(100);}
 const state=await js('({scene:gameApp.session.scene.id,release:GAME_RELEASE,audioNamespace:globalThis.AUDIO?"AUDIO":"global",synths:Object.keys(globalThis.AUDIO?.synth||globalThis.synth||{}).length,tracks:Object.keys(AUDIO.scores),bpm:DATA_ACT1.tempo.bpm,logical:ART_LAYOUT.logical,palette:PALETTE.length,sprites:Object.keys(SPRITES).length,ctx:gameApp.audio.ctx.state,bgmScheduled:gameApp.audio.stats.bgmScheduled,forbidden:RhythmGame.auditStrings(STRINGS,RhythmGame.templateSamples(DATA_ACT1,STRINGS),STRING_POLICY).length})');
 assert.equal(state.scene,'title');if(process.env.GAME_EXPECT_RELEASE)assert.equal(state.release,Number(process.env.GAME_EXPECT_RELEASE));assert.equal(state.bpm,110);assert.deepEqual(state.logical,{w:640,h:360});assert.equal(state.palette,62);assert.equal(state.sprites,39);assert.equal(state.ctx,'running');assert.ok(state.bgmScheduled>0);assert.equal(state.forbidden,0);
 const external=events.filter(e=>e.method==='Network.requestWillBeSent').map(e=>e.params.request.url).filter(url=>!url.startsWith('file:')||url.includes('/src/'));
 const errors=events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Runtime.consoleAPICalled'&&e.params.type==='error');assert.equal(external.length+errors.length,0);
 await mkdir(out,{recursive:true});const shot=await cdp('Page.captureScreenshot',{format:'png'});await writeFile(path.join(out,'title.png'),Buffer.from(shot.data,'base64'));
 const result={file:input,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),identicalToTestedCandidate:true,state,externalRequests:external.length,runtimeErrors:errors.length};await writeFile(path.join(out,'results.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
}finally{await cdp('Browser.close').catch(()=>{});ws.close();}
