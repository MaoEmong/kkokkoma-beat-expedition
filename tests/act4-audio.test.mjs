import {test} from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import vm from'node:vm';
// task#370 4막 소리 연결(patch_act4_core.diff): 마왕 풍금 inst_boss 가 직접 입력(PERFECT·GOOD)과 시범 둘 다에서 셀 음으로 울리고 MISS 는 무음(사람 눈 점검표 8번).
// 4막 데이터가 game/src/data 에 들어오기 전이라 셀·마왕 설정은 이 파일 안 표본(제4막 데이터 초안 모양)을 쓴다. 4막 음원(AUDIO.bossTone)이 없는 빌드면 건너뛴다.
const b={console,structuredClone,performance:{now:()=>1000}};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);const R=b.RhythmGame,AU=b.AUDIO;
const skip=!AU?.bossTone||!AU?.mix?.ACT4_SFX;
const SPB=60/130,CELLS={c_b_organ:{bars:1,lanes:{hero:'00000000',mage:'00000000',healer:'00000000',enemy:'10101010'},enemyPitches:['C4','E4','D4','C4']},c_hmle_big:{bars:1,lanes:{hero:'10001010',mage:'00100011',healer:'10000000',enemy:'00000010'}}};
const BOSS={defendSynth:'inst_boss',defendMelody:{source:'enemyPitches',fallbackByPhase:[['G4','C4','E4','D4'],['G4','A4','G4','E4'],['D4','E4','F4','G4']],playOn:'playerDefendHit',missPlays:false}};
const BATTLE={enemyId:'boss',bgmTrackId:'battle4_boss',crisisTrackId:'battle4_crisis',bgmByPhase:['battle4_boss','battle4_boss','battle4_boss_final']};
function rig(phase=0){const calls=[],bank=AU.synth,old={...bank};for(const n of ['inst_hero','inst_mage','inst_healer','inst_guard','inst_boss','judge_perfect','judge_good','judge_miss','hurt','countin','transform_crown','transform_shadow','transform_appear'])bank[n]=(ctx,when,dest,opts)=>{calls.push({n,when,opts});return when+.1;};
 const audio=new R.AudioEngine();audio.ctx={currentTime:8,createGain:()=>({gain:{value:1,setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},disconnect(){}})};audio.sfx={};audio.bgm={};audio.track='battle4_boss';audio.trackStart=0;audio.tempo={spb:SPB,bpm:130,barSeconds:4*SPB};audio.actId='act4';
 const a=Object.create(R.App.prototype);a.audio=audio;a.now=()=>8;a.inputPerformanceAt=1000;
 a.session={flow:{},t:8,state:{},turn:{role:'party'},scene:{type:'battle',id:'battle_boss'},data:{actId:'act4',battles:{battle_boss:BATTLE},cells:CELLS,enemies:{boss:BOSS}},battle:{id:'battle_boss',phase},cfg:()=>BATTLE,tutorialFlowEnabled:()=>false,cellActivityEnabled:()=>false};
 return {a,audio,calls,queue:()=>Array.from(audio.queue),restore(){for(const k of Object.keys(bank))if(!(k in old))delete bank[k];Object.assign(bank,old);}};}
