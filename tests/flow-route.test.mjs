import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);b.GAME_RELEASE=2;const R=b.RhythmGame;
test('연속 전투 포함 제1막 완주는 저장 두 경로·보상·성장 중복 없이 끝난다',()=>{
 const saves=[],s=new R.Session(b.DATA_ACT1,{event:(name,v)=>{if(name==='save')saves.push(R.clone(v));}});s.start(0);const scenes=new Set(),dt=1/120;let t=0;
 for(let frame=0;frame<100000&&s.mode!=='mvpComplete';frame++){
  t+=dt;s.update(t);scenes.add(s.scene.id);
  if(s.mode==='cutscene')s.advance(t);if(s.mode==='caption')s.input(t);
  if(s.mode==='input')for(const n of s.turn.judge.notes)if(!n.grade&&Math.abs(n.time-t)<=dt/2)s.input(t);
 }
 assert.equal(s.mode,'mvpComplete');assert.equal(s.state.record.battles.length,2);assert.equal(s.state.party.maxHp,110);
 assert.ok(s.state.record.battles.every(n=>n.transformed));assert.ok(s.state.record.minigames.every(n=>n.totalRounds===4&&n.successfulRounds===4));
 assert.ok(saves.some(n=>!n.act1Cleared));assert.ok(saves.some(n=>n.act1Cleared));
 for(const checkpoint of [saves.find(n=>!n.act1Cleared),saves.find(n=>n.act1Cleared)]){
  let stored=null;const store=new R.SaveStore({getItem:()=>stored,setItem:(k,v)=>{stored=v;}});assert.equal(store.write(checkpoint).ok,true);
  const read=store.read();assert.equal(read.ok,true);const copy=new R.Session(b.DATA_ACT1);copy.restore(read.data,t+5);
  assert.equal(copy.scene.id,checkpoint.sceneId);assert.equal(copy.state.party.maxHp,checkpoint.party.maxHp);
  assert.equal(new Set(copy.state.appliedIds).size,copy.state.appliedIds.length);
  if(checkpoint.act1Cleared){assert.equal(copy.mode,'mvpComplete');copy.restore(read.data,t+6);assert.equal(copy.state.party.maxHp,110);}
 }
 assert.ok(scenes.has('battle_t1')&&scenes.has('battle_t2')&&scenes.has('camp_act1'));
});
test('합동 이벤트 한 번의 판정이 멤버별로 한 번만 행동·연주 이벤트를 만든다',()=>{
 const events=[],s=new R.Session(b.DATA_ACT1,{event:(name,v)=>{if(name==='nodeAction')events.push(v);}});s.enter('battle_t1',0);s.startFlow(0);
 const one=s.turn.judge.notes[0];one.members=[{owner:'hero',action:'attack'},{owner:'mage',action:'magic'}];
 const result=s.input(one.time);assert.equal(result.grade,'perfect');assert.equal(s.state.combo,1);assert.equal(events.length,2);assert.deepEqual(events.map(v=>v.owner),['hero','mage']);
 s.input(one.time);assert.equal(events.length,2);
});
