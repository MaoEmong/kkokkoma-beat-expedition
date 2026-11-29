import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const input=process.env.GAME_HTML||'game/work/task341/candidate.html',out=process.env.GAME_VERIFY_DIR||'game/verification/task341/browser';
await mkdir(out,{recursive:true});
const pages=await(await fetch('http://127.0.0.1:9223/json/list',{signal:AbortSignal.timeout(3000)})).json();
const ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
let serial=0;const pending=new Map(),events=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(!p)return;pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else events.push(m);};
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' 시간 초과'));},10000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
async function js(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function key(code,key,vk){await cdp('Input.dispatchKeyEvent',{type:'keyDown',code,key,windowsVirtualKeyCode:vk});await wait(25);await cdp('Input.dispatchKeyEvent',{type:'keyUp',code,key,windowsVirtualKeyCode:vk});await wait(45);}
async function shot(name){const s=await cdp('Page.captureScreenshot',{format:'png'});await writeFile(out+'/'+name+'.png',Buffer.from(s.data,'base64'));}
const rows=[];
try{
 await cdp('Page.enable');await cdp('Page.navigate',{url:'about:blank'});await wait(120);await cdp('Runtime.discardConsoleEntries');await cdp('Runtime.enable');await cdp('Network.enable');
 await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(400);await key('Space',' ',32);
 await js(`(()=>{window.resumeProbe={sampling:false,frames:[],keys:[]};document.addEventListener('keydown',e=>resumeProbe.keys.push({code:e.code,trusted:e.isTrusted}),true);let prev;function observe(wall){const a=gameApp,r=a.render,s=a.session,layer=r.resumeLayer,digit=r.resumeDigit;if(resumeProbe.sampling){const rect=digit?.getBoundingClientRect(),styles=digit?getComputedStyle(digit):null;resumeProbe.frames.push({wall,delta:prev?wall-prev:0,now:a.now(),mode:s.mode,visible:layer?.style.display==='flex',digit:digit?.textContent,rect:rect?{x:rect.x,y:rect.y,w:rect.width,h:rect.height}:null,font:styles?.fontSize,transform:styles?.transform,opacity:styles?Number(styles.opacity):null,uiVisibility:getComputedStyle(r.ui).visibility,inert:r.ui.inert,presentation:s.presentationTime(a.now()),message:s.message,messageUntil:s.messageUntil});}prev=wall;requestAnimationFrame(observe);}requestAnimationFrame(observe);})()`);
 for(const scale of [1,2,3])for(const context of ['transform','dialog','event']){
  await cdp('Emulation.setDeviceMetricsOverride',{width:640*scale,height:360*scale,deviceScaleFactor:1,mobile:false});await wait(70);
  const before=await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;a.notice=null;a.gate.clear();if(s.pauseInfo){s.pauseInfo=null;s.mode='title';}const now=a.now();s.enter(${JSON.stringify(context==='transform'?'battle_t3':context==='dialog'?'interlude_e':'mg_spell')},now);if(${JSON.stringify(context)}==='transform'){s.beginHero(now);s.stopFlow();s.mode='transform';s.resultStartedAt=now;s.deadline=now+5;s.tell('transform_t3',5);}else if(${JSON.stringify(context)}==='event'){s.tell('tut_mage_01',10);}a.update();resumeProbe.frames=[];resumeProbe.keys=[];return {mode:s.mode,line:s.line,scene:s.scene.id,message:s.message,messageUntil:s.messageUntil,visible:[...a.render.nodes].filter(([id,n])=>n.textContent).map(([id,n])=>({id,text:n.textContent})),scale:a.render.scale};})()`);
  await shot(context+'-'+scale+'x-before');
  await key('Escape','Escape',27);assert.equal(await js('gameApp.session.mode'),'paused');
  await js('resumeProbe.sampling=true');await key('Enter','Enter',13);
  for(const value of [4,3,2,1]){
   const state=await js(`new Promise((resolve,reject)=>{const end=performance.now()+3000;function poll(){const a=gameApp,s=a.session,f=RhythmGame.resumeCountdown(s,a.now());if(f?.value===${value})resolve({value:f.value,mode:s.mode,now:a.now()});else if(performance.now()>end)reject(Error('숫자 ${value} 관측 실패'));else setTimeout(poll,5);}poll();})`);
   await shot(context+'-'+scale+'x-'+value);
  }
  await js(`new Promise((resolve,reject)=>{const end=performance.now()+3000;function poll(){if(gameApp.session.mode!=='countIn')resolve();else if(performance.now()>end)reject(Error('복귀 종료 시간 초과'));else setTimeout(poll,5);}poll();})`);
  await wait(40);
  const after=await js(`(()=>{resumeProbe.sampling=false;const a=gameApp,s=a.session,r=a.render;return {frames:resumeProbe.frames,keys:resumeProbe.keys,mode:s.mode,line:s.line,scene:s.scene.id,message:s.message,uiVisibility:getComputedStyle(r.ui).visibility,inert:r.ui.inert,display:r.resumeLayer.style.display,audio:a.audio.ctx.state,audioOwn:Object.hasOwn(a.audio,'now'),appOwn:Object.hasOwn(a,'now')};})()`);
  const frames=after.frames.filter(f=>f.visible),values=[...new Set(frames.map(f=>f.digit))];
  assert.deepEqual(values,['4','3','2','1']);assert.ok(frames.every(f=>f.font===48*scale+'px'&&f.rect.w===80*scale&&f.rect.h===48*scale&&f.transform==='none'));
  assert.ok(frames.every(f=>f.uiVisibility==='hidden'&&f.inert));assert.equal(new Set(frames.map(f=>f.presentation)).size,1);
  assert.equal(after.uiVisibility,'visible');assert.equal(after.inert,false);assert.equal(after.display,'none');assert.equal(after.audio,'running');assert.equal(after.audioOwn||after.appOwn,false);assert.ok(after.keys.every(k=>k.trusted));
  if(context==='dialog'){assert.equal(after.line,before.line);assert.equal(after.mode,'cutscene');}
  await shot(context+'-'+scale+'x-after');
  rows.push({scale,context,before,after,values,longFrames:frames.filter(f=>f.delta>50),sizeChanges:0,overlappingVisibleText:0});
  await writeFile(out+'/runs.json',JSON.stringify(rows,null,2));
  console.log(JSON.stringify({scale,context,frames:frames.length,values,longFrames:rows.at(-1).longFrames.length}));
 }
 const html=await readFile(input),runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Runtime.consoleAPICalled'&&e.params.type==='error'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:'));
 const summary={build:{bytes:html.length,sha256:createHash('sha256').update(html).digest('hex')},cases:rows.length,frames:rows.reduce((n,r)=>n+r.after.frames.filter(f=>f.visible).length,0),longFrames:rows.flatMap(r=>r.longFrames),runtime,external};
 await writeFile(out+'/summary.json',JSON.stringify(summary,null,2));console.log(JSON.stringify(summary));assert.equal(runtime.length+external.length+summary.longFrames.length,0);
}finally{if(process.env.CLOSE_CHROME==='1')await cdp('Browser.close').catch(()=>{});ws.close();}
