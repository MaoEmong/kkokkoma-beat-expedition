'use strict';
// TASK373: 문구·판·행동은 같은 표시 문맥을 쓴다. 아트 원본은 읽기만 한다.
(()=>{
 const R=RhythmGame,P=R.Renderer.prototype;
 R.instructionPhase=function(s,t=s.t){
  const mode=s.pauseInfo?.mode??s.mode;if(mode==='caption')return 'caption';
  if(s.flow&&mode==='input'){const seg=s.flow.segmentAt(t);if(seg)return seg.ghost?'preview':seg.preparing?'prepare':'input';const first=s.flow.segments[0];if(first?.ghost&&t<first.start)return 'preview';const visibleGhost=s.flow.events?.some(n=>n.ghost&&t>=n.enterAt&&t<n.time+.1);return visibleGhost?'preview':'prepare';}
  const preview=s.activityFlow?.preview||s.lessonPlan?.preview||s.preview;
  if(preview&&['preview','enemyDemo','lessonCountIn','countIn'].includes(mode)&&t<preview.end)return 'preview';
  return mode==='result'?'result':mode==='input'?'input':mode;
 };
 R.showActTitle=s=>s.scene?.type==='cutscene'&&['interlude_a','interlude_d','interlude_g','interlude_k'].includes(s.scene.id)&&s.line<2;
 R.previewVisible=s=>R.instructionPhase(s,s.presentationTime?.(s.t)??s.t)==='preview';
 const action=R.actionCardId;
 R.actionCardId=function(s,menu){if(!menu&&R.previewVisible(s))return 'action_card_preview';return action(s,menu);};
 P.reviewHint=function(value,t){
  const s=this.app.session,phase=R.instructionPhase(s,t),T=(id,p)=>this.app.str(id,p);
  if(phase==='caption')return T(s.caption.id);
  if(phase==='preview')return T('preview_hint');
  if(s.scene.type==='tutorial'&&['input','lessonCountIn'].includes(s.mode))return T('tut_now');
  if(s.scene?.type==='minigame'&&phase==='result')return '';
  if(s.flow&&phase==='input'){
   const first={act1:'battle_t1',act2:'battle_t3',act3:'battle_t5'}[s.data.actId],firstStart=s.flow.firstInputAt??s.flow.start;
   return s.battle.phase===0&&s.scene.id===first&&t<firstStart+4*s.tempo.barSeconds?T('battle_flow_hint'):'';
  }
  return value;
 };
 P.reviewHeading=function(value,t){const s=this.app.session;if(s.scene?.type==='cutscene')return R.showActTitle(s)?this.app.str(s.data.actId+'_card'):'';if(s.scene.type==='battle'){if(s.mode==='input')return '';if(s.mode==='battleIntro')return ''; }return value;};
 P.reviewMessage=function(value,t){const s=this.app.session,T=(id,p)=>this.app.str(id,p);if(s.mode==='transform'){const ids=s.data.enemies[s.cfg().enemyId].transformStringIds;if(ids?.length)return T(ids[s.artState(t).transformProgress<.7?0:1]);}
  if(s.rewardPresentation&&['reward_gain','reward_full','reward_none','reward_used'].includes(s.message)){const r=s.rewardPresentation,mini=s.data.minigames[s.scene.minigameId],total=mini?.stages.reduce((n,st)=>n+st.rounds,0),passed=s.activitySuccesses||0;if(r.stringId==='reward_used')return T(r.stringId);if(!passed)return T('reward_none');const prefix=passed>=total?T('reward_'+s.scene.id.slice(3)):T('reward_partial');return prefix+' '+T(r.stringId,{n:r.gained});}return value;
  };
 const labelSpec=P.worldLabelSpec;
 P.worldLabelSpec=function(id,box){const s=this.app.session;if(id==='message'&&s.mode==='result'&&s.rewardPresentation)box={x:168,y:114,w:260,h:46};return labelSpec.call(this,id,box);};
 R.storyEnemy=function(s,currentOnly=false){
  const entries=Object.entries(s.data.enemies||{}),ids=currentOnly?[s.scene.stringIds?.[s.line]]:(s.scene.stringIds||[]).slice(0,s.line+1).reverse();
  for(const id of ids){const speaker=globalThis.SPEAKERS?.[id];if(!speaker)continue;const found=entries.find(([enemy,e])=>e.nameIds.includes(speaker)||speaker==='name_'+enemy||speaker.startsWith('speaker_'+enemy+'_'));if(!found)continue;const [enemy,e]=found,prior=s.state.record.battles.find(row=>s.data.battles[row.battleId]?.enemyId===enemy);return {id:enemy,layers:e.spriteLayers,stage:prior?2:Number(/_lv(\d)/.exec(speaker)?.[1]||1),pose:prior?'defeated':'idle',startBeat:s.lineStartedAt/s.spb,panic:false};}
  return null;
 };
 P.speakingEnemy=function(){return R.storyEnemy(this.app.session);};
 const enter=R.Session.prototype.enter,presentation=R.Session.prototype.battlePresentation;
 R.Session.prototype.enter=function(id,t=this.t){
  const present=this.scene?.type==='cutscene'?R.storyEnemy(this):null;
  const result=enter.call(this,id,t);
  if(this.mode==='battleIntro'&&present?.id===this.cfg().enemyId)this.battle.alreadyOnScreen=true;
  return result;
 };
 R.Session.prototype.battlePresentation=function(t=this.t){const result=presentation.call(this,t);if(result.entranceProgress!==null&&this.battle?.alreadyOnScreen)result.entranceProgress=1;return result;};
 // Guided captions own the page only. Once notes move, the phase owns the instruction.
 P.guidedCaptionValue=function(id,value){const s=this.app?.session;if(!s)return value;if(id==='hint')return this.reviewHint(value,s.presentationTime(this.app.now()));if(s.pagedTutorial?.()&&['heading','message'].includes(id))return '';return value;};
 const text=P.layoutText;
 P.layoutText=function(id,value,box,size=16,extra={}){
  const s=this.app.session,t=s.presentationTime(this.app.now());
  if(id==='heading')value=this.reviewHeading(value,t);
  if(id==='message')value=this.reviewMessage(value,t);
  if(id==='enemy'&&s.data.actId!=='act4'&&s.mode==='transform'&&s.artState(t).transformProgress<.8)value='';
  if(id==='enemy'&&value)extra={...extra,wordBreak:'keep-all',overflowWrap:'normal',lineHeight:16*this.scale+'px'};
  if(id==='message'&&s.mode==='transform')box={x:168,y:114,w:260,h:46};
  const result=text.call(this,id,value,box,Math.max(10,size),extra);
  const node=this.nodes.get(id);if(node?.style&&id==='heading'&&s.scene?.type==='cutscene')Object.assign(node.style,{display:'flex',alignItems:'center',justifyContent:'center'});else if(node?.style&&id==='heading')node.style.display='block';return result;
 };
 P.drawLaneCombo=function(combo){const s=this.app?.session;if(s?.scene?.type==='battle'&&s.mode==='input'&&!this.app.menuId?.()&&combo>0)this.plateText('combo',this.app.str('combo_count',{n:combo}),{x:ART_LAYOUT.pauseButton.x+4,y:53,w:120,h:22},12);};
 P.drawLaneJudge=function(kind,age){if(!this.app?.str)return;if(age<0||age>1)return;const b=artLaneLayout(R.laneOwners(this.app.session))||ART_LAYOUT.lane;this.plateText('judge',this.app.str('judge_'+kind),{x:b.x,y:299,w:b.w,h:22},10,{fontWeight:'700'});};
 P.damageNumberPoint=function(hit){if(hit.action==='defend'||hit.healed)return {x:hit.x,y:hit.y};
  // F10: 적 머리 오른쪽. 숫자 전체 수명(최상단 y-55)과 3px 흔들림을 이름판 아래로 둔다.
  const name=this.app?.session?.data&&typeof this.app.menuId==='function'?this.worldLabelSpec('enemy',ART_LAYOUT.plates.enemyName).box:ART_LAYOUT.plates.enemyName;
  return {x:ART_LAYOUT.enemy.x+76,y:name.y+name.h+64};
 };
 const hp=P.hpNumbers;
 P.hpNumbers=function(enemy){return hp.call(this,null);};
 const card=P.actionCard;
 P.actionCard=function(id,beat,stars){const s=this.app.session;if(!id)return;card.call(this,id,beat,stars);if(['act3','act4'].includes(s.data?.actId)){const C=ART_LAYOUT_ACT3.cards,phase=R.instructionPhase(s,s.t),note=s.turn?.judge.notes?.find(n=>!n.grade),owners=note?.members?.map(m=>m.owner)||[];for(const who of C.order.filter(who=>(s.state.partyMembers||C.order).includes(who))){const label=phase==='preview'?'action_card_preview':id==='action_card_potion'?(who==='hero'?'action_card_potion':'action_card_rest'):id==='action_card_defend'?id:owners.includes(who)?who==='mage'?'action_card_mage_short':who==='healer'?'action_card_heal':'action_card_hero':'action_card_rest';const x=C.x[who],y=C.y+C.h-20;drawLabelPlate(x,y,C.w,20,'tag',this.ctx);this.layoutText('action_'+who,this.app.str(label==='action_card_heal'?'action_card_heal_short':label),{x:x+4,y:y+3,w:C.w-8,h:14},10,{textAlign:'center',lineHeight:14*this.scale+'px'});}return;}const phase=R.instructionPhase(s,s.t),notes=s.turn?.judge.notes||[],current=notes.find(n=>!n.grade&&n.time>=s.t-.15),owners=current?.members?.map(m=>m.owner)||[];
  if(s.data?.actId==='act2'&&phase==='input'&&s.scene?.type==='minigame')for(const [who,node,box]of [['hero','action',ART_LAYOUT.actionCard.nameText],['mage','mageaction',ART_LAYOUT_ACT2.mageCard.nameText]])this.layoutText(node,this.app.str(owners.includes(who)?id==='action_card_firefly'?id:who==='mage'?'action_card_spell':'action_card_hero':'action_card_rest'),box,14,{textAlign:'center',lineHeight:18*this.scale+'px'});
 };
 const world=P.world640;P.world640=function(v,beat,s,t){this.healerGainFrame=null;const result=world.call(this,v,beat,s,t);if(v.hud!==false&&this.healerGainFrame)this.drawHealerGain(this.healerGainFrame.hit,this.healerGainFrame.age);return result;};
 P.drawHealerGain=function(hit,age){const s=this.app.session;if(hit.grade==='miss'||age<0||age>=1)return;const p=R.partyFormation(s).healer;this.plateText('heal',hit.healed>0?'+'+hit.healed:this.app.str('heal_full'),{x:p.x-25,y:p.y-103,w:62,h:22},14,{color:'#216334',fontWeight:'700'});if(hit.healed>0&&s.state.settings.screenShake!==false){const hp=ART_LAYOUT.hpParty;this.ctx.save();this.ctx.strokeStyle='#75d966';this.ctx.lineWidth=2;this.ctx.strokeRect(hp.x,hp.y,hp.w,hp.h);this.ctx.restore();}};
 const ensure=R.App.prototype.ensureMenu;
 R.App.prototype.ensureMenu=function(){const old=this.menuState,result=ensure.call(this);if(result&&result!==old&&this.menuId()==='complete'){const spec=this.menuDescriptor();const record=spec.items.findIndex(it=>it.action==='openRecord');if(record>=0)result.index=record;}return result;};
 const artState=R.Session.prototype.artState;
 R.Session.prototype.artState=function(t){const v=artState.call(this,t);if(this.scene.id==='opening'&&this.scene.stringIds?.[this.line]==='op_05'&&(v.time-this.lineStartedAt)/this.spb<1)v.hero={pose:'attack',startBeat:this.lineStartedAt/this.spb};return v;};
 const story=P.story640;
 P.story640=function(s,t,beat){story.call(this,s,t,beat);if(s.scene.id==='opening'&&s.scene.stringIds?.[s.line]==='op_05'&&(t-s.lineStartedAt)/s.spb<1)drawFx('fx_bits',ART_LAYOUT.hero.x+20,ART_LAYOUT.hero.y-88,beat,s.lineStartedAt/s.spb,this.ctx);};
 const draw=P.draw640;
 P.draw640=function(){const render=()=>{const result=draw.call(this),s=this.app.session,t=s.presentationTime(this.app.now());
  if(!this.app.menuId()&&s.mode==='caption'){this.ctx.save();this.ctx.globalAlpha=.35;this.drawLanes(this.app.audio.timing(t),[]);this.ctx.restore();}
  if(this.app.menuId()==='pause'){const input=['input','preview','enemyDemo','countIn','lessonCountIn'].includes(s.pauseInfo?.mode);this.plateText('pausehelp',this.app.str(input?'pause_hint':'pause_hint_immediate'),{x:144,y:286,w:352,h:26},12);}
  if(s.mode==='cutscene'&&!this.app.menuId()){const enemy=R.storyEnemy(s,true),node=this.nodes.get('speaker');if(node)Object.assign(node.style,{paddingLeft:'0px',boxSizing:'border-box'});if(enemy&&node){drawSprite('portrait_'+enemy.id,328,280,{frame:0,scale:.25},this.ctx);Object.assign(node.style,{paddingLeft:18*this.scale+'px'});}}
  return result;};return this.app.session.data.actId==='act3'?artWithLayoutAct3(render):render();
 };
})();
