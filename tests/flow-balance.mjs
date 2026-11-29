// 생성 HTML의 실제 전투 로직으로 디자인의 결정적 판정 분포를 대조한다.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import vm from 'node:vm';import assert from 'node:assert/strict';import path from 'node:path';import {createHash} from 'node:crypto';
const input=process.env.GAME_HTML||'game/work/stage3/bundle1.html',html=readFileSync(input),b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(html.toString().match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);b.GAME_RELEASE=2;
const rows=[];
for(const battle of ['battle_t1','battle_t2'])for(const grade of ['good','perfect','miss']){
 const s=new b.RhythmGame.Session(b.DATA_ACT1);s.enter(battle,0);const bars=[0,0];let loops=0;
 while(s.scene.id===battle&&s.mode!=='defeat'&&loops++<5000){
  if(s.mode==='input'){
   const n=s.turn.judge.notes.find(n=>!n.grade),f=s.flow;
   bars[s.battle.phase]=Math.max(bars[s.battle.phase],Math.floor((n.time-f.start)/s.tempo.barSeconds+1e-8)+1);
   const t=n.time+(grade==='good'?.1:grade==='miss'?.151:0);s.update(t);if(grade!=='miss'&&s.mode==='input')s.input(t);
  }else s.update(s.deadline+.001);
 }
 assert.ok(loops<5000,'전투 종료 반복 상한');
 if(grade==='miss'){assert.equal(s.mode,'defeat');assert.equal(s.state.party.hp,0);}else{
  assert.equal(s.scene.id,battle==='battle_t1'?'interlude_b':'interlude_c');assert.equal(s.state.party.hp,100);
  assert.equal(bars[0]+bars[1],grade==='perfect'?24:battle==='battle_t1'?35:36,'디자인 결정적 시뮬레이션 마디 수');
 }
 rows.push({battle,grade,bars,totalBars:bars[0]+bars[1],mode:s.mode,hp:s.state.party.hp,record:s.state.record.battles[0]||null});
}
const report={scope:'화면 비활성 순수 엔진 대조. 사람이 플레이한 시간과 구분.',build:{bytes:html.length,sha256:createHash('sha256').update(html).digest('hex')},rows};
const out=process.env.GAME_BALANCE_REPORT||'game/verification/stage3/engine-balance.json';mkdirSync(path.dirname(out),{recursive:true});writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(rows));
