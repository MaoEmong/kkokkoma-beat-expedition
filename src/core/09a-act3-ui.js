'use strict';
// 3막에서만 아트가 제공한 자리와 함수를 고른다. 원본 배치는 매 프레임 복원한다.
(()=>{
 const P=RhythmGame.Renderer.prototype,draw=P.draw640,background=P.drawStageBackground,transform=P.drawSceneTransform,rest=P.drawRestScene,mini=P.drawAct2Mini,card=P.actionCard,label=P.worldLabelSpec,enemyPanel=P.enemyPanel640,text=P.layoutText;
 P.draw640=function(){return this.app?.session?.data?.actId==='act3'?artWithLayoutAct3(()=>draw.call(this)):draw.call(this);};
 P.drawStageBackground=function(v,beat){const s=this.app?.session;if(s?.data?.actId!=='act3')return background.call(this,v,beat);/* task#376 L13: 장면별 장소 — 성문 앞 = gate, 쉼터·저장·완료·메뉴 = 거미줄 없음 */const q=typeof globalThis.artScenePlaceR366==='function'?artScenePlaceR366('act3',s.scene.id,!!this.app.menuId?.()):{place:null,noProp:false};return drawStageBgAct3(v.place||q.place||'cave',v.light,beat,this.ctx,{fire:v.fire,noProp:s.mode==='transform'||q.noProp});};
 P.drawSceneTransform=function(t,beat,layers){return this.app?.session?.data?.actId==='act3'?(typeof drawTransformFxR394m==='function'?drawTransformFxR394m:drawTransformFxAct3)(t,beat,this.ctx,{layers}):transform.call(this,t,beat,layers);};
 P.drawRestScene=function(s,art,beat,st){return s?.data?.actId==='act3'?(typeof globalThis.drawCampAct3R366==='function'?drawCampAct3R366:drawCampAct3)({...st,formation:RhythmGame.partyFormation(s)},beat,this.ctx):rest.call(this,s,art,beat,st);};
 P.drawAct2Mini=function(s,art,beat,pose){
  if(s?.data?.actId!=='act3')return mini.call(this,s,art,beat,pose);
  const hits=Object.values(s.recentActions||{}).map(h=>({...h,age:(art.time-h.time)/s.spb})),healer=hits.find(h=>h.owner==='healer');
  const st={face:s.lastResult?.miss>0?'wince':pose.face,formation:RhythmGame.partyFormation(s),bloomed:s.mode==='result'?s.activitySuccesses:s.state.leavesBloomed||0,grade:healer?.grade,age:healer?.age,startBeat:healer?.time/s.spb,hits:hits.filter(h=>h.grade!=='miss'),strayAge:Number.isFinite(s.lastActivityStrayAt)?(art.time-s.lastActivityStrayAt)/s.spb:undefined};
  if(s.scene.id==='mg_echo'&&s.mode==='result')st.hits=Object.entries(s.state.echoSuccessCounts||{}).filter(([,n])=>n>0).map(([owner])=>({owner,age:.3,grade:'perfect'}));/* task#376 L14: 메아리 — 성공한 레인 수정은 켜진 채(litOwners, 결과 화면 포함), MISS 뒤 1박 찡그림(missAge) */const miss=Object.values(s.recentActions||{}).filter(h=>h.grade==='miss').sort((a,b)=>b.time-a.time)[0];st.litOwners=Object.entries(s.state.echoSuccessCounts||{}).filter(([,n])=>n>0).map(([o])=>o);st.missAge=miss?(art.time-miss.time)/s.spb:undefined;return (s.scene.id==='mg_leaf'?drawMgLeaf:(globalThis.drawMgEchoR366||drawMgEcho))(st,beat,this.ctx);
 };
 P.actionCard=function(id,beat,stars){
  const s=this.app.session;if(!['act3','act4'].includes(s?.data?.actId))return card.call(this,id,beat,stars);
  if(id)(typeof globalThis.drawPartyCardsIconR366==='function'?drawPartyCardsIconR366(s.state.face,this.ctx,{only:s.state.partyMembers||['hero','mage']}):drawPartyCardsAct3(s.state.face,stars,this.ctx,{only:s.state.partyMembers||['hero','mage']}));/* task#376 M8 */
 };
 P.enemyPanel640=function(enemy,c){
  if(this.app?.session?.data?.actId!=='act3')return enemyPanel.call(this,enemy,c);
  const previous=ART_LAYOUT.enemyHeadMark,top=artEnemyTopAct3(enemy.layers,enemy.stage);
  if(previous&&top!=null)ART_LAYOUT.enemyHeadMark={...previous,y:Math.max(previous.y,top-12)};
  try{return enemyPanel.call(this,enemy,c);}finally{ART_LAYOUT.enemyHeadMark=previous;}
 };
 P.damageNumberPoint=function(hit){const s=this.app.session;if(s.data?.actId==='act3'&&s.cfg().enemyId==='t5'&&!hit.healed&&hit.action!=='defend')return {x:ART_LAYOUT.plates.enemyName.x-48,y:hit.y};return {x:hit.x,y:hit.y};};
 P.worldLabelSpec=function(id,box){
  const s=this.app.session;if(!['act3','act4'].includes(s?.data?.actId)||this.app.menuId())return label.call(this,id,box);
  const A=ART_LAYOUT_ACT3;
  if(id==='enemy'&&s.cfg().enemyId==='t5'){const top=artEnemyTopAct3(s.data.enemies.t5.spriteLayers,s.battle.phase+1);return {box:{...ART_LAYOUT.plates.enemyName,y:top-34},size:14};}
  if(id==='campcount')return {box:{...A.scene.gulpCount,kind:'tag'},size:14};
  if(id==='progress')return {box:{...A.scene.progress,kind:'tag'},size:12};
  if(id==='heading'&&['minigame','rest'].includes(s.scene.type))return {box:{...A.scene.heading,kind:'title'},size:14};
  return label.call(this,id,box);
 };
 P.layoutText=function(id,value,box,size,extra){
  const s=this.app.session;
  if((id==='hint'&&s.mode==='caption')||['heading','message'].includes(id))extra={...extra,wordBreak:'keep-all',overflowWrap:'normal'};
  if(s?.data?.actId==='act3'){
   if(id==='hint'&&s.activityCaptionId?.(s.presentationTime(this.app.now()))?.startsWith('tut_healer_'))extra={...extra,wordBreak:'keep-all',overflowWrap:'normal'};
   if(id==='body'&&s.mode==='mvpComplete')value=this.app.str('complete3_next');
  }
  return text.call(this,id,value,box,size,extra);
 };
})();
