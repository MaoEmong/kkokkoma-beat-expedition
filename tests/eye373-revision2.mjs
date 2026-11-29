// 경계 상태는 명시적 fixture. 시계·rAF·입력·발음은 실제 브라우저 경로를 쓴다.
import{input,out,cdp,js,wait,key,menu,capture,manifest,events,ws}from'./eye366-lib.mjs';
import{pathToFileURL}from'node:url';import{readFile,writeFile}from'node:fs/promises';import assert from'node:assert/strict';
const checks=[],trace=[];
async function until(expr,ms=12000){const end=Date.now()+ms;while(Date.now()<end){if(await js(expr))return;await wait(12);}throw Error(expr);}
async function setup(code){await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;if(s.pauseInfo)s.pauseInfo=null;${code};a.render.draw();})()`);await wait(30);}
async function check(label,expr){const value=await js(expr);checks.push({label,value,pass:!!value});assert.ok(value,label);}
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(350);await key('Space');await menu('newGameOrConfirm');await js(`(()=>{window.focusEvents=[];const a=gameApp,old=a.event;a.event=function(name,info){if(['result','judge','nodeAction','caption'].includes(name))focusEvents.push({name,now:a.now(),info:structuredClone(info)});return old.call(this,name,info);};})()`);
 await setup(`s.enter('opening',a.now());s.scene={...s.scene,stringIds:['op_05','op_07']};s.line=0;s.lineStartedAt=a.now()`);await capture('sword-one-beat',true);
 for(const scene of ['mg_armor','mg_bridge','mg_spell','mg_firefly','mg_leaf','mg_echo','camp_act1','camp_act2','camp_act3']){
  await setup(`s.state.party.hp=Math.max(1,s.state.party.maxHp-12);s.enter('${scene}',a.now());window.focusEvents=[];`);
  const seen=new Set(),pressed=new Set(),start=Date.now();let done=false;
  while(Date.now()-start<65000){const st=await js(`(()=>{const a=gameApp,s=a.session;return {scene:s.scene.id,mode:s.mode,now:a.now(),ready:s.caption?.readyAt,caption:s.caption?.id,next:s.turn?.judge.notes.find(n=>!n.grade),round:s.activityRound,phase:RhythmGame.instructionPhase(s),reward:s.rewardPresentation};})()`);
   if(st.scene!==scene)break;
   if(st.mode==='caption'){if(!seen.has(st.caption)){await capture('caption-'+st.caption,true);seen.add(st.caption);}if(st.now>=st.ready+.06)await key('Space');else await wait(15);continue;}
   if(st.mode==='result'){await capture('success-result',true);trace.push({scene,events:await js('focusEvents'),reward:st.reward});done=true;break;}
   const tag=st.phase+'-'+st.round;if(['preview','prepare'].includes(st.phase)&&!seen.has(tag)){await capture(tag);seen.add(tag);}
   if(st.next&&st.now>=st.next.time+.012&&!pressed.has(st.next.id)){pressed.add(st.next.id);await key('Space');const k='hit-'+st.round;if(!seen.has(k)){await capture(k);seen.add(k);}continue;}await wait(12);
  }assert.ok(done,scene+' success result');
 }
 // ノート区間だけは4→3→2→1。文字ページ・台詞・変身は即時再開。
 await setup(`s.enter('battle_t3',a.now());s.state.seen=Object.keys(s.data.cells);s.startFlow(a.now())`);
 await until('gameApp.now()>gameApp.session.flow.firstInputAt+5*gameApp.session.tempo.barSeconds',20000);await check('첫4마디 뒤 안내 숨김',"(()=>{const n=gameApp.render.nodes.get('hint');return !n||n.dataset.used!=='1'||getComputedStyle(n).display==='none'||!n.textContent.trim();})()");await capture('after-first-four-bars');
 await until("gameApp.session.mode==='input'");await key('Escape');await capture('pause-input',true);await menu('resumeGame');
 const counts=[];for(let i=0;i<400;i++){const c=await js('RhythmGame.resumeCountdown(gameApp.session,gameApp.now())');if(!c)break;if(counts.at(-1)!==c.value){counts.push(c.value);await capture('resume-order-'+counts.length+'-value-'+c.value,true);}await wait(12);}
 checks.push({label:'4→3→2→1',value:counts,pass:JSON.stringify(counts)==='[4,3,2,1]'});assert.deepEqual(counts,[4,3,2,1]);
 await check('복귀 뒤 첫4마디 안내 다시 열리지 않음',"!gameApp.render.reviewHint('',gameApp.session.flow.firstInputAt+5*gameApp.session.tempo.barSeconds)");
 for(const mode of ['caption','dialogue','transform']){await setup(mode==='caption'?`s.enter('mg_spell',a.now())`:mode==='dialogue'?`s.enter('interlude_d',a.now())`:`s.enter('battle_t5',a.now());s.mode='transform';s.resultStartedAt=a.now();s.deadline=a.now()+5;s.tell('transform_t5_a',5)`);await key('Escape');await capture('pause-'+mode,true);await menu('resumeGame');await check(mode+' immediate resume','!gameApp.session.pauseInfo');await capture('resume-'+mode,true);}
 for(const enemy of ['t1','t2','t3','t4','t5','t6']){
  await setup(`s.enter('battle_${enemy}',a.now())`);await check(enemy+' 등장 초기 이름 숨김',"gameApp.render.nodes.get('enemy')?.dataset.used!=='1'");await until('gameApp.session.battlePresentation(gameApp.now()).entranceProgress>.9');await capture('enemy-arrived');await check(enemy+' 등장 뒤 이름',"gameApp.render.nodes.get('enemy')?.dataset.used==='1'");
  for(const part of ['a','b']){await setup(`s.enter('battle_${enemy}',a.now());s.mode='transform';s.resultStartedAt=a.now()-${part==='a'?'.8':'4.1'};s.deadline=s.resultStartedAt+5;s.tell('transform_${enemy}_${part}',10)`);await capture('transform-'+part,true);}
 }

 // Exact A-list: actual strings at their natural scene transitions, using real Enter/Space.
 for(const scene of ['opening','interlude_a','interlude_a2','interlude_b','interlude_b2','interlude_c','interlude_c2']){
  await setup(`s.enter('${scene}',a.now())`);for(let i=0;i<20;i++){const st=await js("({scene:gameApp.session.scene.id,mode:gameApp.session.mode,line:gameApp.session.line})");if(st.scene!==scene||st.mode!=='cutscene')break;await capture('A-dialog-'+st.line,true);await key('Space');}
 }
 await setup(`s.enter('tutorial',a.now())`);const tutorial=[],seenTut=new Set(),pressedTut=new Set();let tutorialDone=false;
 for(const end=Date.now()+110000;Date.now()<end;){const st=await js("(()=>{const a=gameApp,s=a.session;return {scene:s.scene.id,mode:s.mode,round:s.activityRound,now:a.now(),caption:s.caption,plan:s.lessonPlan,next:s.turn?.judge.notes.find(n=>!n.grade),phase:RhythmGame.instructionPhase(s)};})()");
  if(st.scene!=='tutorial'){tutorialDone=true;break;}
  const tag=st.round+'-'+st.mode+'-'+st.phase;if(!seenTut.has(tag)){await capture('tutorial-'+tag,true);seenTut.add(tag);if(st.plan)tutorial.push({round:st.round,countStart:st.plan.countStart,countEnd:st.plan.countEnd,start:st.plan.start,notes:st.plan.notes.length,spb:await js('gameApp.session.spb')});}
  if(st.mode==='caption'){if(st.now>=st.caption.readyAt+.06)await key('Space');else await wait(15);continue;}
  if(st.next&&st.now>=st.next.time+.012&&!pressedTut.has(st.next.id)){pressedTut.add(st.next.id);await key('Space');continue;}await wait(12);
 }assert.ok(tutorialDone);for(const r of tutorial)assert.ok(Math.abs((r.countEnd-r.countStart)/r.spb-(r.round?2:4))<1e-7);trace.push({tutorial});
 for(const act of [1,2,3]){await setup(`s.enter('act${act}_card',a.now())`);const start=await js('gameApp.session.sceneStart'),spb=await js('gameApp.session.spb');await until("gameApp.session.mode!=='actCard'",10000);const elapsed=await js('gameApp.now()')-start;trace.push({cardAct:act,elapsed,expected:8*spb});assert.ok(elapsed<8*spb+.3);}
 const checkpoints=JSON.parse(await readFile('game/verification/task373/failed-activities/checkpoints.json','utf8')),save=checkpoints.find(x=>x.info.sceneId==='interlude_i').info;
 await cdp('Page.navigate',{url:'about:blank'});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(300);await js(`(()=>{const a=gameApp;localStorage.clear();a.store.write(${JSON.stringify(save)},true);a.saved=a.store.read();a.resetMenu();})()`);await key('Space');await menu('continueGame');await key('Escape');await menu('openRecord');await capture('record-top',true);await js("gameApp.render.nodes.get('recordbody').focus()");await cdp('Input.dispatchMouseEvent',{type:'mouseWheel',x:640,y:390,deltaX:0,deltaY:900});await wait(180);await capture('record-bottom',true);await check('record scroll',"gameApp.render.nodes.get('recordbody').scrollTop>0");
 const textErrors=manifest.flatMap(m=>m.text.filter(n=>n.visible&&n.id!=='recordbody'&&(n.scrollW>n.clientW+1||n.scrollH>n.clientH+1)).map(n=>({file:m.file,...n}))),runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:'));
 await writeFile(out+'/results.json',JSON.stringify({checks,trace,textErrors,runtime,external,captures:manifest.length},null,2));assert.equal(textErrors.length+runtime.length+external.length,0);
}finally{ws.close();}
