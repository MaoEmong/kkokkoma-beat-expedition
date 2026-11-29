'use strict';
(()=>{
 const R=RhythmGame,P=R.App.prototype,A=R.AudioEngine.prototype,key=P.keydown,event=P.event,pause=P.pause,resumeRoll=A.resumeEndingRoll;
 P.keyup=function(e){this.gate.release(e.code);this.creditFastKeys?.delete(e.code);if(this.session.scene.part==='roll')this.session.setCreditsFast(!!this.creditFastKeys?.size,this.now());};
 P.keydown=function(e){const s=this.session;if(this.started&&s.scene.part==='roll'&&s.mode==='ending'&&!this.menuId()&&e.code!=='Escape'){
  // 홀드는 판정 입력의20ms 연타 방지와 분리한다(거의 동시 키도 각각 유지).
  if(!this.gate.allowed(e)||e.repeat||this.gate.down.has(e.code))return;e.preventDefault();this.gate.down.add(e.code);(this.creditFastKeys??=new Set()).add(e.code);s.setCreditsFast(true,this.now());return;
 }return key.call(this,e);};
 P.pause=function(){this.creditFastKeys?.clear();return pause.call(this);};
 P.event=function(name,info){
  if(name==='scene'){this.creditFastKeys?.clear();if(info?.part==='roll')this.audio.endingRollFastLoop=false;}
  if(name==='creditsSpeed'){if(info.fast){this.audio.endingRollFastLoop=true;this.audio.setEndingSection('L');}return;}
  return event.call(this,name,info);
 };
 // 가속은 다음 마디에서 기존 반복 구간으로 이어진다. 키를 떼도 곡을 되감지 않는다.
 A.resumeEndingRoll=function(when,elapsed){return this.endingRollFastLoop?this.setEndingSection('L',when):resumeRoll.call(this,when,elapsed);};
})();
