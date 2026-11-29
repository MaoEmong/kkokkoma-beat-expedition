import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);b.GAME_RELEASE=2;const R=b.RhythmGame;
function session(hooks={}){const events=[],s=new R.Session(b.DATA_ACT1,{event(name,value){events.push({name,value});hooks.event?.(name,value);}});s.enter('battle_t1',0);s.update(s.deadline+.001);return {s,events};}
test('행동은 노트 주인에게 귀속하고 현재 판정으로 오른10콤보 보너스를 즉시 쓴다',()=>{
 const {s,events}=session();s.state.combo=9;const first=s.turn.judge.notes.find(n=>n.members[0].owner==='hero');s.input(first.time);
 const hit=events.find(e=>e.name==='nodeAction').value;assert.equal(hit.owner,'hero');assert.equal(hit.action,'attack');assert.equal(hit.damage,11);assert.equal(s.state.combo,10);
 const defend=s.turn.judge.notes.find(n=>n.members[0].owner==='enemy'),hp=s.state.party.hp;s.input(defend.time+.1);const block=events.filter(e=>e.name==='nodeAction').at(-1).value;assert.equal(block.owner,'enemy');assert.equal(block.action,'defend');assert.equal(block.damage,0);assert.equal(s.state.party.hp,hp);
});
test('헛박 감점은 이후 위력만 줄이고 상한에 멈추며 다음 프레이즈에는 남지 않는다',()=>{
 const {s,events}=session(),all=s.turn.judge.notes,first=all.find(n=>n.members[0].owner==='hero'),next=all.find(n=>n.time>first.time&&n.members[0].owner==='hero'),later=all.find(n=>n.phraseKey!==first.phraseKey&&n.members[0].owner==='hero');
 s.input(first.time);const hp=s.battle.hp;for(let i=0;i<10;i++)assert.equal(s.input(first.time+.16+i*.001).grade,'stray');assert.equal(s.battle.hp,hp,'지난 피해는 그대로');assert.equal(s.flowPenalties[first.phraseKey],.3);
 s.input(next.time);assert.equal(events.filter(e=>e.name==='nodeAction'&&e.value.id===next.id).at(-1).value.damage,7);
 for(const n of all)if(!n.grade&&n.time<later.time)s.input(n.time);
 assert.equal(s.flowPenalties[later.phraseKey]??0,0);s.input(later.time);assert.ok(events.filter(e=>e.name==='nodeAction'&&e.value.id===later.id).at(-1).value.damage>=10);
});
test('얼리·레이트 보정 모두 마지막GOOD 정확한 경계까지 프레이즈를 유지한다',()=>{
 for(const offset of [-250,0,250]){
  const {s}=session();s.state.settings.latencyOffsetMs=offset;s.startFlow(10);const key=s.turn.judge.notes[0].phraseKey,last=s.turn.judge.notes.filter(n=>n.phraseKey===key).at(-1),deadline=last.time+.15+offset/1000;
  const result=s.input(deadline);assert.equal(result.id,last.id);assert.equal(result.grade,'good');s.update(deadline);assert.equal(s.flow.closedKeys.has(key),false);s.update(deadline+.00001);assert.equal(s.flow.closedKeys.has(key),true);
 }
});
test('승리는 미래노트MISS를 만들지 않고 미래 시범음만 취소하며 BGM·유효입력 잔음은 남긴다',()=>{
 const audio=new R.AudioEngine();audio.ctx={currentTime:8};const stopped=[],disconnected=[];audio.queue=[{name:'demo',opts:{gameplay:true},when:9},{name:'bgm',opts:{},bus:'bgm',when:9}];
 audio.voices=[{gameplay:true,when:9,gate:{disconnect(){disconnected.push('demo');}},sources:[{stop(){stopped.push('demo');}}]},{gameplay:false,when:9},{gameplay:true,inputNote:true,when:8.002}];
 const app={audio}, {s}=session({event(name,value){if(name==='flowStop')R.App.prototype.event.call(app,name,value);}});app.session=s;s.battle.phase=1;s.battle.transformed=true;s.battle.hp=1;s.startFlow(s.t);
 const first=s.turn.judge.notes.find(n=>n.members[0].owner==='hero'),future=s.turn.judge.notes.filter(n=>n.time>first.time);s.input(first.time);const counts=JSON.stringify(s.state.record.judgeCounts);
 assert.equal(s.mode,'battleVictory');assert.equal(s.flow,null);assert.equal(s.turn,null);assert.equal(s.battle.hp,0);assert.equal(s.input(first.time+.5),null);s.update(s.deadline+.001);
 assert.equal(JSON.stringify(s.state.record.judgeCounts),counts);assert.ok(future.every(n=>n.grade===null));assert.deepEqual(Array.from(audio.queue,n=>n.name),['bgm']);assert.deepEqual(stopped,['demo']);assert.deepEqual(disconnected,['demo']);assert.equal(audio.voices.length,2);
});
