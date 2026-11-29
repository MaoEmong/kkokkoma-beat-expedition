import{previewTest as test}from'./preview705-harness.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function load(){const b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);return b;}
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
test('405 응원·해제는 중앙 알림만 쓰고 힐러의 발동 문구 판을 중복하지 않는다',()=>{
 const b=load(),R=b.RhythmGame,s=new R.Session(R.campaignData()),r=Object.create(R.Renderer.prototype),plates=[],fx=[];
 s.enter('battle_t6',10);r.app={session:s,str:id=>id};r.ctx={};r.plateText=(...x)=>plates.push(x);b.drawCheerFxR394b=(...x)=>fx.push(x);
 for(const action of ['cheer','clear'])r.drawHealerGain({owner:'healer',grade:'perfect',healerAction:action,healed:0},.2);
 assert.equal(plates.length,0);assert.equal(fx.length,1);
 s.resolveHealer({grade:'perfect'});assert.equal(s.message,'healer_cheer');s.applyPartyStatus('dizzy',s.t);s.resolveHealer({grade:'perfect'});assert.equal(s.message,'status_clear');
});
test('405 회복 수치는 힐러 머리 위 한 곳에 남고 MISS에는 없다',()=>{
 const b=load(),R=b.RhythmGame,s=new R.Session(R.campaignData()),r=Object.create(R.Renderer.prototype),plates=[];s.enter('battle_t5',10);s.state.settings.screenShake=false;r.app={session:s,str:id=>id};r.ctx={};r.plateText=(...x)=>plates.push(x);
 r.drawHealerGain({owner:'healer',grade:'perfect',healerAction:'heal',healed:2},.2);assert.equal(plates.length,1);assert.equal(plates[0][1],'+2');
 r.drawHealerGain({owner:'healer',grade:'miss',healerAction:'heal',healed:0},.2);assert.equal(plates.length,1);
});
test('405 모든 적 단계의 피해 숫자는 전체 수명·흔들림에서 알림·이름판과 겹치지 않는다',()=>{
 const b=load(),R=b.RhythmGame,s=new R.Session(R.campaignData()),r=Object.create(R.Renderer.prototype);r.app={session:s,menuId:()=>null};r.ctx={fillRect(){}};
 for(const id of ['t1','t2','t3','t4','t5','t6','boss'])for(let phase=0;phase<(id==='boss'?3:2);phase++){
  s.enter('battle_'+id,10);s.battle.phase=phase;
  const check=()=>{const name=r.worldLabelSpec('enemy',b.ART_LAYOUT.plates.enemyName).box,boxes=[name,R.messageBox(s,b.ART_LAYOUT),b.ART_LAYOUT.enemyCard];
   for(const n of [1,10,99,999])for(const age of [0,.05,.12,.2,.5,.84,.9,.99]){
    const p=r.damageNumberPoint({owner:'hero',action:'attack',x:520,y:222}),box=b.drawDamageNumber(n,p.x,p.y,age,r.ctx,{grade:'perfect'});if(!box)continue;
    for(const dx of [-3,0,3]){const placed={...box,x:box.x+dx,y:box.y+dx};assert.ok(placed.x>=0&&placed.x+placed.w<=640);for(const plate of boxes.filter(Boolean))assert.ok(!overlap(placed,plate),JSON.stringify({id,phase,n,age,placed,plate}));}
   }
  };if(['act3','act4'].includes(s.data.actId))b.artWithLayoutAct3(check);else check();
 }
});
test('405 파티 피해·회복과 쉼터 회복의 숫자 위치는 유지한다',()=>{
 const b=load(),R=b.RhythmGame,s=new R.Session(R.campaignData()),r=Object.create(R.Renderer.prototype);s.enter('battle_t6',10);r.app={session:s};for(const hit of [{x:314,y:258,action:'defend',damage:10},{x:314,y:258,healed:10,action:'heal'}])assert.deepEqual(JSON.parse(JSON.stringify(r.damageNumberPoint(hit))),{x:314,y:258});
});
