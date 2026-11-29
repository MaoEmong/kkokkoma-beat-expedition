import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {inspectDomLabelPanel,collectWorldLabelSamples} from './dom-label-panels.mjs';
const input=path.resolve(process.env.GAME_HTML||'game/work/label-rehearsal.html'),out=path.resolve(process.env.GAME_VERIFY_DIR||'game/verification/label-rehearsal/plates');
const pages=await(await fetch('http://127.0.0.1:9223/json/list',{signal:AbortSignal.timeout(3000)})).json(),page=pages.find(p=>p.type==='page');assert.ok(page);
const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let serial=0;const pending=new Map(),events=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else events.push(m);};
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' 응답 시간 초과'));},10000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
async function js(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
await mkdir(out,{recursive:true});
async function capture(name){const data=await cdp('Page.captureScreenshot',{format:'png'});await writeFile(path.join(out,name+'.png'),Buffer.from(data.data,'base64'));}
const setupBattle=`(()=>{const a=gameApp;a.overlay=null;a.notice=null;a.session.enter('battle_t1',10);if(GAME_RELEASE>=2)a.session.startFlow(10);else a.session.startInput('hero',a.session.cfg().phases[0].heroPatternIds[0],10);a.resetMenu();a.update();})()`;
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(500);
 await js('gameApp.frame=()=>{};gameApp.started=true;gameApp.audio.now=()=>10;gameApp.audio.running=true;gameApp.render.resize()');
 await js(`window.inspectDomLabelPanel=${inspectDomLabelPanel.toString()};window.collectWorldLabelSamples=${collectWorldLabelSamples.toString()}`);
 assert.deepEqual(await js('(()=>{const p=ART_LAYOUT.plates.turnLabel;return {x:p.x,y:p.y,w:p.w,h:p.h};})()'),{x:336,y:82,w:212,h:22});
 const labels=await js('collectWorldLabelSamples()'),overflow=labels.filter(v=>v.overflowWidth||v.overflowHeight),missing=[];assert.ok(labels.length>=70,'전체 장면과 양 단계의 라벨 문맥을 측정');
 for(const id of ['heading','message','enemy','progress','campcount','pausebutton','pausecaption'])if(!labels.some(v=>v.nodeId===id))missing.push(id);
 const pixelErrors=labels.filter(v=>JSON.stringify(v.paperPixel)!=='[240,224,195,255]'||JSON.stringify(v.edgePixel)!=='[30,26,46,255]'||!v.inside||v.opacity!==1||v.nodeId!=='pausebutton'&&v.contrast<4.5);
 await js(setupBattle);await capture('battle');
 await js('if(GAME_RELEASE<2)gameApp.session.startInput("enemy",gameApp.session.cfg().phases[0].enemyPatternIds[0],10);gameApp.update()');await capture('battle-defend');await js(setupBattle);
 let point=await js('(()=>{const r=gameApp.render.nodes.get("pausebutton").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()');
 await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',...point});await js('gameApp.update()');const hover=await js('gameApp.render.nodes.get("pausebutton").dataset.pauseState');assert.equal(hover,'hover');await capture('button-hover');
 await cdp('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});await js('gameApp.update()');const pressed=await js('gameApp.render.nodes.get("pausebutton").dataset.pauseState');assert.equal(pressed,'pressed');await capture('button-pressed');
 await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});assert.equal(await js('gameApp.session.mode'),'paused');
 await js(setupBattle);await js('window.pauseCalls=0;window.pauseOriginal=gameApp.pause;gameApp.pause=function(){pauseCalls++;return pauseOriginal.call(this)};gameApp.render.nodes.get("pausebutton").focus();gameApp.update()');
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',code:'Space',key:' ',windowsVirtualKeyCode:32});await js('gameApp.update()');const keyboardPressed=await js('gameApp.render.nodes.get("pausebutton").dataset.pauseState');assert.equal(keyboardPressed,'pressed');assert.equal(await js('gameApp.session.mode'),'input');await capture('button-keyboard-pressed');
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',code:'Space',key:' ',windowsVirtualKeyCode:32,autoRepeat:true});assert.equal(await js('pauseCalls'),0);
 await cdp('Input.dispatchKeyEvent',{type:'keyUp',code:'Space',key:' ',windowsVirtualKeyCode:32});assert.equal(await js('pauseCalls'),1);assert.equal(await js('gameApp.session.mode'),'paused');
 await js(setupBattle);await js('pauseCalls=0;gameApp.render.nodes.get("pausebutton").focus()');await cdp('Input.dispatchKeyEvent',{type:'keyDown',code:'Space',key:' ',windowsVirtualKeyCode:32});await js('gameApp.render.nodes.get("pausebutton").blur()');await cdp('Input.dispatchKeyEvent',{type:'keyUp',code:'Space',key:' ',windowsVirtualKeyCode:32});assert.equal(await js('pauseCalls'),0);assert.equal(await js('gameApp.session.mode'),'input');await js('gameApp.pause=pauseOriginal');
 await js('gameApp.overlay=null;gameApp.session.enter("camp_act1",10);gameApp.resetMenu();gameApp.update()');assert.equal(await js('gameApp.render.nodes.get("heading").textContent'),await js('STRINGS.camp_name'));await capture('camp');
 const pauseHidden=await js(`(()=>{const a=gameApp,r=a.render,old=drawPauseButton;let draws=0;const rows=[];drawPauseButton=(...args)=>{draws++;return old(...args);};try{for(const sceneId of ['battle_t1','camp_act1']){a.overlay=null;a.session.enter(sceneId,10);a.resetMenu();a.update();if(!r.nodes.has('pausebutton'))throw Error(sceneId+' 일반 장면 버튼 누락');a.pause();for(const overlay of ['settings','records']){a.openMenu(overlay);draws=0;a.update();rows.push({sceneId,overlay,menu:a.menuId(),dom:r.nodes.has('pausebutton'),caption:r.nodes.has('pausecaption'),surface:r.labelSurfaces.has('pausebutton'),draws});}}return rows;}finally{drawPauseButton=old;}})()`);
 for(const row of pauseHidden){assert.equal(row.dom,false,'창에서 버튼 DOM 숨김');assert.equal(row.caption,false,'창에서 버튼 설명 숨김');assert.equal(row.surface,false,'창에서 버튼 판 없음');assert.equal(row.draws,0,'창 뒤 Canvas 버튼도 그리지 않음');}
 assert.equal(pauseHidden.length,4);
 await capture('record-no-pause');await js('gameApp.openMenu("settings");gameApp.update()');await capture('settings-no-pause');
 await js('gameApp.overlay=null;gameApp.session.enter("camp_act1",10);gameApp.resetMenu();gameApp.update()');assert.equal(await js('gameApp.render.nodes.has("pausebutton")'),true,'창을 닫으면 원래 장면 버튼 복원');
 const requests=events.filter(e=>e.method==='Network.requestWillBeSent').map(e=>e.params.request.url),external=requests.filter(url=>!url.startsWith('file:')||url.includes('/src/')),errors=events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Runtime.consoleAPICalled'&&e.params.type==='error');
 const html=await readFile(input),report={scope:process.env.GAME_VERIFY_SCOPE||'라벨 전용 실제 화소·버튼 회귀',build:{bytes:html.length,sha256:createHash('sha256').update(html).digest('hex')},browser:await cdp('Browser.getVersion'),labels,overflow,missing,pixelErrors,pauseHidden,button:{hover,pressed,keyboardPressed,keyboardOnce:true,blurCancelled:true},externalRequests:external.length,runtimeErrors:errors.length};
 await writeFile(path.join(out,'results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({라벨:labels.length,설정기록버튼숨김:pauseHidden.length,넘침:overflow.map(v=>({문맥:v.context,문구:v.text})),누락:missing,화소오류:pixelErrors.length,버튼:report.button,외부요청:external.length,실행오류:errors.length}));
 assert.equal(missing.length+pixelErrors.length+external.length+errors.length,0);assert.equal(overflow.length,0,'라벨 문구 넘침');
}finally{if(process.env.CLOSE_CHROME==='1')await cdp('Browser.close').catch(()=>{});ws.close();}
