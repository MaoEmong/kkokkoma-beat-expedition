'use strict';
// 막 표지 등 draw640이 일찍 반환해도 이전 장면의 DOM 글자를 남기지 않는다.
(()=>{const P=RhythmGame.Renderer.prototype,draw=P.draw;
 P.draw=function(...args){const result=draw.apply(this,args);for(const[id,node]of this.nodes)if(node.dataset.used!=='1'){node.remove();this.nodes.delete(id);}return result;};
})();
// 쉼터는 예시가 아닌 카운트인이다(사용자 변경14의 rest 예외).
// 공통 preview 구조를 재사용하더라도 화면에서는 보기 안내/윤곽 노트를 만들지 않는다.
(()=>{const R=RhythmGame,phase=R.instructionPhase,notes=R.RendererNoteLayout,P=R.Renderer.prototype,hint=P.reviewHint;
 const preparing=s=>s?.scene?.type==='rest'&&s.mode==='countIn'&&!s.pauseInfo&&s.preview?.role==='potion';
 R.instructionPhase=function(s,...args){return preparing(s)?'prepare':phase(s,...args);};
 R.RendererNoteLayout=function(s,...args){return preparing(s)?[]:notes(s,...args);};
 P.reviewHint=function(value,t){return preparing(this.app.session)?this.app.str('camp_guide'):hint.call(this,value,t);};
})();
// 새 엔딩 실루엣의 간격. 그림·손 연결 함수는 유지하고 기술 배치만 조정한다.
(()=>{const slots={witch:32,goblin:101,whistle:173,healer:228,mage:274,hero:321,boss:380,ladle:461,spider:537,bubble:605};
 ART_LAYOUT_R382.slots={...slots};ART_LAYOUT_ACT4.ending.slots={...slots};
})();
// 장면 소품은 새 인물 실루엣 밖에 둔다. 변신용 가림판 좌표는 유지한다.
RhythmGame.storySpeakerRect=function(s){const id=s?.scene?.id,x=({interlude_b:84,interlude_c:84,interlude_c2:370,interlude_d:312,interlude_d2:312,interlude_e:312,interlude_e2:312,interlude_f:312,interlude_f2:370,interlude_i2:370})[id]??326;if(id==='interlude_z'&&s.line>=1)return {x:414,y:278,w:112,h:22};return {x,y:278,w:id==='interlude_i'?80:128,h:22};};
RhythmGame.remasterPropPosition=function(s,id,x,y){
 const scene=s?.scene?.id,mode=s?.pauseInfo?.mode??s?.mode;
 if(scene==='interlude_z'&&id==='prop_boss_crown_roll'){const t=typeof gameApp==='undefined'?s.t:gameApp.now(),age=Math.max(0,(s.presentationTime(t)-s.lineStartedAt)/s.spb),p=Math.min(1,age/ART_LAYOUT_ACT4.defeat.rollBeats);x+=Math.round(48*(1-p));}
 if(scene==='mg_bridge'&&id==='prop_cloth_river')y+=30;
 if(/^camp_act[123]$/.test(scene)&&id==='prop_potion')x=scene==='camp_act1'?180:460;
 if(scene==='battle_t6'&&mode!=='transform'&&id==='prop_castle_gate')x-=190;
 if(s?.scene?.type==='cutscene'&&/^portrait_/.test(id)&&x===328&&y===280){const box=RhythmGame.storySpeakerRect(s);x=box.x+8;y=box.y+4;}
 return {x,y};
};
(()=>{const sprite=drawSprite;
 drawSprite=function(id,x,y,opts,ctx){const p=RhythmGame.remasterPropPosition(typeof gameApp==='undefined'?null:gameApp.session,id,x,y);return sprite(id,p.x,p.y,opts,ctx);};
})();
// 다리 아래 강물과 안내가 겹치지 않도록 이 장면 안내만 인물 위에 둔다.
(()=>{const P=RhythmGame.Renderer.prototype,text=P.layoutText,dialog=drawDialogBox;
 const active=s=>s?.scene.id==='mg_bridge'&&s.mode!=='caption';
 P.layoutText=function(id,value,box,...args){if(id==='hint'&&active(this.app?.session))box={x:188,y:175,w:432,h:20};return text.call(this,id,value,box,...args);};
 drawDialogBox=function(beat,ctx){const s=typeof gameApp==='undefined'?null:gameApp.session;if(active(s))return drawLabelPlate(176,170,456,30,'tag',ctx);return dialog(beat,ctx);};
})();
// 화자 탭은 대화창에 붙인다. 원장 미소는 같은 배율의 새 원본 인계까지 기존 자세를 유지한다.
(()=>{const P=RhythmGame.Renderer.prototype,plate=P.plateText;
 P.plateText=function(id,value,box,...args){const s=this.app?.session;
  if(id==='speaker'&&s?.scene?.type==='cutscene')box={...box,...RhythmGame.storySpeakerRect(s)};
  if(id==='message'&&['mg_spell','mg_firefly','camp_act1','camp_act2'].includes(s?.scene?.id))box={...box,y:box.y+8};
  if(id==='heading'&&s?.data?.actId==='act2'&&RhythmGame.showActTitle(s))box={...box,y:box.y+8};
  return plate.call(this,id,value,box,...args);
 };

})();

