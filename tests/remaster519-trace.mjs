export function installTrace519(){
 const a=gameApp,draw=drawSprite,blit=_artBlit;let active=null;
 window.qa519Assets={counts:{},frames:{},blitFrames:{},helmetFlip:[],sprites:Object.keys(SPRITES),errors:[]};const logs=qa519Assets;
 function record(id,frame=0){logs.counts[id]=(logs.counts[id]||0)+1;const fs=logs.frames[id]??=[];if(!fs.includes(frame))fs.push(frame);if(active)active.push(id);}
 window.drawSprite=function(id,x,y,opts,ctx){record(id,opts?.frame??0);return draw(id,x,y,opts,ctx);};
 window._artBlit=function(c,cv,id,frame,x,y){const seen=logs.blitFrames[id]??=[];if(!seen.includes(frame))seen.push(frame);if(/^face_/.test(id))record(id,frame);return blit(c,cv,id,frame,x,y);};
 const hero=drawHero;window.drawHero=function(x,y,pose,face,beat,ctx,opts){if(pose!=='helmetFlip')return hero(x,y,pose,face,beat,ctx,opts);const parent=active,ids=[];active=ids;try{return hero(x,y,pose,face,beat,ctx,opts);}finally{active=parent;if(logs.helmetFlip.length<30)logs.helmetFlip.push({time:a.now(),scene:a.session.scene.id,pose,bodyFaceBox:SPRITES.hero_armor.faceBox,faceOffset:artFaceOffset('hero_armor','helmetFlip'),ids});}};
}
