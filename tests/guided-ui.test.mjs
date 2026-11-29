import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);
vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
const R=b.RhythmGame;
function renderer(scene){
 const s=new R.Session(R.campaignData());s.enter(scene,10);
 const r=Object.create(R.Renderer.prototype),paint=[];
 Object.assign(r,{app:{session:s,now:()=>s.t,str:id=>b.STRINGS[id]||id,menuId:()=>null},ctx:{},scale:1,nodes:new Map(),labelSurfaces:new Map(),worldPlatesActive:true});
 r.text=function(id,value){this.nodes.set(id,{textContent:value,dataset:{}});};
 b.drawLabelPlate=(x,y,w,h,kind)=>{paint.push({x,y,w,h,kind});return {x,y,w,h,text:{x:x+6,y:y+3,w:w-12,h:h-6},color:'#352844'};};
 return {r,s,paint};
}
test('안내에서 숨긴 제목/알림은 DOM뿐 아니라 받침판도 그리지 않는다',()=>{
 for(const mode of ['caption','lessonCountIn','preview','input','result']){
  const {r,s,paint}=renderer('tutorial');s.mode=mode;
  r.layoutText('heading','연습 안내',{x:168,y:114,w:260,h:46},16);
  r.layoutText('message','이전 알림',{x:168,y:114,w:260,h:46},16);
  assert.equal(paint.length,0,mode);
  assert.equal(r.nodes.get('heading').textContent,'');
  assert.equal(r.nodes.get('message').textContent,'');
 }
});
test('빈 문자열과 공백뿐인 제목은 판이 없고 실제 전투 제목은 유지한다',()=>{
 const {r,paint}=renderer('battle_t1'),box={x:168,y:114,w:260,h:46};
 for(const value of ['',null,undefined,' \n '])r.layoutText('heading',value,box,16);
 assert.equal(paint.length,0);
 r.layoutText('heading','적이 나타났다!',box,16);
 assert.equal(paint.length,0);assert.equal(r.nodes.get('heading').textContent,'');
});
test('빈 판 직접 호출도 그리지 않고 본문 안내와 정상 알림은 보존한다',()=>{
 const {r,s,paint}=renderer('tutorial'),box={x:168,y:114,w:260,h:46};
 r.plateText('heading','연습 안내',box,16);assert.equal(paint.length,0);
 r.layoutText('hint','다른 임시 안내',b.ART_LAYOUT.dialog.text,16);
 assert.equal(r.nodes.get('hint').textContent,b.STRINGS[s.caption.id]);
 s.enter('mg_armor',20);r.layoutText('message','갑옷을 입었어요!',box,16);
 assert.equal(paint.length,1);assert.equal(r.nodes.get('message').textContent,'갑옷을 입었어요!');
});
