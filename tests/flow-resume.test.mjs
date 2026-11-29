import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const b={console,structuredClone,GAME_RELEASE:2};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);const R=b.RhythmGame;
function battle(){const s=new R.Session(b.DATA_ACT1);s.enter('battle_t1',0);s.update(s.deadline+.001);s.input(s.turn.judge.notes[0].time);s.pause(s.t+.01);return s;}
test('연속 프레이즈 복귀는 일시정지에서 바꾼 음량·보정·흔들림을 유지한다',()=>{
 const s=battle();s.state.settings.masterVolume=.3;s.state.settings.latencyOffsetMs=200;s.state.settings.screenShake=false;s.resume(50);s.update(s.deadline+.001);
 assert.equal(s.state.settings.masterVolume,.3);assert.equal(s.state.settings.latencyOffsetMs,200);assert.equal(s.state.settings.screenShake,false);const note=s.turn.judge.notes[0];assert.equal(s.input(note.time+.2).grade,'perfect');
});
test('같은 프레이즈를 여러 번 재개해도 라운드는 한 번만 세고 입력 결과는 처음으로 복원한다',()=>{
 const s=battle();assert.equal(s.battle.round,1);
 for(let i=0;i<3;i++){s.resume(50+i*20);s.update(s.deadline+.001);const n=s.turn.judge.notes[0];s.input(n.time);assert.equal(s.battle.round,1);assert.equal(s.state.record.judgeCounts.perfect,1);s.pause(s.t+.01);assert.equal(s.state.record.judgeCounts.perfect,0);assert.equal(s.battle.round,1);}
});
test('겹치는GOOD 창에서 다음 프레이즈를 먼저 쳐도 직전 미판정 방어 노트는 복귀 뒤 남는다',()=>{
 const data=structuredClone(b.DATA_ACT1);data.tuning.comfortGag.enabled=false;const s=new R.Session(data);s.enter('battle_t1',0);s.battle.phase=1;s.battle.transformed=true;s.battle.hp=99999;s.startFlow(10);
 const notes=s.turn.judge.notes,next=notes.find(n=>n.phraseKey==='1:0:2'&&n.step===0),prior=notes.filter(n=>n.time<next.time).at(-1);assert.equal(prior.members[0].action,'defend');assert.ok(next.time-prior.time<.3);
 for(const n of notes)if(n.time<prior.time)s.input(n.time);
 assert.equal(s.input(next.time-.13).id,next.id);assert.equal(prior.grade,null);s.pause(s.t+.001);s.resume(100);s.update(s.deadline+.001);
 const pending=s.turn.judge.notes.find(n=>n.id===prior.id);assert.ok(pending,'직전 방어 노트를 삭제하면 안 됨');assert.equal(pending.grade,null);const hp=s.state.party.hp;s.update(pending.time+.151);assert.equal(pending.grade,'miss');assert.equal(s.state.party.hp,hp-s.cfg().flow.missDamageByPhase[s.battle.phase]);
});
