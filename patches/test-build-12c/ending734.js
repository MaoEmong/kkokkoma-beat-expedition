// TASK734: private curtain-call choreography. All times use the ending A audio clock.
(()=>{
 const R=RhythmGame,S=R.Session.prototype,P=R.Renderer.prototype,A=R.App.prototype;
 const enter=S.enter,pause=S.pause,finish=S.finishResume,event=A.event,appPause=A.pause,draw=P.drawEnding640,world=P.world640,bow=drawEndingBowR382,fin=drawEndingFinR387;
 const spb=60/110;
 R.curtainFrame734=function(age){age=Math.max(0,age);return age<2?{phase:'closing',closed:age/2}:age<6?{phase:'closed',closed:1}:age<8?{phase:'opening',closed:(8-age)/2}:{phase:'stand',closed:0};};
 S.enter=function(id,t){if(id==='ending_bow')this.curtain734=null;const result=enter.call(this,id,t);if(this.scene.part==='bow'){this.curtain734??={start:this.sceneStart,spb};this.endingReadyAt=this.curtain734.start+10*spb;this.deadline=this.endingReadyAt+8*spb;}return result;};
 S.pause=function(t){if(this.scene.part!=='bow')return pause.call(this,t);if(this.mode==='paused'||this.pauseInfo)return;this.pauseInfo={focus719:true,mode:this.mode,sceneId:this.scene.id,pausedAt:t,presentation:this.capturePresentation(t),sceneElapsed:t-this.sceneStart,remaining:this.deadline===null?null:Math.max(0,this.deadline-t),line:this.line};this.mode='paused';this.lastTick=t;this.emit('pause');};
 S.finishResume=function(t){const p=this.pauseInfo,c=this.scene.part==='bow'&&p?this.curtain734:null;if(c)this.pendingResume734={music:p.music734,delta:t-p.pausedAt};const result=finish.call(this,t);if(c)c.start+=t-p.pausedAt;return result;};
 A.pause=function(){if(this.session.scene.part!=='bow')return appPause.call(this);const d=globalThis.document,c=this.audio.ctx;if(d?.hidden||d?.hasFocus?.()===false||c&&c.state!=='running')return appPause.call(this);if(!this.started||this.session.mode==='paused')return;this.resetMenu();this.session.pause(this.now());this.pausedAt=this.now();this.overlay=null;this.audio.cancel();this.gate.clear();};
 R.shiftEnding734=function(e,delta,now){if(!e)return null;const x=R.clone(e);if(Number.isFinite(x.t0))x.t0+=delta;if(Number.isFinite(x.when))x.when+=delta;if(x.info&&Number.isFinite(x.info.when))x.info.when+=delta;if('until'in x)x.until=now-1e-6;return x;};
 A.event=function(name,info){const s=this.session;
  if(name==='pause'&&s.scene.part==='bow'&&s.pauseInfo)s.pauseInfo.music734={ending:R.clone(this.audio.ending||null),pending:R.clone(this.audio.endingNext||null),trackStart:this.audio.trackStart};
  const result=event.call(this,name,info);
  if(name==='scene'&&info?.part==='bow'){const m=this.audio.setEndingSection?.('A',this.now()+.04);s.curtain734={start:m?.when??this.now(),spb:m?.spb??spb};s.endingReadyAt=s.curtain734.start+10*spb;s.deadline=s.endingReadyAt+8*spb;}
  if(name==='resumeImmediate'&&s.scene.part==='bow'&&s.pendingResume734){const {music,delta}=s.pendingResume734;s.pendingResume734=null;if(music){const now=this.now(),e=this.audio;e.ending=R.shiftEnding734(music.ending,delta,now);e.endingNext=R.shiftEnding734(music.pending,delta,now);e.pendingMusicContext=null;e.track='event_ending';e.trackStart=music.trackStart+delta;e.nextTrack=e.endingNext?{id:'event_ending',when:e.endingNext.when}:null;e.musicUntil=now-1e-6;e.running=true;}}
  return result;
 };
 P.world640=function(v,beat,s,t){const result=world.call(this,v,beat,s,t);const active=s||this.app?.session;if(active?.scene?.id==='interlude_z'&&active.line===active.scene.stringIds.length-1&&typeof document!=='undefined'&&this.ctx?.canvas){this.lastStage734??=document.createElement('canvas');if(this.lastStage734.width!==640||this.lastStage734.height!==360){this.lastStage734.width=640;this.lastStage734.height=360;}this.lastStage734.getContext('2d').drawImage(this.ctx.canvas,0,0);}return result;};
 ENDING732.bowKey=function(age){return age!==undefined&&age>=0?'bg_ending_bow_bow_ai':'bg_ending_bow_stand_ai';};
 R.drawCurtain734=function(age,c){const f=R.curtainFrame734(age);if(f.phase==='stand')return f;const width=Math.round(320*f.closed),pulse=Math.floor(Math.max(0,age)*2)%2;
  for(const side of [-1,1]){const x=side<0?width-320:640-width;
   _lnR(c,'b',x,0,320,360);for(let k=0;k<320;k+=16){_lnR(c,'a',x+k,0,3,360);_lnR(c,'c',x+k+4,0,6,360);_lnR(c,'d',x+k+10,0,1,360);}
   _lnR(c,'a',x,336,320,24);_lnR(c,'t',x,339,320,3);_lnR(c,'8',x,342,320,1);for(let k=0;k<320;k+=8)_lnR(c,'s',x+k,344,2,6+(k%16?pulse:1-pulse));
   const edge=side<0?x+314:x+3;_lnR(c,'8',edge,0,2,360);const tx=side<0?x+304:x+10,ty=224+pulse;_lnR(c,'t',tx,ty,6,8);_lnR(c,'8',tx+1,ty+1,4,4);_lnR(c,'s',tx-2,ty+8,10,12);_lnR(c,'8',tx,ty+9,2,10);
  }return f;
 };
 drawEndingBowR382=function(st,beat,ctx){st=st||{};const c=_ctx(ctx),age=st.t??99,phase=R.curtainFrame734(age),lay=bow.call(this,st,beat,c);if(age<6&&st.source734)c.drawImage(st.source734,0,0);R.drawCurtain734(age,c);if(phase.phase!=='stand')lay.hint=null;return{...lay,curtain:phase};};
 drawEndingFinR387=function(...args){const sprite=drawSprite;drawSprite=function(id,...rest){return sprite.call(this,id==='bg_ending_bow_stand_ai'?'bg_ending_bow_bow_ai':id,...rest);};try{return fin.apply(this,args);}finally{drawSprite=sprite;}};drawEndingFin=drawEndingFinR387;
 P.drawEnding640=function(){const a=this.app,s=a.session;if(s.scene.part!=='bow'||a.menuId())return draw.call(this);const t=s.presentationTime(a.now()),c=s.curtain734||{start:s.sceneStart,spb},age=(t-c.start)/c.spb,ba=s.bowStartedAt===null?undefined:(t-s.bowStartedAt)/c.spb,phase=R.curtainFrame734(age),ready=t>=s.endingReadyAt;for(const n of this.nodes.values())n.dataset.used='0';setArtContext(this.ctx);this.ctx.clearRect(0,0,640,360);this.worldPlatesActive=false;
  const lay=this.endingBowRenderer()({t:age,bowAge:ba??(ready?undefined:-1),source734:this.lastStage734},a.audio.timing(t),this.ctx);
  if(phase.phase==='stand'){const id=ba!==undefined?'end_bow_03':'end_bow_02';this.layoutText('endingtext',a.str(id),lay.text,18,{textAlign:'center'});if(ba===undefined&&ready&&lay.hint)this.layoutText('endinghint',a.str('end_bow_hint'),lay.hint,14,{textAlign:'center'});}
  this.finishEndingNodes();
 };
})();
