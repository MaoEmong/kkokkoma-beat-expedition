import{test}from'node:test';import assert from'node:assert/strict';import vm from'node:vm';import{readFileSync}from'node:fs';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/work/test-build-5/before718/rhythm-test.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);const R=b.RhythmGame;
for(const id of ['battle_t1','battle_t2','battle_t3','battle_t4','battle_t5','battle_t6','battle_boss'])test(id+' hidden enemy labels survive Esc throughout every stage',()=>{
 for(let phase=0;phase<(id==='battle_boss'?3:2);phase++)for(const mode of ['transform','input','battleVictory','defeat']){
  const s=new R.Session(R.campaignData());s.enter(id,10);s.battle.phase=phase;s.battle.transformed=phase>0;
  if(mode==='input')s.startFlow(10);else{s.stopFlow();s.mode=mode;s.deadline=mode==='defeat'?null:15;}
  const a={session:s,menuId:()=>s.mode==='paused'?'pause':null};b.gameApp=a;const r=Object.assign(Object.create(R.Renderer.prototype),{app:a});
  s.pause(12);assert.equal(r.worldLabelSpec('enemy',b.ART_LAYOUT.plates.enemyName),null);
 }
});
