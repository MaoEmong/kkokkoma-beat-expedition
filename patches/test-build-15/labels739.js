// TASK739: 행동 라벨만 최종 DOM 칸에 맞춘다. 그림/좌표/문구/박자/입력은 보존한다.
(()=>{
 'use strict';
 const P=RhythmGame.Renderer.prototype,previous=P.layoutText;
 const target=id=>/^(action|mageaction|action_(hero|mage|healer|enemy)|enemy)$/.test(id);
 function fit(base,scale,width,height,measure){
  let logical=Math.max(1,Math.floor(base+1e-4));
  while(logical>1){const m=measure(logical*scale);if(m.width<=width&&m.height<=height)break;logical--;}
  return logical*scale;
 }
 function apply(renderer,id){
  if(!target(id)||typeof getComputedStyle!=='function')return false;
  const n=renderer.nodes?.get(id);if(!n?.isConnected||!n.textContent)return false;
  Object.assign(n.style,{whiteSpace:'nowrap',wordBreak:'keep-all',overflowWrap:'normal'});
  const st=getComputedStyle(n),z=renderer.scale||1,w=parseFloat(st.width),h=parseFloat(st.height),base=parseFloat(st.fontSize)/z;
  if(!(w>0&&h>0&&base>0))return false;
  renderer.labelFit739??={cache:new Map(),ctx:document.createElement('canvas').getContext('2d')};
  const {cache,ctx}=renderer.labelFit739;if(!ctx)return false;
  const text=n.textContent,spacing=parseFloat(st.letterSpacing)||0,fontPrefix=[st.fontStyle,st.fontWeight].join(' '),key=JSON.stringify([text,w,h,base,z,fontPrefix,st.fontFamily,spacing]);
  let size=cache.get(key);
  if(size===undefined){
   size=fit(base,z,Math.max(1,w-z),h,px=>{ctx.font=fontPrefix+' '+px+'px '+st.fontFamily;const m=ctx.measureText(text);return{width:m.width+spacing*Math.max(0,text.length-1),height:(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent)||px*1.25};});
   if(cache.size>=128)cache.clear();cache.set(key,size);
  }
  Object.assign(n.style,{fontSize:size+'px',lineHeight:h+'px'});
  n.dataset.labelFit739='1';return true;
 }
 globalThis.LABELS739=Object.freeze({fit,target,apply});
 P.layoutText=function(id,...args){const result=previous.call(this,id,...args);apply(this,id);return result;};
})();