const ACT={hero:'attack',mage:'magic',healer:'heal',enemy:'defend'};
function press(x,cellId,owners,grade,step){const members=owners.map(o=>({owner:o,action:ACT[o]})),id='n'+step+grade,hitAt=8.01;x.audio.trackStart=hitAt-step/2*SPB;x.a.event('judge',{id,grade,members,time:hitAt,step});for(const m of members){if(m.owner==='enemy')x.a.event('sfx',grade==='miss'?'hit':'defend');x.a.event('nodeAction',{...m,grade,id,hitAt,step,cellId,time:8,damage:0,healed:0});}}
test('4막직접막기성공은그노트의셀음으로inst_boss를입력순간한번울리고MISS는무음이다',{skip},()=>{
 for(const [step,midi] of [[0,60],[2,64],[4,62],[6,60]])for(const g of ['perfect','good']){const x=rig(0);try{press(x,'c_b_organ',['enemy'],g,step);const e=x.calls.filter(c=>c.n==='inst_boss');assert.equal(e.length,1);assert.equal(e[0].opts.midi,midi);assert.equal(e[0].when,8);assert.equal(e[0].opts.stage,1);assert.equal(x.calls.filter(c=>c.n==='inst_guard').length,0);}finally{x.restore();}}
 const x=rig(1);try{press(x,'c_b_organ',['enemy'],'miss',2);assert.equal(x.calls.filter(c=>c.n.startsWith('inst_')).length,0);assert.ok(x.queue().some(e=>e.name==='hurt'));}finally{x.restore();}
});
test('4막시범노트는같은셀같은칸의음으로inst_boss를예약한다',{skip},()=>{
 const x=rig(0);try{x.a.event('flowPlan',[0,2,4,6].map(s=>({id:'g'+s,time:9+s*SPB/2,step:s,cellId:'c_b_organ',ghost:true,members:[{owner:'enemy',action:'defend'}]})));const q=x.queue().filter(e=>e.name==='inst_boss');assert.deepEqual(q.map(e=>e.opts.midi),[60,64,62,60]);for(const e of q){assert.equal(e.opts.judge,'PERFECT');assert.equal(e.opts.vel,undefined);}
  press(x,'c_b_organ',['enemy'],'perfect',4);assert.equal(x.calls.find(c=>c.n==='inst_boss').opts.midi,q[2].opts.midi);}finally{x.restore();}
});
test('4막세레인동시는용사법사풍금을같은순간한번씩내고판정음은한번이며음표없는셀은단계음을쓴다',{skip},()=>{
 const x=rig(1);try{press(x,'c_hmle_big',['hero','mage','enemy'],'perfect',6);const [h,m,e]=['inst_hero','inst_mage','inst_boss'].map(n=>x.calls.filter(c=>c.n===n));assert.ok(h.length===1&&m.length===1&&e.length===1);assert.equal(e[0].opts.midi,67);assert.equal(e[0].opts.withParty,true);assert.ok(e[0].opts.midi<h[0].opts.midi);assert.equal([...x.calls,...x.queue()].filter(c=>(c.n||c.name).startsWith('judge_')).length,1);}finally{x.restore();}
});
test('4막변신은1차왕관반짝2차그림자휘리릭이다',{skip},()=>{
 for(const [phase,want] of [[1,'transform_crown'],[2,'transform_shadow']]){const x=rig(phase);try{x.a.event('sfx','transform');const names=[...x.calls.map(c=>c.n),...x.queue().map(e=>e.name)];assert.ok(names.includes(want));assert.ok(!names.includes('transform_appear'));}finally{x.restore();}}
});
test('4막곡고르기는단계곡위기곡엔딩곡을고른다',{skip},()=>{
 for(const [scene,hp,phase,want] of [[{type:'battle',id:'battle_boss'},1,0,'battle4_boss'],[{type:'battle',id:'battle_boss'},1,2,'battle4_boss_final'],[{type:'battle',id:'battle_boss'},.3,2,'battle4_crisis'],[{type:'minigame',id:'mg_gate',minigameId:'mg_gate'},1,0,'ingame4'],[{type:'ending',id:'ending_bow',bgmTrackId:'event_ending'},1,0,'event_ending']]){
  const a=Object.create(R.App.prototype),set=[];a.audio={track:'title',nextTrack:null,setTrack:id=>set.push(id),setMusicContext(){},musicContextFor:()=>({})};a.session={data:{actId:'act4',minigames:{mg_gate:{bgmTrackId:'ingame4'}}},scene,state:{party:{hp:hp*100,maxHp:100}},battle:{id:scene.id,phase},cfg:()=>BATTLE};
  try{a.update();}catch{}assert.deepEqual(set,[want]);}
 const e=new R.AudioEngine();e.actId='act4';e.musicContext={layer:'boss_s2'};assert.ok(e.scoreFor('battle4_boss').events.some(v=>v.track==='arp'));e.musicContext={layer:'boss_s1'};assert.ok(!e.scoreFor('battle4_boss').events.some(v=>v.track==='arp'));
});
test('4막곡은130BPM으로악보검사를통과하고엔딩곡은110BPM이다',{skip},()=>{
 assert.deepEqual(Array.from(R.validateCampaignScores(AU.scores,R.campaignData(),{requireKick:true})),[]);for(const id of ['battle4_boss','battle4_boss_final','battle4_crisis','ingame4'])assert.equal(AU.scores[id].bpm,130);assert.equal(AU.scores.event_ending.bpm,110);
});

test('엔딩이벤트곡110BPM은4막130BPM세션에서도자기속도와음길이로예약한다',{skip},()=>{const e=new R.AudioEngine(new R.Tempo({bpm:130}));e.ctx={currentTime:1,state:'running'};e.track='event_ending';e.trackStart=1;e.musicUntil=.999;e.nextBeat=3;e.running=true;e.drain=()=>{};assert.doesNotThrow(()=>e.tick());const notes=e.queue.filter(n=>n.bus==='bgm');assert.ok(notes.length);assert.ok(notes.every(n=>n.opts.bpm===110));});
test('동시공격이변신경계를넘어도같은묶음막기음은판정당시단계음이다',{skip},()=>{const x=rig(0);try{const actual=b.DATA_ACT4.enemies.boss;x.a.session.data.enemies.boss=actual;const id='boundary-midi',step=6,members=[{owner:'hero',action:'attack'},{owner:'enemy',action:'defend'}],expected=AU.bossTone(CELLS.c_hmle_big,step,0,actual.defendMelody);x.a.event('judge',{id,grade:'perfect',members,time:8.01,step});x.a.session.battle.phase=1;x.a.event('nodeAction',{owner:'enemy',action:'defend',grade:'perfect',id,hitAt:8.01,step,cellId:'c_hmle_big',time:8});const played=x.calls.find(c=>c.n==='inst_boss');assert.equal(played.opts.stage,1);assert.equal(played.opts.midi,expected);}finally{x.restore();}});
