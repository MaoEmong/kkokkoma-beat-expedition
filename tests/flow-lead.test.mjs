import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);
vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
b.GAME_RELEASE=2;const R=b.RhythmGame;
test('연속 전투의 모든 실제·윤곽 노트가 상단부터 내려오고 렌더 관측 기록을 남긴다',()=>{
 const dt=1/120,L=b.ART_LAYOUT.lane;
 for(const scene of ['battle_t1','battle_t2'])for(const phase of [0,1]){
  const rendered=[],s=new R.Session(b.DATA_ACT1,{event:(name,n)=>{if(name==='noteRendered')rendered.push(n);}});
  s.enter(scene,0);s.battle.phase=phase;s.battle.transformed=phase===1;s.startFlow(0);
  const expected=s.flow.events.reduce((sum,n)=>sum+n.members.length,0),end=s.flow.end;
  for(let t=0;t<=end+.4;t+=dt)R.RendererNoteLayout(s,t,L);
  assert.equal(rendered.length,expected,scene+':'+phase);
  assert.ok(rendered.some(n=>n.ghost));assert.ok(rendered.some(n=>n.role==='enemy'));
  for(const n of rendered){assert.ok(n.enterAt>=n.publishedAt-1e-8);assert.ok(n.firstRenderedAt-n.enterAt<=dt+1e-8,n.id);assert.ok(n.hitAt-n.firstRenderedAt>=1.6-dt-1e-8,n.id);assert.ok(n.y<=n.top+247/1.6*dt+1e-7,n.id);}
 }
});
test('프레이즈 반복과 복귀의 재공개 노트도 이동시간을 줄이지 않는다',()=>{
 const s=new R.Session(b.DATA_ACT1);s.enter('battle_t1',0);s.startFlow(0);
 const oldEnd=s.flow.end;s.flow.appendCycle(oldEnd-s.noteTravel.seconds-s.tempo.barSeconds);
 const repeated=s.flow.events.filter(n=>n.repeated);assert.ok(repeated.length>0);
 for(const n of repeated){assert.ok(n.enterAt>=n.publishedAt);assert.equal(Math.round((n.time-n.enterAt)*1000),1600);}
 const first=s.turn.judge.notes[0];s.input(first.time);s.pause(first.time+.01);s.resume(100);s.update(s.deadline+.001);
 for(const n of s.flow.events){assert.ok(n.enterAt>=s.t-1e-8);assert.equal(n.firstRenderedAt,undefined);}
});
