// 보완한 화면의 경계 검사. UI 상태 배치는 명시적 fixture, 시계/rAF와 메뉴 키는 실제 경로다.
import{input,out,cdp,js,wait,key,menu,capture,manifest,events,ws}from'./eye366-lib.mjs';
import{pathToFileURL}from'node:url';import{readFile,writeFile}from'node:fs/promises';import assert from'node:assert/strict';
const checks=[];
async function waitUntil(expr){const end=Date.now()+10000;while(Date.now()<end){if(await js(expr))return;await wait(10);}throw Error('상태 대기 시간 초과 '+expr);}
async function setup(code){await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;${code};a.render.draw();})()`);await wait(120);}
async function textCheck(label){const rows=await js(`(()=>{const r=gameApp.render;return [...r.nodes].filter(([id,n])=>['heading','message','hint','tutorialnext','recordbody'].includes(id)&&n.dataset.used==='1').map(([id,n])=>({id,text:n.textContent,w:n.clientWidth,sw:n.scrollWidth,h:n.clientHeight,sh:n.scrollHeight}));})()`);checks.push({case:label,rows,pass:rows.every(n=>n.sw<=n.w+1&&(n.id==='recordbody'||n.sh<=n.h+1))});}
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(350);await key('Space');
 for(const act of [1,2,3]){
  await setup(`s.enter('act${act}_card',a.now())`);
  for(const [phase,at]of [['enter',.6],['hold',3],['exit',7.1]]){await waitUntil(`gameApp.session.actCardTiming(gameApp.now()).elapsedBeats>=${at}`);await capture('banner-'+phase,phase==='hold');}
 }
 for(const enemy of ['t1','t2','t3','t4','t5','t6']){
  await setup(`s.enter('battle_${enemy}',a.now());s.mode='transform';s.resultStartedAt=a.now();s.deadline=a.now()+30;s.tell(s.data.enemies.${enemy}.transformStringId,30)`);
  await textCheck(enemy+' 변신 어절/줄 높이');if(['t4','t6'].includes(enemy))await capture('transform-text',true);
 }
 for(const scene of ['mg_armor','mg_bridge','mg_spell','mg_firefly','mg_leaf','mg_echo']){await setup(`s.enter('${scene}',a.now());s.mode='result';s.deadline=a.now()+30;s.tell('reward_great',30)`);await textCheck(scene+' 보상 어절/줄 높이');if(['mg_spell','mg_leaf'].includes(scene))await capture('reward-text',true);}
 for(const scene of ['interlude_d','mg_spell','battle_t5']){
  await setup(`s.enter('${scene}',a.now());${scene==='battle_t5'?"s.mode='transform';s.resultStartedAt=a.now();s.deadline=a.now()+20;s.tell(s.data.enemies.t5.transformStringId,20)":''}`);
  await key('Escape');await menu('resumeGame');await waitUntil('!!RhythmGame.resumeCountdown(gameApp.session,gameApp.now())');await capture('resume-no-overlap',true);
  await waitUntil('!gameApp.session.pauseInfo');
 }
 const checkpoints=JSON.parse(await readFile('game/verification/task366/failed-activities/checkpoints.json','utf8')),save=checkpoints.at(-1).info;
 await cdp('Page.navigate',{url:'about:blank'});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(300);await js(`(()=>{const a=gameApp;localStorage.clear();a.store.write(${JSON.stringify(save)},true);a.saved=a.store.read();a.resetMenu();})()`);await key('Space');await menu('continueGame');
 await key('Escape');await menu('openRecord');await textCheck('실제 저장 기록 스크롤');
 await js(`(()=>{const n=gameApp.render.nodes.get('recordbody');n.focus();})()`);
 await cdp('Input.dispatchMouseEvent',{type:'mouseWheel',x:640,y:390,deltaX:0,deltaY:900});await wait(200);await capture('record-scrolled-bottom',true);
 const scroll=await js(`(()=>{const n=gameApp.render.nodes.get('recordbody');return {top:n.scrollTop,height:n.clientHeight,total:n.scrollHeight};})()`);checks.push({case:'기록 실제 휠 스크롤',pass:scroll.top>0,...scroll});
 const runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:'));
 await writeFile(out+'/checks.json',JSON.stringify({checks,runtime,external,captures:manifest.length},null,2));assert.ok(checks.every(x=>x.pass));assert.equal(runtime.length+external.length,0);
}finally{ws.close();}