// 대화창에 붙인 탭의 자리를 확보한다. 왕관 종착점·등장 시간·원본 배율은 유지한다.
(()=>{const P=RhythmGame.Renderer.prototype,enemy=P.speakingEnemy,boss=drawBoss;
 P.speakingEnemy=function(...args){const e=enemy.apply(this,args);return this.app.session.scene.id==='interlude_i'&&e?.id==='t6'&&e.pose==='defeated'?{...e,x:(e.x??ART_LAYOUT.enemy.x)+20}:e;};
 drawBoss=function(stage,pose,beat,opts={},ctx){const s=typeof gameApp==='undefined'?null:gameApp.session;return boss(stage,pose,beat,s?.scene.id==='interlude_z'?{...opts,x:(opts.x??ART_LAYOUT.enemy.x)+60}:opts,ctx);};
})();
// MISS 잎은 후드 위에서 왼쪽으로 빠져 어깨 옆으로 떨어진다. y·수명·본체·성공 효과는 유지한다.
(()=>{const heal=drawHealFx;
 drawHealFx=function(grade,formation,age,ctx){if(grade==='miss'){const p=formation||ART_LAYOUT_ACT3.party,h=p.healer||ART_LAYOUT_ACT3.party.healer;const sway=Math.round(Math.sin((age||0)*Math.PI*4)*6),bounded=Math.max(-4,Math.min(4,sway)),drift=20*Math.min(1,Math.max(0,age||0)/.3);formation={...p,healer:{...h,x:h.x-10-drift+bounded-sway}};}return heal(grade,formation,age,ctx);};
})();
// 뒤에서 얹는 상태 눈에도 그 프레임의 몸과 같은 장면 변환을 적용한다. HUD는 그대로다.
(()=>{const P=RhythmGame.Renderer.prototype,world=P.world640,draw=P.draw,status=drawStatusFaceR394b,active=new WeakMap(),shown=new WeakMap();
 P.draw=function(...args){if(this.ctx)shown.delete(this.ctx);return draw.apply(this,args);};
 P.world640=function(...args){const c=this.ctx,frame={};shown.set(c,frame);active.set(c,frame);try{return world.apply(this,args);}finally{active.delete(c);}};
 for(const [who,name]of [['hero','drawHero'],['mage','drawMage'],['healer','drawHealer']]){const actor=globalThis[name];globalThis[name]=function(...args){const c=args[5],frame=c&&active.get(c);if(frame&&typeof c.getTransform==='function')frame[who]=c.getTransform();return actor.apply(this,args);};}
 drawStatusFaceR394b=function(who,kind,x,y,pose,ctx,opts){const c=ctx||_ctx(),matrix=c&&shown.get(c)?.[who];if(!matrix||typeof c.setTransform!=='function')return status(who,kind,x,y,pose,ctx,opts);c.save();try{c.setTransform(matrix);return status(who,kind,x,y,pose,c,opts);}finally{c.restore();}};
})();
