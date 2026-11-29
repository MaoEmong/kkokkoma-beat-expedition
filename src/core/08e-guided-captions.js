'use strict';
(()=>{
 const A=RhythmGame.App.prototype,event=A.event;
 A.event=function(name,info){if(name==='countInPlan'){for(let i=0;i<info.beats;i++)this.audio.enqueue(info.start+i*this.session.spb,'countin',{vel:.8,gameplay:true});return;}return event.call(this,name,info);};
 const P=RhythmGame.Renderer.prototype,text=P.layoutText,draw=P.draw,hint=RhythmGame.tutorialHintId;
 RhythmGame.tutorialHintId=s=>s.pagedTutorial?.()?s.guidedCaptionId:hint(s);
 P.guidedCaptionValue=function(id,value){
  const s=this.app?.session;if(!s)return value;
  const mode=s.pauseInfo?.mode??s.mode,caption=s.activityCaptionId?.(s.presentationTime(this.app.now()));
  if(caption&&['caption','lessonCountIn','preview','input','result'].includes(mode)){
   if(id==='hint')value=this.app.str(caption);
   if(s.pagedTutorial()&&['message','heading'].includes(id))value='';
  }
  return value;
 };
 P.layoutText=function(id,value,box,size,extra){
  value=this.guidedCaptionValue(id,value);
  const s=this.app.session,mode=s.pauseInfo?.mode??s.mode;
  if(id==='hint'&&mode==='caption'){box={...box,y:box.y-2,w:348,h:36};extra={...extra,lineHeight:17*this.scale+'px'};}
  return text.call(this,id,value,box,size,extra);
 };
 P.draw=function(){const result=draw.call(this),s=this.app.session;
  if(s.mode==='caption'&&!this.app.menuId()&&this.app.now()>=s.caption.readyAt){const d=ART_LAYOUT.dialog;this.layoutText('tutorialnext',this.app.str('tut_next'),{x:d.x+d.w-172,y:d.y+d.h-24,w:144,h:14},12,{textAlign:'right',color:'#352844',lineHeight:14*this.scale+'px'});}
  return result;
 };
})();
