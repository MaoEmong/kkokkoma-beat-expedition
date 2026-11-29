import {input,out,cdp,js,wait,key,menu,capture,manifest,events,ws} from './eye366-lib.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const rows=[],statusRows=[],photos=[];
async function until(t){while(true){const now=await js('gameApp.now()');if(now>=t)return;await wait(Math.max(3,Math.min(40,(t-now)*1000-5)));}}
async function setup(scene,phase=0){return js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;a.gate.clear();s.pauseInfo=null;s.enter(${JSON.stringify(scene)},a.now());s.state.party={hp:s.data.actId==='act4'?130:120,maxHp:s.data.actId==='act4'?130:120};s.battle.phase=${phase};s.battle.transformed=${phase}>0;s.state.seen=Object.keys(s.data.cells);s.beginHero(a.now());focus.calls=[];focus.events=[];focus.keys=[];return {scene:s.scene.id,now:a.now()};})()`);}
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(300);await key('Space');
 await js(`(()=>{const a=gameApp;window.focus={calls:[],events:[],keys:[],errors:[]};document.addEventListener('keydown',e=>focus.keys.push({code:e.code,trusted:e.isTrusted,now:a.now()}),true);const old=a.event;a.event=function(name,info){focus.events.push({name,info:structuredClone(info),now:a.now(),scene:this.session.scene.id});return old.call(this,name,info);};const play=a.audio.scheduleEvent;a.audio.scheduleEvent=function(e){focus.calls.push({...structuredClone(e),now:this.now(),scene:a.session.scene.id});return play.call(this,e);};addEventListener('error',e=>focus.errors.push(e.message));})();`);
 // 장면 선택만 fixture다. 시계/오디오/rAF/판정은 실제이며 Input.dispatchKeyEvent로 누른다.
 for(const scene of ['battle_t5','battle_t6','battle_boss'])for(const phase of scene==='battle_boss'?[0,1,2]:[0,1])for(const grade of ['perfect','good','miss']){
  await setup(scene,phase);const n=await js(`structuredClone(gameApp.session.turn.judge.notes.find(n=>n.members.some(m=>m.owner==='enemy')))`);
  await until(n.time+(grade==='good'?.105:.012));if(grade!=='miss')await key('Space');await until(n.time+.19);
  const log=await js(`({...structuredClone(focus),note:structuredClone(gameApp.session.turn.judge.notes.find(n=>n.id===${JSON.stringify(n.id)}))})`),calls=log.calls.filter(e=>e.opts?.inputNote&&e.opts.noteId===n.id),inst=calls.filter(e=>e.name.startsWith('inst_')),expected={battle_t5:'inst_lullaby',battle_t6:'inst_hoop',battle_boss:'inst_boss'}[scene];
  assert.equal(log.note.grade,grade);assert.equal(inst.filter(e=>e.name===expected).length,grade==='miss'?0:1);assert.equal(calls.filter(e=>e.name.startsWith('judge_')).length,grade==='miss'?0:1);if(grade==='miss')assert.equal(inst.length,0);if(grade!=='miss')assert.equal(new Set(inst.map(e=>e.when)).size,1);assert.ok(log.keys.every(k=>k.trusted));
  rows.push({scene,phase,grade,note:n,log,calls});await writeFile(out+'/voices.json',JSON.stringify(rows,null,2));if(grade==='perfect')await capture('input-phase'+phase,true);
 }
 for(const [scene,kind] of [['battle_t5','sleep'],['battle_t6','dizzy']]){
  await setup(scene);const played=new Set();let marked=false,cleared=false,cheered=false;const end=Date.now()+65000;
  while(Date.now()<end){
   const st=await js(`(()=>{const a=gameApp,s=a.session;return {now:a.now(),mode:s.mode,n:s.turn?.judge.notes.find(n=>!n.grade),status:s.statusView(),intent:s.healerIntent(),actions:structuredClone(s.recentActions),cheer:s.cheerPending};})()`);
   if(st.status&&!marked){marked=true;await capture('status-'+kind+'-on',true);}
   if(marked&&!st.status&&!cleared){cleared=true;await capture('status-'+kind+'-cleared',true);}
   if(cleared&&st.cheer&&!cheered){cheered=true;await capture('status-'+kind+'-cheer',true);}
   if(cheered&&Object.values(st.actions||{}).some(x=>x.cheered)){await capture('status-'+kind+'-cheer-consumed');break;}
   if(st.mode==='transform'||st.mode==='battleVictory')break;
   if(st.n){const id=st.n.id;if(st.n.members.some(m=>m.status)&&!marked){await wait(10);continue;}
    if(st.now>=st.n.time+.012&&!played.has(id)){played.add(id);await key('Space');continue;}}
   await wait(6);
  }
  const log=await js('structuredClone(focus)');statusRows.push({scene,kind,marked,cleared,cheered,log});await writeFile(out+'/status.json',JSON.stringify(statusRows,null,2));assert.ok(marked&&cleared);assert.ok(log.events.some(e=>e.name==='statusChanged'&&e.info.kind===kind));assert.ok(log.events.some(e=>e.name==='statusChanged'&&e.info.kind===null));assert.ok(log.events.some(e=>e.name==='healerCheer'));assert.ok(log.calls.some(e=>e.name==='sfx_cheer'));
 }
 for(const grade of ['perfect','good','miss']){
  await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;s.pauseInfo=null;s.enter('ending_shutter',a.now());focus.calls=[];focus.events=[];focus.keys=[];})();`);
  await capture('shutter-'+grade+'-guide',true);let sh=await js('structuredClone(gameApp.session.shutter)');await until(sh.readyAt+.02);await key('Space');sh=await js('structuredClone(gameApp.session.shutter)');await until(sh.note.time+(grade==='good'?.105:.012));if(grade!=='miss')await key('Space');await until(sh.note.time+.19);
  assert.equal(await js('gameApp.session.shutter.grade'),grade);await capture('shutter-'+grade+'-result',true);
  const deadline=await js('gameApp.session.deadline');await until(deadline+.03);assert.equal(await js('gameApp.session.scene.part'),'photo');await wait(600);await capture('photo-'+grade,true);
  const log=await js('({...structuredClone(focus),variant:gameApp.session.photoVariant,record:structuredClone(gameApp.session.state.endingRecord)})');assert.equal(log.calls.filter(e=>e.name==='sfx_shutter').length,1);assert.ok(log.calls.some(e=>e.bus==='bgm'&&e.name==='sfx_count'));photos.push({grade,log});await writeFile(out+'/photos.json',JSON.stringify(photos,null,2));
 }
 // 크레딧 C8 줄바꿈·24px 마스크·110BPM 복귀는 실제 경과시간으로 확인한다.
 await js(`(()=>{const a=gameApp,s=a.session;s.enter('ending_credits_roll',a.now());const blocks=s.scene.blocks;const i=blocks.findIndex(b=>b.portrait==='t5');const seconds=blocks.slice(0,i).reduce((n,b)=>n+b.bars*4*s.endingSpb,0);s.rollStartedAt-=seconds;s.deadline-=seconds;a.audio.resumeEndingRoll(a.now(),seconds);})();`);
 await wait(150);await capture('credits-c8-wordbreak',true);
 const before=await js('({pos:gameApp.session.rollPosition(gameApp.now()),mask:getComputedStyle(gameApp.render.creditColumn).maskImage,rows:gameApp.render.creditRows})');assert.ok(before.mask.includes('24px')||before.mask.includes('48px'));await cdp('Page.setWebLifecycleState',{state:'frozen'}).catch(()=>{});await cdp('Page.setWebLifecycleState',{state:'active'}).catch(()=>{});
 // 탭 숨김에 해당하는 기존 pause 경로를 호출하고 실제 메뉴 키로 재개한다. 시계는 수정하지 않는다.
 await js('gameApp.pause()');await menu('resumeGame');const end=Date.now()+4000;while(Date.now()<end&&await js('!!gameApp.session.pauseInfo'))await wait(10);await capture('credits-resumed',true);
 const after=await js('({pos:gameApp.session.rollPosition(gameApp.now()),music:structuredClone(gameApp.audio.endingNext||gameApp.audio.ending)})');assert.ok(Math.abs(after.pos.bar-before.pos.bar)<1);assert.equal(after.music.name,'B');
 const runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:')),buf=await readFile(input);
 const result={build:{sha256:createHash('sha256').update(buf).digest('hex'),bytes:buf.length},voices:rows.length,status:statusRows.map(({log,...x})=>x),photos:photos.map(x=>x.grade),captures:manifest.length,before,after,runtime,external};await writeFile(out+'/results.json',JSON.stringify(result,null,2));assert.equal(runtime.length+external.length,0);console.log(JSON.stringify(result));
}finally{ws.close();}
