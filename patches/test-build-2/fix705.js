// Private test-build corrections found by real Canvas replacements of F27/F28.
(()=>{const P=RhythmGame.Renderer.prototype,props=P.drawStoryProps,enemy=P.drawSceneEnemy;
 P.drawStoryProps=function(s,...args){if(s?.scene?.id!=='interlude_b')return props.call(this,s,...args);this.ctx.save();this.ctx.translate(-2,0);try{return props.call(this,s,...args);}finally{this.ctx.restore();}};
 P.drawSceneEnemy=function(layers,stage,pose,beat,opts,ctx){if(this.app?.session?.scene?.id!=='interlude_h2'||layers[0]!=='t6_lv1')return enemy.call(this,layers,stage,pose,beat,opts,ctx);const c=ctx||this.ctx;c.save();c.translate(-6,0);try{return enemy.call(this,layers,stage,pose,beat,opts,c);}finally{c.restore();}};
})();
