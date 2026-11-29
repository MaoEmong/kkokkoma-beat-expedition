import {test} from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import vm from'node:vm';
// task#394 소리 연결(patch_r394_core.diff 2판, task398 core 위): 3막 t5·t6 고유음(inst_lullaby·inst_hoop = demo_lullaby·demo_hoop 별칭)은 직접 누름 PERFECT·GOOD 에 곡 선율 음, MISS 무음 /
// 시범은 task398 enemyDemoId 이름(단계별) + 같은 선율 음·특수 노트 5도 표시 / 응원 노트는 inst_healer 대신 sfx_cheer 하나 /
// 엔딩: bow→A, roll→B(롤 시작), shutter→고리, endingMusic(C) 의 finalChordAt 에 카운트 G5·마지막 화음. 후보 음원·패치가 없는 빌드면 건너뛴다.
const b={console,structuredClone,performance:{now:()=>1000}};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);const R=b.RhythmGame,AU=b.AUDIO;
const skip=!AU?.synth?.demo_lullaby||!AU?.scores?.event_ending_shutter||!R.AudioEngine.prototype.setEndingSection||!R.enemyDemoExtra;
const SPB=.5,INST={t5:'inst_lullaby',t6:'inst_hoop'},DEMO={t5:['demo_lullaby','demo_musicbox'],t6:['demo_hoop','demo_hoop_big']};
function rig(enemyId,phase){const calls=[],bank=AU.synth,old={...bank};for(const n of ['inst_hero','inst_healer','inst_lullaby','inst_hoop','demo_lullaby','demo_musicbox','demo_hoop','demo_hoop_big','inst_rubber','inst_bubble','judge_perfect','judge_good','judge_miss','hurt','countin','sfx_cheer'])bank[n]=(ctx,when,dest,opts)=>{calls.push({n,when,opts});return when+.1;};
 const track=enemyId==='t5'?'battle3_t5':'battle3_t6',audio=new R.AudioEngine();audio.ctx={currentTime:0,createGain:()=>({gain:{value:1,setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},disconnect(){}})};audio.sfx={};audio.bgm=null;audio.track=track;audio.trackStart=0;audio.tempo={spb:SPB,bpm:120,barSeconds:2};audio.actId='act3';audio.musicContext={layer:enemyId+'_s'+(phase+1)};
 const a=Object.create(R.App.prototype),cfg={enemyId,bgmTrackId:track};a.audio=audio;a.inputPerformanceAt=1000;
 a.session={flow:{},t:0,state:{},turn:{role:'party'},scene:{type:'battle',id:'battle_'+enemyId},data:{actId:'act3',battles:{['battle_'+enemyId]:cfg},cells:{},scenes:[],enemies:{t5:{defendSynth:'demo_lullaby',defendSynthByPhase:DEMO.t5},t6:{defendSynth:'demo_hoop',defendSynthByPhase:DEMO.t6}}},battle:{id:'battle_'+enemyId,phase},cfg:()=>cfg,tutorialFlowEnabled:()=>false,cellActivityEnabled:()=>false};
 return {a,audio,calls,track,restore(){Object.assign(bank,old);}};}
function press(x,owners,grade,beat,extra={}){const ACT={hero:'attack',healer:'heal',enemy:'defend'},members=owners.map(o=>({owner:o,action:ACT[o]})),id='n'+beat,hitAt=beat*SPB,step=Math.round((beat%4)*2);x.audio.ctx.currentTime=hitAt;x.a.now=()=>hitAt;
 x.a.event('judge',{id,grade,members,time:hitAt,step});for(const m of members){if(m.owner==='enemy')x.a.event('sfx',grade==='miss'?'hit':'defend');x.a.event('nodeAction',{...m,grade,id,hitAt,step,cellId:'c',time:hitAt,damage:0,healed:0,...(extra[m.owner]||{})});}}
