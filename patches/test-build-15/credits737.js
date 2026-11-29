/* TASK737: user-approved opening credits. No clock, picture or later-introduction change. */
var CREDITS737={strings:{
 credit_title_1:'이 이야기를 만든 사람',credit_1_b:'Emong',
 credit_title_ai:'함께 박자를 맞춰 준 친구들',
 credit_ai_1:'게임 제작·프로그램: Claude Code · Codex',
 credit_3_a:'그림: 에테르 AI · Codex 이미지',credit_ai_sound:'소리: Claude Code · Codex'
}};
Object.assign(STRINGS,CREDITS737.strings);Object.assign(STRINGS_ACT4,CREDITS737.strings);
(()=>{
 const patch=data=>{
  const blocks=data?.scenes?.find(s=>s.part==='roll')?.blocks;if(!blocks)return;
  blocks.find(b=>b.titleId==='credit_title_1').lineIds=['credit_1_b'];
  blocks.find(b=>b.titleId==='credit_title_ai').lineIds=['credit_ai_1','credit_3_a','credit_ai_sound'];
 };
 // Private builds append patches after App construction; patch its cached campaign too.
 const a=globalThis.gameApp;
 for(const data of [DATA_ACT4,a?.data,a?.session?.data,...Object.values(a?.data?.acts||{}),...Object.values(a?.session?.data?.acts||{})])patch(data);
 const P=RhythmGame.Renderer.prototype,column=P.layoutCreditColumn;
 P.layoutCreditColumn=function(s,box,t){
  const C=['mouse','touch'].includes(this.app?.inputDevice)?{...box,h:Math.min(box.h,304-box.y)}:box;
  const result=column.call(this,s,C,t),rows=this.creditRows,heading=rows.find(r=>r.id==='credit_title_ai');
  if(!heading)return result;
  // The shorter author group frees this space. Both group gaps stay >=8px,
  // while all character introductions retain their original absolute rows.
  const top=heading.box.y-56,spec={credit_title_ai:[0,26],credit_ai_1:[28,44],credit_3_a:[74,44],credit_ai_sound:[120,44]};
  rows.forEach((r,i)=>{
   const target=spec[r.id];if(!target)return;
   const id='credits403-'+i,n=this.nodes.get(id);if(n?.dataset)n.dataset.used='0';
   r.box={...r.box,y:top+target[0],h:target[1]};
   if(r.box.y+r.box.h<C.y||r.box.y>C.y+C.h)return;
   this.layoutText(id,r.value,r.box,r.size,{fontWeight:r.weight,textAlign:'left',whiteSpace:'normal',wordBreak:'keep-all',overflowWrap:'normal',lineHeight:(r.size+4)*this.scale+'px',overflow:'hidden'});
   const node=this.nodes.get(id);this.creditColumn.append(node);node.style.left=(r.box.x-C.x)*this.scale+'px';node.style.top=(r.box.y-C.y)*this.scale+'px';
  });
  return result;
 };
})();
