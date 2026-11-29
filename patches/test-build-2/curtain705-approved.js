// Approved q_13cf6173aed0. Only the curtain-call renderer gets this camera.
(()=>{const api=globalThis.PREVIEW705={curtain:{scale:.94,slots:{witch:34,goblin:105,whistle:165,healer:225,mage:276,hero:329,boss:395,ladle:472,spider:539,bubble:605},lastActors:[]}},R=ART_LAYOUT_R382,E=ART_LAYOUT_ACT4.ending;
 const render=drawEndingBowR382,sprite=drawSprite,hands=artHandsR382,front=drawStageFrontR382;let active=0;
 drawEndingBowR382=function(...args){const previousR=R.slots,previousE=E.slots;R.slots={...api.curtain.slots};E.slots={...api.curtain.slots};if(!active)api.curtain.lastActors=[];active++;
  try{return render.apply(this,args);}finally{active--;R.slots=previousR;E.slots=previousE;}
 };
 drawSprite=function(id,x,y,opts={},ctx){if(active&&id.startsWith('ending_')&&PREVIEW660_DATA[id]){opts={...opts,scale:(opts.scale||1)*api.curtain.scale};api.curtain.lastActors.push({id,x,y,scale:opts.scale});}return sprite(id,x,y,opts,ctx);};
 artHandsR382=function(...args){const h=hands.apply(this,args);return active?Object.fromEntries(Object.entries(h).map(([side,p])=>[side,{x:Math.round(p.x*api.curtain.scale),y:Math.round(p.y*api.curtain.scale)}])):h;};
 // Planks above the floor belong behind the actors; the foreground starts below feet.
 drawStageFrontR382=function(beat,ctx){if(!active)return front.call(this,beat,ctx);const c=_ctx(ctx);c.save();c.beginPath();c.rect(0,R.floorY+1,ART_LAYOUT.logical.w,ART_LAYOUT.logical.h-R.floorY-1);c.clip();try{return front.call(this,beat,c);}finally{c.restore();}};
})();
