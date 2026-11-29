import {test} from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import vm from'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
test('연속전투는윤곽시범과다가오는공격/방어에맞는행동카드를고른다',()=>{const pick=b.RhythmGame.actionCardId,s={scene:{type:'battle'},mode:'input',t:1,presentationTime:t=>t,flow:{segmentAt:()=>({ghost:true})},turn:{role:'party',judge:{notes:[{members:[{action:'attack'}]}]}}};assert.equal(pick(s),'action_card_preview');s.flow.segmentAt=()=>({ghost:false});assert.equal(pick(s),'action_card_hero');s.turn.judge.notes[0].members[0].action='defend';assert.equal(pick(s),'action_card_defend');assert.equal(pick(s,'settings'),null);});
test('시각 큐는 주인과 행동을 아트 owner 계약으로 전달하고 기존 kind도 유지한다',()=>{
 for(const [owner,action]of [['hero','attack'],['mage','magic'],['healer','heal'],['enemy','defend']]){
  const n={id:owner,time:2,enterAt:.4,beat:0,grade:null,members:[{owner,action}]},s={flow:{events:[]},mode:'input',turn:{judge:{notes:[n]}},noteTravel:new b.RhythmGame.NoteTravel(),emit(){}};
  const [view]=b.RhythmGame.RendererNoteLayout(s,.5,b.ART_LAYOUT.lane);assert.equal(view.owner,owner);assert.equal(view.action,action);assert.equal(view.kind,owner==='enemy'?'enemy':'hero');
 }
});
