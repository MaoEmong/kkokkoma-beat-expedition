'use strict';
(()=>{
 const P=RhythmGame.Renderer.prototype,column=P.layoutCreditColumn,text=P.layoutText;
 P.layoutCreditColumn=function(s,box,t){return column.call(this,s,box,s.rollStartedAt+s.creditElapsed(t));};
 P.layoutText=function(id,value,box,size,extra){if(id==='endinghint'&&this.app.session.scene.part==='roll')box={x:344,y:332,w:288,h:20};return text.call(this,id,value,box,size,extra);};
})();
// TASK412: 불투명 영역 간 여백8px 이상. 다리를 용사·쓰러진 마녀 사이에 둔다.
// 아트 좌표를 덮어쓰지 않고 이 막간의 소품 호출에만 이동을 적용한다.
RhythmGame.Renderer.prototype.drawStoryProps=function(s,beat){
 if(typeof globalThis.drawStoryPropsR366!=='function')return;
 const c=this.ctx;c.save();try{if(s.scene.id==='interlude_b')c.translate(386-ART_LAYOUT_R366.story.interlude_b.bridge.x,0);return drawStoryPropsR366(s.scene.id,beat,c);}finally{c.restore();}
};
(()=>{const P=RhythmGame.Renderer.prototype,enemy=P.speakingEnemy;
 P.speakingEnemy=function(...args){const e=enemy.apply(this,args);return this.app.session.scene.id==='interlude_i'&&e?.id==='t6'&&e.pose==='defeated'?{...e,x:472}:e;};
})();
// 성문 앞 회오리는 문을 가로질러 걷지 않고 문 왼쪽의 빈 세로 공간으로 내려온다.
// 같은0.8초 등장 시계·기존idle 그림을 써서 성문과의8px 여백을 이동 중에도 유지한다.
(()=>{const P=RhythmGame.Renderer.prototype,draw=P.drawSceneEnemy;
 P.drawSceneEnemy=function(layers,stage,pose,beat,opts={},ctx){const s=this.app?.session;if(s?.scene?.id==='interlude_h2'&&layers?.[0]==='t6_lv1'&&pose!=='defeated'){
  s.trackStoryArrival();const t=s.presentationTime(this.app.now()),arrival=s.storyArrival,p=arrival?Math.max(0,(t-arrival.at)/arrival.seconds):1;
  if(p<1){const c=ctx||this.ctx,y=ART_LAYOUT.enemy.y-Math.round(150*(1-p)*(1-p));return drawEnemy(layers,stage,pose,beat,{...opts,x:ART_LAYOUT.enemy.x,y},c);}
 }return draw.call(this,layers,stage,pose,beat,opts,ctx);};
})();
// 왕관 굴림의 시작점을 몸 왼쪽 빈 땅으로 옮기고, 원래 종착점에는 같은2박에 도착한다.
(()=>{const P=RhythmGame.Renderer.prototype,world=P.world640;
 P.world640=function(v,beat,s,t){if(s?.scene.id!=='interlude_z'||s.line!==1)return world.call(this,v,beat,s,t);
  const sprite=globalThis.drawSprite,age=Math.max(0,(s.presentationTime(t)-s.lineStartedAt)/s.spb),p=Math.min(1,age/ART_LAYOUT_ACT4.defeat.rollBeats);
  globalThis.drawSprite=function(id,x,y,opts,ctx){return sprite(id,id==='prop_boss_crown_roll'?Math.round(x-40*(1-p)):x,y,opts,ctx);};
  try{return world.call(this,v,beat,s,t);}finally{globalThis.drawSprite=sprite;}
 };
})();
