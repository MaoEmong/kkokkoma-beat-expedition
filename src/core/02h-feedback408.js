'use strict';
// 콘텐츠의71마디 좌표는 유지하고 실제 재생 시간만48마디로 압축한다.
(()=>{
 const R=RhythmGame,P=R.Session.prototype,enter=P.enter,position=P.rollPosition,pause=P.pause,resume=P.finishResume;
 P.enter=function(id,t){const result=enter.call(this,id,t);this.creditClock=null;if(this.scene.part==='roll'){
  const total=this.scene.blocks.reduce((n,b)=>n+b.bars,0)*4*this.endingSpb,seconds=48*4*this.endingSpb;
  this.creditClock={at:this.t,elapsed:0,fast:false,total,rate:total/seconds};this.deadline=this.t+seconds;
 }return result;};
 P.creditElapsed=function(t=this.t){const c=this.creditClock;return c?c.elapsed+Math.max(0,this.presentationTime(t)-c.at)*c.rate*(c.fast?3:1):Math.max(0,t-this.rollStartedAt);};
 P.rollPosition=function(t=this.t){return position.call(this,this.rollStartedAt+this.creditElapsed(t));};
 P.setCreditsFast=function(fast,t=this.t){const c=this.creditClock;if(this.scene.part!=='roll'||this.mode!=='ending'||this.pauseInfo||!c||c.fast===!!fast)return;
  c.elapsed=this.creditElapsed(t);c.at=t;c.fast=!!fast;this.deadline=t+Math.max(0,c.total-c.elapsed)/(c.rate*(c.fast?3:1));this.creditHintUntil=t+3;this.emit('creditsSpeed',{fast:c.fast,time:t});
 };
 P.pause=function(t){if(this.scene.part==='roll'&&this.mode==='ending'&&!this.pauseInfo){this.setCreditsFast(false,t);const c=this.creditClock;c.elapsed=this.creditElapsed(t);c.at=t;}return pause.call(this,t);};
 P.finishResume=function(t){const roll=this.pauseInfo?.endingPart==='roll',result=resume.call(this,t);if(roll&&this.creditClock)this.creditClock.at=t;return result;};
})();
(()=>{const P=RhythmGame.Session.prototype,state=P.rollState;P.rollState=function(t=this.t){const result=state.call(this,t);return result?{...result,hint:this.creditClock?.fast?2:1}:result;};})();
