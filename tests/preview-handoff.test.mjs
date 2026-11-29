import {legacyActivityData} from './activity-fixtures.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);
vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
b.DATA_ACT1=legacyActivityData(b.DATA_ACT1);if(b.DATA_ACT2)b.DATA_ACT2=legacyActivityData(b.DATA_ACT2);
const R=b.RhythmGame;
test('양 막 모든 첫 셀은 예시 안내가 끝난 뒤 실제 노트를 상단에 진입시킨다',()=>{
 for(const [data,ids]of [[b.DATA_ACT1,['battle_t1','battle_t2']],[b.DATA_ACT2,['battle_t3','battle_t4']]])for(const id of ids)for(const phase of [0,1]){
  const s=new R.Session(data===b.DATA_ACT2?R.campaignData():data);s.enter(id,10);s.battle.phase=phase;s.beginHero(10);
  for(let i=0;i<s.flow.segments.length;i++){const demo=s.flow.segments[i];if(!demo.ghost)continue;const live=s.flow.events.find(n=>!n.ghost&&n.cellId===demo.cellId&&n.time>=demo.end);assert.ok(live.enterAt>=demo.end-1e-9,`${id}/${phase}/${demo.cellId}: 안내가 끝나기 ${((demo.end-live.enterAt)*1000).toFixed(1)}ms 전 실제 노트 진입`);assert.ok(live.time-demo.end>=s.noteTravel.seconds-1e-9);}
  assert.ok(s.turn.judge.notes.every(n=>!n.ghost));
 }
});
test('튜토리얼·주문·반딧불·1막 활동은 예시 종료 후 전체 이동 시간을 확보한다',()=>{
 for(const [data,ids]of [[b.DATA_ACT1,['tutorial','mg_armor','mg_bridge']],[b.DATA_ACT2,['mg_spell','mg_firefly']]])for(const id of ids){
  const s=new R.Session(data===b.DATA_ACT2?R.campaignData():data);s.enter(id,10);const demoEnd=s.preview.end,live=s.nextInput.notes[0];assert.ok(live.enterAt>=demoEnd-1e-9,id);assert.equal(s.input(s.preview.notes[0].time),null);s.update(demoEnd);assert.ok(s.turn.judge.notes.every(n=>n.grade===null),id);assert.equal(s.turn.judge.notes[0].id,live.id);assert.equal(s.input(live.time+.1).grade,'good',id);assert.equal(s.state.record.judgeCounts.miss,0,id);
 }
});
test('미입력은 예시 뒤 준비 시간 동안 실패하지 않고 실제 GOOD 창 마감 뒤에만 MISS가 된다',()=>{
 const s=new R.Session(R.campaignData());s.enter('mg_spell',10);const end=s.preview.end,n=s.nextInput.notes[0];s.update(end);s.update(n.time+.149);assert.equal(s.state.record.judgeCounts.miss,0);s.update(n.time+.151);assert.equal(s.state.record.judgeCounts.miss,1);
});
test('첫 예시 뒤 준비 구간의 키는 헛박·피해·실패로 처리하지 않는다',()=>{
 for(const id of ['battle_t1','battle_t3']){const s=new R.Session(R.campaignData());s.enter(id,10);s.beginHero(s.t);const prep=s.flow.segments.find(n=>n.preparing),before=JSON.stringify(s.state.record.judgeCounts);s.update(prep.start+.23);assert.equal(s.input(s.t),null);assert.equal(s.state.record.strayPressCount,0);assert.equal(JSON.stringify(s.state.record.judgeCounts),before);}
});
test('울먹임 위로는 준비 구간 길이와 무관하게 해당 예시와 실제 방어를 함께 지운다',()=>{
 for(const id of ['battle_t1','battle_t3']){const s=new R.Session(R.campaignData());s.enter(id,10);const before=new R.BattleFlow(s.data,s.cfg().flow,0,[],10);s.state.party.hp=20;s.state.face='teary';s.beginHero(10);const removed=before.events.flatMap(n=>n.members.filter(m=>!s.flow.events.some(v=>v.id===n.id&&v.members.some(a=>a.owner===m.owner&&a.action===m.action))).map(m=>({...n,members:[m]})));assert.equal(removed.length,2,id);assert.equal(removed.filter(n=>n.ghost).length,1);assert.ok(removed.every(n=>n.members[0].action==='defend'));assert.equal(removed[0].step,removed[1].step);assert.equal(removed[0].cellId,removed[1].cellId);}
});
