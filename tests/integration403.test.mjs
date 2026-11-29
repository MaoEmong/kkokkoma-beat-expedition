import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);
vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
const R=b.RhythmGame;
test('403 롤 상태는 실제 블록·사진 더미·71마디 콘텐츠·사진 더미를 보존한다',()=>{
 const s=new R.Session(R.campaignData());s.enter('ending_credits_roll',10);
 assert.equal(typeof s.rollState,'function');
 const initial=s.rollState(10),middle=s.rollState(10+24*s.endingSpb);
 assert.equal(initial.hint,1);assert.equal(initial.block,0);assert.ok(middle.block>0);
 assert.ok(middle.stack.length<=2);const deadline=s.deadline;s.input(40);assert.equal(s.deadline,deadline);
});
test('403 셔터 상태는 안내·카운트·찰칵 나이를 실제 판정과 공유한다',()=>{
 const s=new R.Session(R.campaignData());s.enter('ending_shutter',10);
 assert.equal(typeof s.shutterState,'function');assert.equal(s.shutterState(10).phase,'guide');
 s.input(12);const n=s.shutter.note;s.input(n.time);const state=s.shutterState(n.time+.1);
 assert.equal(state.phase,'flash');assert.ok(state.flashAge>=0);assert.equal(s.shutter.grade,'perfect');
});
test('403 실제 크레딧 컬럼 배치 경로가 있다',()=>{
 assert.equal(typeof R.Renderer.prototype.layoutCreditColumn,'function');
});
test('403 엔딩 음악 구간 예약과 취소가 독립적으로 동작한다',()=>{
 const a=new R.AudioEngine(new R.Tempo({bpm:130,beatsPerBar:4}));a.now=()=>10;
 assert.equal(typeof a.setEndingSection,'function');
 const info=a.setEndingSection('B',10.2);assert.equal(info.when,10.2);assert.equal(a.endingNext.name,'B');
 a.cancel();assert.equal(a.endingNext,null);assert.equal(a.ending,null);
});
test('403 마왕 3단계 몰래 웃음은 2단계가 아닌 3단계 그림을 쓴다',()=>{
 const calls=[],old=b.drawEnemySmirkR394b;b.drawEnemySmirkR394b=(...args)=>{calls.push(args);return true;};
 try{const s={data:{actId:'act4'},artState:()=>({enemy:{smirk:true}})},r={app:{session:s,now:()=>10}};
  R.Renderer.prototype.drawSceneEnemy.call(r,['boss_lv1','boss_lv2','boss_lv3'],3,'idle',{},{});
  assert.equal(calls[0][0].join(','),'boss_lv3');assert.equal(calls[0][1],1);
 }finally{b.drawEnemySmirkR394b=old;}
});
test('403 실제 레인 경로는 판독 개선된 특수 노트 함수를 우선 호출한다',()=>{
 const s=new R.Session(R.campaignData());s.enter('battle_t5',10);const L=b.artLaneLayout(R.laneOwners(s)),calls=[],saved={panel:b.drawLanePanelMulti,modern:b.drawStatusNoteR394c,old:b.drawStatusNoteR394b,icon:b.drawHealerIntentIconR394b};
 b.drawStatusNoteR394c=kind=>calls.push(kind);b.drawStatusNoteR394b=()=>{};b.drawHealerIntentIconR394b=undefined;
 b.drawLanePanelMulti=()=>{b.drawLaneNode('enemy',L.lanes.at(-1).centerX,L.judgeY+1-L.pxPerBeat,'normal',ctx,{});return L;};
 const ctx={save(){},restore(){},fillRect(){}},r={ctx,app:{session:s,now:()=>10}};
 try{R.Renderer.prototype.drawLanes.call(r,{},[{owner:'enemy',status:'sleep',dBeat:1}]);assert.deepEqual(calls,['sleep']);}
 finally{b.drawLanePanelMulti=saved.panel;b.drawStatusNoteR394c=saved.modern;b.drawStatusNoteR394b=saved.old;b.drawHealerIntentIconR394b=saved.icon;}
});
test('403 크레딧 각 블록 첫 프레임은 쪽 넘김 소리를 한 번만 낸다',()=>{
 const heard=[],s=new R.Session(R.campaignData(),{event:(name,info)=>{if(name==='sfx'&&info==='sfx_page_turn')heard.push(info);}});
 s.enter('ending_credits_roll',10);s.update(10.001);s.update(10.02);assert.equal(heard.length,1);
 const boundary=10+s.scene.blocks[0].bars*4*s.endingSpb;s.update(boundary+.001);s.update(boundary+.02);assert.equal(heard.length,2);
});

 test('403 인물 크레딧도 블록 제목을 보존한다',()=>{
 const document=b.document;b.document={createElement:()=>({style:{},append(){}})};
 const nodes=new Map(),r={scale:1,ui:{append(){}},nodes,app:{str:id=>id},layoutText(id){nodes.set(id,{style:{}});}};
 const s=new R.Session(R.campaignData());s.enter('ending_credits_roll',10);
 try{R.Renderer.prototype.layoutCreditColumn.call(r,s,{x:372,y:40,w:232,h:280},10);
 const rows=r.creditRows,header=rows.find(row=>row.id==='credit_title_2');assert.ok(header);
 const before=rows[rows.indexOf(header)-1],intro=rows.find(row=>row.id==='card_intro_hero'),next=rows.find(row=>row.id==='speaker_mage');
 assert.ok(before.box.y+before.box.h<=header.box.y,'앞 블록과 제목 겹침');assert.ok(intro.box.y+intro.box.h<=next.box.y,'다음 인물과 소개 겹침');
 }finally{b.document=document;}
});
 test('403 실제 셔터 렌더의 섬광 나이는 이른·늦은 입력과 보정 후에도 판정 순간부터 센다',()=>{
 const names=['setArtContext','drawStageBgAct4','drawShutterR394'],saved=Object.fromEntries(names.map(n=>[n,b[n]])),calls=[];
 b.setArtContext=()=>{};b.drawStageBgAct4=()=>{};b.drawShutterR394=st=>{calls.push(st);return {};};
 try{for(const [offset,delta] of [[0,-.1],[0,.1],[250,.35]]){
 const s=new R.Session(R.campaignData());s.state.settings.latencyOffsetMs=offset;s.enter('ending_shutter',10);s.input(12);const hit=s.shutter.note.time+delta;s.input(hit);s.shutter.judgedAt=hit;
 assert.equal(s.shutter.grade,'good');const now=hit+.01,app={session:s,now:()=>now,menuId:()=>null,audio:{timing:()=>({})},str:id=>id};
 R.Renderer.prototype.drawEnding640.call({app,ctx:{},nodes:new Map(),finishEndingNodes(){},layoutText(){} });
 assert.ok(Math.abs(calls.at(-1).flashAge-.01/s.endingSpb)<1e-8);
 }}finally{for(const n of names)b[n]=saved[n];}
});
