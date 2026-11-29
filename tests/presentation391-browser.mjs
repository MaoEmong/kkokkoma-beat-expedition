// Fixture로 장면만 선택한다. AudioContext·rAF·장면 진행·Esc/Enter는 실제 시간/키다.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const input=process.env.GAME_HTML||'game/work/task391/candidate.html',out=process.env.GAME_VERIFY_DIR||'game/verification/task391/browser',baseline=process.env.BASELINE==='1';
await mkdir(out,{recursive:true});
const port=9231,profile='/private/tmp/rhythm-task391-chrome',wait=ms=>new Promise(r=>setTimeout(r,ms));
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--mute-audio','--remote-debugging-port='+port,'--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore'});
await writeFile(out+'/process.json',JSON.stringify({pid:chrome.pid,port,profile,mute:true}));
let ws,cdp,serial=0;const pending=new Map(),events=[],shots=[],resumes=[],transitions=[];
async function js(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
async function key(code='Space'){const k=code==='Space'?' ':code;await cdp('Input.dispatchKeyEvent',{type:'keyDown',code,key:k,windowsVirtualKeyCode:code==='Escape'?27:code==='Enter'?13:32});await wait(18);await cdp('Input.dispatchKeyEvent',{type:'keyUp',code,key:k,windowsVirtualKeyCode:code==='Escape'?27:code==='Enter'?13:32});}
async function until(expr,ms=12000){const end=Date.now()+ms;while(Date.now()<end){if(await js(expr))return;await wait(8);}throw Error('대기 초과: '+expr);}
async function shot(name){const result=await cdp('Page.captureScreenshot',{format:'png'}),file=name+'.png';await writeFile(out+'/'+file,Buffer.from(result.data,'base64'));shots.push(file);}
async function setup(id,extra=''){await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;a.resetMenu();s.pauseInfo=null;s.enter(${JSON.stringify(id)},a.now());${extra};a.render.draw();})()`);}
async function reachInput(id){await setup(id);const end=Date.now()+18000;while(Date.now()<end){const s=await js('({mode:gameApp.session.mode,now:gameApp.now(),ready:gameApp.session.caption?.readyAt})');if(s.mode==='input')return;if(s.mode==='caption'&&s.now>=s.ready+.02)await key();await wait(12);}throw Error(id+' 입력 미진입');}
async function resumeCase(id,scale,kind='input',postTransform=false){
 await cdp('Emulation.setDeviceMetricsOverride',{width:640*scale,height:360*scale,deviceScaleFactor:1,mobile:false});
 if(postTransform){await setup(id,"s.stopFlow();s.mode='transform';s.battle.phase=1;s.resultStartedAt=a.now();s.deadline=a.now()+.15");await until("gameApp.session.mode==='input'");}
 else if(kind==='input')await reachInput(id);else await setup(id,kind==='transform'?"s.stopFlow();s.mode='transform';s.battle.phase=1;s.resultStartedAt=a.now();s.deadline=a.now()+5;s.tell('transform_t3',5)":'');
 const name=id+'-'+kind+'-'+scale+'x';await shot(name+'-before');
 await key('Escape');await until("gameApp.session.mode==='paused'");await key('Enter');
 if(kind!=='input'){
  await until("gameApp.session.mode!=='paused'");const r=await js("({mode:gameApp.session.mode,frame:RhythmGame.resumeCountdown(gameApp.session,gameApp.now()),display:gameApp.render.resumeLayer?.style.display})");assert.equal(r.frame,null);await shot(name+'-immediate');resumes.push({id,scale,kind,countdown:false,...r});return;
 }
 await until("RhythmGame.resumeCountdown(gameApp.session,gameApp.now())?.value===4");
 await js(`(()=>{window.resumeFrames=[];window.resumeSampling=true;const r=gameApp.render,s=gameApp.session;window.snapshotHP=r.resumeWorld?.querySelector('[data-layout-slot="hpParty"]')?.textContent;let prev;function sample(w){if(!resumeSampling)return;const f=RhythmGame.resumeCountdown(s,gameApp.now());if(f){const digit=r.resumeDigit.getBoundingClientRect(),root=r.shell.getBoundingClientRect(),ui=r.resumeWorld?.children[1];const overlaps=ui?[...ui.querySelectorAll('.txt')].filter(n=>n.textContent.trim()).filter(n=>{const b=n.getBoundingClientRect();return b.left<digit.right&&b.right>digit.left&&b.top<digit.bottom&&b.bottom>digit.top}).map(n=>({text:n.textContent,slot:n.dataset.layoutSlot})):[];resumeFrames.push({value:f.value,background:r.resumeLayer.style.background,world:!!r.resumeWorld,worldHP:ui?.querySelector('[data-layout-slot="hpParty"]')?.textContent,opacity:getComputedStyle(r.resumeDigit).opacity,stroke:getComputedStyle(r.resumeDigit).webkitTextStrokeWidth,rect:{x:(digit.x-root.x)/r.scale,y:(digit.y-root.y)/r.scale,w:digit.width/r.scale,h:digit.height/r.scale},overlaps,delta:prev?w-prev:0});}prev=w;requestAnimationFrame(sample);}requestAnimationFrame(sample);})()`);
 for(const value of [4,3,2,1]){await until(`gameApp.render.resumeDigit?.textContent==='${value}'&&RhythmGame.resumeCountdown(gameApp.session,gameApp.now())?.value===${value}`,4000);await shot(name+'-'+value);}
 await until("!gameApp.session.pauseInfo",5000);await wait(25);
 const r=await js("(()=>{resumeSampling=false;return {frames:resumeFrames,mode:gameApp.session.mode,ui:getComputedStyle(gameApp.render.ui).visibility,inert:gameApp.render.ui.inert,display:gameApp.render.resumeLayer.style.display,trusted:trustedKeys.every(v=>v),audio:gameApp.audio.ctx.state}})()");
 const values=[...new Set(r.frames.map(f=>f.value))];assert.deepEqual(values,[4,3,2,1]);assert.equal(r.ui,'visible');assert.equal(r.inert,false);assert.equal(r.display,'none');assert.ok(r.trusted);
 if(!baseline){assert.ok(r.frames.every(f=>f.background==='transparent'&&f.world&&f.overlaps.length===0));assert.ok(r.frames.every(f=>f.rect.x===248&&f.rect.y===32&&f.rect.w===80&&f.rect.h===48));assert.ok(r.frames.every(f=>f.worldHP&&f.worldHP===r.frames[0].worldHP),id+' 체력 숫자 보존');}
 resumes.push({id,scale,kind,countdown:true,values,...r});await writeFile(out+'/resumes.json',JSON.stringify(resumes,null,2));
 console.log(JSON.stringify({id,scale,kind,values,overlaps:r.frames.flatMap(f=>f.overlaps).length,world:!!r.frames[0].world}));
}
try{
 let pages;for(let i=0;i<80;i++){try{pages=await(await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(500)})).json();if(pages.some(p=>p.type==='page'))break;}catch{}await wait(100);}assert.ok(pages?.length,'Chrome 시작');
 ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(!p)return;pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else events.push(m);};
 cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},10000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Page.navigate',{url:pathToFileURL(input).href});await until('!!globalThis.gameApp');await key();await until('gameApp.started');
 await js("window.trustedKeys=[];document.addEventListener('keydown',e=>trustedKeys.push(e.isTrusted),true)");
 if(baseline){await resumeCase('battle_t3',2);await setup('interlude_b2');await key();await key();await wait(100);const st=await js('({mode:gameApp.session.mode,progress:gameApp.session.battlePresentation(gameApp.now()).entranceProgress})');await shot('enemy-restart');transitions.push(st);}
 else if(process.env.ONLY_POST_TRANSFORMS==='1'){for(const scale of [1,2,3])await resumeCase('battle_t3',scale,'input',true);}
 else{
  if(process.env.ONLY_TRANSITIONS!=='1'){
  for(const scale of [1,2,3]){await resumeCase('battle_t3',scale);await resumeCase('mg_bridge',scale);await resumeCase('battle_t3',scale,'transform');}
  for(const id of ['mg_armor','mg_spell','mg_firefly','mg_leaf','mg_echo','mg_gate','camp_act1','camp_act2','camp_act3'])await resumeCase(id,2);
  await resumeCase('interlude_b2',2,'dialog');
  // 변신 직후 첫 입력도 정상 화면/숫자로 복귀하는 실제 시간 경로.
  await setup('battle_t3',"s.stopFlow();s.mode='transform';s.battle.phase=1;s.resultStartedAt=a.now();s.deadline=a.now()+.15");await until("gameApp.session.mode==='input'");await key('Escape');await key('Enter');await until("gameApp.render.resumeDigit?.textContent==='4'");await shot('post-transform-2x-4');await until('!gameApp.session.pauseInfo',5000);
  }
  const routes=await js('RhythmGame.campaignData().scenes.filter(x=>RhythmGame.campaignData().scenes.some(v=>v.type===\'battle\'&&v.id===x.next)).map(x=>({id:x.id,next:x.next,lines:x.stringIds.length}))');
  for(const route of routes){
   await setup(route.id);const samples=[];await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
   for(let i=0;i<route.lines;i++){await shot(route.next+'-dialog-'+i);await key();}
   const start=Date.now(),duration=await js('2*gameApp.session.tempo.barSeconds*1000+250');let seq=0;
   while(Date.now()-start<duration){const tick=Date.now();const st=await js('(()=>{const a=gameApp,s=a.session;return {now:a.now(),scene:s.scene.id,mode:s.mode,enemy:s.cfg().enemyId,progress:s.battlePresentation(a.now()).entranceProgress,name:a.render.nodes.get(\'enemy\')?.textContent}})()');samples.push(st);if(st.mode==='battleIntro')assert.equal(st.progress,1,route.id+' 적이 뒤로 이동');await shot(route.next+'-sequence-'+String(seq++).padStart(3,'0'));await wait(Math.max(0,100-(Date.now()-tick)));}
   transitions.push({...route,samples});await writeFile(out+'/transitions.json',JSON.stringify(transitions,null,2));console.log(JSON.stringify({transition:route.next,frames:samples.length}));
  }
 }
 const html=await readFile(input),runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Runtime.consoleAPICalled'&&e.params.type==='error'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:'));
 const result={build:{bytes:html.length,sha256:createHash('sha256').update(html).digest('hex')},baseline,fixtures:'장면 선택과 변신 경계만 fixture, 시계/키/모드 진행은 실제',resumes,transitions,shots,runtime,external};await writeFile(out+'/results.json',JSON.stringify(result,null,2));assert.equal(runtime.length+external.length,0);console.log(JSON.stringify({done:true,resumes:resumes.length,shots:shots.length,runtime:runtime.length,external:external.length}));
}finally{
 if(cdp)await cdp('Browser.close').catch(()=>{});ws?.close();
 for(let i=0;i<50&&chrome.exitCode===null;i++)await wait(100);
 await writeFile(out+'/closed.json',JSON.stringify({pid:chrome.pid,exitCode:chrome.exitCode,signal:chrome.signalCode,closed:chrome.exitCode!==null||chrome.signalCode!==null}));
}
