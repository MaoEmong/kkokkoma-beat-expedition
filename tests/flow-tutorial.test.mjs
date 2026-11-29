import {legacyActivityData} from './activity-fixtures.mjs';
import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const b={console,structuredClone,GAME_RELEASE:2};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);b.DATA_ACT1=legacyActivityData(b.DATA_ACT1);if(b.DATA_ACT2)b.DATA_ACT2=legacyActivityData(b.DATA_ACT2);
const R=b.RhythmGame;
test('새 튜토리얼은 네 셀을 연습하고 방어 MISS도 체력을 깎지 않는다',()=>{
 const s=new R.Session(b.DATA_ACT1),ids=[],owners=new Set();s.enter('tutorial',0);
 for(let round=0;round<4;round++){
  ids.push(s.preview.id);s.update(s.deadline+.001);assert.equal(s.turn.role,'tutorial');
  for(const n of s.turn.judge.notes){for(const m of n.members)owners.add(m.owner);if(n.members[0].owner==='hero')s.input(n.time);}
  s.update(s.turn.end+.001);assert.equal(s.state.party.hp,100);s.update(s.deadline+.001);
 }
 assert.deepEqual(ids,['c_h4','c_h3','c_he_b','c_hx_a']);assert.ok(owners.has('hero')&&owners.has('enemy'));assert.equal(s.scene.id,'act1_card');assert.ok(s.state.record.judgeCounts.miss>0);
});
test('튜토리얼 시범과 실제 노트는 같은 주인·행동을 표시하고 상단 리드타임을 지킨다',()=>{
 const s=new R.Session(b.DATA_ACT1);s.enter('tutorial',0);s.activityRound=2;s.beginActivity(10);const batches=[s.preview,s.nextInput];
 for(const batch of batches)for(const n of batch.notes){assert.ok(n.members?.length);assert.ok(Math.abs(n.time-n.enterAt-1.6)<1e-8);const view=R.RendererNoteLayout(s,n.enterAt+.001,b.ART_LAYOUT.lane).find(v=>v.id===n.id);assert.equal(view.owner,n.members[0].owner);assert.equal(view.action,n.members[0].action);}
});
test('튜토리얼 안내는 시범·쉼·빨간별·마무리 설명을 해당 연습에 표시한다',()=>{
 const s=new R.Session(b.DATA_ACT1);s.enter('tutorial',0);assert.equal(typeof R.tutorialHintId,'function');assert.equal(R.tutorialHintId(s),'tut_02_flow');
 const want=['tut_01','tut_03','tut_04_flow','tut_lane_chord'];for(let i=0;i<4;i++){s.activityRound=i;s.beginActivity(i*20);s.update(s.deadline+.001);assert.equal(R.tutorialHintId(s),want[i]);}
});
test('새 튜토리얼 중단 복귀는 셀·주인·행동과 성공 통계를 복원한다',()=>{
 const s=new R.Session(b.DATA_ACT1);s.enter('tutorial',0);s.activityRound=2;s.beginActivity(10);s.update(s.deadline+.001);const before=Array.from(s.turn.judge.notes,n=>n.members.map(m=>m.owner+':'+m.action).join(','));s.input(s.turn.judge.notes[0].time);s.pause(s.t+.001);s.resume(30);s.update(s.deadline+.001);
 assert.equal(s.turn.id,'c_he_b');assert.deepEqual(Array.from(s.turn.judge.notes,n=>n.members.map(m=>m.owner+':'+m.action).join(',')),before);assert.ok(s.turn.judge.notes.every(n=>!n.grade&&n.enterAt>=s.t-1e-8));assert.equal(s.activityCounts.perfect,0);
});
