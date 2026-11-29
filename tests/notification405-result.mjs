import {input,out,cdp,js,wait,key,capture,manifest,events,ws} from './eye366-lib.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const cases=[];
async function setup(scene,phase=0,healMode=null){return js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;a.gate.clear();s.pauseInfo=null;s.enter(${JSON.stringify(scene)},a.now());s.state.party={hp:${healMode==='heal'?60:scene==='battle_boss'?130:scene==='battle_t5'||scene==='battle_t6'?120:scene==='battle_t3'||scene==='battle_t4'?110:100},maxHp:${scene==='battle_boss'?130:scene==='battle_t5'||scene==='battle_t6'?120:scene==='battle_t3'||scene==='battle_t4'?110:100}};s.state.partyMembers=s.data.actId==='act1'?['hero']:s.data.actId==='act2'?['hero','mage']:['hero','mage','healer'];s.state.seen=Object.keys(s.data.cells);if(s.scene.type==='battle'){s.battle.phase=${phase};s.battle.transformed=${phase}>0;s.beginHero(a.now());}if(${healMode==='clear'})s.applyPartyStatus('dizzy',a.now());probe405.events=[];probe405.keys=[];probe405.frames=[];probe405.errors=[];return {id:s.scene.id,type:s.scene.type,now:a.now()};})();`);}
async function playTarget(predicate,style='hit'){
 const end=Date.now()+28000,done=new Set();
 while(Date.now()<end){
  const st=await js(`(()=>{const a=gameApp,s=a.session;return {now:a.now(),mode:s.mode,type:s.scene.type,ready:s.caption?.readyAt,n:structuredClone(s.turn?.judge.notes.find(n=>!n.grade)),last:s.lastJudge,at:s.lastJudgeAt,scene:s.scene.id};})();`);
  if(st.mode==='caption'){if(st.now>=st.ready+.02)await key('Space');else await wait(10);continue;}
  if(st.mode==='input'&&st.n&&!st.n.ghost){const n=st.n,wanted=predicate(n);if(style==='miss'&&wanted){while(await js('gameApp.now()')<n.time+.17)await wait(6);return {target:n,style};}
   if(st.now>=n.time+.008&&!done.has(n.id)){done.add(n.id);await key('Space');if(wanted)return {target:n,style};continue;}}
  await wait(5);
 }
 throw Error('실제 입력 표본 대기 상한 '+JSON.stringify(await js('({scene:gameApp.session.scene.id,mode:gameApp.session.mode})')));
}
async function record(name,detail){
 await capture(name,true);const shots=manifest.slice(-3),log=await js('({events:structuredClone(probe405.events),keys:structuredClone(probe405.keys),frames:structuredClone(probe405.frames),errors:structuredClone(probe405.errors)})');
 assert.ok(log.keys.every(k=>k.trusted));assert.equal(log.errors.length,0,JSON.stringify(log.errors.slice(0,2)));
 for(const m of shots){const labels=m.text.filter(n=>n.visible&&['message','heal'].includes(n.id)).map(n=>n.text);assert.equal(labels.length,new Set(labels).size,'알림 중복 '+JSON.stringify(labels));for(const n of m.text.filter(n=>['message','heal'].includes(n.id)))assert.ok(n.scrollH<=n.clientH+1&&n.scrollW<=n.clientW+1);}
 const row={name,...detail,shots:shots.map(x=>x.file),...log};cases.push(row);await writeFile(out+'/cases.json',JSON.stringify(cases,null,2));console.log(name+' 확인');
}
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(250);await key('Space');
 await js(`(()=>{const a=gameApp,r=a.render;window.probe405={frame:null,frames:[],events:[],keys:[],errors:[]};const draw=r.draw;r.draw=function(...args){const f=probe405.frame={numbers:[],plates:[],now:a.now()};const result=draw.apply(this,args);const labels=[...this.nodes].filter(([id,n])=>n.dataset.used==='1'&&['message','heal'].includes(id)&&n.textContent).map(([id,n])=>({id,text:n.textContent}));f.labels=labels;
 if(f.numbers.length){for(const n of f.numbers)for(const p of f.plates)if(n.box.x<p.box.x+p.box.w&&n.box.x+n.box.w>p.box.x&&n.box.y<p.box.y+p.box.h&&n.box.y+n.box.h>p.box.y)probe405.errors.push({kind:'number-plate-overlap',scene:a.session.scene.id,n,p});probe405.frames.push(f);}if(labels.length!==new Set(labels.map(x=>x.text)).size)probe405.errors.push({kind:'duplicate',labels});return result;};
 const damage=drawDamageNumber;window.drawDamageNumber=function(n,x,y,age,c,opts){const box=damage(n,x,y,age,c,opts);if(box){const t=(c||r.ctx).getTransform();probe405.frame?.numbers.push({n,age,opts:structuredClone(opts),box:{...box,x:box.x+t.e,y:box.y+t.f}});}return box;};
 const plate=r.plateText;r.plateText=function(id,value,box,...args){if(value&&['message','heading','enemy','heal'].includes(id))probe405.frame?.plates.push({id,value,box:{...box}});return plate.call(this,id,value,box,...args);};
 const event=a.event;a.event=function(name,info){if(['judge','nodeAction','statusChanged','healerCheer','partyHeal'].includes(name))probe405.events.push({name,info:structuredClone(info),now:a.now()});return event.call(this,name,info);};document.addEventListener('keydown',e=>probe405.keys.push({code:e.code,trusted:e.isTrusted,now:a.now()}),true);})();`);
 for(const id of [])for(let phase=0;phase<(id==='boss'?3:2);phase++){
  const scene='battle_'+id;await setup(scene,phase);const detail=await playTarget(n=>n.members.some(m=>['attack','magic'].includes(m.action)));await record('damage-phase'+phase,{scene,phase,...detail});
 }
 for(const mode of []){
  await setup('battle_t6',0,mode);const detail=await playTarget(n=>n.members.some(m=>m.owner==='healer'));
  const healer=await js('structuredClone(gameApp.session.recentActions.healer)');assert.equal(healer.healerAction,mode);await record('healer-'+mode,{scene:'battle_t6',healer,...detail});
  const labels=manifest.slice(-3).flatMap(m=>m.text.filter(n=>['message','heal'].includes(n.id)));if(mode!=='heal')assert.ok(labels.every(n=>n.id!=='heal'));else assert.ok(labels.some(n=>n.id==='heal'));
 }
 for(const scene of ['mg_armor','mg_bridge','mg_spell','mg_firefly','mg_leaf','mg_echo','mg_gate','camp_act1','camp_act2','camp_act3'])for(const style of ['result']){
  await setup(scene);if(scene.startsWith('camp'))await js('gameApp.session.state.party.hp=60');const detail=await playTarget(()=>true,'hit');
  const played=new Set([detail.target.id]),end=Date.now()+90000;let result=false;
  while(Date.now()<end){const st=await js('(()=>{const a=gameApp,s=a.session;return {now:a.now(),mode:s.mode,n:structuredClone(s.turn?.judge.notes.find(n=>!n.grade)),reward:structuredClone(s.rewardPresentation),success:s.activitySuccesses,total:s.activityRound,hp:s.state.party.hp,healed:s.potionHealed};})()');
   if(st.mode==='result'&&(st.reward||scene.startsWith('camp'))){detail.result=st;result=true;break;}
   if(st.mode==='input'&&st.n&&!st.n.ghost&&st.now>=st.n.time+.008&&!played.has(st.n.id)){played.add(st.n.id);await key('Space');}else await wait(5);
  }assert.ok(result,scene+' 결과 미도달');await record(style+'-feedback',{scene,...detail});
 }
 const runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:')),buf=await readFile(input);const results={build:{bytes:buf.length,sha256:createHash('sha256').update(buf).digest('hex')},cases:cases.length,captures:manifest.length,numericFrames:cases.reduce((n,c)=>n+c.frames.length,0),overlap:cases.reduce((n,c)=>n+c.errors.length,0),runtime,external};await writeFile(out+'/results.json',JSON.stringify(results,null,2));assert.equal(runtime.length+external.length,0);console.log(JSON.stringify(results));
}finally{ws.close();}