const tone=(track,beat,e)=>AU.enemyTone(track,Math.floor(beat/4),Math.floor((beat%4)*2+1e-7),e);
test('394 3막 고유음은 직접 누름 PERFECT·GOOD 에 곡 선율 음으로 1번, MISS 무음, 시범은 단계별 이름에 같은 음과 특수 표시',{skip},()=>{
 for(const e of ['t5','t6'])for(const phase of [0,1])for(const beat of [0,1.5,13,22.5]){
  for(const g of ['perfect','good','miss']){const x=rig(e,phase);try{press(x,['enemy'],g,beat);const c=x.calls.filter(v=>v.n===INST[e]);assert.equal(x.calls.filter(v=>/rubber|bubble/.test(v.n)).length,0);
   if(g==='miss')assert.equal(c.length,0);else{assert.equal(c.length,1);assert.equal(c[0].opts.midi,tone(x.track,beat,e));assert.equal(c[0].opts.stage,phase+1);}}finally{x.restore();}}
  const y=rig(e,phase);try{y.a.event('flowPlan',[{id:'g',time:beat*SPB,step:Math.round((beat%4)*2),cellId:'c',members:[{owner:'enemy',action:'defend',status:'sleep'}]}]);const q=y.audio.queue.find(v=>v.opts?.noteId==='g');
   assert.equal(q.name,DEMO[e][phase]);assert.equal(q.opts.midi,tone(y.track,beat,e));assert.equal(q.opts.special,true);}finally{y.restore();}}});
test('394 응원 노트는 inst_healer 대신 sfx_cheer 하나, 회복 노트는 inst_healer 그대로',{skip},()=>{
 const x=rig('t5',0);try{x.a.event('healerCheer',{sfx:'sfx_cheer',time:1});press(x,['healer'],'perfect',4,{healer:{healerAction:'cheer'}});assert.equal(x.calls.filter(c=>c.n==='inst_healer').length,0);assert.equal(x.audio.queue.filter(v=>v.name==='sfx_cheer').length,1);}finally{x.restore();}
 const y=rig('t5',0);try{press(y,['healer'],'perfect',4,{healer:{healerAction:'heal'}});assert.equal(y.calls.filter(c=>c.n==='inst_healer').length,1);}finally{y.restore();}});
test('394 엔딩 곡: roll 이 B 를 롤 시작에, endingMusic C 의 finalChordAt 에 카운트 G5·마지막 화음, 곡 끝 뒤 조용',{skip},()=>{
 const E=AU.scores.event_ending,S=60/110,BAR=4*S,audio=new R.AudioEngine(new R.Tempo({bpm:130,beatsPerBar:4})),ctx={currentTime:.5,state:'running'},ev=[];audio.ctx=ctx;audio.bgm=null;audio.actId='act4';audio.continue();audio.scheduleEvent=e=>{if(e.bus==='bgm')ev.push(e);};
 const a=Object.create(R.App.prototype);a.audio=audio;a.now=()=>ctx.currentTime;a.resetMenu=()=>{};a.session={data:{actId:'act4',battles:{},minigames:{},rest:{},scenes:[]},scene:{},state:{party:{hp:1,maxHp:1}}};
 const run=t=>{for(;ctx.currentTime<=t;ctx.currentTime=+(ctx.currentTime+.025).toFixed(6))audio.tick();},scene=(id,part)=>{a.session.scene={type:'ending',id,part,bgmTrackId:'event_ending'};a.event('scene',a.session.scene);};
 scene('ending_bow','bow');run(10);scene('ending_credits_roll','roll');const roll=ctx.currentTime,tB=audio.endingNext.when;assert.ok(tB-roll<=.15);run(tB+E.ending.bBars*BAR+BAR);scene('ending_shutter','shutter');run(ctx.currentTime+2);
 const start=Math.ceil(ctx.currentTime/BAR)*BAR,fin=start+BAR+2*S;a.event('endingMusic',{section:'C',when:start,finalChordAt:fin});run(start+5*BAR+1);
 const cnt=ev.filter(e=>e.name==='sfx_count');assert.equal(JSON.stringify(cnt.map(e=>e.opts.note)),'[76,76,79]');assert.ok(Math.abs(cnt[2].when-fin)<1e-6);
 assert.ok(ev.some(e=>e.name==='inst_pad'&&e.opts.note===72&&Math.abs(e.when-fin)<1e-6));assert.equal(ev.filter(e=>e.when>=start+5*BAR-1e-9).length,0);
 assert.equal(new Set(ev.map(e=>e.when.toFixed(6)+e.name+e.opts.note)).size,ev.length);assert.equal(audio.stats.late,0);});
