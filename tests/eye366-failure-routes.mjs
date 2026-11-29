// 실제 성공 경로에서 생성된 저장을 그대로 읽고, 실제 시계·키로 패배/재도전을 확인한다.
import{input,out,cdp,js,wait,key,menu,capture,manifest,events,ws}from'./eye366-lib.mjs';import{readFile,writeFile}from'node:fs/promises';import{pathToFileURL}from'node:url';import assert from'node:assert/strict';
const saved=JSON.parse(await readFile('game/verification/task366/failed-activities/checkpoints.json','utf8')),cases=[],snap=new Set();
async function boot(save){await cdp('Page.navigate',{url:'about:blank'});await wait(100);await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(250);await js(`(()=>{const a=gameApp;localStorage.clear();a.store.write(${JSON.stringify(save)},true);a.saved=a.store.read();a.resetMenu();window.failProbe={events:[],keys:[],calls:[],rendered:[]};const event=a.event;a.event=function(name,info){if(['judge','nodeAction','result','scene','save'].includes(name))failProbe.events.push({name,now:a.now(),scene:a.session.scene.id,mode:a.session.mode,hp:a.session.state.party.hp,info:structuredClone(info),notes:name==='result'?structuredClone(a.session.turn?.judge.notes):null});if(name==='noteRendered')failProbe.rendered.push({scene:a.session.scene.id,...info});return event.call(this,name,info);};const fn=a.audio.scheduleEvent;a.audio.scheduleEvent=function(e){if(e.opts?.inputNote)failProbe.calls.push({...structuredClone(e),now:a.now(),scene:a.session.scene.id});return fn.call(this,e);};document.addEventListener('keydown',e=>failProbe.keys.push({code:e.code,trusted:e.isTrusted,now:a.now(),scene:a.session.scene.id}),true);})()`);await key('Space');await menu('continueGame');}
try{await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 for(const [enemy,checkpoint]of [['t1','interlude_a2'],['t2','interlude_b2'],['t3','interlude_d2'],['t4','interlude_e2'],['t5','interlude_g2'],['t6','interlude_h2']]){
 const save=saved.find(x=>x.info.sceneId===checkpoint)?.info;assert.ok(save,checkpoint);await boot(save);const start=Date.now();let retry=false,won=false;const pressed=new Set();
 while(Date.now()-start<360000){const st=await js(`(()=>{const a=gameApp,s=a.session;return {scene:s.scene.id,mode:s.mode,type:s.scene.type,now:a.now(),hp:s.state.party.hp,max:s.state.party.maxHp,phase:s.battle?.phase,next:s.turn?.judge.notes.find(n=>!n.grade),message:s.message};})()`);const target='battle_'+enemy;
 if(st.mode==='cutscene'&&st.scene!==target){if(retry){won=true;await capture('after-retry-victory');break;}await key('Enter');continue;}
 if(st.scene!==target){await wait(20);continue;}
 if(!retry&&st.mode==='input'&&st.hp<=st.max*.5&&!snap.has(enemy+'crisis')){await capture('crisis-half-hp',true);snap.add(enemy+'crisis');}
 if(!retry&&st.mode==='input'&&st.hp<=st.max*.25&&!snap.has(enemy+'teary')){await capture('crisis-teary');snap.add(enemy+'teary');}
 if(st.mode==='defeat'){assert.equal(retry,false,'재도전 성공 경로 패배');await capture('defeat-menu',true);await menu('retryBattle');retry=true;await capture('retry-intro');continue;}
 if(retry&&st.mode==='input'&&st.next){const tag=enemy+':'+st.next.id+':'+st.next.time;if(st.now>=st.next.time+.012&&!pressed.has(tag)){pressed.add(tag);await key('Space');if(!snap.has(enemy+'retryhit'+st.phase)){await capture('retry-key-success-phase'+st.phase);snap.add(enemy+'retryhit'+st.phase);}continue;}}
 if(retry&&st.mode==='transform'&&!snap.has(enemy+'transform')){await capture('retry-transform');snap.add(enemy+'transform');}
 if(retry&&st.mode==='battleVictory'&&!snap.has(enemy+'victory')){await capture('retry-victory');snap.add(enemy+'victory');}
 await wait(12);
 }
 const probe=await js('structuredClone(failProbe)');cases.push({enemy,checkpoint,retry,won,probe,seconds:(Date.now()-start)/1000});await writeFile(out+'/results.json',JSON.stringify({cases,captures:manifest.length},null,2));console.log(JSON.stringify({enemy,retry,won,seconds:cases.at(-1).seconds}));assert.ok(retry&&won,enemy+' 패배→재도전→승리');
 }
 const runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:'));await writeFile(out+'/summary.json',JSON.stringify({cases:cases.map(({probe,...x})=>x),captures:manifest.length,runtime,external},null,2));assert.equal(runtime.length+external.length,0);
}finally{ws.close();}
