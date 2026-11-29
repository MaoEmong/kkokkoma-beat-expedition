import{input,out,cdp,js,wait,key,ws}from'./eye366-lib.mjs';import{pathToFileURL}from'node:url';import{writeFile}from'node:fs/promises';
const results=[];
try{await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(400);await key('Space');
 for(const who of ['hero','mage'])for(const pose of ['idle','hurt'])for(const face of ['brave','tense','teary'])for(const bodyOnly of [true,false]){
 const row=await js(`(()=>{const a=gameApp,r=a.render,c=r.ctx;suspendDraw??=null;return true;})()`).catch(()=>null);
 const meta=await js(`(()=>{const a=gameApp,r=a.render,c=r.ctx;a.running=false;window.requestAnimationFrame=()=>0;r.ui.style.display='none';c.clearRect(0,0,640,360);c.fillStyle='#d8c49f';c.fillRect(0,0,640,360);const who='${who}',pose='${pose}',face='${face}',na=(who==='hero'?ART_HERO_ANIMS:ART_MAGE_ANIMS)[pose],s=SPRITES[na[0]],anim=s.anims[na[1]]?na[1]:'idle',frame=s.anims[anim][0],beat={beatIndex:0,beatPhase:0,paused:true};setArtContext(c);${bodyOnly?"drawSprite(na[0],320,286,{frame},c)":"(who==='hero'?drawHero:drawMage)(320,286,pose,face,beat,c,{startBeat:0})"};return {who,pose,face,bodyOnly:${bodyOnly},frame,offset:artFaceOffset(na[0],anim),body:na[0]};})()`);
 for(const scale of [1,2,3]){await cdp('Emulation.setDeviceMetricsOverride',{width:640*scale,height:360*scale,deviceScaleFactor:1,mobile:false});await wait(100);const shot=await cdp('Page.captureScreenshot',{format:'png'});const file=`${who}-${pose}-${face}-${bodyOnly?'body':'composite'}-${scale}x.png`;await writeFile(out+'/'+file,Buffer.from(shot.data,'base64'));results.push({...meta,scale,file});}
 }
 await writeFile(out+'/diagnosis.json',JSON.stringify(results,null,2));}finally{ws.close();}
