import{previewTest as test}from'./preview705-harness.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);
vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
// 3막 단독 경로는 당시3막 구성으로 검사. 3→4막 경계는 act4.test.mjs.
b.DATA_ACT4=undefined;
const R=b.RhythmGame;
function session(scene='battle_t5'){
 assert.equal(typeof b.DATA_ACT3,'object','3막 원본 데이터 연결');
 const s=new R.Session(R.campaignData());s.state.party={hp:120,maxHp:120};s.enter(scene,10);return s;
}
function noteRig(grade,owner='healer',phase=0){
 const events=[],s=session();s.hooks.event=(name,info)=>events.push({name,info});s.battle.phase=phase;s.battle.transformed=!!phase;
 s.state.seen=[...new Set(s.cfg().flow.phases.flatMap(p=>p.phrases.flat()))];s.beginHero(10);
 const n=s.turn.judge.notes.find(n=>n.members.some(m=>m.owner===owner));assert.ok(n);
 s.turn.judge.notes=[n];s.state.party.hp=70;const hp=s.battle.hp,combo=s.state.combo;
 if(grade==='miss')s.update(n.time+.151);else s.input(n.time+(grade==='good'?.1:0));
 return {s,n,events,hp,combo};
}
test('2막막끝저장부터3막14장면으로 이어지고3막은120BPM·4레인이다',()=>{
 const s=session('interlude_f2');s.state.party={hp:90,maxHp:110};s.enter('act2_save',10);assert.equal(s.state.party.maxHp,120);
 assert.equal(s.scene.next,'act3_card');s.update(s.deadline+.001);
 assert.equal(s.scene.id,'act3_card');assert.equal(s.tempo.bpm,120);s.enter('mg_leaf',20);
 assert.deepEqual(Array.from(R.laneOwners(s)),['hero','mage','healer','enemy']);
 assert.equal(s.data.scenes.filter(x=>x.actId==='act3').length,14);
});
test('옛2막완료저장은120체력을보존해3막시작으로이어지고3막완료는130을중복성장시키지않는다',()=>{
 const s=session(),save=s.checkpoint();Object.assign(save,{sceneId:'act2_complete',act1Cleared:true,act2Cleared:true,act3Cleared:false,party:{hp:87,maxHp:120}});save.appliedIds=['growth_act1','growth_act2'];
 s.restore(save,20);assert.equal(s.scene.id,'act3_card');assert.equal(s.state.party.hp,87);assert.equal(s.state.party.maxHp,120);
 s.enter('act3_save',30);assert.equal(s.state.party.maxHp,130);const done=s.checkpoint();s.restore(done,40);assert.equal(s.scene.id,'act3_complete');assert.equal(s.state.party.maxHp,130);s.enter('act3_save',50);assert.equal(s.state.party.maxHp,130);
});
test('3막 표지·중간·완료 체크포인트는 실제 SaveStore에 쓴 뒤 정상으로 읽힌다',()=>{
 const memory=new Map(),store=new R.SaveStore({getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}),s=session();
 for(const id of ['act3_card','interlude_g','battle_t5','interlude_h','act3_complete']){
  s.enter(id,10);assert.equal(store.write(s.checkpoint(),true).ok,true);const read=store.read();assert.equal(read.ok,true,id);assert.equal(read.data.sceneId,id);
 }
 assert.equal(store.valid({...s.checkpoint(),sceneId:'unknown_act3'}),false);
});
test('힐러PERFECT2·GOOD1·MISS0은노트마다회복하고공격피해나콤보배율을붙이지않는다',()=>{
 for(const [grade,heal]of [['perfect',2],['good',1],['miss',0]]){
  const {s,events,hp}=noteRig(grade);const hit=events.find(e=>e.name==='nodeAction'&&e.info.owner==='healer');assert.ok(hit);assert.equal(hit.info.healed,heal);assert.equal(hit.info.damage,0);assert.equal(s.state.party.hp,70+heal);
  if(hit.info.action==='heal'&&events.filter(e=>e.name==='nodeAction').length===1)assert.equal(s.battle.hp,hp);
 }
});
test('힐러는70%이상에서응원하며동시입력콤보는한번이다',()=>{
 const s=session();s.state.seen=[...new Set(s.cfg().flow.phases.flatMap(p=>p.phrases.flat()))];s.beginHero(10);
 const n=s.turn.judge.notes.find(n=>n.members.some(m=>m.owner==='hero')&&n.members.some(m=>m.owner==='healer'));assert.ok(n);s.turn.judge.notes=[n];s.state.party.hp=119;s.state.combo=0;s.input(n.time);assert.equal(s.state.party.hp,119);assert.equal(s.cheerPending,true);assert.equal(s.state.combo,1);
});
test('3막적MISS는t5 9/13·t6 10/15이며패배재시작하한84다',()=>{
 for(const [id,losses]of [['battle_t5',[9,13]],['battle_t6',[10,15]]])for(const phase of [0,1]){
  const s=session(id);s.battle.phase=phase;s.battle.transformed=!!phase;s.state.seen=[...new Set(s.cfg().flow.phases.flatMap(p=>p.phrases.flat()))];s.beginHero(10);
  const n=s.turn.judge.notes.find(n=>n.members.some(m=>m.owner==='enemy'));s.turn.judge.notes=[n];s.state.party.hp=100;s.update(n.time+.151);assert.equal(s.state.party.hp,100-losses[phase]);
  s.battle.startHp=40;s.state.party.hp=0;s.mode='defeat';s.retry(n.time+1);assert.ok(s.state.party.hp>=84);
 }
});
test('힐러맛보기는자동넘김없는안내페이지뒤첫시범1회와연속4라운드로진행한다',()=>{
 const s=session('mg_leaf');assert.equal(s.mode,'caption');s.update(50);assert.equal(s.mode,'caption');s.input(50);
 assert.equal(s.mode,'preview');assert.equal(s.activityFlow.rounds.length,4);
 const third=s.activityFlow.rounds[2];assert.equal(s.activityCaptionId(third.start),'tut_healer_02');
 assert.equal(s.activityFlow.rounds[1].start-s.activityFlow.rounds[0].start,2);
});
test('풀피리 이벤트 중단복귀는 미완료 라운드의 핀 풀도 판정과 함께 되돌린다',()=>{
 const s=session('mg_leaf');s.input(s.caption.readyAt+.01);const n=s.turn.judge.notes[0];s.input(n.time);assert.equal(s.state.leavesBloomed,1);
 s.pause(s.t+.02);assert.equal(s.state.leavesBloomed,0);s.resume(s.t+10);s.update(s.deadline+.001);assert.equal(s.state.leavesBloomed,0);
});
test('풀피리 MISS는 소리나 회복 없이 아트에 실패 등급과 경과박을 전달한다',()=>{
 const s=session('mg_leaf');s.input(s.caption.readyAt+.01);const n=s.turn.judge.notes[0];s.update(n.time+.151);const r=Object.create(R.Renderer.prototype);r.app={session:s};r.ctx={};
 const original=b.drawMgLeaf;let st;b.drawMgLeaf=v=>{st=v;};try{const art=s.artState(s.t+.01);r.drawAct2Mini(s,art,{},art.hero);assert.equal(st.grade,'miss');assert.ok(st.age>=0&&st.age<1);assert.equal(s.state.leavesBloomed,0);}finally{b.drawMgLeaf=original;}
});
test('3막대열은힐러130·법사196·용사280이고변신문구는카드가숨겨진넓은칸이다',()=>{
 const s=session();const f=R.partyFormation(s);assert.deepEqual([f.healer.x,f.mage.x,f.hero.x],[130,196,280]);
 s.mode='transform';s.message='transform_t5';const box=R.messageBox(s,b.ART_LAYOUT);assert.deepEqual([box.x,box.y,box.w,box.h],[168,114,260,46]);
 assert.equal(R.actionCardId(s),null);
});
test('힐러 회복 숫자는 전용 초록 숫자 하나만 그리고 공통 피해 숫자와 중복하지 않는다',()=>{
 const s=session(),event={owner:'healer',action:'heal',grade:'perfect',healed:2,time:10,x:280,y:234};s.recentActions={healer:event};
 const a={session:s,now:()=>10.01,audio:{timing:()=>({})},effects:new R.HitEffects()};a.effects.add(event);
 const names=['drawStageBgAct3','drawHero','drawHealer','drawMage','drawHpBar','drawLightTint','artCaveTint','drawHealFx','drawHealNumber','drawDamageNumber','drawLanePanelMulti','drawLaneHit','drawMultiHit','drawComboLanes'];
 const original=Object.fromEntries(names.map(n=>[n,b[n]])),calls=[];for(const name of names)b[name]=(...args)=>{calls.push({name,args});return name==='drawStageBgAct3'?'day':undefined;};
 const r=Object.assign(Object.create(R.Renderer.prototype),{app:a,ctx:{save(){},restore(){},translate(){}},size:{w:640,h:360},rect(){}});
 r.drawHealerGain=(action,age)=>calls.push({name:'healerGain',action,age});try{for(const retainedAction of [true,false]){calls.length=0;if(!retainedAction)s.recentActions={};r.world640({hp:72,maxHp:120,face:'brave',heroPose:'idle',heroStart:20,healer:{pose:'heal',startBeat:20},notes:[]},{},s,10.01);assert.equal(calls.filter(c=>c.name==='healerGain').length,1,'변신 경계에서 recentActions가 지워져도 확정된 회복 숫자 유지');assert.equal(calls.filter(c=>c.name==='drawDamageNumber').length,0);assert.equal(calls.filter(c=>c.name==='drawHealNumber').length,0);}}finally{Object.assign(b,original);}
});
test('3막전체셀은동시4레인없이힐러정박과1600ms리드타임을지킨다',()=>{
 const s=session();for(const cell of Object.values(b.DATA_ACT3.cells))for(const n of R.cellEvents(cell,s.data.noteKinds,10,s.spb)){
  assert.ok(n.members.length<4);if(n.members.some(m=>m.owner==='healer'))assert.equal(n.step%2,0);
 }
 for(const id of ['battle_t5','battle_t6']){s.enter(id,10);s.beginHero(20);for(const n of s.flow.events){assert.ok(n.enterAt>=n.publishedAt-1e-9);assert.ok(Math.abs(n.hitAt-n.enterAt-1.6)<1e-8);}}
});
