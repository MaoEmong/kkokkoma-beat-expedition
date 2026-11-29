import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function rig(){
 const b={console,structuredClone};b.globalThis=b;vm.createContext(b);
 vm.runInContext(readFileSync('game/src/core/01-logic.js','utf8'),b);
 vm.runInContext(readFileSync('game/src/core/01a-campaign.js','utf8'),b);
 b.AUDIO={};return b;
}
const score=bpm=>({bpm,bars:1,events:[]});
const data=()=>({tempo:{bpm:110},acts:{act1:{tempo:{bpm:110}},act2:{tempo:{bpm:115}}}});
const tracks3=['battle3_t5','battle3_t6','battle3_crisis','ingame3'];

test('3막 곡은 막 데이터의120BPM을 우선하고 잘못된 템포를 거부한다',()=>{
 const b=rig(),d=data();d.acts.act3={tempo:{bpm:120}};
 b.AUDIO.act3Rules={bpm:125,tracks:tracks3};
 const scores=Object.fromEntries(tracks3.map(id=>[id,score(120)]));
 assert.deepEqual(Array.from(b.RhythmGame.validateCampaignScores(scores,d)),[]);
 assert.deepEqual(Array.from(b.RhythmGame.validateCampaignScores({...scores,battle3_t5:score(110)},d)),['battle3_t5:bpm']);
});

test('막 데이터가 아직 없는3막 후보는 음원의 선언된 곡과120BPM으로 검사한다',()=>{
 const b=rig();b.AUDIO.act3Rules={bpm:120,tracks:tracks3};
 const scores={title:score(110),battle2:score(115),...Object.fromEntries(tracks3.map(id=>[id,score(120)]))};
 assert.deepEqual(Array.from(b.RhythmGame.validateCampaignScores(scores,data())),[]);
 assert.deepEqual(Array.from(b.RhythmGame.validateCampaignScores({...scores,ingame3:score(115)},data())),['ingame3:bpm']);
});

test('3막 소속 템포가 없거나 음원에 선언하지 않은 곡이면1막110으로 통과시키지 않는다',()=>{
 const b=rig();assert.deepEqual(Array.from(b.RhythmGame.validateCampaignScores({battle3_t5:score(110)},data())),['battle3_t5:act']);
 b.AUDIO.act3Rules={bpm:120,tracks:tracks3};
 assert.deepEqual(Array.from(b.RhythmGame.validateCampaignScores({battle3_unknown:score(120)},data())),['battle3_unknown:act']);
});

test('후속 막 데이터의130BPM도 같은 막별 검사로 처리한다',()=>{
 const b=rig(),d=data();d.acts.act4={tempo:{bpm:130}};
 const scores={title:score(110),battle2:score(115),battle4:score(130),battle4_crisis:score(130),ingame4:score(130)};
 assert.deepEqual(Array.from(b.RhythmGame.validateCampaignScores(scores,d)),[]);
 assert.deepEqual(Array.from(b.RhythmGame.validateCampaignScores({...scores,battle4:score(120)},d)),['battle4:bpm']);
});

test('2막 데이터 누락은 음원 규칙이 있어도 기존처럼 오류로 남긴다',()=>{
 const b=rig(),d=data();delete d.acts.act2;b.AUDIO.act2Rules={bpm:115,tracks:['battle2']};
 assert.deepEqual(Array.from(b.RhythmGame.validateCampaignScores({battle2:score(115)},d)),['battle2:act']);
});

test('명시적 트랙별 템포 재정의는 막 기본값보다 우선하고 타이틀은1막이다',()=>{
 const b=rig(),d=data();d.acts.act3={tempo:{bpm:120}};
 const scores={title:score(110),battle3_t5:score(130)};
 assert.deepEqual(Array.from(b.RhythmGame.validateCampaignScores(scores,d,{trackTempos:{battle3_t5:{bpm:130}}})),[]);
 assert.ok(b.RhythmGame.validateCampaignScores({...scores,title:score(120)},d,{trackTempos:{battle3_t5:{bpm:130}}}).includes('title:bpm'));
});
