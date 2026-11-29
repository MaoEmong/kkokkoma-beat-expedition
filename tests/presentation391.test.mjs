import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);
vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
const R=b.RhythmGame;
test('막간에서 나타난 일곱 적은 화자 교대와 전투 입장에서도 화면 밖으로 되돌아가지 않는다',()=>{
 for(const d of [b.DATA_ACT1,b.DATA_ACT2,b.DATA_ACT3,b.DATA_ACT4])for(const sc of d.scenes.filter(x=>d.scenes.some(v=>v.type==='battle'&&v.id===x.next))){
  const s=new R.Session(R.campaignData());s.enter(sc.id,0);let shown=false;
  const r=Object.create(R.Renderer.prototype);r.app={session:s};
  for(let i=0;i<sc.stringIds.length;i++){
   s.line=i;const enemy=r.speakingEnemy(0);if(enemy)shown=true;if(shown)assert.ok(enemy,sc.id+' 화자 교대 시 사라짐');
  }
  assert.ok(shown,sc.id);s.advance(1);assert.equal(s.mode,'input');
  for(let dt=0;dt<2*s.tempo.barSeconds;dt+=.1)assert.equal(s.battlePresentation(1+dt).entranceProgress,null,sc.id+' 재등장');
 }
});
test('직접 전투로 진입하면 기존 화면 밖→등장 연출을 유지한다',()=>{const s=new R.Session(R.campaignData());s.enter('battle_t2',0);assert.equal(s.battlePresentation(0).entranceProgress,0);});
test('적은 그대로 서 있어도 화자 이름표의 초상은 현재 화자만 따른다',()=>{const s=new R.Session(R.campaignData());s.enter('interlude_d2',0);s.line=1;assert.equal(R.storyEnemy(s).id,'t3');assert.equal(R.storyEnemy(s,true),null);});
test('6이벤트·성문·3쉼터 입력은 네박 복귀, 대사·변신·결과는 즉시 복귀한다',()=>{
 for(const id of ['mg_armor','mg_bridge','mg_spell','mg_firefly','mg_leaf','mg_echo','mg_gate','camp_act1','camp_act2','camp_act3']){
  const s=new R.Session(R.campaignData());s.enter(id,0);
  for(let i=0;i<20&&s.mode!=='input';i++){if(s.mode==='caption')s.input(s.caption.readyAt+.01);else s.update((s.turn?s.inputOpenAt():s.deadline||s.t+.1)+.001);}
  assert.equal(s.mode,'input',id);s.pause(s.t+.01);s.resume(100);assert.equal(s.mode,'countIn',id);assert.equal(R.resumeCountdown(s,100).value,4,id);assert.ok(Math.abs(s.deadline-100-4*s.spb)<1e-8);
 }
 for(const mode of ['cutscene','transform','result']){const s=new R.Session(R.campaignData());s.enter(mode==='cutscene'?'interlude_b2':'battle_t2',0);s.mode=mode;s.deadline=10;s.pause(1);s.resume(20);assert.equal(s.mode,mode);assert.equal(R.resumeCountdown(s,20),null);}
});
