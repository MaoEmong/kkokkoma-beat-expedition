// TASK719: focus loss freezes every screen; only user input wakes audio.
(()=>{
 const R=RhythmGame,A=R.App.prototype,S=R.Session.prototype;
 const pause=A.pause,resume=A.resume,key=A.keydown,up=A.keyup,choose=A.choose,pointer=A.pointer,update=S.update,finish=S.finishResume;
 A.pauseForFocus719=function(){
  this.gate.clear();this.creditFastKeys?.clear();
  if(!this.started||this.focusReturn719)return;
  const s=this.session,t=this.now();
  this.focusReturn719={overlay:this.overlay,stack:R.clone(this.menuStack||[]),index:this.menuState?.index??0,alreadyPaused:s.mode==='paused'};
  const simple=['title','mvpComplete','defeat','endingMenu'].includes(s.mode)||(R.endingScene(s)&&!['roll','shutter'].includes(s.scene.part));
  if(simple){
   s.pauseInfo={focus719:true,mode:s.mode,sceneId:s.scene.id,pausedAt:t,presentation:s.capturePresentation(t),sceneElapsed:t-s.sceneStart,remaining:s.deadline===null?null:Math.max(0,s.deadline-t),line:s.line};
   s.mode='paused';s.lastTick=t;s.emit('pause');
  }else pause.call(this);
  this.overlay=null;this.menuStack=[];this.resetMenu();this.audio.cancel();this.pausedAt=t;
 };
 A.pause=function(){
  const d=globalThis.document,ctx=this.audio?.ctx;
  if(d?.hidden||d?.hasFocus?.()===false||(ctx&&ctx.state!=='running'))return this.pauseForFocus719();
  return pause.call(this);
 };
 S.update=function(t){if(this.pauseInfo?.focus719){this.t=t;this.lastTick=t;return;}return update.call(this,t);};
 S.finishResume=function(t){const p=this.pauseInfo,dt=p?.focus719?t-p.pausedAt:null,result=finish.call(this,t);
  if(dt!==null)for(const name of ['endingReadyAt','endingPageStartedAt','bowStartedAt'])if(Number.isFinite(this[name]))this[name]+=dt;
  return result;
 };
 A.resume=async function(){
  const back=this.focusReturn719;
  if(back?.alreadyPaused&&back.overlay){
   try{await this.audio.ctx.resume();if(this.audio.ctx.state!=='running')throw Error('audio');}catch{this.notice=this.str('audio_fail');return;}
  }else await resume.call(this);
  if(back&&(this.session.mode!=='paused'||back.alreadyPaused&&back.overlay)){
   this.focusReturn719=null;this.overlay=back.overlay;this.menuStack=back.stack;this.resetMenu();if(this.overlay){const state=this.ensureMenu();if(state)state.index=back.index;}
  }
 };
 A.wakeAudio719=function(){
  const ctx=this.audio?.ctx;if(!this.started||!ctx||ctx.state==='running'||typeof ctx.resume!=='function')return null;
  if(!this.wakingAudio719)this.wakingAudio719=Promise.resolve(ctx.resume()).then(()=>{
   if(ctx.state!=='running')throw Error('audio');return true;
  }).catch(()=>{this.notice=this.str('audio_fail');return false;}).finally(()=>{this.wakingAudio719=null;});
  return this.wakingAudio719;
 };
 A.keydown=function(e){
  if(!this.gate.allowed(e))return key.call(this,e);
  const waking=this.wakeAudio719();if(!waking)return key.call(this,e);
  e.preventDefault();const token={code:e.code,released:false};(this.pendingKeys719??=new Set()).add(token);
  return waking.then(ok=>{if(ok)key.call(this,e);if(token.released){this.gate.release(e.code);this.creditFastKeys?.delete(e.code);if(this.session.scene.part==='roll')this.session.setCreditsFast(!!this.creditFastKeys?.size,this.now());}}).finally(()=>this.pendingKeys719.delete(token));
 };
 A.keyup=function(e){for(const token of this.pendingKeys719||[])if(token.code===e.code)token.released=true;return up.call(this,e);};
 A.choose=function(...args){const waking=this.wakeAudio719();return waking?waking.then(ok=>{if(ok)return choose.apply(this,args);}):choose.apply(this,args);};
 A.pointer=function(...args){const waking=this.wakeAudio719();return waking?waking.then(ok=>{if(ok)return pointer.apply(this,args);}):pointer.apply(this,args);};
 R.focus719=true;
})();
