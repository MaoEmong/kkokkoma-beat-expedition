export function auditLaneRenders(rows){
 const issues=[];
 for(const row of rows){
  for(const note of row.notes){
   const members=note.members||[{owner:note.owner||'hero'}],seen=[];
   for(const member of members){
    const first=row.draws.find(d=>d.id===note.id&&d.owner===member.owner);
    const at={scene:row.scene,style:row.style,id:note.id,owner:member.owner};
    if(!first){issues.push({...at,kind:'missing'});continue;}
    seen.push(first);
    const travel=note.time-note.enterAt,frame=Math.max(0,first.frameSeconds),speed=(first.judgeY+1-first.top)/travel;
    if(note.time-first.time<Math.max(1,travel-frame)-.002)issues.push({...at,kind:'lead',lead:note.time-first.time,travel,frame});
    if(first.y<first.top-1||first.y>first.top+speed*frame+1)issues.push({...at,kind:'entry',y:first.y,top:first.top,frame});
   }
   if(seen.length>1&&(Math.max(...seen.map(d=>d.y))-Math.min(...seen.map(d=>d.y))>1||Math.max(...seen.map(d=>d.time))-Math.min(...seen.map(d=>d.time))>.001))issues.push({scene:row.scene,style:row.style,id:note.id,kind:'alignment'});
  }
 }
 return issues;
}
