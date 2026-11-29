import{readFile,writeFile,mkdir}from'node:fs/promises';import{pathToFileURL}from'node:url';import path from'node:path';import assert from'node:assert/strict';import{createHash}from'node:crypto';
const input=path.resolve(process.env.GAME_HTML||'game/work/task346/candidate.html'),out=path.resolve(process.env.GAME_VERIFY_DIR||'game/verification/task346/new-real'),route=process.env.EVENT_ROUTE||'saved-warm',style=process.env.EVENT_STYLE||'normal',roundLimit=Number(process.env.EVENT_ROUNDS)||1;
await mkdir(out,{recursive:true});const pages=await(await fetch('http://127.0.0.1:9223/json/list',{signal:AbortSignal.timeout(3000)})).json(),ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let serial=0;const pending=new Map(),events=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(!p)return;pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else events.push(m);};const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' 시간 초과'));},10000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});async function js(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));async function key(code='Enter'){const key=code==='Space'?' ':code==='Escape'?'Escape':code==='Enter'?'Enter':code.slice(3).toLowerCase(),virtual=code==='Space'?32:code==='Escape'?27:code==='Enter'?13:key.toUpperCase().charCodeAt(0);await cdp('Input.dispatchKeyEvent',{type:'keyDown',code,key,windowsVirtualKeyCode:virtual});await wait(25);await cdp('Input.dispatchKeyEvent',{type:'keyUp',code,key,windowsVirtualKeyCode:virtual});await wait(45);}
async function menu(action){for(let i=0;i<12;i++){const r=await js(`(()=>{const a=gameApp,items=a.menuItems();return {index:a.cursor(),target:items.findIndex(i=>i.action===${JSON.stringify(action)})};})()`);assert.ok(r.target>=0,action);if(r.index===r.target){await key();return;}await key(r.index<r.target?'KeyS':'KeyW');}throw Error('메뉴 이동 상한');}
async function capture(name){const shot=await cdp('Page.captureScreenshot',{format:'png'});await writeFile(path.join(out,name+'.png'),Buffer.from(shot.data,'base64'));}
let result;
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(400);
 await js(`(()=>{const a=gameApp;window.probe={events:[],renders:[],keys:[],frames:[],captions:[],audio:[],synths:[]};const schedule=a.audio.scheduleEvent;a.audio.scheduleEvent=function(e){if(e.opts?.inputNote)probe.audio.push({now:this.now(),scene:a.session.scene.id,...structuredClone(e)});return schedule.call(this,e);};for(const name of ['inst_guard','inst_hero','inst_mage']){const synth=AUDIO.synth[name];AUDIO.synth[name]=function(ctx,when,dest,opts){if(opts.inputNote)probe.synths.push({scene:a.session.scene.id,name,when,now:ctx.currentTime,opts:structuredClone(opts)});return synth(ctx,when,dest,opts);};}const event=a.event;a.event=function(name,info){const s=a.session;if(['scene','caption','preview','input','result','judge','nodeAction','save'].includes(name))probe.events.push({name,scene:s.scene.id,mode:s.mode,round:s.activityRound,now:a.now(),phase:s.battle?.phase,caption:s.activityCaptionId?.(),info:name==='input'?{start:info.start,notes:structuredClone(info.judge.notes)}:structuredClone(info)});if(name==='sfx'&&info==='cough')probe.events.push({name:'cough',scene:s.scene.id,now:a.now()});if(name==='noteRendered')probe.renders.push({scene:s.scene.id,...info});return event.call(this,name,info);};document.addEventListener('keydown',e=>probe.keys.push({code:e.code,trusted:e.isTrusted,scene:a.session.scene.id,mode:a.session.mode,time:a.now()}),true);let last;function frame(wall){if(last)probe.frames.push(wall-last);last=wall;const s=a.session;if(s.scene.type==='tutorial'||s.scene.id==='mg_spell')probe.captions.push({scene:s.scene.id,mode:s.mode,now:a.now(),id:s.activityCaptionId?.(),hint:a.render.nodes.get('hint')?.textContent,readyAt:s.caption?.readyAt});requestAnimationFrame(frame);}requestAnimationFrame(frame);a.store.storage.removeItem(a.store.key||'rhythm-journey.save.v1');a.store.storage.removeItem('rhythm-journey.settings.v1');a.saved=a.store.read();a.resetMenu();})()`);
 await key('Space');await menu('newGameOrConfirm');if(await js("gameApp.menuId()==='newConfirm'"))await menu('startNewGameOverwrite');
 const started=Date.now(),pressed=new Set(),shots=new Set(),skipped=new Set(),missIds=new Set(),earlyPages=new Set(),capturedRows=[];let last='',done=false;
 async function once(name){if(!shots.has(name)){await capture(name);shots.add(name);}}
 while(Date.now()-started<900000){
  const s=await js(`(()=>{const a=gameApp,s=a.session,first=s.turn?.judge.notes.find(n=>!n.grade),f=s.activityFlow;return {now:a.now(),scene:s.scene.id,mode:s.mode,line:s.line,round:s.activityRound,phase:s.battle?.phase,party:s.state.party,caption:s.caption,captionId:s.activityCaptionId?.(),next:first,turnStart:s.turn?.start,preview:s.preview?{start:s.preview.start,end:s.preview.end,first:s.preview.notes[0]}:null,flow:f?{start:f.start,rounds:f.rounds.map(r=>({index:r.index,start:r.start,closeAt:r.closeAt}))}:null,deadline:s.deadline,potionStopped:s.potionStopped,clock:a.audio.ctx.state};})()`);
  const label=[s.scene,s.mode,s.round].join(':');if(label!==last){console.log(JSON.stringify({state:label,now:s.now,hp:s.party.hp,caption:s.captionId}));last=label;}
  assert.equal(s.clock,'running');assert.notEqual(s.mode,'defeat','정해진 소수 방어 MISS로 완주 가능');
  if(s.mode==='mvpComplete'){done=true;await once('complete');break;}
  if(s.mode==='caption'){
   const id=s.scene+'-'+s.caption.id;
   if(s.now<s.caption.readyAt-.5&&!earlyPages.has(id)){earlyPages.add(id);await key('Space');const after=await js('({id:gameApp.session.caption?.id,mode:gameApp.session.mode,strays:gameApp.session.state.record.strayPressCount})');assert.equal(after.id,s.caption.id);assert.equal(after.mode,'caption');}
   await once(id+'-page');
   if(s.now>=s.caption.readyAt+.25){await once(id+'-ready');await key('Space');}else await wait(40);
   continue;
  }
  if(s.mode==='cutscene'||s.mode==='actCard'){await key(s.line%2?'Space':'Enter');await wait(160);continue;}
  if(s.scene.startsWith('mg_')){
   if(s.mode==='preview'&&s.preview&&s.now>s.preview.first.enterAt+.25)await once(s.scene+'-preview');
   if(s.flow){
    const row=s.flow.rounds.find(r=>s.now>=r.start&&s.now<r.start+60/(s.scene==='mg_armor'||s.scene==='mg_bridge'?110:115)*4);
    if(row)await once(s.scene+'-round-'+(row.index+1));
    if(s.next&&s.now>s.next.enterAt+.25&&s.now<s.next.time-.3)await once(s.scene+'-falling');
    if(!capturedRows.some(r=>r.scene===s.scene))capturedRows.push({scene:s.scene,rounds:s.flow.rounds});
   }
   if(s.mode==='result')await once(s.scene+'-result');
  }
  if(s.scene==='tutorial'){
   if(s.mode==='lessonCountIn')await once('tutorial-'+s.round+'-countin');
   if(s.mode==='preview'||s.mode==='input')await once('tutorial-'+s.round+'-'+s.mode);
  }
  if(s.mode==='transform')await once(s.scene+'-transform');
  if(s.mode==='input'&&s.next&&s.scene!=='camp_act1'){
   const id=s.scene+':'+s.next.id,enemy=s.next.members?.some(m=>m.action==='defend'),missKey=s.scene+':'+s.phase;
   if(s.scene.startsWith('battle_')&&enemy&&!skipped.has(missKey)){skipped.add(missKey);missIds.add(id);}
   if(missIds.has(id)){await wait(10);continue;}
   if(s.scene.startsWith('battle_')&&skipped.has(missKey))await once(s.scene+'-phase'+s.phase+'-damage');
   const target=s.next.time+.02;
   if(s.now>=target&&!pressed.has(id)){pressed.add(id);await key('Space');continue;}
   await wait(Math.max(5,Math.min(100,(target-s.now)*1000-8)));continue;
  }
  await wait(25);
 }
 const trace=await js(`({...probe,clock:{audioOwn:Object.hasOwn(gameApp.audio,'now'),appOwn:Object.hasOwn(gameApp,'now'),state:gameApp.audio.ctx.state},record:gameApp.session.state.record,party:gameApp.session.state.party})`);
 const results=trace.events.filter(e=>e.name==='result'&&e.scene.startsWith('mg_')),damage=trace.events.filter(e=>e.name==='nodeAction'&&e.info.action==='defend'&&e.info.grade==='miss');
 const runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Runtime.consoleAPICalled'&&e.params.type==='error'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:'));
 const html=await readFile(input),longFrames=trace.frames.filter(ms=>ms>50),miniIds=['mg_armor','mg_bridge','mg_spell','mg_firefly'],early=results.filter(r=>r.info.miss&&r.now<capturedRows.find(v=>v.scene===r.scene)?.rounds[r.round]?.closeAt-.005);
 result={build:{bytes:html.length,sha256:createHash('sha256').update(html).digest('hex')},elapsedSeconds:(Date.now()-started)/1000,done,shots:[...shots],rounds:capturedRows,results,damage,longFrames,runtime,external,early,trace};
 await writeFile(out+'/results.json',JSON.stringify(result,null,2));
 assert.ok(done);assert.equal(runtime.length+external.length+early.length,0);assert.equal(trace.clock.audioOwn||trace.clock.appOwn,false);assert.ok(trace.events.some(e=>e.name==='cough'&&e.scene==='camp_act1'));assert.ok(trace.keys.every(k=>k.trusted));
 for(const id of miniIds){assert.equal(results.filter(r=>r.scene===id).length,4,id);assert.equal(trace.events.filter(e=>e.name==='preview'&&e.scene===id).length,1,id);const rows=capturedRows.find(r=>r.scene===id).rounds,bar=60/(id==='mg_armor'||id==='mg_bridge'?110:115)*4;for(let i=1;i<4;i++)assert.ok(Math.abs(rows[i].start-rows[i-1].start-bar)<1e-8);}
 for(const e of damage){const expected={battle_t1:[5,8],battle_t2:[6,9],battle_t3:[6,9],battle_t4:[7,11]}[e.scene][e.phase];assert.equal(e.info.damage,expected);}
 assert.equal(damage.length,8);console.log(JSON.stringify({done,seconds:result.elapsedSeconds,shots:shots.size,results:results.length,damage:damage.map(e=>[e.scene,e.phase,e.info.damage]),longFrames:longFrames.length,runtime:runtime.length,external:external.length}));
}finally{if(process.env.CLOSE_CHROME==='1')await cdp('Browser.close').catch(()=>{});ws.close();}
