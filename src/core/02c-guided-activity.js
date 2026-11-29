'use strict';
// 이벤트는 한 시각 큐, 안내 페이지는 노트가 없는 별도 입력 문맥이다.
(()=>{
 const Base=RhythmGame.Session;
 RhythmGame.Session=class GuidedActivitySession extends Base {
  enter(id,t){this.activityFlow=null;this.lessonPlan=null;this.caption=null;this.guidedCaptionId=null;super.enter(id,t);}
  continuousActivity(){return this.scene.type==='minigame'&&this.data.minigames[this.scene.minigameId].flow==='previewFirstThenContinuous';}
  pagedTutorial(){return this.tutorialFlowEnabled()&&this.scene.flow.captionMode==='pageThenNotes';}
  beginActivity(t){
   if(this.pagedTutorial()){this.captionPage=0;return this.openCaption(this.scene.flow.pages[this.activityRound][0],t);}
   if(this.continuousActivity()){
    const mini=this.data.minigames[this.scene.minigameId];
    if((mini.isMageTaste||mini.isHealerTaste||mini.hintShowsLanes)&&this.activityRound===0)return this.openCaption(mini.hintStringIds[0],t);
    return this.startActivityFlow(t);
   }
   return super.beginActivity(t);
  }
  openCaption(id,t){this.t=t;this.caption={id,startedAt:t,readyAt:t+(this.scene.flow?.pageMinMs??1200)/1000};this.guidedCaptionId=id;this.mode='caption';this.deadline=null;this.turn=null;this.preview=null;this.nextInput=null;this.emit('caption',{...this.caption});}
  input(t){
   if(this.mode==='caption'){
    this.t=t;if(t<this.caption.readyAt-1e-9)return null;
    if(this.pagedTutorial()){
     const pages=this.scene.flow.pages[this.activityRound];if(++this.captionPage<pages.length)return this.openCaption(pages[this.captionPage],t);
     this.caption=null;this.startLesson(t);
    }else{this.caption=null;this.startActivityFlow(t);}
    return null;
   }
   if(this.lessonPlan&&['lessonCountIn','preview'].includes(this.mode))this.update(t);
   if(this.lessonPlan&&this.mode!=='input')return null;
   if(this.activityFlow){if(!['input','preview'].includes(this.mode))return null;this.updateActivity(t);if(this.mode!=='input')return null;const n=this.turn.judge.notes.find(n=>!n.grade&&Math.abs(t-this.state.settings.latencyOffsetMs/1000-n.time)<=this.data.tuning.judge.goodMs/1000+1e-9);if(!n&&t<this.turn.start)return null;}
   return super.input(t);
  }
  activityNotes(id,start,t,prefix){return this.noteTravel.stamp(this.preparedNotes(this.scene.type==='tutorial'?'tutorial':'minigame',id,start),start,this.spb,t,prefix);}
  makeActivityTurn(notes,start,id){return {role:this.scene.type==='tutorial'?'tutorial':'minigame',id,start,end:Math.max(...notes.map(n=>n.time))+this.data.tuning.judge.goodMs/1000+this.state.settings.latencyOffsetMs/1000+.000001,strays:0,judge:new RhythmGame.Judge(notes,{...this.data.tuning.judge,offsetMs:this.state.settings.latencyOffsetMs})};}
  startLesson(t){
   this.t=t;const f=this.scene.flow,id=f.cellIds[this.activityRound],countStart=Math.ceil((t-1e-9)/this.spb)*this.spb,countEnd=countStart+(this.activityRound>0?(f.prepareBeatsAfterFirst??4):(f.countInBars??1)*4)*this.spb,hasPreview=f.previewSteps.includes(this.activityRound);
   const previewStart=Math.max(countEnd,this.noteTravel.startAfter(t,this.spb)),start=previewStart+(hasPreview?this.tempo.barSeconds:0),notes=Array.from({length:f.inputBars??1},(_,bar)=>this.activityNotes(id,start+bar*this.tempo.barSeconds,t,this.scene.id+':lesson:'+this.activityRound+':bar:'+bar)).flat();
   const preview=hasPreview?{role:'tutorial',id,start:previewStart,end:start,notes:this.activityNotes(id,previewStart,t,this.scene.id+':example')}:null;
   this.lessonPlan={id,countStart,countEnd,preview,start,notes,state:RhythmGame.clone(this.state),counts:RhythmGame.clone(this.activityCounts)};
   this.preview=preview;this.turn=this.makeActivityTurn(notes,start,id);this.nextInput=null;this.mode='lessonCountIn';this.deadline=countEnd;
   this.emit('countInPlan',{start:countStart,beats:this.activityRound>0?(f.prepareBeatsAfterFirst??4):4});if(preview)this.emit('preview',preview);this.emit('notesPrepared',{role:'tutorial',start,notes,ghost:false});
  }
  startActivityFlow(t,from=0,withPreview=from===0){
   this.t=t;this.recentAction=null;this.recentActions={};this.lastMageActivityJudge=null;this.lastActivityStrayAt=undefined;this.message=null;this.messageUntil=0;const mini=this.data.minigames[this.scene.minigameId],ids=this.activityPatternIds(),total=mini.stages.reduce((n,s)=>n+s.rounds,0),first=this.noteTravel.startAfter(t,this.spb),start=first+(withPreview?this.tempo.barSeconds:0),rounds=[];
   for(let index=from;index<total;index++){
    const id=ids[index%ids.length],at=start+(index-from)*this.tempo.barSeconds,notes=this.activityNotes(id,at,t,this.scene.id+':round:'+index).map(n=>({...n,roundIndex:index}));
    rounds.push({index,id,start:at,notes,closeAt:Math.max(...notes.map(n=>n.time))+this.data.tuning.judge.goodMs/1000+this.state.settings.latencyOffsetMs/1000,closed:false});
   }
   const notes=rounds.flatMap(r=>r.notes),preview=withPreview?{role:'minigame',id:ids[0],start:first,end:start,notes:this.activityNotes(ids[0],first,t,this.scene.id+':example')}:null;
   this.turn=this.makeActivityTurn(notes,start,ids[from%ids.length]);
   // Judge가 복제한 노트와 결과 집계 목록은 같은 객체를 가리킨다.
   for(const r of rounds)r.notes=this.turn.judge.notes.filter(n=>n.roundIndex===r.index);
   this.activityFlow={start,preview,rounds,leafBloomBase:this.state.leavesBloomed||0,feedbackUntil:0,comboBase:this.state.combo,judgments:[]};this.preview=preview;this.nextInput=null;this.mode=preview?'preview':'input';this.deadline=preview?.end??null;
   this.emit('notesPrepared',{role:'minigame',start,notes:this.turn.judge.notes,ghost:false});if(preview)this.emit('preview',preview);else this.emit('input',this.turn);
  }
  activityCaptionId(t=this.t){
   if(this.caption)return this.caption.id;
   if(this.pagedTutorial())return this.guidedCaptionId;
   if(this.continuousActivity()){
    const mini=this.data.minigames[this.scene.minigameId],third=this.activityFlow?.rounds.find(r=>r.index===2);
    if(mini.isMageTaste||mini.isHealerTaste)return third&&t>=third.start?mini.hintStringIds[1]:mini.hintStringIds[0];
   }
   return null;
  }
  applyJudge(note){
   if(this.activityFlow){const index=note.roundIndex??Math.max(0,Math.min(3,this.activityFlow.rounds[0].index+Math.floor((this.t-this.activityFlow.start)/this.tempo.barSeconds)));this.activityFlow.judgments.push({index,grade:note.grade});}
   return super.applyJudge(note);
  }
  updateActivity(t){
   this.t=t;if(this.lastTick!==null)this.state.record.actElapsedSeconds+=Math.max(0,t-this.lastTick);this.lastTick=t;
   const f=this.activityFlow;if(this.mode==='preview'){if(t<this.inputOpenAt())return;this.mode='input';this.deadline=null;this.emit('input',this.turn);}
   for(const n of this.turn.judge.expire(t))this.applyJudge(n);
   for(const round of f.rounds){if(round.closed||t<round.closeAt+1e-9)continue;
    round.closed=true;const turn=this.turn;this.turn={...turn,id:round.id,start:round.start,judge:{notes:round.notes}};
    this.resolveTurn(t);f.feedbackUntil=t+(this.data.minigames[this.scene.minigameId].continuous.roundFeedbackBeats??1)*this.spb;if(round.index<f.rounds.at(-1).index)this.messageUntil=Math.min(this.messageUntil,f.feedbackUntil);
    if(this.activityRound< this.data.minigames[this.scene.minigameId].stages.reduce((n,s)=>n+s.rounds,0)){this.turn=turn;this.mode='input';this.deadline=null;}else{f.finished=true;this.turn=turn;return;}
   }
  }
  inputOpenAt(){return this.turn.judge.notes[0].time-this.data.tuning.judge.goodMs/1000+this.state.settings.latencyOffsetMs/1000;}
  update(t){
   if(this.mode==='caption'){this.t=t;this.lastTick=t;return;}
   if(this.activityFlow&&['preview','input'].includes(this.mode))return this.updateActivity(t);
   if(this.lessonPlan&&this.mode==='lessonCountIn'){
    this.t=t;this.lastTick=t;if(t<this.lessonPlan.countEnd&&t<this.inputOpenAt())return;
    this.mode=this.lessonPlan.preview?'preview':'input';this.deadline=this.lessonPlan.preview?.end??null;if(this.mode==='input')this.emit('input',this.turn);
   }
   if(this.lessonPlan&&this.mode==='preview'){
    this.t=t;if(t<this.inputOpenAt())return;
    this.mode='input';this.deadline=null;this.emit('input',this.turn);
   }
   return super.update(t);
  }
  resolveTurn(t){const lesson=!!this.lessonPlan,id=this.turn?.id;if(id&&!this.state.seen.includes(id))this.state.seen.push(id);super.resolveTurn(t);if(lesson){this.lessonPlan=null;if(this.mode==='result')this.deadline=t+(this.scene.flow.stepEndBeats??1)*this.spb;}}
  pause(t){
   if(this.activityFlow&&['preview','input'].includes(this.mode)){
    const state=RhythmGame.clone(this.state),counts=RhythmGame.clone(this.activityCounts),pending=this.turn.judge.notes.filter(n=>n.roundIndex>=this.activityRound&&n.grade);
    for(const n of pending){state.record.judgeCounts[n.grade]--;counts[n.grade]--;if(this.scene.id==='mg_firefly'&&n.grade!=='miss')state.firefliesLit--;if(this.scene.id==='mg_echo'&&n.grade!=='miss')for(const m of n.members||[])state.echoSuccessCounts[m.owner]=Math.max(0,(state.echoSuccessCounts[m.owner]||0)-1);}
    if(this.scene.id==='mg_leaf')state.leavesBloomed=Math.min(4,(this.activityFlow.leafBloomBase||0)+this.turn.judge.notes.filter(n=>n.roundIndex<this.activityRound&&['perfect','good'].includes(n.grade)&&n.members.some(m=>m.owner==='healer')).length);
    state.combo=this.activityFlow.comboBase;for(const n of this.activityFlow.judgments)if(n.index<this.activityRound)state.combo=n.grade==='miss'||n.grade==='stray'?0:state.combo+1;state.record.strayPressCount-=this.activityFlow.judgments.filter(n=>n.index>=this.activityRound&&n.grade==='stray').length;const errors=pending.filter(n=>Number.isFinite(n.errorMs)).length;if(errors)state.record.errorsMs.splice(-errors);
    this.pauseInfo={mode:this.mode,pausedAt:t,presentation:this.capturePresentation(t),activityResume:{index:this.activityRound,preview:this.mode==='preview',state,counts,successes:this.activitySuccesses}};this.state=RhythmGame.clone(state);this.activityCounts=RhythmGame.clone(counts);this.mode='paused';this.lastTick=t;this.emit('pause');return;
   }
   if(this.lessonPlan&&['lessonCountIn','preview','input'].includes(this.mode)){
    this.pauseInfo={mode:this.mode,pausedAt:t,presentation:this.capturePresentation(t),lessonResume:{state:RhythmGame.clone(this.lessonPlan.state),counts:RhythmGame.clone(this.lessonPlan.counts)}};this.mode='paused';this.lastTick=t;this.emit('pause');return;
   }
   return super.pause(t);
  }
  finishResume(t){
   const p=this.pauseInfo;if(p?.activityResume){const r=p.activityResume,settings=this.state.settings;this.state=RhythmGame.clone(r.state);this.state.settings=settings;this.activityCounts=RhythmGame.clone(r.counts);this.activityRound=r.index;this.activitySuccesses=r.successes;this.pauseInfo=null;this.restorePresentation(p.presentation,t);this.startActivityFlow(t,r.index,r.preview);return;}
   if(p?.lessonResume){const settings=this.state.settings;this.state=RhythmGame.clone(p.lessonResume.state);this.state.settings=settings;this.activityCounts=RhythmGame.clone(p.lessonResume.counts);this.pauseInfo=null;this.restorePresentation(p.presentation,t);this.startLesson(t);return;}
   const caption=p?.mode==='caption'?this.caption:null;super.finishResume(t);if(caption){const delta=t-p.pausedAt;caption.startedAt+=delta;caption.readyAt+=delta;}
  }
  artState(t=this.t){const view=super.artState(t);if(this.activityFlow&&view.time>=this.activityFlow.feedbackUntil&&this.scene.id==='mg_armor')view.hero={pose:'arms',startBeat:this.sceneStart/this.spb};return view;}
 };
 const layout=RhythmGame.RendererNoteLayout;
 RhythmGame.RendererNoteLayout=function(s,t,L){
  if(!s.activityFlow&&!s.lessonPlan)return layout(s,t,L);
  if(s.pauseInfo||s.mode==='paused'||s.mode==='caption')return [];
  const preview=s.activityFlow?.preview||s.lessonPlan?.preview;
  // 기존 렌더가 두 큐를 합치게 하되 세션의 판정 문맥은 바꾸지 않는다.
  const proxy=Object.create(s);proxy.mode='preview';proxy.preview=preview||{role:s.turn.role,notes:[]};proxy.nextInput={role:s.turn.role,notes:s.turn.judge.notes};return layout(proxy,t,L);
 };
})();
