import{previewTest as test}from'./preview705-harness.mjs';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);const P=b.RhythmGame.Renderer.prototype;
test('등장 중에는 전용 적 등장 함수만 호출하고 이름판 표시 여부를 받는다',()=>{
 const names=['drawStageBg','drawEnemy','drawEnemyEntrance','drawHero','drawLightTint','drawHpBar','drawEnemyPanel','drawLanePanel','drawCombo'],saved=Object.fromEntries(names.map(n=>[n,b[n]])),calls=[],r=Object.create(P);r.ctx={};r.size={w:640,h:360};r.rect=()=>{};
 for(const name of names)b[name]=(...v)=>{calls.push({name,v});return name==='drawEnemyEntrance'?{showName:false}:undefined;};
 try{r.world640({enemy:{id:'t1',layers:['t1_lv1','t1_lv2'],stage:1,entranceProgress:.5},heroPose:'idle'},{});assert.equal(calls.filter(c=>c.name==='drawEnemy').length,0);const e=calls.find(c=>c.name==='drawEnemyEntrance');assert.equal(e.v[0],'t1');assert.equal(e.v[1],.5);assert.equal(r.enemyEntranceState.showName,false);}finally{Object.assign(b,saved);}
});
test('타이틀 키 안내는 아트의 전용 종이 판 안쪽에 그린다',()=>{
 const r=Object.create(P);r.ctx={};r.app={menuId:()=> 'title',menuDescriptor:()=>({keyHintId:'title_keys'}),cursor:()=>0,menuItems:()=>[],str:()=> '↑↓ 고르기',audio:{timing:()=>({beatIndex:0,beatPhase:0})},session:{presentationTime:t=>t},now:()=>0};r.menuLayout=()=>({items:[]});let args;r.plateText=(...v)=>{args=v;};r.layoutText=()=>{};r.menu([]);assert.equal(args?.[0],'menukeys');assert.equal(args[2],b.ART_LAYOUT.plates.titleKeyHint);
});
test('적 HP는 막대만 표시하고 600/600·999/999 숫자는 그리지 않는다',()=>{const r=Object.create(P),calls=[];r.ctx={save(){},restore(){},measureText:()=>({width:48})};r.scale=1;r.app={session:{state:{party:{hp:100,maxHp:100}}},str:(id,p)=>p.hp+'/'+p.max};r.layoutText=(...v)=>calls.push(v);for(const hp of [600,999])r.hpNumbers({hp,max:hp});assert.equal(calls.filter(v=>v[0]==='hpEnemy').length,0);assert.equal(calls.filter(v=>v[0]==='hpParty').length,2);});
