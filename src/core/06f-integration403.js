'use strict';
(()=>{
 const R=RhythmGame,A=R.AudioEngine.prototype,P=R.App.prototype,section=A.setEndingSection,event=P.event,update=P.update;
 A.setEndingSection=function(name,at){const info=section.call(this,name,at);if(!info)return info;
  this.pendingMusicContext=null;this.nextTrack={id:'event_ending',when:info.when};return info;
 };
 A.resumeEndingRoll=function(when,elapsed){const info=this.setEndingSection('B',when);if(!info)return;this.endingNext.from+=elapsed/info.spb;};
 P.event=function(name,info){
  if(name==='shutter'){this.session.shutter.judgedAt=info.time;this.audio.play('sfx_shutter',{judge:info.grade});}
  if(name==='scene'&&info?.part==='photo')this.audio.play('sfx_page_turn');
  const result=event.call(this,name,info);
  if(name==='scene'&&info?.part==='roll')this.audio.setEndingSection('B',this.now());
  return result;
 };
 P.update=function(){const resuming=this.session.pauseInfo?.endingPart==='roll'&&this.session.mode==='countIn';const result=update.call(this);
  if(resuming&&!this.session.pauseInfo){const s=this.session;this.audio.resumeEndingRoll(this.now(),s.presentationTime(this.now())-s.rollStartedAt);}return result;
 };
})();
