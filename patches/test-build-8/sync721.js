// TASK721: one audio-clock plan for count-in, remaining notes and score position.
(()=>{
 const R=RhythmGame,S=R.Session.prototype,A=R.App.prototype,E=R.AudioEngine.prototype;
 const resume=S.resume,finish=S.finishResume,event=A.event,appResume=A.resume,tick=E.tick,cancel=E.cancel;
 S.resume=function(t){
  const p=this.pauseInfo;
  if(p?.flowSnapshot&&this.scene.type==='battle'){
   const music=p.music721||{id:null,start:0},spb=this.spb;
   const countStart=music.start+Math.ceil((t+.14-music.start-1e-9)/spb)*spb;
   const countEnd=countStart+4*spb,anchor=p.flowSnapshot.flow.start,delta=Math.ceil((countEnd+this.noteTravel.seconds+.05-anchor-1e-9)/this.tempo.barSeconds)*this.tempo.barSeconds;
   this.resumeSync721={phase:'countIn',sourceTrack:music.id,sourceOrigin:music.start,spb,countStart,countEnd,delta,noteAnchor:anchor+delta,musicOrigin:music.start+delta,musicResumeAt:countEnd,musicReady:false};
   resume.call(this,t);this.resumeStarted=countStart;this.resumeBeatSeconds=spb;this.deadline=countStart+4*spb;return;
  }
  return resume.call(this,t);
 };
 S.finishResume=function(t){
  const p=this.pauseInfo,plan=this.resumeSync721;
  if(!p?.flowSnapshot||!plan||plan.phase!=='countIn')return finish.call(this,t);
  const travel=this.noteTravel,proto=Object.getPrototypeOf(travel),oldStart=proto.startAfter,anchor=p.flowSnapshot.flow.start;
  // A whole bar shift preserves half-beats, accents and future track switches.
  if(plan.noteAnchor<t+travel.seconds-1e-9){const delta=Math.ceil((t+travel.seconds-anchor-1e-9)/this.tempo.barSeconds)*this.tempo.barSeconds;Object.assign(plan,{delta,noteAnchor:anchor+delta,musicOrigin:plan.sourceOrigin+delta,musicResumeAt:plan.sourceOrigin+Math.ceil((t+.14-plan.sourceOrigin)/this.spb)*this.spb,musicReady:false,rescheduled:true});}
  Object.assign(plan,{phase:'installing',installedAt:t});
  proto.startAfter=function(...args){return this===travel?plan.noteAnchor:oldStart.apply(this,args);};
  try{return finish.call(this,t);}finally{proto.startAfter=oldStart;plan.phase='music';}
 };
 E.cancel=function(){this.resume721=null;return cancel.call(this);};
 E.tick=function(){
  const plan=this.resume721;if(!plan||plan.musicReady)return tick.call(this);
  if(this.now()+this.ahead>=plan.musicResumeAt){this.musicUntil=plan.musicResumeAt-1e-6;plan.musicReady=true;return tick.call(this);}
  // Keep draining count-in/SFX, but do not silently advance the old song.
  const saved={track:this.track,nextTrack:this.nextTrack,pendingMusicContext:this.pendingMusicContext};
  this.track=null;this.nextTrack=null;this.pendingMusicContext=null;
  try{return tick.call(this);}finally{Object.assign(this,saved);}
 };
 E.installResume721=function(plan,s){
  // Disconnect/stop all old scheduled instruments and effects before replan.
  this.cancel();const cfg=s.cfg(),act=s.data.actId,crisis=s.state.party.hp/s.state.party.maxHp<=.3;
  const desired=act==='act4'?(crisis?cfg.crisisTrackId||'battle4_crisis':cfg.bgmByPhase?.[s.battle.phase]||cfg.bgmTrackId):act==='act3'?(crisis?cfg.crisisTrackId||'battle3_crisis':cfg.bgmTrackId):act==='act2'?(crisis?'battle2_crisis':'battle2'):cfg.bgmTrackId;
  const track=this.trackIdFor(desired||plan.sourceTrack,act),context=this.musicContextFor(s.scene,s.cfg().enemyId,s.battle.phase);
  this.musicContext=context;this.musicContextKey=JSON.stringify(context);this.pendingMusicContext=null;
  this.track=track;this.nextTrack=null;const score=this.scoreFor(track),length=(score?.bars||1)*4*plan.spb;
  let origin=plan.musicOrigin;while(origin>plan.musicResumeAt+1e-9)origin-=length;
  this.trackStart=origin;this.musicTimeline=[{id:track,start:origin}];this.musicUntil=plan.musicResumeAt-1e-6;
  this.nextBeat=Math.ceil((plan.musicResumeAt-1e-9)/plan.spb);this.running=true;
  Object.assign(plan,{track,actualMusicOrigin:origin,installedDelta:plan.delta});this.resume721=plan;
 };
 A.event=function(name,info){
  const s=this.session,p=s.pauseInfo;
  if(name==='pause'&&p?.flowSnapshot&&!p.music721){const at=this.audio.musicAt(p.pausedAt),score=this.audio.scoreFor(at.id),differentTempo=score&&Math.abs(score.bpm-s.tempo.bpm)>1e-7;p.music721={id:at.id,start:differentTempo?(this.audio.nextTrack?.when??0):at.start,previousOrigin:at.start,tempoReset:!!differentTempo};}
  if(name==='resume'&&s.scene.type==='battle'&&p?.flowSnapshot&&s.resumeSync721?.phase==='countIn'){
   this.audio.installResume721(s.resumeSync721,s);
  }
  if(name==='flowPlan'&&s.resumeSync721?.phase==='installing'&&this.audio.resume721?.installedDelta!==s.resumeSync721.delta)this.audio.installResume721(s.resumeSync721,s);
  return event.call(this,name,info);
 };
 A.resume=async function(){
  const combat=this.session.scene.type==='battle'&&!!this.session.pauseInfo?.flowSnapshot;
  const result=await appResume.call(this),plan=this.session.resumeSync721;
  if(combat&&this.session.mode==='countIn'&&plan?.phase==='countIn'){
   // Replace legacy now+50ms cues in the same microtask, before the audio timer.
   this.audio.queue=(this.audio.queue||[]).filter(e=>e.name!=='countin'||e.opts?.gameplay);
   for(let i=0;i<4;i++)this.audio.enqueue(plan.countStart+i*plan.spb,'countin',{accent:i===0,vel:.8,resume721:true});
  }
  return result;
 };
 R.sync721=true;
})();
