'use strict';
RhythmGame.HitEffects=class HitEffects {
 constructor(){this.serial=0;this.clear();}
 clear(){this.particles=[];this.numbers=[];this.latest=null;}
 add(event){const e={...event,serial:++this.serial};this.latest=e;if(!e.healed){this.particles.push(e);if(this.particles.length>4)this.particles.shift();}if(e.damage>0||e.healed>0){this.numbers.push(e);if(this.numbers.length>3)this.numbers.shift();}}
 sample(t,enabled,spb){
  this.particles=this.particles.filter(e=>t-e.time<=(e.owner==='mage'&&e.action==='magic'?.75:.5)*spb);this.numbers=this.numbers.filter(e=>t-e.time<=spb);
  const age=this.latest?t-this.latest.time:Infinity,active=enabled&&age>=0&&age<.1&&this.latest.grade!=='miss'&&!this.latest.healed;
  let delta={dx:0,dy:0};if(active)delta=typeof globalThis.artShakeOffset==='function'?artShakeOffset(age/spb,3):{dx:[3,-2,1,-1,0][Math.min(4,Math.floor(age/.02))],dy:0};
  const enemyHit=enabled?[...this.particles].reverse().find(e=>t>=e.time&&e.damage>0&&e.grade!=='miss'&&e.action!=='defend'&&!e.healed):null;
  return {dx:Math.max(-3,Math.min(3,delta.dx)),dy:Math.max(-3,Math.min(3,delta.dy)),poseTime:active?this.latest.time:t,particles:enabled?this.particles:[],numbers:this.numbers,enemyHit};
 }
};
(()=>{const P=RhythmGame.App.prototype,prior=P.event;
 P.event=function(name,info){
  const result=prior.call(this,name,info);if(['scene','pause'].includes(name))this.effects?.clear();
  if(globalThis.GAME_RELEASE>=3&&(name==='nodeAction'&&(info.grade!=='miss'||info.action==='defend'||info.owner==='mage'&&info.action==='magic')||name==='partyHeal'&&info.healed>0)){
   const party=info.action==='defend'||info.action==='heal'||name==='partyHeal',anchor=name==='partyHeal'?ART_LAYOUT.scenes.camp.hero.anchor:party?ART_LAYOUT.hero:ART_LAYOUT.enemy;
   this.effects??=new RhythmGame.HitEffects();this.effects.add({...info,x:anchor.x+(party?34:0),y:anchor.y-(party?28:64)});
  }return result;
 };
})();
