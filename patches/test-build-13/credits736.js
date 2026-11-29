// Keep the original album/column, music/input clocks and roll state untouched.
(()=>{
 const oldPrep=drawPrepPhotoR394;
 CREDITS736.layout=function(id){
  const a=this.assets[id];if(!a)return null;
  const w=a.w+16,h=a.h+16,x=Math.floor(179-w/2),y=Math.floor(168-h/2);
  return {key:a.key,frame:{x,y,w,h},inner:{x:x+8,y:y+8,w:a.w,h:a.h}};
 };
 drawPrepPhotoR394=function(id,x,y,o,beat,ctx){
  const a=CREDITS736.assets[id];if(!a)return oldPrep(id,x,y,o,beat,ctx);
  const c=_ctx(ctx),W=a.w+16,H=a.h+16,ix=x+8,iy=y+8;o=o||{};
  _lnR(c,'K',x+2,y+H,W-1,1);_lnR(c,'K',x+W,y+2,1,H-1);
  _lnR(c,'N',x,y,W,H);_lnR(c,'4',x+1,y+1,W-2,H-2);_lnR(c,'9',x+1,y+1,W-2,1);
  _lnR(c,'N',ix-1,iy-1,a.w+2,a.h+2);
  if(o.frameOnly)_lnR(c,'L',ix,iy,a.w,a.h);
  else drawSprite(a.key,ix,iy,{frame:0},c);
  const n=o.tapes===undefined?4:o.tapes,T=[[x+4,y+4,-1],[x+W-5,y+4,1],[x+W-5,y+H-5,-1],[x+4,y+H-5,1]];
  for(let k=0;k<n&&k<4;k++)_artTape(c,T[k][0],T[k][1],14,T[k][2]);
  return {frame:{x,y,w:W,h:H},inner:{x:ix,y:iy,w:a.w,h:a.h}};
 };
 drawCreditsRollR394=function(st,beat,ctx){
  const c=_ctx(ctx),R=ART_LAYOUT_R394.roll;st=st||{};
  const al=drawAlbumSpreadR394(beat,c),stack=(st.stack||[]).slice(0,R.stackMax),out={column:al.column,photo:null,stack:[],skipHint:st.hint?R.skipHint:null};
  for(let k=stack.length-1;k>=0;k--){
   const l=CREDITS736.layout(stack[k]);if(!l)continue;
   out.stack.push(drawPrepPhotoR394(stack[k],l.frame.x+R.stackStep.x*(k+1),l.frame.y+R.stackStep.y*(k+1),{frameOnly:true},beat,c).frame);
  }
  const l=CREDITS736.layout(st.photo);
  if(l){
   const a=st.age===undefined?9:Math.max(0,st.age),f=Math.min(3,Math.floor(a*4));let tapes=0;
   R.tapeAt.forEach(t=>{if(a>=t)tapes++;});
   const r=drawPrepPhotoR394(st.photo,l.frame.x,l.frame.y+R.dropY[f],{tapes},beat,c);
   out.photo=r.frame;out.inner=r.inner;out.dropFrame=f;out.tapes=tapes;
  }
  if(st.hint===2){const h=R.skipHint;_lnR(c,'9',h.x,h.y,h.w,h.h);_lnR(c,'K',h.x,h.y+h.h-1,h.w,1);}
  return out;
 };
})();
