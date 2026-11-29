import{previewTest as test}from'./preview705-harness.mjs';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);const P=b.RhythmGame.Renderer.prototype;
test('막 표지 함수에는 엔진 timing의 실제 구간 길이를 전달한다',()=>{
 const s=new b.RhythmGame.Session(b.DATA_ACT1);s.enter('act1_card',10);const r=Object.create(P),saved=b.drawActBanner;let args;
 r.app={session:s};r.ctx={};b.drawActBanner=(...v)=>{args=v;return true;};
 try{assert.equal(typeof r.actBanner,'function');r.actBanner({},10+s.spb*2);assert.equal(args[4].enterBeats,2);assert.equal(args[4].holdBeats,4);assert.equal(args[4].exitBeats,2);assert.equal(args[4].phase,'hold');assert.equal(args[4].totalBeats,8);}finally{b.drawActBanner=saved;}
});
test('타이틀 받침판은 명시한40px 줄높이를20px로 덮어쓰지 않는다',()=>{
 const r=Object.create(P),saved=b.drawLabelPlate;let textArgs;r.ctx={};r.scale=1;r.nodes=new Map([['title',{dataset:{}}]]);r.layoutText=(...v)=>{textArgs=v;};
 b.drawLabelPlate=()=>({text:{x:182,y:117,w:276,h:42},color:'#1e1a2e'});
 try{r.plateText('title','꼬꼬마 박자 원정대',b.ART_LAYOUT.plates.titleLogo,24,{lineHeight:'40px'});assert.equal(textArgs[4].lineHeight,'40px');}finally{b.drawLabelPlate=saved;}
});
test('쉼터 막간 용사는 불과 떨어진 anchor를 쓰고 적HP 표식에는 적 초상을 넘긴다',()=>{
 const names=['drawStageBg','drawEnemy','drawHero','drawLightTint','drawHpBar','drawEnemyPanel','drawLanePanel','drawCombo'],saved=Object.fromEntries(names.map(n=>[n,b[n]])),calls={},r=Object.create(P);r.ctx={};r.size={w:640,h:360};r.rect=()=>{};r.app={now:()=>0};
 for(const name of names)b[name]=(...v)=>{calls[name]=v;return name==='drawStageBg'?'night':undefined;};
 try{r.world640({set:'camp',heroAnchor:b.ART_LAYOUT.scenes.camp.hero.anchor,heroPose:'idle',enemy:{portrait:'portrait_t1',stage:1}}, {},null,0);assert.equal(calls.drawHero[0],246);assert.equal(calls.drawHero[1],286);assert.equal(calls.drawEnemyPanel[5].portrait,'portrait_t1');}finally{Object.assign(b,saved);}
});
test('이동한 행동 카드의18px 글자 칸에 줄높이도 맞춘다',()=>{
 const r=Object.create(P),saved=b.drawActionCardIconR366;let args;r.ctx={};r.scale=1;r.app={session:{state:{face:'brave'}},str:()=> '검 공격'};r.nodes=new Map([['action',{setAttribute(){}}]]);r.layoutText=(...v)=>{args=v;};b.drawActionCardIconR366=()=>{};
 try{r.actionCard('action_card_hero',{},1);assert.equal(args[4].lineHeight,Math.min(20,b.ART_LAYOUT.actionCard.nameText.h)+'px');}finally{b.drawActionCardIconR366=saved;}
});
