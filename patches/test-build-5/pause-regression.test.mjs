import {test} from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import{readFileSync}from'node:fs';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/work/test-build-4/rhythm-test.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);const R=b.RhythmGame;
for(const id of ['battle_t1','battle_t2','battle_t3','battle_t4','battle_t5','battle_t6','battle_boss'])test(id+' keeps exact current combat state across pause and repeated resume',()=>{
 const s=new R.Session(R.campaignData());s.enter(id,10);s.state.party.hp=Math.floor(s.state.party.maxHp*.8);
 const n=s.turn.judge.notes.find(n=>n.members.some(m=>m.action==='attack'));s.input(n.time);assert.ok(s.battle.hp<s.battle.maxHp);
 const state=JSON.stringify(s.state),battle=JSON.stringify(s.battle),grades=s.turn.judge.notes.filter(n=>!n.grade).map(n=>[n.id,n.grade,n.errorMs]);const penalties=JSON.stringify(s.flowPenalties),damage=JSON.stringify(s.flowDamage);
 for(let repeat=0;repeat<2;repeat++){
  s.pause(s.t+.01);assert.equal(JSON.stringify(s.state),state,'pause keeps state');assert.equal(JSON.stringify(s.battle),battle,'pause keeps enemy HP/phase/round');
  s.resume(100+repeat*30);s.update(s.deadline+.001);assert.equal(JSON.stringify(s.battle),battle);assert.equal(JSON.stringify(s.state),state);assert.equal(JSON.stringify(s.turn.judge.notes.map(n=>[n.id,n.grade,n.errorMs])),JSON.stringify(grades));assert.equal(JSON.stringify(s.flowPenalties),penalties);assert.equal(JSON.stringify(s.flowDamage),damage);
 }
 const pending=s.turn.judge.notes.find(n=>!n.grade);assert.ok(pending.time-s.t>=s.noteTravel.seconds-1e-8);const hp=s.battle.hp,c=s.state.record.judgeCounts.perfect;s.input(pending.time);assert.equal(s.state.record.judgeCounts.perfect,c+1);assert.ok(s.battle.hp<=hp);
});

for(const id of ['battle_t1','battle_t2','battle_t3','battle_t4','battle_t5','battle_t6','battle_boss'])test(id+' preserves post-transform state and one-shot rewards',()=>{
 const s=new R.Session(R.campaignData());s.enter(id,10);
 for(let phase=0;phase<s.cfg().flow.phases.length;phase++){
  s.battle.phase=phase;s.battle.transformed=phase>0;s.battle.hp=s.battle.maxHp*(phase===0?.9:phase===1?.4:.15);s.startFlow(20+phase*100);s.state.appliedIds=['reward:already-applied'];s.state.pendingRewards={};s.state.party.hp=70;
  const n=s.turn.judge.notes.find(n=>n.members.some(m=>m.action==='attack'));s.input(n.time);s.cheerPending=false;s.applyPartyStatus?.('dizzy',s.t);
  const before=JSON.stringify({state:s.state,battle:s.battle,cheer:s.cheerPending}),remaining=s.partyStatus?s.partyStatus.until-s.t:null;
  s.pause(s.t);s.resume(s.t+20);s.update(s.deadline+.001);assert.equal(JSON.stringify({state:s.state,battle:s.battle,cheer:s.cheerPending}),before);if(remaining!==null)assert.ok(Math.abs(s.partyStatus.until-s.flow.start-remaining)<.01);
  assert.deepEqual(Array.from(s.state.appliedIds),['reward:already-applied']);
 }
});
