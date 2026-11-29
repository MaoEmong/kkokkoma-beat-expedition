'use strict';
(()=>{const P=RhythmGame.Renderer.prototype,story=P.story640;
 P.story640=function(s,time,beat){
  if(s.scene.id!=='interlude_d')return story.call(this,s,time,beat);
  const art=s.artState(time),j=art.join;if(!j)return;const c=this.ctx;
  if(j.line===0&&j.ageBeats<2)drawFx('fx_bits',300,126,beat,s.lineStartedAt/s.spb,c);
  if(j.line===4){drawMagicFx('miss',196,224,196,200,j.ageBeats,c);if(j.ageBeats<1)drawFx('fx_bits',196,212,beat,s.lineStartedAt/s.spb,c);}
  if(j.card&&typeof globalThis.drawMageCard==='function')drawMageCard('brave',1,c);
 };
})();
