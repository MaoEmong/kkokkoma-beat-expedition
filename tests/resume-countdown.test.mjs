import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);
vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
const R=b.RhythmGame;
test('복귀 카운트다운은4·3·2·1이고 네박 뒤 사라진다',()=>{
 assert.equal(typeof R.resumeCountdown,'function');
 const s={mode:'countIn',pauseInfo:{mode:'transform'},resumeStarted:10,spb:.5};
 assert.deepEqual([0,.5,1,1.5].map(dt=>R.resumeCountdown(s,10+dt).value),[4,3,2,1]);
 assert.equal(R.resumeCountdown(s,12),null);
 assert.equal(R.resumeCountdown({...s,mode:'paused'},11),null);
 assert.equal(R.resumeCountdown({...s,pauseInfo:null},11),null);
});
test('복귀 숫자는 박 위상마다 고정48px이며 밝기만 연속적으로 바뀐다',()=>{
 assert.equal(typeof R.resumeCountdown,'function');const s={mode:'countIn',pauseInfo:{},resumeStarted:0,spb:60/115};
 const rows=Array.from({length:241},(_,i)=>R.resumeCountdown(s,i*s.spb/240));
 assert.ok(rows.every(r=>r.fontSize===48&&r.opacity>=.78&&r.opacity<=1));
 assert.ok(rows.every((r,i)=>i===0||Math.abs(r.opacity-rows[i-1].opacity)<.004));
 assert.ok(rows.some(r=>r.opacity<.8));
});
test('복귀 층은 투명하고 테두리 숫자를 글 상자 위쪽에 고정하며 종료 시 입력을 복원한다',()=>{
 assert.equal(typeof R.Renderer.prototype.drawResumeCountdown,'function');
 b.document={createElement(){return {style:{},dataset:{},children:[],append(n){this.children.push(n);},setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];},getAttribute(k){return this[k]??null;}};}};
 const r=Object.create(R.Renderer.prototype),s={mode:'countIn',pauseInfo:{mode:'cutscene'},resumeStarted:0,spb:.5};
 Object.assign(r,{app:{session:s,menuId:()=>null},size:{w:640,h:360},scale:2,ui:{style:{visibility:''},inert:false,setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];},getAttribute(k){return this[k]??null;}},shell:{append(){}}});
 r.drawResumeCountdown(.1);assert.equal(r.ui.style.visibility,'hidden');assert.equal(r.ui.inert,true);assert.equal(r.resumeDigit.textContent,'4');assert.equal(r.resumeLayer.style.background,'transparent');assert.equal(r.resumeDigit.style.webkitTextStroke,4+'px #352844');assert.equal(r.resumeDigit.style.top,'64px');assert.equal(r.resumeDigit.style.fontSize,'96px');
 s.mode='paused';r.drawResumeCountdown(.2);assert.equal(r.ui.style.visibility,'');assert.equal(r.ui.inert,false);assert.equal(r.resumeLayer.style.display,'none');
 s.mode='countIn';r.scale=3;r.drawResumeCountdown(.6);assert.equal(r.resumeDigit.textContent,'3');assert.equal(r.resumeDigit.style.fontSize,'144px');
 s.pauseInfo=null;r.drawResumeCountdown(2);assert.equal(r.ui.style.visibility,'');assert.equal(r.ui.inert,false);
});
test('2막 기술 대열은 전투와 이벤트 모두 용사·법사·힐러 순서다',()=>{
 assert.equal(typeof R.partyFormation,'function');const before=JSON.stringify(b.ART_LAYOUT_ACT2);
 for(const id of ['battle_t3','battle_t4','mg_spell','mg_firefly','camp_act2']){const f=R.partyFormation({data:{actId:'act2'},scene:{id}});assert.ok(f.hero.x>f.mage.x&&f.mage.x>f.healer.x,id);assert.equal(f.hero.y,286);}
 assert.equal(JSON.stringify(b.ART_LAYOUT_ACT2),before);
});
