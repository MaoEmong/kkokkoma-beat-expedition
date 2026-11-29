'use strict';
// task403: 아트 상태는 판정·시계의 기존 단일 원천에서 읽는다.
(()=>{
 const P=RhythmGame.Session.prototype,input=P.input,update=P.update,enter=P.enter;
 P.rollState=function(t=this.t){
  const p=this.rollPosition(t);if(!p)return null;
  const previous=this.scene.blocks.slice(0,p.index).filter(b=>b.photo&&b.photo!=='keep');
  return {block:p.index,blockAge:p.ageBeats,photo:p.block.photo==='keep'?previous.at(-1)?.photo:p.block.photo,
   keepPhoto:previous.at(-1)?.photo,stack:p.stack.slice().reverse(),hint:t-this.rollStartedAt<3?0:t<this.creditHintUntil?2:1,position:p};
 };
 P.shutterState=function(t=this.t){
  const f=this.shutterFrame(t);return {phase:{guide:'guide',countIn:'count',count:'shoot',result:'flash'}[f.phase],
   step:f.phase==='countIn'?Math.max(0,Math.min(3,4-f.value)):3,count:f.phase==='count'?f.value:0,
   flashAge:f.phase==='result'?(t-(this.shutter.judgedAt??this.shutter.note.hitAt))/this.endingSpb:0,startReady:!!f.ready};
 };
 P.input=function(t){const was=this.scene.part,result=input.call(this,t);if(was==='roll'&&this.scene.part==='roll')this.creditHintUntil=t+1;return result;};
 P.enter=function(id,t){const result=enter.call(this,id,t);if(this.scene.part==='roll')this.rollPageSoundIndex=-1;return result;};
 P.update=function(t){const result=update.call(this,t);
  if(this.scene.part==='roll'&&this.mode==='ending'&&!this.pauseInfo){const index=this.rollPosition(this.presentationTime(t))?.index;if(index!==undefined&&index!==this.rollPageSoundIndex){this.rollPageSoundIndex=index;this.emit('sfx','sfx_page_turn');}}return result;
 };
})();
