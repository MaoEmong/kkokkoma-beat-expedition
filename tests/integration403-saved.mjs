import{input,out,cdp,js,wait,key,menu,capture,manifest,events,ws}from'./eye366-lib.mjs';import{pathToFileURL}from'node:url';import{writeFile,readFile}from'node:fs/promises';import assert from'node:assert/strict';import{createHash}from'node:crypto';
let finished=false,routeProbe,lastTrace=0;
try{
 await cdp('Page.enable');await cdp('Page.navigate',{url:'about:blank'});await wait(100);await cdp('Runtime.discardConsoleEntries');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(350);
 const installProbe=`(()=>{const a=gameApp;a.saved=a.store.read();a.resetMenu();window.eye366={frame:{},events:[],calls:[],keys:[],rendered:[],errors:[]};const clear=a.render.ctx.clearRect;a.render.ctx.clearRect=function(...args){eye366.frame={};return clear.apply(this,args);};for(const name of ['drawHpBar','drawEnemyPanel','drawLanePanelMulti','drawComboLanes','drawJudgeTextLanes']){const fn=window[name];if(fn)window[name]=function(...args){eye366.frame[name]=(eye366.frame[name]||0)+1;return fn.apply(this,args);};}const fn=a.event;a.event=function(name,info){if(['scene','judge','nodeAction','result','save','caption','notesChanged','statusChanged','healerCheer','endingMusic','shutter'].includes(name))eye366.events.push({name,now:a.now(),scene:a.session.scene.id,mode:a.session.mode,info:structuredClone(info),notes:name==='result'?structuredClone(a.session.turn?.judge.notes):null});if(name==='noteRendered')eye366.rendered.push({scene:a.session.scene.id,...info});return fn.call(this,name,info);};const schedule=a.audio.scheduleEvent;a.audio.scheduleEvent=function(e){if(e.opts?.inputNote||e.bus==='bgm'&&e.opts?.trackId?.startsWith('event_')||e.name?.startsWith('sfx_'))eye366.calls.push({...structuredClone(e),now:a.now(),scene:a.session.scene.id});return schedule.call(this,e);};document.addEventListener('keydown',e=>eye366.keys.push({code:e.code,trusted:e.isTrusted,time:a.now(),scene:a.session.scene.id}),true);addEventListener('error',e=>eye366.errors.push(e.message));})()`;await js('localStorage.clear()');await js(installProbe);
 await capture('title-before-audio',true);await key('Space');await capture('title-ready',true);const saved=JSON.parse(await readFile('game/verification/task403/saved3.json','utf8'));
 for(const id of ['t1','t2','t3','t4','boss'])for(const phase of id==='boss'?[0,1,2]:[0,1]){await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;s.enter(${JSON.stringify(id==='boss'?'battle_boss':'battle_'+id)},a.now());s.battle.phase=${phase};s.battle.transformed=${phase}>0;s.state.seen=Object.keys(s.data.cells);s.beginHero(a.now());s.battle.smirkUntil=a.now()+s.spb;})();`);await capture('smirk-'+id+'-phase'+phase);}
 await js(`(()=>{const a=gameApp;a.store.write(${JSON.stringify(saved)},true);})();`);await cdp('Page.reload');await wait(350);await key('Space');await js(installProbe);await menu('continueGame');assert.equal(await js('gameApp.session.scene.id'),'act4_card');assert.equal(await js('gameApp.session.state.party.maxHp'),saved.party.maxHp);
 await capture('continued-from-real-act3-save',true);if(process.env.START_ACT4==='1')await js(`(()=>{const a=gameApp,s=a.session;s.state.party={hp:130,maxHp:130};s.state.act1Cleared=true;s.state.act2Cleared=true;s.state.act3Cleared=true;s.state.appliedIds=['growth_act1','growth_act2','growth_act3'];s.enter('act3_save',a.now());})()`);
 const start=Date.now(),captured=new Set(),pressed=new Set(),paused=new Set(),continued=new Set();let last='';
 while(Date.now()-start<1100000){
  const st=await js(`(()=>{const a=gameApp,s=a.session;return {scene:s.scene.id,act:s.data.actId,type:s.scene.type,mode:s.mode,line:s.line,round:s.activityRound,phase:s.battle?.phase,now:a.now(),started:s.sceneStart,ready:s.caption?.readyAt,next:s.turn?.judge.notes.find(n=>!n.grade),preview:s.activityFlow?.preview||s.lessonPlan?.preview||s.preview,start:s.turn?.start,caption:s.caption?.id,card:s.mode==='actCard'?s.actCardTiming(a.now()).phase:null,victory:s.battlePresentation(a.now()).victoryPhase,message:s.message,dialog:s.scene.stringIds?.[s.line],hp:s.state.party.hp,maxHp:s.state.party.maxHp,judged:s.turn?.judge.notes.find(n=>n.grade),potionStopped:s.potionStopped};})()`);
  if(Date.now()-lastTrace>10000){await writeFile(out+'/checkpoints.json',JSON.stringify(await js("eye366.events.filter(e=>e.name==='save')")));lastTrace=Date.now();}
  const state=[st.scene,st.mode,st.line,st.phase,st.round].join(':');if(state!==last){console.log(JSON.stringify({state,now:st.now,hp:st.hp}));last=state;}
  if(st.mode==='defeat'){await capture('unexpected-defeat',true);throw Error('기본 성공 경로 패배 '+st.scene);}
  if(st.mode==='cutscene'){
   const id='dialog-'+st.line;if(!captured.has(st.scene+id)){await capture(id,true);captured.add(st.scene+id);}
   if(false){
    await key('Escape');await capture('pause-before-continue');await menu('goTitle');await capture('title-saved',true);await menu('newGameOrConfirm');await capture('overwrite-confirm',true);await key('Escape');await menu('continueGame');await capture('continued-story',true);continued.add(st.scene);continue;
   }
   await key(st.line%2?'Space':'Enter');await wait(110);continue;
  }
  if(st.mode==='caption'){
   if(!captured.has(st.caption)){await capture('caption-'+st.caption,true);captured.add(st.caption);}
   if(st.now>=st.ready+.05){if(!captured.has(st.caption+'-ready')){await capture('caption-ready-'+st.caption,true);captured.add(st.caption+'-ready');}await key('Space');}else await wait(20);continue;
  }
  if(st.mode==='actCard'){
   const id=st.scene+'-'+st.card;if(!captured.has(id)){await capture('card-'+st.card);captured.add(id);}await wait(30);continue;
  }
  if(st.mode==='ending'){
   const e=await js('({part:gameApp.session.scene.part,roll:gameApp.session.scene.part==="roll"?gameApp.session.rollState(gameApp.now()):null,shutter:gameApp.session.shutter,ready:gameApp.session.endingReadyAt})');
   const tag=st.scene+':'+(e.roll?.block??0);if(!captured.has(tag)){await capture('ending-'+e.part+'-'+(e.roll?.block??0),true);captured.add(tag);}
   if(e.part==='roll'){await key('Escape');await wait(60);continue;}
   if(e.part==='shutter'){
    if(e.shutter.phase==='guide'){if(st.now>=e.shutter.readyAt+.02)await key('Space');else await wait(25);}
    else if(!e.shutter.grade&&st.now>=e.shutter.note.time+.01)await key('Space');else await wait(8);continue;
   }
   if(e.part==='photo'){if(st.now>=e.ready+.05)await key('Space');else await wait(50);continue;}
   await key('Space');await wait(120);continue;
  }
  if(st.mode==='endingMenu'){await capture('ending-menu',true);await menu('openActSelect');await capture('act-select',true);await key('Escape');await menu('newGameOrConfirm');await capture('ending-new-confirm',true);await key('Escape');await menu('goTitle');await capture('title-cleared',true);await menu('openActSelect');await capture('title-act-select',true);await key('Escape');finished=true;break;}
  if(st.mode==='mvpComplete'){
   await capture('complete',true);await menu('openRecord');await capture('complete-records',true);await key('Escape');routeProbe=await js('structuredClone(eye366)');await writeFile(out+'/probe-before-reload.json',JSON.stringify(routeProbe));await cdp('Page.reload');await wait(350);await key('Space');await menu('continueGame');await capture('complete-after-reload',true);finished=true;break;
  }
  if(st.mode==='transform'){
   const id=st.scene+'-transform-'+st.phase;if(!captured.has(id)){await capture('transform-'+st.phase,true);captured.add(id);}
   if(['battle_t1','battle_t3','battle_t5','battle_boss'].includes(st.scene)&&!paused.has(st.scene+':'+st.phase)){
    await key('Escape');await capture('pause-transform',true);await menu('openSettings');for(let i=0;i<3;i++){await capture('settings-row'+i,true);await key('KeyS');}await key('Escape');await menu('openRecord');await capture('pause-record',true);await key('Escape');await menu('resumeGame');if(await js("gameApp.session.mode!=='countIn'"))await capture('resume-immediate-transform-'+st.phase,true);for(const n of (await js("gameApp.session.mode==='countIn'"))?[4,3,2,1]:[]){const end=Date.now()+3000;while(Date.now()<end){const value=await js('RhythmGame.resumeCountdown(gameApp.session,gameApp.now())?.value');if(value===n){await capture('resume-'+n);break;}await wait(10);}}paused.add(st.scene+':'+st.phase);continue;
   }
   await wait(30);continue;
  }
  if(['battleIntro','battleVictory','result','actEndSave','lessonCountIn','countIn'].includes(st.mode)){
   const id=[st.scene,st.mode,st.victory,st.round].join(':');if(!captured.has(id)){await capture(st.mode+(st.victory?'-'+st.victory:'')+(st.round!=null?'-round'+st.round:''));captured.add(id);}await wait(25);continue;
  }
  if(st.mode==='preview'){
   const id=st.scene+'-preview';if(!captured.has(id)&&st.now>(st.preview?.notes?.[0]?.enterAt??st.now)+.25){await capture('preview-outline');captured.add(id);}await wait(20);continue;
  }
  if(st.mode==='input'){
   if(process.env.FAIL_ACTIVITIES==='1'&&['minigame','rest'].includes(st.type)){
    if(st.judged?.grade==='miss'&&!captured.has(st.scene+'-first-miss')){await capture('first-miss-failure-pose');captured.add(st.scene+'-first-miss');}
    if(st.next){const kind=st.now<st.start?'prepare':'falling',tag=st.scene+'-fail-'+kind;if(!(process.env.FAIL_ACTIVITIES==='1'&&st.type==='battle')&&!captured.has(tag)&&st.next.time-st.now>.28&&st.now>st.next.enterAt+.12){await capture(kind+'-no-key');captured.add(tag);}}await wait(12);continue;
   }
   const seg=await js('gameApp.session.flow?.segmentAt(gameApp.now())');
   if(st.type==='battle'&&seg?.ghost){const id=st.scene+'-demo-'+st.phase;if(!captured.has(id)&&st.now>seg.start-.8){await capture('battle-preview-phase'+st.phase);captured.add(id);}}
   if(st.next){
    const target=st.next.time+.012,k=st.scene+':'+st.next.id+':'+st.next.time;
    if(st.now>=target&&!pressed.has(k)){pressed.add(k);await key('Space');const tag=st.scene+'-judged-'+(st.phase??st.round??0);if(!captured.has(tag)){await capture('judged-'+(st.phase!=null?'phase'+st.phase:'round'+st.round));captured.add(tag);}continue;}
    const kind=st.now<st.start?'prepare':'falling',tag=st.scene+'-'+kind+'-'+(st.phase??0);
    if(!(process.env.FAIL_ACTIVITIES==='1'&&st.type==='battle')&&!captured.has(tag)&&st.next.time-st.now>.28&&st.now>st.next.enterAt+.12){await capture(kind+'-'+(st.phase!=null?'phase'+st.phase:'round'+(st.round||0)));captured.add(tag);continue;}
    await wait(Math.max(4,Math.min(60,(target-st.now)*1000-8)));continue;
   }
  }
  await wait(20);
 }
 const probe=routeProbe||await js('structuredClone(eye366)'),runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Runtime.consoleAPICalled'&&e.params.type==='error'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:')),html=await readFile(input);
 const hudErrors=manifest.filter(m=>!m.hud&&m.mode!=='caption'&&Object.entries(m.draws).some(([name,value])=>value&&!(m.mode==='actEndSave'&&name==='drawHpBar'&&m.text.some(n=>n.id==='growthhp'&&n.text)))),textErrors=manifest.flatMap(m=>m.text.filter(n=>n.visible&&n.id!=='recordbody'&&(n.scrollW>n.clientW+1||n.scrollH>n.clientH+1)).map(n=>({file:m.file,...n}))),early=probe.events.filter(e=>e.name==='result'&&e.notes?.some(n=>e.now<(e.info.role==='potion'?e.notes[0].time:n.time)+.15-.004));
 await writeFile(out+'/results.json',JSON.stringify({finished,realSeconds:(Date.now()-start)/1000,build:{bytes:html.length,sha256:createHash('sha256').update(html).digest('hex')},captures:manifest.length,hudErrors,textErrors,early,runtime,external,probe},null,2));console.log(JSON.stringify({finished,captures:manifest.length,hudErrors:hudErrors.length,textErrors:textErrors.length,early:early.length,runtime:runtime.length,external:external.length}));assert.ok(finished);assert.equal(hudErrors.length+early.length+runtime.length+external.length+probe.errors.length,0);
}finally{ws.close();}
