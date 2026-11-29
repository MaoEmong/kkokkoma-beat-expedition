// TASK720: private build only. Shutter uses the same audio beat as the final chord.
(()=>{
 const R=RhythmGame,S=R.Session.prototype,P=R.Renderer.prototype;
 const start=S.startShutter,input=S.input,update=S.update,resume=S.resume,frame=S.shutterFrame,draw=P.drawEnding640,text=P.layoutText;
 const active=s=>s.scene?.type==='ending'&&s.scene.part==='shutter';
 S.startShutter=function(t){start.call(this,t);const sh=this.shutter;sh.timer720=true;sh.best720=null;sh.attempts720=[];sh.closeAt720=sh.note.time+this.endingSpb+Math.max(0,this.state.settings.latencyOffsetMs/1000);};
 S.decideShutter720=function(grade,t){const sh=this.shutter;if(sh.grade)return;sh.grade=grade;sh.judgedAt=t;this.deadline=t+1.4;this.emit('shutter',{grade,time:t,errorMs:sh.best720?.errorMs??null,fallback:!!sh.best720?.fallback});};
 S.input=function(t){
  if(!active(this)||this.shutter?.phase==='guide')return input.call(this,t);
  if(this.pauseInfo||this.mode==='paused'||this.shutter.grade)return null;
  this.t=t;const sh=this.shutter;
  // A start key is consumed by the guide; pre-beat keys never penalize a photo.
  if(t<sh.start-1e-9||t>sh.closeAt720+1e-9)return null;
  const judged=sh.judge.hit(t),errorMs=(t-this.state.settings.latencyOffsetMs/1000-sh.note.time)*1000;
  const attempt={raw:t,errorMs,grade:judged.grade==='perfect'?'perfect':'good',fallback:judged.grade==='stray'};
  sh.attempts720.push(attempt);
  if(!sh.best720||attempt.grade==='perfect'||sh.best720.fallback&&!attempt.fallback)sh.best720=attempt;
  if(!attempt.fallback&&t>=sh.note.time-1e-9)this.decideShutter720(sh.best720.grade,t);
  return null;
 };
 S.update=function(t){
  if(!active(this)||this.pauseInfo||this.mode!=='ending')return update.call(this,t);
  const delta=this.lastTick===null?0:Math.max(0,t-this.lastTick);this.t=t;this.lastTick=t;this.state.record.actElapsedSeconds+=delta;
  const sh=this.shutter;
  if(sh.note&&!sh.grade){
   if(sh.best720&&!sh.best720.fallback&&t>=Math.max(sh.note.time,sh.note.time+this.state.settings.latencyOffsetMs/1000)-1e-9)this.decideShutter720(sh.best720.grade,t);
   else if(t>=sh.closeAt720)this.decideShutter720(sh.best720?'good':'miss',t);
  }
  if(this.deadline!==null&&t>=this.deadline)this.next(t);
  this.syncRecord();
 };
 S.resume=function(t){
  if(!active(this)||this.pauseInfo?.endingPart!=='shutter')return resume.call(this,t);
  const p=this.pauseInfo,sh=this.shutter;this.pauseInfo=null;this.t=t;this.lastTick=t;this.mode='ending';this.sceneStart+=t-p.pausedAt;
  if(sh.grade){if(Number.isFinite(sh.judgedAt))sh.judgedAt+=t-p.pausedAt;this.deadline=p.remaining===null?null:t+Math.max(.9,p.remaining);}
  else if(sh.phase==='guide'){sh.readyAt+=t-p.pausedAt;}
  else this.startShutter(t); // No hidden guide/start-key consumption on return.
  this.emit('resumeImmediate');
 };
 S.shutterFrame=function(t=this.t){
  const f=frame.call(this,t);if(!active(this)||!this.shutter?.note)return f;
  const sh=this.shutter,remaining=Math.max(0,sh.note.time-t),beats=remaining/this.endingSpb;
  f.timer720={remaining,ratio:Math.min(1,remaining/(3*this.endingSpb)),label:sh.grade?({perfect:'완벽!',good:'좋아!',miss:'넘어짐'}[sh.grade]):t<sh.start||beats>3+1e-9?'준비':beats>1e-9?String(Math.min(3,Math.ceil(beats-1e-9))):'지금!',hitAt:sh.note.time};return f;
 };
 P.layoutText=function(id,value,box,size,extra){
  if(active(this.app?.session)&&id==='shutterguide')value='숫자가 끝나고 「지금!」에 아무 키를 눌러요.';
  if(active(this.app?.session)&&id==='endinghint'&&this.app.session.shutter?.phase==='guide')value='아무 키로 시작 · 「지금!」에 촬영';
  return text.call(this,id,value,box,size,extra);
 };
 P.drawEnding640=function(){
  const result=draw.call(this),a=this.app,s=a.session;if(!active(s)||a.menuId())return result;
  const t=s.presentationTime(a.now()),f=s.shutterFrame(t),timer=f.timer720;if(!timer)return result;
  const C=this.ctx,box={x:220,y:46,w:200,h:54};
  // Timer lives above the camera bracket/heads; never covers photo faces.
  C.save();drawLabelPlate(box.x,box.y,box.w,box.h,'title',C);
  this.layoutText('shuttertext',timer.label,box,timer.label.length>2?30:42,{fontWeight:'800',textAlign:'center',lineHeight:54*this.scale+'px'});
  const x=210,y=103,w=220,h=9;C.fillStyle=PAL('N');C.fillRect(x-2,y-2,w+4,h+4);C.fillStyle=PAL('K');C.fillRect(x,y,w,h);C.fillStyle=PAL(f.phase==='result'?'9':'a');C.fillRect(x,y,Math.round(w*timer.ratio),h);C.restore();
  if(f.phase!=='result')this.layoutText('shutter720hint','「지금!」에 아무 키를 눌러요.',{x:170,y:12,w:300,h:26},16,{textAlign:'center',fontWeight:'700'});
  return result;
 };
 R.shutter720=true;
})();
