'use strict';
(()=>{
 const R=RhythmGame,P=R.Renderer.prototype,ending=P.drawEnding640,draw=P.draw640,panel=P.enemyPanel640,world=P.world640;
 P.layoutCreditColumn=function(s,column,t){
  let div=this.creditColumn;if(!div){div=this.creditColumn=document.createElement('div');div.id='credit-column';this.ui.append(div);}
  const z=this.scale,mask='linear-gradient(transparent, #000 '+24*z+'px, #000 calc(100% - '+24*z+'px), transparent)';
  Object.assign(div.style,{position:'absolute',left:column.x*z+'px',top:column.y*z+'px',width:column.w*z+'px',height:column.h*z+'px',overflow:'hidden',maskImage:mask,webkitMaskImage:mask,pointerEvents:'none',display:'block'});
  const rows=[],portraits=[],hidden=s.creditHiddenLines(),speed=s.scene.scrollPxPerSec||9;let start=0;
  const add=(id,y,h,size,weight='400',x=0,w=column.w,value)=>rows.push({id,value:value??this.app.str(id,{maker:s.scene.maker}),box:{x:column.x+x,y,w,h},size,weight});
  for(const [i,b]of s.scene.blocks.entries()){
   let y=column.y+104+(start-(t-s.rollStartedAt))*speed;
   if(b.portrait){if(b.headerId){add(b.headerId,y,26,18,'700');y+=28;}portraits.push({who:b.portrait,y:y-3});add(b.nameIds[0],y,26,18,'700',38,column.w-38);
    const names=b.nameIds.slice(1).map(id=>this.app.str(id)),sub=names.length?'→ '+names.join(' → '):'',subH=sub.length>24?32:18;
    if(sub)add(null,y+26,subH,12,'400',38,column.w-38,sub);
    if(b.introId)add(b.introId,y+28+(sub?subH:0),b.headerId?40:48,16);
   }else{let yy=y;if(b.headerId){add(b.headerId,yy,26,18,'700');yy+=28;}if(b.titleId){add(b.titleId,yy,26,18,'700');yy+=28;}
    for(const id of (b.lineIds||[]).filter(id=>!hidden.includes(id))){const h=id!=='credit_ai_1'&&this.app.str(id,{maker:s.scene.maker}).length>14?44:24;add(id,yy,h,15);yy+=h+2;}}
   start+=b.bars*4*s.endingSpb;
  }
  rows.forEach((r,i)=>{if(r.box.y+r.box.h<column.y||r.box.y>column.y+column.h)return;const id='credits403-'+i;this.layoutText(id,r.value,r.box,r.size,{fontWeight:r.weight,textAlign:'left',whiteSpace:'normal',wordBreak:'keep-all',overflowWrap:'normal',lineHeight:(r.size+4)*z+'px',overflow:'hidden'});const n=this.nodes.get(id);div.append(n);n.style.left=(r.box.x-column.x)*z+'px';n.style.top=(r.box.y-column.y)*z+'px';});
  this.creditRows=rows;return portraits;
 };
 P.drawEnding640=function(){
  const a=this.app,s=a.session,t=s.presentationTime(a.now());if(this.creditColumn)this.creditColumn.style.display='none';
  if(s.scene.part!=='roll'||a.menuId())return ending.call(this);
  for(const n of this.nodes.values())n.dataset.used='0';this.worldPlatesActive=false;setArtContext(this.ctx);
  const beat=a.audio.timing(t),st=s.rollState(t),lay=drawCreditsRollR394({photo:st?.photo||null,age:st?.blockAge??9,stack:st?.stack||[],hint:st?.hint||0},beat,this.ctx);
  this.creditRollPosition=st?.position;const C=lay.column;const portraits=this.layoutCreditColumn(s,C,t);
  this.ctx.save();this.ctx.beginPath();this.ctx.rect(C.x,C.y,C.w,C.h);this.ctx.clip();for(const p of portraits)if(p.y+32>C.y&&p.y<C.y+C.h)drawCreditPortraitR394(p.who,C.x,p.y,this.ctx);this.ctx.restore();drawCreditsFadeR394(this.ctx);
  if(lay.skipHint)this.layoutText('endinghint',a.str(s.scene.skipHintId),lay.skipHint,12,{textAlign:'center'});this.finishEndingNodes();
 };
 P.draw640=function(){if(this.creditColumn&&this.app.session.scene.part!=='roll')this.creditColumn.style.display='none';return draw.call(this);};
 P.enemyPanel640=function(enemy,c){const result=panel.call(this,enemy,c);const s=this.app?.session,progress=s?.battlePresentation?.(s.presentationTime(this.app.now())).entranceProgress;if(s?.data?.actId==='act4'&&(progress==null||progress>=.85)&&typeof drawBossNamePlateR394b==='function')drawBossNamePlateR394b(R.bossShownStage(s,s.presentationTime(this.app.now())),ART_LAYOUT.plates.enemyName,c);return result;};
 P.world640=function(v,beat,s,t){const result=world.call(this,v,beat,s,t);const fx=v.hud!==false&&s&&this.app?.effects?.sample(t,s.state?.settings?.screenShake!==false,s.spb);for(const hit of fx?.numbers||[])if(hit.cheered&&t-hit.time<s.spb){const p=this.damageNumberPoint(hit);drawCheerMarkR394b(p.x+12,p.y,this.ctx);}return result;};
})();
