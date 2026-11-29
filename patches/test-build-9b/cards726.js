// TASK726: 카드만 실제 무대 좌우 순서로 배치한다. 레인/판정/대열은 그대로다.
(()=>{
 const R=RhythmGame,P=R.Renderer.prototype;
 const shift=(card,dx)=>{const c={...card,x:card.x+dx};for(const k of ['face','stars','nameText'])if(card[k])c[k]={...card[k],x:card[k].x+dx};return c;};
 R.cardOrder726=s=>['healer','mage','hero'].filter(w=>(s.state.partyMembers||(['act3','act4'].includes(s.data.actId)?['hero','mage','healer']:s.data.actId==='act2'?['hero','mage']:['hero'])).includes(w));
 R.withCardLayout726=function(s,fn){
  const act=s.data?.actId,keep={hero:ART_LAYOUT.actionCard,mage:ART_LAYOUT_ACT2.mageCard,cards:ART_LAYOUT_ACT3.cards};
  if(act==='act2'){
   ART_LAYOUT.actionCard=shift(keep.hero,keep.mage.x-keep.hero.x);
   ART_LAYOUT_ACT2.mageCard=shift(keep.mage,keep.hero.x-keep.mage.x);
  }else if(['act3','act4'].includes(act)){
   const order=R.cardOrder726(s),slots=Object.values(keep.cards.x).sort((a,b)=>a-b),x={...keep.cards.x};order.forEach((who,i)=>x[who]=slots[i]);
   ART_LAYOUT_ACT3.cards={...keep.cards,order,x};
  }
  try{return fn();}finally{ART_LAYOUT.actionCard=keep.hero;ART_LAYOUT_ACT2.mageCard=keep.mage;ART_LAYOUT_ACT3.cards=keep.cards;}
 };
 const draw=P.actionCard;
 P.actionCard=function(...args){return R.withCardLayout726(this.app.session,()=>draw.apply(this,args));};
})();
