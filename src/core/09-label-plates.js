'use strict';
// 아트의 UI 판을 Canvas에 그리고, 반환된 안쪽 칸에 DOM 글자를 올린다.
(()=>{
 const P=RhythmGame.Renderer.prototype,baseText=P.layoutText,baseButton=P.layoutButton,baseDraw=P.draw640;
 P.worldLabelSpec=function(id,box){
  const s=this.app.session,plates=ART_LAYOUT.plates;
  if(!plates||this.app.menuId())return null;
  if(id==='save')return {box:plates.saveText,size:14};
  if(id==='growth')return {box:plates.saveGrowth,size:12};
  if(id==='enemy')return {box:plates.enemyName,size:14};
  if(id==='campcount')return {box:plates.gulpCount,size:14};
  if(id==='progress')return {box:plates.progress?.[s.scene.id]||{...box,kind:'tag'},size:12};
  if(id==='message')return {box:{...box,kind:'title'},size:16};
  if(id!=='heading')return null;
  const mode=s.pauseInfo?.mode??s.mode;
  if(s.scene.type==='rest')return {box:plates.sceneTitle.camp,size:14};
  if(s.scene.type==='minigame')return {box:plates.sceneTitle[s.scene.id]||{x:84,y:27,w:152,h:22,kind:'title'},size:14};
  if(s.scene.type==='battle'&&['preview','input','enemyDemo'].includes(mode))return {box:plates.turnLabel,size:12};
  return {box:{...box,kind:'title'},size:16};
 };
 P.plateText=function(id,value,box,size=14,extra={}){
  // 안쪽 글자 처리보다 먼저 실제 표시 문구를 확정한다.
  value=this.guidedCaptionValue?this.guidedCaptionValue(id,value):value;
  if(!String(value??'').trim())return baseText.call(this,id,'',box,size,extra);
  const panel=drawLabelPlate(box.x,box.y,box.w,box.h,box.kind||'tag',this.ctx),scale=this.scale||1;
  this.labelSurfaces??=new Map();this.labelSurfaces.set(id,{...panel,kind:box.kind||'tag'});
  this.drawingPlateText=true;
  try{this.layoutText(id,value,panel.text,size,{...extra,color:panel.color,lineHeight:extra.lineHeight??(size<=14?16:20)*scale+'px',textAlign:'center'});}
  finally{this.drawingPlateText=false;}
  this.nodes.get(id).dataset.plateRole=id;
 };
 P.layoutText=function(id,value,box,size=16,extra={}){
  const enabled=this.worldPlatesActive&&!this.drawingPlateText&&typeof globalThis.drawLabelPlate==='function';
  // 큰 카운트인 숫자와 이전 턴 제목이 같은 자리를 차지하지 않게 한다.
  if(enabled&&id==='heading'&&this.app.session.scene.type==='battle'&&this.app.session.mode==='countIn')value='';
  const spec=enabled&&value?this.worldLabelSpec(id,box):null;
  if(spec?.box)return this.plateText(id,value,spec.box,spec.size,extra);
  return baseText.call(this,id,value,box,size,extra);
 };
 P.resetPauseControl=function(){this.pauseUI={hover:false,focus:false,pointer:false,key:null};};
 P.pauseControlState=function(){const p=this.pauseUI;return p?.pointer||p?.key?'pressed':p?.hover||p?.focus?'hover':'idle';};
 P.bindPauseControl=function(node){
  this.pauseUI??={hover:false,focus:false,pointer:false,key:null};
  if(node.dataset.pauseBound)return;node.dataset.pauseBound='1';
  const state=()=>this.pauseUI,stop=e=>{e.preventDefault();e.stopPropagation();};
  node.addEventListener('pointerenter',()=>{state().hover=true;});
  node.addEventListener('pointerleave',()=>{state().hover=false;});
  node.addEventListener('pointerdown',e=>{if(e.button!==0)return;state().pointer=true;try{node.setPointerCapture?.(e.pointerId);}catch{}});
  node.addEventListener('pointerup',()=>{state().pointer=false;});
  node.addEventListener('pointercancel',()=>{state().pointer=false;});
  node.addEventListener('lostpointercapture',()=>{state().pointer=false;});
  node.addEventListener('focus',()=>{state().focus=true;});
  node.addEventListener('blur',()=>{state().focus=false;state().pointer=false;state().key=null;});
  node.addEventListener('keydown',e=>{if(!['Enter','Space'].includes(e.code))return;stop(e);if(!e.repeat&&!state().key)state().key=e.code;});
  node.addEventListener('keyup',e=>{if(!['Enter','Space'].includes(e.code))return;stop(e);if(state().key!==e.code)return;state().key=null;node.action?.();});
 };
 P.layoutButton=function(id,label,box,action,selected=false){
  if(id!=='pausebutton'||!this.worldPlatesActive||typeof globalThis.drawPauseButton!=='function')return baseButton.call(this,id,label,box,action,selected);
  baseButton.call(this,id,'',box,action,false);
  const node=this.nodes.get(id);node.textContent='';node.setAttribute('aria-label',label);node.setAttribute('title',label);
  Object.assign(node.style,{border:'0',background:'transparent',boxShadow:'none',cursor:'pointer'});this.bindPauseControl(node);
  const state=this.pauseControlState(),panel=drawPauseButton(box,state,this.ctx);
  node.dataset.pauseState=state;node.dataset.plateRole='pausebutton';
  this.labelSurfaces.set(id,{...panel,kind:'button',state});
  this.plateText('pausecaption',label,ART_LAYOUT.plates.pauseHint,12);
 };
 P.draw640=function(){
  this.labelSurfaces=new Map();this.worldPlatesActive=!!ART_LAYOUT.plates&&typeof globalThis.drawLabelPlate==='function'&&typeof globalThis.drawPauseButton==='function';
  const context=this.app.menuId?.()||this.app.session.scene.id;
  if(context!==this.pauseContext){this.resetPauseControl();this.pauseContext=context;}
  try{return baseDraw.call(this);}finally{this.worldPlatesActive=false;}
 };
})();
