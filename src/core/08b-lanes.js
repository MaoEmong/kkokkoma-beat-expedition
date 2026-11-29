'use strict';
// 묶음 판정은 한 번, 표시는 소유자마다 한 레인이다. 아트 배치 원본은 읽기만 한다.
(()=>{
 const P=RhythmGame.Renderer.prototype;
 P.drawLanes=function(beat,notes){
  const s=this.app?.session,c=this.ctx,order=s?RhythmGame.laneOwners(s):null;
  if(!order||typeof globalThis.drawLanePanelMulti!=='function')return drawLanePanel(beat,notes,c);
  const layout=drawLanePanelMulti(beat,order,notes,c),hit=this.app.laneHit;
  if(hit){const age=(s.presentationTime(this.app.now())-hit.time)/s.spb;
   if(age>=0&&age<=.5&&(hit.grade==='miss'||s.state.settings.screenShake!==false)){
    if(hit.owners.length>1)drawMultiHit(hit.owners,hit.grade,age,c,{layout,mark:false});
    else if(hit.owners.length)drawLaneHit(hit.owners[0],hit.grade,age,c,{layout});
   }
  }
  return layout;
 };
 P.drawLaneJudge=function(kind,age){const n=this.app?.session?RhythmGame.laneOwners(this.app.session)?.length:0;return n&&typeof globalThis.drawJudgeTextLanes==='function'?drawJudgeTextLanes(n,kind,age,this.ctx):drawJudgeText(kind,age,this.ctx);};
 P.drawLaneCombo=function(combo,beat){const s=this.app?.session;if(s&&(s.scene?.type!=='battle'||s.mode!=='input'||this.app.menuId?.()))return;const n=this.app?.session?RhythmGame.laneOwners(this.app.session)?.length:0;return n&&typeof globalThis.drawComboLanes==='function'?drawComboLanes(n,combo,beat,this.ctx):drawCombo(combo,beat,this.ctx);};
 const A=RhythmGame.App.prototype,prior=A.event;
 A.event=function(name,info){
  if(name==='judge')this.laneHit={owners:[...new Set((info.members||[{owner:this.session.turn?.role==='enemy'?'enemy':'hero'}]).map(m=>m.owner))],grade:info.grade,time:this.session.t};
  if(['scene','flowStop','pause'].includes(name))this.laneHit=null;
  return prior.call(this,name,info);
 };
})();
