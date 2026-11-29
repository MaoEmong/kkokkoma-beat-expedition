'use strict';
// 복귀 전용 기술 UI. 정상 HUD를 포함한 멈춘 화면 위에 숫자만 표시한다.
RhythmGame.resumeCountdown=function(s,time){
 if(s.mode!=='countIn'||!s.pauseInfo)return null;
 const elapsed=Math.max(0,(time-s.resumeStarted)/(s.resumeBeatSeconds||s.spb));
 if(elapsed>=4)return null;
 const phase=elapsed%1;
 return {value:4-Math.floor(elapsed),fontSize:48,opacity:1-.22*Math.sin(Math.PI*phase)**2};
};
RhythmGame.armorWorn=function(s){if(s?.data?.actId!=='act1')return false;const ids=(s.data.scenes||[]).map(v=>v.id),i=ids.indexOf('mg_armor'),j=ids.indexOf(s.scene?.id);return i>=0&&j>i;};
// 전용 장면 함수의 drawHero 호출에만 투구를 덧그린다. 동기 그리기 범위가 끝나면 원래 함수를 복원한다.
RhythmGame.withArmorHelmet=function(s,draw){
 if(!RhythmGame.armorWorn(s)||typeof globalThis.drawHeroHelmetR366!=='function')return draw();
 const original=globalThis.drawHero;globalThis.drawHero=function(x,y,pose,face,beat,ctx,opts){const result=original(x,y,pose,face,beat,ctx,opts);drawHeroHelmetR366(x,y,pose,beat,ctx,opts);return result;};
 try{return draw();}finally{globalThis.drawHero=original;}
};
RhythmGame.partyFormation=function(s){
 const baseline={hero:{...ART_LAYOUT.hero},mage:{...(globalThis.ART_LAYOUT_ACT2?.mage||ART_LAYOUT.party.mage.anchor)},healer:{...ART_LAYOUT.party.healer.anchor}};
 if(s.data?.actId==='act3'&&s.scene.id==='interlude_i2'&&globalThis.ART_LAYOUT_R366?.formation?.interlude_i2)return JSON.parse(JSON.stringify(ART_LAYOUT_R366.formation.interlude_i2));
 if(['act3','act4'].includes(s.data?.actId))return s.scene.id==='camp_act3'?{hero:{x:400,y:286},mage:{x:246,y:286},healer:{x:176,y:286}}:{hero:{x:280,y:286},mage:{x:196,y:286},healer:{x:130,y:286}};
 if(s.data?.actId!=='act2')return baseline;
 // 이벤트 내부 그림은 아트 인계 뒤 이 좌표와 함께 맞춘다. 원본 배치표는 읽기만 한다.
 if(s.scene.id==='mg_spell')return {hero:{x:330,y:286},mage:{x:246,y:286},healer:{x:162,y:286}};
 if(s.scene.id==='camp_act2')return {hero:{x:400,y:286},mage:{x:246,y:286},healer:{x:162,y:286}};
 return baseline;
};
(()=>{
 const P=RhythmGame.Renderer.prototype,draw=P.draw;
 P.captureResumeFrame=function(){
  const canvas=document.createElement('canvas');canvas.width=this.canvas.width;canvas.height=this.canvas.height;canvas.getContext('2d').drawImage(this.canvas,0,0);
  Object.assign(canvas.style,{position:'absolute',inset:'0',width:this.size.w*this.scale+'px',height:this.size.h*this.scale+'px',imageRendering:'pixelated'});
  const ui=this.ui.cloneNode(true);ui.removeAttribute('id');ui.inert=true;ui.setAttribute('aria-hidden','true');
  Object.assign(ui.style,{visibility:'visible',position:'absolute',inset:'0',pointerEvents:'none'});
  for(const node of ui.querySelectorAll('button,input,select,textarea'))node.remove();
  for(const node of ui.querySelectorAll('[id]'))node.removeAttribute('id');
  const world=document.createElement('div');world.dataset.resumeWorld='1';Object.assign(world.style,{position:'absolute',inset:'0',transformOrigin:'top left',pointerEvents:'none'});world.append(canvas,ui);
  this.resumeWorld?.remove();this.resumeWorld=world;this.resumeWorldScale=this.scale;
 };
 const pause=RhythmGame.App.prototype.pause;
 RhythmGame.App.prototype.pause=function(){
  if(this.started&&!this.menuId()&&!(this.session.mode==='countIn'&&this.session.pauseInfo)&&(!RhythmGame.endingScene?.(this.session)||['roll','shutter'].includes(this.session.scene.part))){
   this.render.draw();this.render.captureResumeFrame();
  }
  return pause.call(this);
 };
 P.drawResumeCountdown=function(time){
  const frame=this.app.menuId?.()?null:RhythmGame.resumeCountdown(this.app.session,time);
  if(!frame){
   if(this.resumeUIState){const old=this.resumeUIState;this.ui.style.visibility=old.visibility;this.ui.inert=old.inert;if(old.aria===null)this.ui.removeAttribute('aria-hidden');else this.ui.setAttribute('aria-hidden',old.aria);this.resumeUIState=null;}
   if(this.resumeLayer)this.resumeLayer.style.display='none';
   return;
  }
  if(!this.resumeLayer){
   this.resumeLayer=document.createElement('div');this.resumeLayer.id='resume-countdown';
   Object.assign(this.resumeLayer.style,{position:'absolute',inset:'0',zIndex:'20',background:'transparent',pointerEvents:'auto'});
   this.resumeLayer.setAttribute('role','status');this.resumeLayer.setAttribute('aria-live','polite');this.resumeLayer.setAttribute('aria-atomic','true');
   this.resumeDigit=document.createElement('div');
   Object.assign(this.resumeDigit.style,{position:'absolute',zIndex:'1',fontWeight:'800',fontVariantNumeric:'tabular-nums',color:'#fff5dc',textAlign:'center',lineHeight:'1',transform:'none',textShadow:'none',paintOrder:'stroke fill'});
   this.resumeLayer.append(this.resumeDigit);this.shell.append(this.resumeLayer);
  }
  if(!this.resumeUIState)this.resumeUIState={visibility:this.ui.style.visibility,inert:this.ui.inert,aria:this.ui.getAttribute('aria-hidden')};
  this.ui.style.visibility='hidden';this.ui.inert=true;this.ui.setAttribute('aria-hidden','true');
  this.resumeLayer.style.display='flex';
  if(this.resumeWorld){
   if(this.resumeWorld.parentNode!==this.resumeLayer)this.resumeLayer.append(this.resumeWorld);
   this.resumeWorld.style.transform='scale('+this.scale/this.resumeWorldScale+')';
  }
  const digit=String(frame.value);if(this.resumeDigit.textContent!==digit)this.resumeDigit.textContent=digit;
  // y32~80은 HP 아래·대사/변신 문구 위다. 배율에 관계없이 고정 크기다.
  Object.assign(this.resumeDigit.style,{left:248*this.scale+'px',top:32*this.scale+'px',fontSize:frame.fontSize*this.scale+'px',width:80*this.scale+'px',height:48*this.scale+'px',webkitTextStroke:2*this.scale+'px #352844',opacity:String(frame.opacity)});
 };
 P.draw=function(){const result=draw.call(this);this.drawResumeCountdown(this.app.now());return result;};
})();
