'use strict';
// TASK723 — 승인된 TASK722 대화 초상 배치. 판9b 전용, game/src 미반영.
// 규칙은 layout.md, 줄별 초상은 speaker-expression-map.json의 portraitByStringId를 쓴다.
// 줄별 키는 승인된 speaker-expression-map.json에서 고정하여 포함한다.
(()=>{
 const R=RhythmGame,P=R.Renderer.prototype;
 const DATA={"op_01":null,"op_02":null,"op_03":null,"op_04":"portrait_hero_brave","op_07":null,"a1_a_01":"portrait_hero_brave","a1_a_03":"portrait_hero_tense","a1_a_05":null,"a1_a_06":"portrait_t1","a1_b_01":"portrait_t1","a1_b_03":"portrait_hero_tense","a1_b_06":"portrait_t2","a1_b_07":"portrait_t2","a1_c_04":"portrait_hero_wince","a1_c_05":"portrait_hero_brave","a1_c_06":"portrait_hero_brave","a2_j_01":null,"a2_j_02":null,"a2_j_03":"portrait_hero_tense","a2_j_04":"portrait_mage_brave","a2_j_05":null,"a2_j_06":"portrait_mage_tense","a2_j_07":"portrait_mage_brave","a2_j_08":"portrait_hero_brave","a2_j_09":null,"a2_d_05":"portrait_t3","a2_d_06":"portrait_hero_brave","a2_e_01":"portrait_t3","a2_e_02":"portrait_mage_tense","a2_e_03":"portrait_t4","a2_e_04":"portrait_mage_brave","a2_f_01":"portrait_t4","a2_f_02":"portrait_mage_brave","a2_f_03":"portrait_mage_brave","a3_j_01":null,"a3_j_02":"portrait_mage_teary","a3_j_03":null,"a3_j_04":null,"a3_j_05":"portrait_hero_wince","a3_j_06":null,"a3_j_07":"portrait_mage_brave","a3_j_08":"portrait_healer_brave","a3_j_09":"portrait_hero_brave","a3_j_10":null,"a3_g_01":"portrait_t5","a3_g_02":"portrait_healer_brave","a3_g_03":"portrait_healer_tense","a3_h_01":"portrait_t5","a3_h_02":"portrait_mage_tense","a3_h_03":"portrait_t6","a3_h_04":"portrait_hero_brave","a3_h_05":"portrait_healer_tense","a3_i_01":"portrait_t6","a3_i_02":"portrait_healer_brave","a3_i_03":"portrait_mage_tense","a3_i_04":"portrait_hero_brave","a4_k_01":null,"a4_k_02":"portrait_boss","a4_k_03":"portrait_hero_brave","a4_k_04":"portrait_boss","a4_k_05":"portrait_healer_brave","a4_k2_01":null,"a4_k2_02":"portrait_mage_tense","a4_k2_03":"portrait_healer_brave","a4_k2_04":"portrait_boss","a4_z_01":"portrait_boss","a4_z_02":null,"a4_z_03":"portrait_boss_smile","a4_z_04":"portrait_hero_brave","a4_z_05":null,"a4_z_06":null,"end_bow_01":null,"end_bow_02":null,"end_bow_03":null,"end_fin":null};
 const MAP=()=>DATA;
 const KIDS=['hero','mage','healer'];
 const sideOf=key=>!key?null:KIDS.some(k=>key.startsWith('portrait_'+k+'_'))?'left':'right';
 // 640×360 기준. D = 현재 장면의 대화창(1·2막 x84 w548, 3·4막 x98 w534).
 R.portrait722Frames=function(D){
  return {
   left:{x:D.x+8,y:D.y+2,w:52,h:52},             // 48×48 초상 + 테두리 2px
   right:{x:D.x+D.w-8-60,y:D.y-2,w:60,h:60}      // 56×56 초상 + 테두리 2px
  };
 };
 // 현재 줄의 화자 초상과, 같은 장면에서 반대쪽에 마지막으로 말한 상대(어둡게)를 고른다.
 R.portrait722State=function(s){
  if(s?.mode!=='cutscene'||!s.scene?.stringIds)return null;
  const ids=s.scene.stringIds,key=MAP()[ids[s.line]]||null;
  if(!key)return {left:null,right:null};
  const side=sideOf(key),other=side==='left'?'right':'left',st={left:null,right:null};
  st[side]={key,dim:false};
  for(let i=s.line-1;i>=0;i--){const k=MAP()[ids[i]];if(k&&sideOf(k)===other){st[other]={key:k,dim:true};break;}}
  return st;
 };
 R.portrait722Dialog=function(s){return s.data.actId==='act3'||s.data.actId==='act4'?ART_LAYOUT_ACT3.set.dialog:ART_LAYOUT.dialog;};
 function frame(ctx,f,key,dim){
  ctx.save();
  ctx.fillStyle='#1e1a2e';ctx.fillRect(f.x,f.y,f.w,f.h);              // 1px 바깥 윤곽
  ctx.fillStyle='#ad7d4e';ctx.fillRect(f.x+1,f.y+1,f.w-2,f.h-2);      // 1px 골판지 테
  ctx.fillStyle='#f7efd9';ctx.fillRect(f.x+2,f.y+2,f.w-4,f.h-4);      // 초상 바탕
  ctx.restore();
  drawSprite(key,f.x+2,f.y+2,{frame:0,scale:1},ctx);                  // 원래 크기 1:1. 축소·리샘플 금지
  if(dim){ctx.save();ctx.fillStyle='rgba(30,26,46,0.45)';ctx.fillRect(f.x+2,f.y+2,f.w-4,f.h-4);ctx.restore();}
 }
 // 1) 기존 이름표 안의 0.25배 아이콘을 그리지 않는다.
 const sprite=drawSprite;
 drawSprite=function(id,x,y,opts,ctx){const s=typeof gameApp==='undefined'?null:gameApp.session;
  if(s?.mode==='cutscene'&&/^portrait_/.test(id)&&(opts?.scale??1)<1)return;return sprite(id,x,y,opts,ctx);};
 // 2) 대사 글자·다음 안내를 초상 칸 밖으로 민다.
 const text=P.layoutText;
 P.layoutText=function(id,value,box,...args){const s=this.app?.session,st=R.portrait722State(s);
  if(st&&(id==='dialog'||id==='dialognext')){const F=R.portrait722Frames(R.portrait722Dialog(s));box={...box};
   if(id==='dialog'){const right=box.x+box.w;if(st.left){box.x=F.left.x+F.left.w+8;box.w=right-box.x;}if(st.right)box.w=F.right.x-8-box.x;}
   if(id==='dialognext'&&st.right)box.x=F.right.x-8-box.w;}
  return text.call(this,id,value,box,...args);};
 // 3) 캔버스가 다 그려진 뒤 초상을 얹는다. 이름표 왼쪽 여백(아이콘 자리)은 없앤다.
 const draw=P.draw640;
 P.draw640=function(...args){const r=draw.apply(this,args),s=this.app.session,st=R.portrait722State(s);
  if(st&&!this.app.menuId()){const F=R.portrait722Frames(R.portrait722Dialog(s));const n=this.nodes.get('speaker');if(n)n.style.paddingLeft='0px';
   for(const side of ['left','right'])if(st[side])frame(this.ctx,F[side],st[side].key,st[side].dim);}
  return r;};
})();
