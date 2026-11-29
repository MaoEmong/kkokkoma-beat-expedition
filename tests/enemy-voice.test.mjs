import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);
vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
const R=b.RhythmGame;
for(const [id,inst]of Object.entries({t1:'inst_tambourine',t2:'inst_brush',t3:'inst_whistle',t4:'inst_ladle'})){
 test(`${id} 적 입력은 변신 전후의 전용 악기·선율을 쓰고 MISS는 발음하지 않는다`,()=>{
  for(const phase of [0,1])for(const grade of ['perfect','good','miss']){
   const s=new R.Session(R.campaignData());s.enter('battle_'+id,10);s.battle.phase=phase;s.battle.transformed=phase===1;
   s.state.seen=[...new Set(s.cfg().flow.phases.flatMap(p=>p.phrases.flat()))];s.beginHero(10);
   const n=s.turn.judge.notes.find(n=>n.members.some(m=>m.owner==='enemy'));s.turn.judge.notes=[n];
   const calls=[],audio=new R.AudioEngine(s.tempo),a=Object.create(R.App.prototype);
   audio.now=()=>n.time+.01;audio.track=s.data.actId==='act2'?'battle2':'battle1';audio.trackStart=0;
   audio.scheduleEvent=e=>calls.push(e);audio.play=(name,opts)=>calls.push({name,opts});
   Object.assign(a,{session:s,audio,now:audio.now});s.hooks.event=(name,v)=>a.event(name,v);
   if(grade==='miss')s.update(n.time+.151);else s.input(n.time+(grade==='good'?.1:0));
   const enemy=calls.filter(e=>['inst_guard','inst_tambourine','inst_brush','inst_whistle','inst_ladle'].includes(e.name));
   assert.equal(enemy.length,grade==='miss'?0:1);
   if(grade!=='miss'){
    assert.equal(enemy[0].name,inst);assert.equal(enemy[0].opts.stage,phase+1);
    const beat=n.time/s.spb,bar=Math.floor(beat/4),step=Math.floor((beat-bar*4)*2+1e-7);
    assert.equal(enemy[0].opts.midi,b.AUDIO.enemyTone(audio.track,bar,step,id));
    assert.equal(enemy[0].when,audio.now());assert.equal(enemy[0].opts.inputNote,true);
   }
   assert.equal(calls.filter(e=>e.name==='judge_'+grade).length,1);
  }
 });
}
test('알 수 없는 적은 기존 방패 악기와 음높이로 대체한다',()=>{
 const audio=new R.AudioEngine(),calls=[];audio.now=()=>8;audio.track='battle1';audio.trackStart=0;audio.scheduleEvent=e=>calls.push(e);
 audio.playPartyNote({id:'unknown',time:8,step:2},'perfect','enemy',1000,{enemyId:'future',stage:1});
 assert.equal(calls.filter(e=>e.name==='inst_guard').length,1);
 const beat=8/audio.tempo.spb,bar=Math.floor(beat/4),step=Math.floor((beat-bar*4)*2+1e-7);
 assert.equal(calls.find(e=>e.name==='inst_guard').opts.midi,b.AUDIO.guardTone('battle1',bar,step));
});
function inputRig(s,n,track){
 const calls=[],audio=new R.AudioEngine(s.tempo),a=Object.create(R.App.prototype);
 audio.now=()=>n.time;audio.track=track;audio.trackStart=0;audio.scheduleEvent=e=>calls.push(e);audio.play=(name,opts)=>calls.push({name,opts});
 Object.assign(a,{session:s,audio,now:audio.now});s.hooks.event=(name,v)=>a.event(name,v);return calls;
}
test('전투 뒤 새게임 튜토리얼의 방어는 이전 적 악기와 단계를 가져오지 않는다',()=>{
 const s=new R.Session(R.campaignData());s.enter('battle_t3',10);s.battle.phase=1;s.start(20);s.enter('tutorial',21);
 assert.equal(s.battle.id,'battle_t3','이전 전투 객체가 남는 실제 경로');
 s.activityRound=2;s.caption=null;s.guidedCaptionId='tut_04_flow';s.startLesson(22);s.mode='input';
 const n=s.turn.judge.notes.find(n=>n.members.some(m=>m.owner==='enemy'));s.turn.judge.notes=[n];
 const calls=inputRig(s,n,'ingame');s.input(n.time);
 assert.equal(calls.filter(e=>e.name==='inst_guard').length,1);
 assert.equal(calls.filter(e=>e.name==='inst_whistle').length,0);
 assert.equal(calls.find(e=>e.name==='inst_guard').opts.stage,undefined);
});
test('동시 묶음이 변신 경계를 넘더라도 적 악기는 판정 시작 단계로 연주한다',()=>{
 const s=new R.Session(R.campaignData());s.enter('battle_t3',10);s.state.seen=[...new Set(s.cfg().flow.phases.flatMap(p=>p.phrases.flat()))];s.beginHero(10);
 const n=s.turn.judge.notes.find(n=>n.members.some(m=>m.owner==='hero')&&n.members.some(m=>m.owner==='enemy'));s.turn.judge.notes=[n];
 s.battle.hp=s.battle.maxHp*s.cfg().flow.transformAt+1;
 const calls=inputRig(s,n,'battle2');s.input(n.time);
 assert.equal(s.mode,'transform');assert.equal(s.battle.phase,1);
 const enemy=calls.filter(e=>e.name==='inst_whistle');assert.equal(enemy.length,1);assert.equal(enemy[0].opts.stage,1);
});
