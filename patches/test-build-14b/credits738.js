/* TASK738: display-only role wrapping, with identical two-line groups. */
var CREDITS738={lines:function(value){const at=value.indexOf(': ');return at<0?[value,'']:[value.slice(0,at+1),value.slice(at+2)];}};
(()=>{
 const P=RhythmGame.Renderer.prototype,column=P.layoutCreditColumn;
 const positions={credit_ai_1:28,credit_3_a:70,credit_ai_sound:112};
 P.layoutCreditColumn=function(s,box,t){
  const result=column.call(this,s,box,t),heading=this.creditRows.find(r=>r.id==='credit_title_ai');if(!heading)return result;
  const h=['mouse','touch'].includes(this.app?.inputDevice)?Math.min(box.h,304-box.y):box.h;
  this.creditRows.forEach((row,i)=>{
   if(!(row.id in positions))return;
   const id='credits403-'+i,n=this.nodes.get(id);if(n?.dataset)n.dataset.used='0';
   row.box={...row.box,y:heading.box.y+positions[row.id],h:38};
   if(row.box.y+38<box.y||row.box.y>box.y+h)return;
   this.layoutText(id,CREDITS738.lines(row.value).join('\n'),row.box,15,{fontWeight:'400',textAlign:'left',whiteSpace:'pre',wordBreak:'keep-all',overflowWrap:'normal',lineHeight:19*this.scale+'px',overflow:'hidden'});
   const node=this.nodes.get(id);this.creditColumn.append(node);node.style.left=(row.box.x-box.x)*this.scale+'px';node.style.top=(row.box.y-box.y)*this.scale+'px';
  });
  return result;
 };
})();
