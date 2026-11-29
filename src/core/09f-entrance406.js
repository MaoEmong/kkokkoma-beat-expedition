'use strict';
(()=>{
 const R=RhythmGame,P=R.Renderer.prototype,enemy=P.drawSceneEnemy;
 P.drawSceneEnemy=function(layers,stage,pose,beat,opts={},ctx){
  const s=this.app?.session,c=ctx||this.ctx,t=s?.presentationTime?.(this.app?.now?.()??s.t);if(!s)return enemy.call(this,layers,stage,pose,beat,opts,ctx);
  if(s.scene?.type==='cutscene'&&pose!=='defeated'){
   const present=s.trackStoryArrival(),arrival=s.storyArrival;if(present&&arrival&&layers[0]===present.layers[0]){const p=Math.max(0,(t-arrival.at)/arrival.seconds);if(p<1)return drawEnemyEntrance(layers[0],p,beat,c,{x:opts.x??ART_LAYOUT.enemy.x});}
  }
  const motion=s.scene?.type==='battle'?s.battleStartMotion:null,age=motion?t-motion.at:Infinity;
  if(motion?.kind==='ready'&&age>=0&&age<motion.seconds){const p=age/motion.seconds,initial=motion.arrivalProgress<.85?(660+(SPRITES[layers[0]]?.anchor.x||0)-ART_LAYOUT.enemy.x)*(1-motion.arrivalProgress/.85):0;
   c.save();c.translate(Math.round(initial*(1-p)),Math.round(-6*Math.sin(Math.PI*p)));try{return enemy.call(this,layers,stage,pose,beat,opts,c);}finally{c.restore();}
  }
  return enemy.call(this,layers,stage,pose,beat,opts,ctx);
 };
})();
