'use strict';
(()=>{const P=RhythmGame.Renderer.prototype,base=P.actionCard;P.actionCard=function(id,beat,stars){const s=this.app.session,A=globalThis.ART_LAYOUT_ACT2;if(!id||s.data?.actId!=='act2'||!A?.mageCard||typeof globalThis.drawMageCard!=='function')return base.call(this,id,beat,stars);base.call(this,id==='action_card_mage'?'action_card_hero':id,beat,stars);(typeof globalThis.drawMageCardIconR366==='function'?drawMageCardIconR366(s.state.face,this.ctx):drawMageCard(s.state.face,stars,this.ctx));this.layoutText('mageaction',this.app.str(['action_card_hero','action_card_mage'].includes(id)?'action_card_mage':id),A.mageCard.nameText,16,{textAlign:'center',lineHeight:18*this.scale+'px'});};})();
// 장면 층은 막별 공개 API를 고른다. 1막 함수와 좌표는 그대로 전달한다.
RhythmGame.Renderer.prototype.drawStageBackground=function(v,beat){
 if(this.app?.session?.data?.actId==='act2'&&typeof globalThis.drawStageBgAct2==='function')return drawStageBgAct2(v.light,beat,this.ctx,{fire:v.fire});
 return drawStageBg(v.set,v.light,beat,this.ctx,{fire:v.fire});
};
RhythmGame.Renderer.prototype.drawSceneTransform=function(t,beat,layers){
 const draw=this.app?.session?.data?.actId==='act2'&&typeof globalThis.drawTransformFxAct2==='function'?drawTransformFxAct2:drawTransformFx;
 return draw(t,beat,this.ctx,{layers});
};
RhythmGame.Renderer.prototype.drawRestScene=function(s,art,beat,st){
 if(s.data.actId==='act2'&&typeof globalThis.drawCampAct2==='function')return (typeof globalThis.drawCampAct2R366==='function'?drawCampAct2R366:drawCampAct2)({...st,formation:RhythmGame.partyFormation(s)},beat,this.ctx);
 return RhythmGame.withArmorHelmet(s,()=>(typeof globalThis.drawCampR366==='function'?drawCampR366:drawCamp)(st,beat,this.ctx));
};
RhythmGame.Renderer.prototype.drawAct2Mini=function(s,art,beat,pose){
 const mini=s.data.minigames[s.scene.minigameId],mageHit=s.lastMageActivityJudge,age=mageHit?Math.max(0,(art.time-mageHit.time)/s.spb):Infinity;
 const total=mini.cellIds.reduce((sum,id)=>sum+RhythmGame.cellEvents(s.data.cells[id],s.data.noteKinds,0,s.spb).length,0);
 const st={face:pose.face,pose:art.mage?.pose||'idle',magePose:art.mage?.pose||'idle',heroPose:art.hero.pose,formation:RhythmGame.partyFormation(s),startBeat:art.hero.pose==='attack'?art.hero.startBeat:mageHit?mageHit.time/s.spb:art.mage?.startBeat,grade:mageHit?.grade,age,round:s.activitySuccesses,total,lit:s.state.firefliesLit||0,strayAge:Number.isFinite(s.lastActivityStrayAt)?Math.max(0,(art.time-s.lastActivityStrayAt)/s.spb):undefined};
 if(s.scene.id==='mg_firefly'&&s.mode==='result'){st.lit=s.activitySuccesses;st.total=mini.stages.reduce((n,stage)=>n+stage.rounds,0);}
 const draw=s.scene.id==='mg_spell'?globalThis.drawMgSpell:(globalThis.drawMgFireflyR366||globalThis.drawMgFirefly);/* task#376 L14: 켜진 수로만 밝아짐·새 반딧불 */
 if(typeof draw==='function')return draw(st,beat,this.ctx);
 const lt=this.drawStageBackground({set:'hill',light:RhythmGame.scenePresentation(s).light},beat),f=st.formation;if(typeof globalThis.drawMage==='function')drawMage(f.mage.x,f.mage.y,st.magePose,pose.face,beat,this.ctx,{startBeat:st.startBeat});drawHero(f.hero.x,f.hero.y,pose.pose,pose.face,beat,this.ctx,{startBeat:pose.startBeat});drawLightTint(lt,this.ctx);
};
