import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const input=path.resolve(process.env.GAME_HTML||'game/index.html'),out=path.resolve(process.env.GAME_VERIFY_DIR||'game/verification/task328/before');
const pages=await(await fetch('http://127.0.0.1:9223/json/list',{signal:AbortSignal.timeout(3000)})).json();
const ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let serial=0;const pending=new Map(),events=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else events.push(m);};
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},10000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
async function js(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function key(){await cdp('Input.dispatchKeyEvent',{type:'keyDown',code:'KeyJ',key:'j',windowsVirtualKeyCode:74});await wait(25);await cdp('Input.dispatchKeyEvent',{type:'keyUp',code:'KeyJ',key:'j',windowsVirtualKeyCode:74});}
await mkdir(out,{recursive:true});const bytes=await readFile(input),build={bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')},rows=[];
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(400);await key();await wait(150);
 await js(`(()=>{window.probe={log:[],keys:[]};const a=gameApp,old=a.event;a.event=function(name,info){if(['preview','input','judge','noteRendered','notesPrepared','flowPlan'].includes(name))probe.log.push({name,time:a.now(),mode:a.session.mode,info:structuredClone(info)});return old.call(this,name,info);};document.addEventListener('keydown',e=>probe.keys.push({code:e.code,time:a.now(),mode:a.session.mode,target:e.target.id,trusted:e.isTrusted}),true);})()`);
 const scenes=(process.env.PREVIEW_SCENES||'battle_t1,battle_t3,mg_spell,tutorial').split(','),styles=(process.env.KEY_STYLES||'normal,late,none').split(',');
 for(const scene of scenes)for(const style of styles){
  const plan=await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;a.resetMenu();a.gate.clear();s.state.settings.latencyOffsetMs=0;probe.log=[];probe.keys=[];s.enter(${JSON.stringify(scene)},a.now());if(s.scene.type==='battle')s.beginHero(a.now());const ghost=s.flow?.segments.find(n=>n.ghost),live=s.flow?.segments.find(n=>!n.ghost&&!n.preparing),notes=s.flow?s.turn.judge.notes.filter(n=>n.time>=live.start&&n.time<live.end):s.nextInput.notes;return {scene:s.scene.id,style:${JSON.stringify(style)},now:a.now(),straysBefore:s.state.record.strayPressCount,mode:s.mode,previewEnd:s.preview?.end??ghost.end,notes:structuredClone(notes),end:notes.at(-1).time+.22};})()`);
  console.log(JSON.stringify({scene,style,start:plan.now,previewEnd:plan.previewEnd,firstLive:plan.notes[0].time}));
  if(style==='cueReaction'){await js(`new Promise(resolve=>{const tick=()=>{if(gameApp.now()>=${plan.previewEnd+.23})resolve();else setTimeout(tick,10);};tick();})`);await key();}
  for(const note of plan.notes){const target=Math.max(note.time+(style==='late'?.1:.015),style==='cueReaction'&&note===plan.notes[0]?plan.previewEnd+.23:0);await js(`new Promise(resolve=>{const target=${target};const tick=()=>{const remaining=(target-gameApp.now())*1000;if(remaining<=0)resolve();else setTimeout(tick,Math.min(remaining,20));};tick();})`);if(style!=='none')await key();}
  await js(`new Promise(resolve=>{const tick=()=>{if(gameApp.now()>=${plan.end})resolve();else setTimeout(tick,10);};tick();})`);
  const result=await js(`({log:probe.log,keys:probe.keys,mode:gameApp.session.mode,audio:gameApp.audio.ctx.state,strays:gameApp.session.state.record.strayPressCount})`);const ids=new Set(plan.notes.map(n=>n.id));result.judges=result.log.filter(n=>n.name==='judge'&&ids.has(n.info.id));rows.push({...plan,...result});await writeFile(path.join(out,'results.json'),JSON.stringify(rows,null,2));
  const shot=await cdp('Page.captureScreenshot',{format:'png'});await writeFile(path.join(out,scene+'-'+style+'.png'),Buffer.from(shot.data,'base64'));
 }
 const bad=rows.filter(r=>r.style==='cueReaction'&&r.strays!==r.straysBefore||r.judges.length!==r.notes.length||r.judges.some(j=>j.info.grade!==(r.style==='none'?'miss':r.style==='late'?'good':'perfect')));
 const runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:'));
 await writeFile(path.join(out,'summary.json'),JSON.stringify({build,cases:rows.length,bad:bad.map(r=>({scene:r.scene,style:r.style,judges:r.judges})),runtime,external},null,2));console.log(JSON.stringify({build,cases:rows.length,bad:bad.length,runtime:runtime.length,external:external.length}));assert.equal(bad.length+runtime.length+external.length,0);
}finally{if(process.env.CLOSE_CHROME==='1')await cdp('Browser.close').catch(()=>{});ws.close();}
