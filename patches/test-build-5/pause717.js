// TASK717: Continue freezes the current battle; retry alone restarts it.
(()=>{
 const R=RhythmGame,P=R.Session.prototype,pause=P.pause,finish=P.finishResume;
 R.pause717=true;
 P.pause=function(t){
  if(!this.flow||this.mode!=='input')return pause.call(this,t);
  const notes=this.turn.judge.notes.filter(n=>!n.grade),anchor=Math.min(t,...notes.map(n=>n.time));
  const events=[...this.flow.events.filter(n=>n.ghost&&n.time>=anchor-1e-9),...notes];
  const snapshot={state:R.clone(this.state),battle:R.clone(this.battle),phase:this.battle.phase,phraseOrder:this.flowPhraseOrder,
   flow:R.clone({...this.flow,seen:[...this.flow.seen],events,start:anchor}),penalties:R.clone(this.flowPenalties),damage:R.clone(this.flowDamage),
   effects:{status:R.clone(this.partyStatus),cheer:this.cheerPending}};
  this.pauseInfo={mode:'input',sceneId:this.scene.id,pausedAt:t,presentation:this.capturePresentation(t),flowSnapshot:snapshot,continuation717:{strays:this.turn.strays}};
  this.flow=null;this.turn=null;this.mode='paused';this.lastTick=t;this.emit('pause');
 };
 P.finishResume=function(t){
  const p=this.pauseInfo,keep=p?.continuation717;
  const result=finish.call(this,t);
  if(keep){this.turn.strays=keep.strays;this.restorePresentation(p.presentation,t);}
  return result;
 };
})();
