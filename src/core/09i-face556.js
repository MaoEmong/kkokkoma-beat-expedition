'use strict';
// 동결 원본은 유지한다. 자세 전용 그림과 좌표를 함께 선택하는 기술 메타다.
(()=>{
 const R=RhythmGame,offset=artFaceOffset,face=drawFace,healer=_artHealerFace,status=drawStatusFaceR394b;
 const variants={hero_camp:{cough:{variant:'cough'}},hero_move:{slip:{variant:'slip',dy:-54}},
  healer_body:{heal:{variant:'heal'},hurt:{variant:'hurt'},walk:{variant:'walk'}},healer_camp:{sit:{variant:'sit'}}};
 const metadata=(body,anim)=>SPRITES[body]?.faceBox?.poses?.[anim]?.variant||variants[body]?.[anim]?.variant;
 artFaceOffset=function(body,anim){const off=offset(body,anim);if(!off)return off;const v=metadata(body,anim);return v?{...off,...variants[body]?.[anim],variant:v}:off;};
 R.faceLayer=function(type,who,state,body,anim){
  const base=type+'_'+who+'_'+state,off=artFaceOffset(body,anim),variant=off?.variant,id=variant&&SPRITES[base+'_'+variant]?base+'_'+variant:base;
  // slip의 새 dy는 새 그림과 한 묶음이다. 그림이 없으면 기존 좌표도 복원한다.
  return {id,off:id===base?offset(body,anim):off};
 };
 function at(body,anim,off,fn){const current=artFaceOffset;artFaceOffset=function(id,pose){return id===body&&pose===anim?off:current(id,pose);};try{return fn();}finally{artFaceOffset=current;}}
 drawFace=function(who,state,x,y,opts,ctx){if(!opts?.body)return face(who,state,x,y,opts,ctx);const chosen=R.faceLayer('face',who,state,opts.body,opts.anim);return at(opts.body,opts.anim,chosen.off,()=>face(who,chosen.id.slice(('face_'+who+'_').length),x,y,opts,ctx));};
 _artHealerFace=function(c,body,anim,frame,state,x,y,opts){const chosen=R.faceLayer('face','healer',state,body,anim);return at(body,anim,chosen.off,()=>healer(c,body,anim,frame,chosen.id.slice('face_healer_'.length),x,y,opts));};
 drawStatusFaceR394b=function(who,kind,x,y,pose,ctx,opts){
  const T=who==='mage'?ART_MAGE_ANIMS:who==='healer'?ART_HEALER_ANIMS:ART_HERO_ANIMS;
  let na=T[pose]||T.idle;if(SPRITES[na[0]]?.anims&&!SPRITES[na[0]].anims[na[1]])na=T.idle;
  const state=kind==='dizzy'?'dizzy':'sleep',base='status_eyes_'+who+'_'+state,chosen=R.faceLayer('status_eyes',who,state,na[0],na[1]);
  // 원래 상태눈 함수와 v21의 몸 변환 재사용을 유지하며 그 함수의 그림 키만 바꾼다.
  const canvas=_artFrameCanvas,blit=_artBlit;
  if(chosen.id!==base){_artFrameCanvas=function(id,...args){return canvas(id===base?chosen.id:id,...args);};_artBlit=function(c,cv,id,...args){return blit(c,cv,id===base?chosen.id:id,...args);};}
  try{return at(na[0],na[1],chosen.off,()=>status(who,kind,x,y,pose,ctx,opts));}
  finally{_artFrameCanvas=canvas;_artBlit=blit;}
 };
})();
// 화해 이전 쓰러짐·왕관 굴림은 그대로, 사과부터 왕관 없는 원배율 미소 원본을 쓴다.
(()=>{const boss=drawBoss;
 drawBoss=function(stage,pose,beat,opts={},ctx){const s=typeof gameApp==='undefined'?null:gameApp.session,ids=s?.scene?.stringIds,start=ids?.indexOf('a4_z_03');
  if(s?.scene.id==='interlude_z'&&start>=0&&s.line>=start&&SPRITES.boss_lv1_smile){drawEnemy(['boss_lv1_smile'],1,'idle',beat,{...opts,x:(opts.x??ART_LAYOUT.enemy.x)+60},ctx);return true;}
  return boss(stage,pose,beat,opts,ctx);
 };
})();
