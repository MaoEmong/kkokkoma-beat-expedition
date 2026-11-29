// TASK733: private candidate. Same whole-scene image as the preceding bow.
(()=>{
 const R=RhythmGame,P=R.Renderer.prototype,text=P.layoutText,shutter=drawShutterR394;
 drawEndingFinR387=function(t,beat,ctx){
  const c=_ctx(ctx),E=ART_LAYOUT_ACT4.ending,s=SPRITES.prop_fin_sign,a=t||0,restY=112;
  _lnR(c,'0',0,0,640,360);drawSprite('bg_ending_bow_stand_ai',64,10,{frame:0},c);
  const y=a<1?Math.round(-10+(restY+10)*a):restY-(a<1.25?2:0);
  for(let k=-1;k<=1;k+=2)if(s)_lnR(c,'0',E.finSign.x+k*62,0,1,Math.max(0,y-s.h+14));
  if(s)drawSprite('prop_fin_sign',E.finSign.x,y,null,c);
  return{sign:s?{x:E.finSign.x-s.anchor.x,y:y-s.h+1,w:s.w,h:s.h}:null,text:{x:E.finText.x,y:E.finText.y+(y-E.finSign.y),w:E.finText.w,h:E.finText.h},people:[]};
 };
 drawEndingFin=drawEndingFinR387;
 // The old plate was painted immediately, but its label appeared only after readyAt.
 // One upper strip now carries both preparation and device-specific instructions.
 drawShutterR394=function(st,beat,ctx){
  if(st?.phase!=='guide')return shutter.call(this,st,beat,ctx);
  const plate=drawLabelPlate,S=ART_LAYOUT_R394.shutter;
  drawLabelPlate=function(x,y,w,h,...rest){if(x===S.start.x&&y===S.start.y&&w===S.start.w&&h===S.start.h)return{text:null};return plate.call(this,x,y,w,h,...rest);};
  try{const lay=shutter.call(this,st,beat,ctx);lay.start=null;return lay;}finally{drawLabelPlate=plate;}
 };
 R.shutterGuide733=function(device,ready){const action=device==='touch'?'화면을 탭해':device==='mouse'?'화면을 클릭해':'아무 키로';return ready?action+' 시작 · 「지금!」에 촬영':'준비 중… 곧 '+action+' 시작해요.';};
 P.layoutText=function(id,value,box,size,extra){if(id==='shutterguide'&&this.app?.session?.scene?.part==='shutter'){const a=this.app,s=a.session,ready=s.shutterFrame(s.presentationTime(a.now())).ready;value=R.shutterGuide733(a.inputDevice||'key',ready);const result=text.call(this,id,value,box,size,extra),node=this.nodes?.get?.(id);if(node)node.textContent=value;return result;}return text.call(this,id,value,box,size,extra);};
})();
