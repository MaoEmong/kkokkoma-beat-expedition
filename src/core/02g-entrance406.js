'use strict';
// 등장 동작은 노트 시계를 막지 않고 큐와 동시에 진행한다.
(()=>{
 const R=RhythmGame,P=R.Session.prototype,enter=P.enter,advance=P.advance,presentation=P.battlePresentation,resume=P.finishResume,preview=P.beginPreview,input=P.startInput;
 R.visibleStoryEnemy=function(s){
  if(s.scene?.type!=='cutscene')return null;
  const cfg=s.scene.stage?.enemy,start=s.scene.stringIds?.indexOf(cfg?.enterAtStringId);
  if(cfg&&start>=0&&s.line>=start){const id=cfg.spriteLayer.replace(/_lv\d+$/,''),e=s.data.enemies[id];if(e)return {id,layers:e.spriteLayers,stage:1,pose:'idle'};}
  return R.storyEnemy(s);
 };
 P.trackStoryArrival=function(){const e=R.visibleStoryEnemy(this);if(!e||e.pose==='defeated')return e;
  const key=this.scene.id+':'+e.id;if(this.storyArrival?.key!==key)this.storyArrival={key,id:e.id,at:this.lineStartedAt??this.t,seconds:.8};return e;
 };
 P.enter=function(id,t=this.t){const present=this.trackStoryArrival(),previous=this.storyArrival;const result=enter.call(this,id,t);this.battleStartMotion=null;
  if(this.scene.type==='cutscene'){this.storyArrival=null;this.trackStoryArrival();}
  if(this.scene.type==='battle'&&this.flowEnabled?.()){
   const ready=present?.id===this.cfg().enemyId;this.battleStartMotion={kind:ready?'ready':'walk',at:this.t,seconds:ready?.4:this.tempo.barSeconds,arrivalProgress:ready&&previous?Math.max(0,Math.min(1,(this.t-previous.at)/previous.seconds)):1};
   this.beginHero(this.t);
  }return result;
 };
 P.beginPreview=function(...args){if(this.flow)this.stopFlow();return preview.apply(this,args);};
 P.startInput=function(...args){if(this.flow)this.stopFlow();return input.apply(this,args);};
 P.advance=function(t=this.t){const result=advance.call(this,t);if(this.scene.type==='cutscene')this.trackStoryArrival();return result;};
 P.battlePresentation=function(t=this.t){const result=presentation.call(this,t),motion=this.battleStartMotion,mode=this.pauseInfo?.mode??this.mode;
  if(this.scene.type==='battle'&&motion&&mode==='input'){const age=this.presentationTime(t)-motion.at,p=Math.max(0,Math.min(1,age/motion.seconds));return {...result,entranceProgress:motion.kind==='walk'&&p<1?p:null,readyProgress:motion.kind==='ready'&&p<1?p:null};}return result;
 };
 P.finishResume=function(t){const pausedAt=this.pauseInfo?.pausedAt,result=resume.call(this,t);if(Number.isFinite(pausedAt)){const delta=t-pausedAt;if(this.battleStartMotion)this.battleStartMotion.at+=delta;if(this.storyArrival)this.storyArrival.at+=delta;}return result;};
})();
