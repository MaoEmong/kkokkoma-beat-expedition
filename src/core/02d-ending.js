'use strict';
// 엔딩 입력은 노트 판정과 분리한다. 시간은 세션의 오디오 시각을 사용한다.
(()=>{
 const R=RhythmGame,Base=R.Session;
 R.endingScene=s=>['ending','endingMenu'].includes(s.scene?.type);
 R.Session=class EndingSession extends Base {
  enter(id,t=this.t){
   super.enter(id,t);t=this.t;
   if(this.data.actId==='act4')this.state.partyMembers=['hero','mage','healer'];
   if(this.scene.type==='ending'){
    this.mode='ending';this.turn=null;this.preview=null;this.flow=null;this.activityFlow=null;this.lessonPlan=null;this.caption=null;this.state.combo=0;this.message=null;this.messageUntil=0;
    if(this.scene.part==='bow'){this.bowStartedAt=null;this.endingReadyAt=t+Math.max(2.4,4*this.spb);this.deadline=this.endingReadyAt+2*this.tempo.barSeconds;}
    if(this.scene.part==='fin')this.deadline=t+(this.scene.holdMs??3000)/1000;
    if(this.scene.part==='credits'){this.endingPage=0;this.endingPageStartedAt=t;this.deadline=t+(this.scene.pageAutoMs??5000)/1000;}
    if(this.scene.part==='roll'){this.rollStartedAt=t;this.endingSpb=60/110;this.deadline=t+this.scene.blocks.reduce((n,b)=>n+b.bars,0)*4*this.endingSpb;}
    if(this.scene.part==='shutter'){this.endingSpb=60/110;this.shutter={phase:'guide',readyAt:t+this.scene.guideMinMs/1000,grade:null};this.deadline=null;}
    if(this.scene.part==='photo'){const grade=this.photoReplay?this.state.endingRecord?.photo||'miss':this.shutter?.grade||'miss';this.photoGrade=grade;this.photoVariant=this.scene.variants[grade];this.recordEnding(grade);this.state.gameCleared=true;this.save('ending_menu');this.endingReadyAt=t+this.scene.minMs/1000;this.deadline=null;}
    if(this.scene.part==='record'){this.recordEnding();this.endingReadyAt=t+2;this.deadline=null;}
   }
   if(this.scene.type==='endingMenu'){
    this.mode='endingMenu';this.state.combo=0;this.turn=null;this.flow=null;this.message=null;this.recordEnding();this.save('ending_menu');
   }
  }
  creditHiddenLines(){const cfg=this.data.scenes.find(x=>x.id==='ending_credits_roll'||x.id==='ending_credits');return cfg?.maker?[]:cfg?.hideLineIfEmpty||[];}
  bow(t){if(this.bowStartedAt!==null||t<this.endingReadyAt)return;this.bowStartedAt=t;this.deadline=t+Math.max(1.2,2*this.spb);this.emit('sfx','sfx_bow_ta');this.emit('sfx','sfx_confetti');}
  nextCredit(t){if(this.scene.part!=='credits')return;this.emit('sfx','sfx_page_turn');if(++this.endingPage>=this.scene.pages.length){this.next(t);return;}this.endingPageStartedAt=t;this.deadline=t+(this.scene.pageAutoMs??5000)/1000;}
  rollPosition(t=this.t){const elapsed=Math.max(0,t-this.rollStartedAt),bar=elapsed/(4*this.endingSpb);let start=0;for(let i=0;i<this.scene.blocks.length;i++){const block=this.scene.blocks[i];if(bar<start+block.bars)return {index:i,block,bar,ageBeats:(bar-start)*4,scrollPx:elapsed*this.scene.scrollPxPerSec,stack:this.scene.blocks.slice(0,i).filter(x=>x.photo&&x.photo!=='keep').slice(-2).map(x=>x.photo)};start+=block.bars;}return null;}
  skipCredits(t){if(this.scene.part==='roll')this.enter('ending_shutter',t);}
  startShutter(t){const bar=4*this.endingSpb,start=Math.ceil((t-1e-9)/bar)*bar,time=start+bar+(this.scene.shutterBeat-1)*this.endingSpb,note={id:'ending:shutter',time,hitAt:time};this.shutter={...this.shutter,phase:'countIn',start,note,judge:new R.Judge([note],{...this.data.tuning.judge,offsetMs:this.state.settings.latencyOffsetMs})};this.deadline=time+7*this.endingSpb;this.emit('endingMusic',{section:'C',when:start,finalChordAt:time});}
  shutterFrame(t=this.t){const sh=this.shutter;if(sh.grade)return {phase:'result',grade:sh.grade};if(sh.phase==='guide')return {phase:'guide',ready:t>=sh.readyAt};const beat=(t-sh.start)/this.endingSpb;return beat<4?{phase:'countIn',value:4-Math.floor(Math.max(0,beat))}:{phase:'count',value:Math.min(3,1+Math.floor(beat-4))};}
  input(t){
   if(this.scene.type!=='ending')return super.input(t);
   this.t=t;
   if(this.scene.part==='bow')this.bow(t);
   else if(this.scene.part==='roll')this.creditHintUntil=t+3;
   else if(this.scene.part==='shutter'){
    if(this.shutter.phase==='guide'){if(t>=this.shutter.readyAt)this.startShutter(t);}
    else if(!this.shutter.grade&&Math.abs(t-this.state.settings.latencyOffsetMs/1000-this.shutter.note.time)<=this.data.tuning.judge.goodMs/1000+1e-9){const r=this.shutter.judge.hit(t);this.shutter.grade=r.grade;this.emit('shutter',{grade:r.grade,time:t});}
   }
   else if(this.scene.part==='photo'&&t>=this.endingReadyAt){if(this.photoReplay){this.photoReplay=false;this.enter('ending_menu',t);}else this.next(t);}
   else if(this.scene.part==='credits'&&t>=this.endingPageStartedAt+(this.scene.pageMinMs??2000)/1000)this.nextCredit(t);
   else if(this.scene.part==='record'&&t>=this.endingReadyAt){this.emit('sfx','sfx_page_turn');this.next(t);}
   return null;
  }
  update(t){
   if(this.pauseInfo?.endingPart){this.t=t;this.lastTick=t;if(this.mode==='countIn'&&t>=this.deadline)this.finishResume(t);return;}
   if(this.scene.type==='ending'){
    const delta=this.lastTick===null?0:Math.max(0,t-this.lastTick);this.t=t;this.lastTick=t;this.state.record.actElapsedSeconds+=delta;
    if(this.scene.part==='shutter'&&this.shutter.note&&!this.shutter.grade){const miss=this.shutter.judge.expire(t)[0];if(miss){this.shutter.grade='miss';this.emit('shutter',{grade:'miss',time:t});}}
    if(this.deadline!==null&&t>=this.deadline){if(this.scene.part==='bow'&&this.bowStartedAt===null)this.bow(t);else if(this.scene.part==='credits')this.nextCredit(t);else this.next(t);}
    this.syncRecord();return;
   }
   super.update(t);this.syncRecord();
  }
  syncRecord(){const r=this.state.record;r.totalElapsedSeconds=r.actElapsedSeconds;this.state.totalElapsedSeconds=r.totalElapsedSeconds;r.maxCombo=Math.max(r.maxCombo||0,this.state.maxCombo||0,this.state.combo||0);this.state.maxCombo=r.maxCombo;}
  applyJudge(note){super.applyJudge(note);this.syncRecord();}
  completeBattle(t){if(this.data.actId==='act4'&&this.battle.id==='battle_boss')this.state.act4Cleared=true;return super.completeBattle(t);}
  pause(t){if(R.endingScene(this)){if(['roll','shutter'].includes(this.scene.part)&&this.mode!=='paused'&&!this.pauseInfo){this.pauseInfo={mode:'ending',endingPart:this.scene.part,pausedAt:t,remaining:this.deadline===null?null:this.deadline-t};this.mode='paused';this.emit('pause');}return;}return super.pause(t);}
  resume(t){if(!this.pauseInfo?.endingPart)return super.resume(t);this.t=t;this.lastTick=t;if(this.pauseInfo.endingPart==='shutter'){this.pauseInfo=null;this.enter('ending_shutter',t);this.emit('resumeImmediate');return;}this.mode='countIn';this.resumeStarted=t;this.resumeBeatSeconds=this.endingSpb;this.deadline=t+4*this.endingSpb;this.emit('resume');}
  finishResume(t){if(!this.pauseInfo?.endingPart)return super.finishResume(t);const p=this.pauseInfo;this.pauseInfo=null;this.resumeBeatSeconds=null;this.rollStartedAt+=t-p.pausedAt;this.sceneStart+=t-p.pausedAt;this.mode='ending';this.deadline=t+p.remaining;}
  recordEnding(photo){
   this.syncRecord();const r=this.state.record,c=r.judgeCounts,total=c.perfect+c.good+c.miss;
   const current={elapsedSeconds:r.totalElapsedSeconds,battles:r.battles.filter(x=>x.seconds>0).length,accuracy:total?(c.perfect+c.good)/total*100:0,judgeCounts:R.clone(c),maxCombo:r.maxCombo,retries:r.retries,boss:R.clone(r.battles.find(x=>x.battleId==='battle_boss')||{seconds:0,retries:0})};
   const old=this.state.endingRecord;if(!old||current.accuracy>old.accuracy||current.accuracy===old.accuracy&&current.elapsedSeconds<old.elapsedSeconds)this.state.endingRecord=current;
   const rank={miss:0,good:1,perfect:2},previous=old?.photo;this.state.endingRecord.photo=photo&&(!previous||rank[photo]>rank[previous])?photo:previous;
   this.state.act4Cleared=true;
  }
  replayAct(n,t){
   const previous=this.state,first=this.data.acts?.act1||this.data;
   this.state=this.fresh();for(const key of ['gameCleared','endingRecord','settings'])if(previous[key]!==undefined)this.state[key]=R.clone(previous[key]);
   this.state.party={hp:first.tuning.party.startHp,maxHp:first.tuning.party.maxHp};
   for(let i=1;i<n;i++){const id='act'+i,g=this.data.acts[id].tuning.growth[id];R.applyOnce(this.state,g.applyId,()=>{this.state.party.maxHp+=g.maxHpPlus;});this.state[id+'Cleared']=true;}
   this.state.party.hp=this.state.party.maxHp;this.enter('act'+n+'_card',t);
  }
  resolveTurn(t){const before=this.activitySuccesses,gate=this.scene.id==='mg_gate';super.resolveTurn(t);if(gate&&this.activitySuccesses!==before){this.lastGateResult={opened:this.activitySuccesses,success:this.activitySuccesses>before,time:t};this.emit('sfx',this.lastGateResult.success?'mg_lock_open':'mg_lock_fail');}else if(gate&&this.lastResult?.role==='minigame'){this.lastGateResult={opened:this.activitySuccesses,success:false,time:t};this.emit('sfx','mg_lock_fail');}}
 };
})();
